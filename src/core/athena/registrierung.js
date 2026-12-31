"use strict";

/* Eigene SIWC-Registrierung, nicht angeschlossen.
   Quelle: developers.openai.com/siwc/token-sharing-open-source/sign-in, gelesen 27.12.2026.
   Kein Codex-Client, kein Gerätecode, kein StarNet-Token, kein Waitlist-Aufruf.
   Dieses Modul öffnet weder den Browser noch eine Netzverbindung. */

const crypto = require("node:crypto");

const NAME = "DesoWorks Academy";
const EINSTIEG = "dynamic_agent_client";
const AUTHORIZE = "https://auth.openai.com/api/accounts/authorize";
const TOKEN = "https://auth.openai.com/api/accounts/oauth/token";
const ISSUER = "https://auth.openai.com";
const RESOURCE = "https://api.openai.com/v1";
const PLAN = "chatgpt.tokens.use.direct";
const CALLBACK_PFAD = "/auth/callback";
const SCOPES = Object.freeze([
  "openid",
  "profile",
  "email",
  "offline_access",
  "resource.invoke",
  PLAN
]);

function base64url(wert) {
  return Buffer.from(wert).toString("base64url");
}

function neueHostId(zufall) {
  const id = typeof zufall === "function" ? zufall() : crypto.randomUUID();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(id))) {
    return { ok: false, code: "host-ungueltig" };
  }
  return { ok: true, hostId: "urn:uuid:" + String(id).toLowerCase() };
}

function pkce(bytes) {
  const roh = bytes || crypto.randomBytes(32);
  const verifier = base64url(roh);
  const challenge = base64url(crypto.createHash("sha256").update(verifier).digest());
  return { verifier, challenge, method: "S256" };
}

function redirectUri(port) {
  const p = Number(port);
  if (!Number.isInteger(p) || p < 1 || p > 65535) return { ok: false, code: "redirect-ungueltig" };
  return { ok: true, uri: "http://127.0.0.1:" + p + CALLBACK_PFAD };
}

function istLoopback(uri) {
  let url;
  try {
    url = new URL(uri);
  } catch {
    return false;
  }
  return url.protocol === "http:"
    && url.hostname === "127.0.0.1"
    && url.pathname === CALLBACK_PFAD
    && url.username === ""
    && url.password === "";
}

function authorizeUrl(opts) {
  const eingabe = opts || {};
  if (!istLoopback(eingabe.redirectUri)) return { ok: false, code: "redirect-ungueltig" };
  if (!eingabe.hostId || !String(eingabe.hostId).startsWith("urn:uuid:")) {
    return { ok: false, code: "host-fehlt" };
  }
  if (!eingabe.state || !eingabe.nonce || !eingabe.challenge) {
    return { ok: false, code: "versuch-unvollstaendig" };
  }
  const neu = !eingabe.issuedClientId;
  const clientId = neu ? EINSTIEG : String(eingabe.issuedClientId);
  if (clientId === EINSTIEG && !neu) return { ok: false, code: "einstieg-nicht-speichern" };
  const params = new URLSearchParams();
  params.set("client_id", clientId);
  params.set("response_type", "code");
  params.set("redirect_uri", eingabe.redirectUri);
  params.set("scope", SCOPES.join(" "));
  params.set("resource", RESOURCE);
  params.set("state", eingabe.state);
  params.set("nonce", eingabe.nonce);
  params.set("code_challenge_method", "S256");
  params.set("code_challenge", eingabe.challenge);
  params.set("ext_agent_host_id", eingabe.hostId);
  if (neu) params.set("agent_name_hint", NAME);
  if (!neu && eingabe.idTokenHint) params.set("id_token_hint", eingabe.idTokenHint);
  if (!neu && eingabe.loginHint) params.set("login_hint", eingabe.loginHint);
  return { ok: true, oeffnen: false, url: AUTHORIZE + "?" + params.toString(), clientId, neu };
}

function callbackPruefen(query, versuch) {
  const q = query || {};
  if (!versuch || q.state !== versuch.state) return { ok: false, code: "state-ungueltig" };
  if (q.error) return { ok: false, code: "oauth-fehler", error: String(q.error) };
  if (!q.code) return { ok: false, code: "code-fehlt" };
  if (versuch.neu) {
    if (!q.client_id || q.client_id === EINSTIEG) {
      return { ok: false, code: "registrierung-unvollstaendig" };
    }
    return { ok: true, code: q.code, clientId: q.client_id };
  }
  if (q.client_id && q.client_id !== versuch.issuedClientId) {
    return { ok: false, code: "client-abweichend" };
  }
  return { ok: true, code: q.code, clientId: versuch.issuedClientId };
}

async function tauschen(anfrage, transport) {
  if (typeof transport !== "function") return { ok: false, code: "live-gesperrt", netz: false };
  const a = anfrage || {};
  if (!a.clientId || a.clientId === EINSTIEG) return { ok: false, code: "einstieg-nicht-tauschen" };
  if (!istLoopback(a.redirectUri) || a.redirectUri !== a.erwarteterRedirect) {
    return { ok: false, code: "redirect-abweichend" };
  }
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: a.clientId,
    code: a.code,
    code_verifier: a.verifier,
    redirect_uri: a.redirectUri,
    resource: RESOURCE
  });
  const antwort = await transport({
    url: TOKEN,
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: body.toString()
  });
  if (!antwort || antwort.status !== 200 || !antwort.body || !antwort.body.access_token) {
    return { ok: false, code: "tausch-fehlgeschlagen", status: antwort && antwort.status };
  }
  return { ok: true, token: antwort.body };
}

