"use strict";

/* Live-Anmeldung nur hinter dem Dev-Tor. Öffnet weder Browser noch Netz von selbst.
   Kein Codex-Client, kein StarNet-Token, kein force_reconsent, keine Waitlist. */

const crypto = require("node:crypto");
const http = require("node:http");
const reg = require("./registrierung");
const { liveTor } = require("./tor");
const { JWKS } = require("./jwks");
const { idTokenGegenJwks } = require("./jwks");
const { fehlerEinordnen } = require("./fehler");
const { vorbereiten, senden } = require("./inferenz");
const { warteAufRotation } = require("./zugriff");

const ENTDECKUNG = "https://auth.openai.com/.well-known/openid-configuration";
const WARTEZEIT = 10 * 60 * 1000;

function zufall() {
  return crypto.randomBytes(32).toString("base64url");
}

function hoeren() {
  return new Promise((resolve, reject) => {
    const server = http.createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const port = server.address().port;
      resolve({
        port,
        warten(ms) {
          return new Promise((fertig, abbruch) => {
            const zeit = setTimeout(() => {
              server.close();
              abbruch(Object.assign(new Error("zeit"), { code: "anmeldung-zeit" }));
            }, ms);
            server.on("request", (req, res) => {
              const adresse = req.socket.remoteAddress;
              if (adresse !== "127.0.0.1" && adresse !== "::ffff:127.0.0.1") {
                res.writeHead(403, { "content-type": "text/plain; charset=utf-8" });
                res.end("abgewiesen");
                return;
              }
              let url;
              try { url = new URL(req.url, "http://127.0.0.1"); } catch { url = null; }
              if (!url || url.pathname !== "/auth/callback") {
                res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
                res.end("nicht gefunden");
                return;
              }
              clearTimeout(zeit);
              const query = Object.fromEntries(url.searchParams.entries());
              res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
              res.end("<!doctype html><title>DesoWorks Academy</title><p>Die Anmeldung ist in der Academy. Dieses Fenster kann geschlossen werden.</p>");
              server.close();
              fertig(query);
            });
          });
        },
        schliessen() {
          server.close();
        }
      });
    });
  });
}

async function jwksHolen(transport) {
  const antwort = await transport({ url: JWKS, method: "GET", headers: { accept: "application/json" } });
  if (!antwort || antwort.status !== 200 || !antwort.body) return null;
  return antwort.body;
}

