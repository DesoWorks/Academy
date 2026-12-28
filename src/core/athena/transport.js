"use strict";

/* Offizieller HTTPS-Transport. Nur dokumentierte Hosts und Pfade.
   Keine Umleitung, kein Protokoll von Token, kein Codex-Endpunkt. */

const https = require("node:https");

const HOSTS = new Set(["auth.openai.com", "api.openai.com"]);
const PFADE = new Set([
  "/api/accounts/oauth/token",
  "/.well-known/jwks.json",
  "/.well-known/openid-configuration",
  "/v1/models",
  "/v1/responses"
]);

function zielErlaubt(url, extraPfade) {
  let adresse;
  try {
    adresse = new URL(url);
  } catch {
    return false;
  }
  if (adresse.protocol !== "https:" || adresse.username || adresse.password) return false;
  if (!HOSTS.has(adresse.hostname)) return false;
  if (PFADE.has(adresse.pathname)) return true;
  if (adresse.hostname !== "auth.openai.com" || !Array.isArray(extraPfade)) return false;
  return extraPfade.includes(adresse.pathname)
    && /^\/api\/accounts\/[a-z0-9/_-]{1,80}$/.test(adresse.pathname);
}

function antwortLesen(antwort, grenze) {
  return new Promise((resolve, reject) => {
    const teile = [];
    let groesse = 0;
    antwort.on("data", (stueck) => {
      groesse += stueck.length;
      if (groesse > grenze) {
        antwort.destroy();
        reject(Object.assign(new Error("antwort-zu-gross"), { code: "antwort-zu-gross" }));
        return;
      }
      teile.push(stueck);
    });
    antwort.on("end", () => resolve(Buffer.concat(teile)));
    antwort.on("error", reject);
  });
}

function verbinden(anfrage, grenze) {
  return new Promise((resolve) => {
    let adresse;
    try {
      adresse = new URL(anfrage.url);
    } catch {
      resolve({ status: 0, code: "ziel-abgewiesen" });
      return;
    }
    const req = https.request({
      protocol: adresse.protocol,
      hostname: adresse.hostname,
      path: adresse.pathname + adresse.search,
      method: anfrage.method || "GET",
      headers: anfrage.headers || {},
      signal: anfrage.signal,
      timeout: anfrage.timeoutMs || 20000
    }, async (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400) {
        res.resume();
        resolve({ status: res.statusCode, code: "umleitung-abgewiesen" });
        return;
      }
      try {
        const roh = await antwortLesen(res, grenze);
        const text = roh.toString("utf8");
        let body = text;
        if (text && (text.startsWith("{") || text.startsWith("["))) {
          try { body = JSON.parse(text); } catch { body = text; }
        }
        resolve({ status: res.statusCode, body });
      } catch (error) {
        resolve({ status: 0, code: error.code || "transport" });
      }
    });
    req.on("timeout", () => {
      req.destroy();
      resolve({ status: 0, code: "zeitueberschreitung" });
    });
    req.on("error", () => resolve({ status: 0, code: "nicht-erreichbar" }));
    if (anfrage.body) req.write(anfrage.body);
    req.end();
  });
}

function erstelleTransport(deps) {
  const senden = deps && deps.verbinden || verbinden;
  return async function transport(anfrage) {
    if (anfrage?.signal?.aborted) return { status: 0, code: "verworfen", netz: false };
    const extra = deps && deps.extraPfade;
    const freigaben = (anfrage && anfrage.extraPfade || []).concat(extra || []);
    if (!anfrage || !zielErlaubt(anfrage.url, freigaben)) {
      return { status: 0, code: "ziel-abgewiesen", netz: false };
    }
    const antwort = await senden(anfrage, anfrage && anfrage.grenze || 1000000);
    if (antwort && antwort.status >= 300 && antwort.status < 400) {
      return { status: antwort.status, code: "umleitung-abgewiesen", netz: true };
    }
    return Object.assign({ netz: true }, antwort);
  };
}

module.exports = { zielErlaubt, erstelleTransport, verbinden };
