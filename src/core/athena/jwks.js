"use strict";

/* Vollständige Prüfung echter ID-Token gegen das veröffentlichte JWKS.
   Quelle: https://auth.openai.com/.well-known/jwks.json, gelesen 27.12.2026. */

const crypto = require("node:crypto");

const JWKS = "https://auth.openai.com/.well-known/jwks.json";
const ISSUER = "https://auth.openai.com";
const SCHIEFE = 60;

function kopfLesen(token) {
  const teile = String(token || "").split(".");
  if (teile.length !== 3 || teile.some((teil) => teil.length === 0)) {
    return { ok: false, code: "token-unlesbar" };
  }
  let kopf;
  try {
    kopf = JSON.parse(Buffer.from(teile[0], "base64url").toString("utf8"));
  } catch {
    return { ok: false, code: "token-unlesbar" };
  }
  if (!kopf || kopf.alg !== "RS256" || kopf.jwk || kopf.x5c) return { ok: false, code: "alg-abgewiesen" };
  if (!kopf.kid || typeof kopf.kid !== "string") return { ok: false, code: "kid-fehlt" };
  return { ok: true, teile, kid: kopf.kid };
}

function schluessel(jwk) {
  if (!jwk || jwk.kty !== "RSA" || jwk.d || jwk.p || jwk.q || !jwk.n || !jwk.e) return null;
  try {
    return crypto.createPublicKey({ key: { kty: "RSA", n: jwk.n, e: jwk.e }, format: "jwk" });
  } catch {
    return null;
  }
}

function signatur(teile, key) {
  const pruefer = crypto.createVerify("RSA-SHA256");
  pruefer.update(teile[0] + "." + teile[1]);
  return pruefer.verify(key, Buffer.from(teile[2], "base64url"));
}

function claimsPruefen(teile, erwartung) {
  let claims;
  try {
    claims = JSON.parse(Buffer.from(teile[1], "base64url").toString("utf8"));
  } catch {
    return { ok: false, code: "token-unlesbar" };
  }
  const jetzt = Math.floor((erwartung.jetzt || Date.now()) / 1000);
  if (claims.iss !== ISSUER) return { ok: false, code: "issuer-falsch" };
  const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!aud.includes(erwartung.clientId) || erwartung.clientId === "dynamic_agent_client") {
    return { ok: false, code: "audience-falsch" };
  }
  if (claims.nonce !== erwartung.nonce) return { ok: false, code: "nonce-falsch" };
  if (!claims.sub || typeof claims.sub !== "string") return { ok: false, code: "sub-fehlt" };
  if (!Number.isFinite(claims.exp) || claims.exp + SCHIEFE <= jetzt) return { ok: false, code: "abgelaufen" };
  if (Number.isFinite(claims.nbf) && claims.nbf - SCHIEFE > jetzt) return { ok: false, code: "noch-nicht-gueltig" };
  return {
    ok: true,
    claims: {
      iss: claims.iss,
      sub: claims.sub,
      aud: erwartung.clientId,
      email: typeof claims.email === "string" ? claims.email : "",
      exp: claims.exp
    }
  };
}

async function idTokenGegenJwks(token, erwartung, holen) {
  const kopf = kopfLesen(token);
  if (!kopf.ok) return kopf;
  if (typeof holen !== "function") return { ok: false, code: "jwks-fehlt", netz: false };
  let dokument = await holen(false);
  let jwk = dokument && Array.isArray(dokument.keys)
    ? dokument.keys.find((eintrag) => eintrag && eintrag.kid === kopf.kid)
    : null;
  if (!jwk) {
    dokument = await holen(true);
    jwk = dokument && Array.isArray(dokument.keys)
      ? dokument.keys.find((eintrag) => eintrag && eintrag.kid === kopf.kid)
      : null;
  }
  const key = schluessel(jwk);
  if (!key) return { ok: false, code: "jwks-unpassend" };
  if (!signatur(kopf.teile, key)) return { ok: false, code: "signatur-ungueltig" };
  return claimsPruefen(kopf.teile, erwartung || {});
}

module.exports = { JWKS, ISSUER, kopfLesen, idTokenGegenJwks };