async function abschluss(anfrage, transport, speicher, erwartung) {
  const tor = liveTor(erwartung.env, erwartung.packaged);
  if (!tor.erlaubt) return { ok: false, code: tor.code, netz: false };
  if (!speicher.hinweisGueltig()) return { ok: false, code: "datenschutz-offen", netz: false };
  let letzte = null;
  const huelle = async (aufruf) => {
    letzte = await transport(aufruf);
    return letzte;
  };
  const tausch = await reg.tauschen(anfrage, huelle);
  if (!tausch.ok) return Object.assign(fehlerEinordnen(letzte), { netz: true });
  const token = tausch.token;
  const clientId = token.client_id || anfrage.clientId;
  if (clientId !== anfrage.clientId) return { ok: false, code: "client-abweichend" };
  if (!clientId || clientId === reg.EINSTIEG) return { ok: false, code: "registrierung-unvollstaendig" };
  const geprueft = await idTokenGegenJwks(token.id_token, {
    clientId,
    nonce: anfrage.nonce,
    jetzt: erwartung.jetzt
  }, async (erneut) => jwksHolen(transport) || (erneut ? null : null));
  if (!geprueft.ok) return geprueft;
  if (erwartung.ziel && (clientId !== erwartung.ziel.clientId || geprueft.claims.sub !== erwartung.ziel.subject)) {
    return { ok: false, code: "identitaet-abweichend" };
  }
  await warteAufRotation(speicher, clientId, geprueft.claims.sub);
  const vorhanden = await speicher.lesen(clientId, geprueft.claims.sub);
  if (vorhanden && vorhanden.subject && vorhanden.subject !== geprueft.claims.sub) {
    return { ok: false, code: "identitaet-abweichend" };
  }
  const scopes = String(token.scope || "").split(/\s+/).filter(Boolean);
  const satz = {
    email: geprueft.claims.email,
    issuer: reg.ISSUER,
    subject: geprueft.claims.sub,
    client_id: clientId,
    ext_agent_host_id: anfrage.hostId,
    id_token: token.id_token,
    access_token: token.access_token,
    refresh_token: token.refresh_token || "",
    token_type: token.token_type || "Bearer",
    expires_in: token.expires_in,
    earliest_refresh_at: token.earliest_refresh_at,
    expires_at: new Date((erwartung.jetzt || Date.now()) + (Number(token.expires_in) || 0) * 1000).toISOString(),
    scopes,
    plan: scopes.includes(reg.PLAN),
    saved_at: new Date(erwartung.jetzt || Date.now()).toISOString()
  };
  const gesichert = await speicher.sichern(satz);
  if (!gesichert.ok) return gesichert;
  const tutor = vorbereiten(satz);
  return {
    ok: true,
    netz: true,
    plan: satz.plan,
    email: satz.email,
    subject: satz.subject,
    clientId: satz.client_id,
    tutor: tutor.ok ? { bereit: true, gesendet: false, store: false } : { bereit: false, code: tutor.code }
  };
}

async function anmeldungStarten(deps) {
  const tor = liveTor(deps.env, deps.packaged);
  if (!tor.erlaubt) return { ok: false, code: tor.code, netz: false, geoeffnet: false };
  if (!deps.speicher.hinweisGueltig()) return { ok: false, code: "datenschutz-offen", netz: false, geoeffnet: false };
  if (typeof deps.oeffnen !== "function") return { ok: false, code: "kein-oeffner", netz: false, geoeffnet: false };
  let hostId = deps.speicher.hostId();
  if (!hostId) {
    const neu = reg.neueHostId();
    if (!neu.ok) return neu;
    deps.speicher.hostIdSetzen(neu.hostId);
    hostId = neu.hostId;
  }
  const lauscher = deps.lauscher || await hoeren();
  const redirect = reg.redirectUri(lauscher.port);
  if (!redirect.ok) {
    lauscher.schliessen();
    return redirect;
  }
  const pkce = reg.pkce();
  const versuch = {
    state: zufall(),
    nonce: zufall(),
    challenge: pkce.challenge,
    verifier: pkce.verifier,
    hostId,
    redirectUri: redirect.uri,
    neu: !deps.ziel,
    issuedClientId: deps.ziel?.clientId
  };
  const auth = reg.authorizeUrl({
    issuedClientId: versuch.issuedClientId,
    redirectUri: versuch.redirectUri,
    hostId,
    state: versuch.state,
    nonce: versuch.nonce,
    challenge: versuch.challenge
  });
  if (!auth.ok || !auth.url.startsWith(reg.AUTHORIZE + "?")) {
    lauscher.schliessen();
    return { ok: false, code: "ziel-abgewiesen", geoeffnet: false };
  }
  if (auth.url.includes("force_reconsent")) {
    lauscher.schliessen();
    return { ok: false, code: "reconsent-gesperrt", geoeffnet: false };
  }
  let geoeffnet;
  try { geoeffnet = await deps.oeffnen(auth.url); } catch { geoeffnet = null; }
  if (!geoeffnet || geoeffnet.ok !== true) {
    lauscher.schliessen();
    return { ok: false, code: "browser-nicht-geoeffnet", geoeffnet: false, netz: false };
  }
  let query;
  try {
    query = await lauscher.warten(deps.wartezeit || WARTEZEIT);
  } catch (error) {
    return { ok: false, code: error.code || "anmeldung-zeit", geoeffnet: true, netz: false };
  }
  const callback = reg.callbackPruefen(query, versuch);
  if (!callback.ok) {
    if (callback.code === "oauth-fehler") return Object.assign(fehlerEinordnen({ oauthError: callback.error }), { geoeffnet: true });
    return Object.assign(callback, { geoeffnet: true, netz: false });
  }
  return abschluss({
    clientId: callback.clientId,
    code: callback.code,
    verifier: versuch.verifier,
    redirectUri: versuch.redirectUri,
    erwarteterRedirect: versuch.redirectUri,
    nonce: versuch.nonce,
    hostId
  }, deps.transport, deps.speicher, deps);
}