const ENDGUELTIG = new Set(["invalid_grant", "invalid_refresh_token", "token_expired",
  "refresh_token_expired", "refresh_token_invalidated", "refresh_token_reused"]);

// Die API liefert Unix-Zeit; auch ISO-Zeit aus lokalen Datensätzen akzeptieren.
function zeitpunkt(wert) {
  if (wert == null || wert === "") return NaN;
  const zahl = Number(wert);
  return Number.isFinite(zahl) ? (zahl < 1e12 ? zahl * 1000 : zahl) : Date.parse(wert);
}

async function erneuern(anfrage, transport) {
  const { clientId, refresh_token, earliest_refresh_at } = anfrage || {};
  if (typeof transport !== "function") return { ok: false, code: "live-gesperrt" };
  if (typeof clientId !== "string" || !clientId || /\s/.test(clientId) || clientId === EINSTIEG) {
    return { ok: false, code: "einstieg-nicht-tauschen" };
  }
  if (typeof refresh_token !== "string" || !refresh_token) return { ok: false, code: "kein-token" };
  if (earliest_refresh_at && !(zeitpunkt(earliest_refresh_at) <= Date.now())) {
    return { ok: false, code: "erneuerung-zu-frueh" };
  }
  let antwort;
  try {
    antwort = await transport({ url: TOKEN, method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "refresh_token", client_id: clientId, refresh_token, resource: RESOURCE }).toString()
    });
  } catch { return { ok: false, code: "nicht-erreichbar" }; }
  const { status, body } = antwort || {};
  if (status === 200 && !body?.error && typeof body?.access_token === "string" && body.access_token.trim()) {
    if (body.client_id && body.client_id !== clientId) return { ok: false, code: "client-abweichend" };
    return { ok: true, token: body };
  }
  if (status >= 400 && status < 500 && status !== 429 &&
      [body?.error, body?.error?.code, body?.error?.type, body?.code].some(code => ENDGUELTIG.has(code))) {
    return { ok: false, code: "anmelden-erneut", status };
  }
  return { ok: false, code: !status ? "nicht-erreichbar" : status === 429 ? "anfragelimit" : "voruebergehend", status };
}

function idTokenPruefen(token, erwartung, schluessel) {
  const teile = String(token || "").split(".");
  if (teile.length !== 3 || !schluessel) return { ok: false, code: "signatur-fehlt" };
  const pruefer = crypto.createVerify("RSA-SHA256");
  pruefer.update(teile[0] + "." + teile[1]);
  const gueltig = pruefer.verify(schluessel, Buffer.from(teile[2], "base64url"));
  if (!gueltig) return { ok: false, code: "signatur-ungueltig" };
  let claims;
  try {
    claims = JSON.parse(Buffer.from(teile[1], "base64url").toString("utf8"));
  } catch {
    return { ok: false, code: "token-unlesbar" };
  }
  const jetzt = erwartung.jetzt || Date.now();
  if (claims.iss !== ISSUER) return { ok: false, code: "issuer-falsch" };
  if (claims.aud !== erwartung.clientId) return { ok: false, code: "audience-falsch" };
  if (claims.nonce !== erwartung.nonce) return { ok: false, code: "nonce-falsch" };
  if (!claims.sub) return { ok: false, code: "sub-fehlt" };
  if (!Number.isFinite(claims.exp) || claims.exp * 1000 <= jetzt) return { ok: false, code: "abgelaufen" };
  return { ok: true, claims };
}

function datensatz(token, meta) {
  const scopes = String((token && token.scope) || "").split(/\s+/).filter(Boolean);
  if (!scopes.includes("openid")) return { ok: false, code: "identitaet-fehlt" };
  if (token.client_id && token.client_id !== meta.clientId) return { ok: false, code: "client-abweichend" };
  return {
    ok: true,
    plan: scopes.includes(PLAN),
    sichtbar: {
      email: meta.email || "",
      issuer: ISSUER,
      subject: meta.subject,
      client_id: meta.clientId,
      ext_agent_host_id: meta.hostId,
      token_type: token.token_type || "Bearer",
      expires_in: token.expires_in,
      scopes
    }
  };
}

function liveStarten() {
  return {
    ok: false,
    code: "nicht-zulaessig",
    angeschlossen: false,
    netz: false,
    message: "Die Live-Anmeldung bleibt geschlossen, bis der Commander sie freigibt."
  };
}

module.exports = {
  NAME,
  EINSTIEG,
  AUTHORIZE,
  TOKEN,
  ISSUER,
  RESOURCE,
  SCOPES,
  PLAN,
  neueHostId,
  pkce,
  redirectUri,
  authorizeUrl,
  callbackPruefen,
  tauschen,
  erneuern,
  zeitpunkt,
  idTokenPruefen,
  datensatz,
  liveStarten
};