async function widerrufen(satz, transport) {
  if (!satz.refresh_token) return { ok: false, code: "kein-token", bestaetigt: false };
  const entdeckung = await transport({ url: ENTDECKUNG, method: "GET", headers: { accept: "application/json" } });
  const ziel = entdeckung && entdeckung.body && entdeckung.body.revocation_endpoint;
  if (!ziel || !ziel.startsWith("https://auth.openai.com/api/accounts/")) {
    return { ok: false, code: "widerruf-unbekannt", bestaetigt: false };
  }
  const pfad = new URL(ziel).pathname;
  const antwort = await transport({
    url: ziel,
    method: "POST",
    extraPfade: [pfad],
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      token: satz.refresh_token,
      token_type_hint: "refresh_token",
      client_id: satz.client_id
    }).toString()
  });
  if (antwort && antwort.status === 200) return { ok: true, bestaetigt: true };
  return Object.assign(fehlerEinordnen(antwort), { bestaetigt: false });
}

async function abmelden(speicher, clientId, subject, transport, env, packaged) {
  const tor = liveTor(env, packaged);
  if (!tor.erlaubt) return { ok: false, code: tor.code, netz: false };
  await warteAufRotation(speicher, clientId, subject);
  const satz = await speicher.lesen(clientId, subject);
  if (!satz) return { ok: false, code: "kein-konto" };
  let widerruf = { bestaetigt: false, code: "nicht-versucht" };
  if (satz.client_id !== clientId || satz.subject !== subject) return { ok: false, code: "identitaet-abweichend" };
  if (typeof transport === "function" && satz.refresh_token) {
    try { widerruf = await widerrufen(satz, transport); } catch { /* lokal trotzdem abmelden */ }
  }
  const lokal = await speicher.abmelden(clientId, subject);
  return {
    ok: lokal.ok,
    lokal: lokal.ok,
    zugeordnet: true,
    widerruf: widerruf.bestaetigt === true ? "bestaetigt" : "nicht-bestaetigt"
  };
}

async function tutorNachAnmeldung(speicher, clientId, subject, transport, env, packaged, auftrag = {}) {
  const tor = liveTor(env, packaged);
  if (!tor.erlaubt) return { ok: false, code: tor.code, gesendet: false, netz: false };
  if (!speicher.hinweisGueltig()) return { ok: false, code: "datenschutz-offen", gesendet: false, netz: false };
  const satz = await speicher.lesen(clientId, subject);
  auftrag.signal?.throwIfAborted();
  if (satz && (satz.client_id !== clientId || satz.subject !== subject)) return { ok: false, code: "identitaet-abweichend", gesendet: false };
  const bereit = vorbereiten(satz);
  if (!bereit.ok) return bereit;
  if (typeof transport !== "function") return Object.assign(bereit, { gesendet: false });
  const wahl = auftrag.wahl || (typeof speicher.einstellungLesen === "function" ? speicher.einstellungLesen() : {});
  return senden(satz, transport, wahl, { ...auftrag, speicher });
}

module.exports = {
  ENTDECKUNG,
  hoeren,
  abschluss,
  anmeldungStarten,
  abmelden,
  tutorNachAnmeldung
};
