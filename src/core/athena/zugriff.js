"use strict";

const { erneuern, zeitpunkt, PLAN } = require("./registrierung");

// Pro Kontenspeicher und Identität genau ein laufender Tausch. Ein abgebrochener
// Tutorauftrag darf das bereits beim Anbieter rotierte Ersatz-Token nicht verlieren.
const laufend = new WeakMap();
const schluessel = (clientId, subject) => JSON.stringify([clientId, subject]);

function warteAufRotation(speicher, clientId, subject) {
  return laufend.get(speicher)?.get(schluessel(clientId, subject));
}

async function rotieren(speicher, konto, transport, signal) {
  const { client_id: clientId, subject } = konto;
  // Ein verspätetes 401 kann sich noch auf den Vorgänger beziehen.
  const aktuell = await speicher.lesen(clientId, subject);
  if (!aktuell || aktuell.client_id !== clientId || aktuell.subject !== subject || !aktuell.access_token || !aktuell.plan) {
    return { ok: false, code: "konto-inaktiv" };
  }
  if (aktuell.refresh_token !== konto.refresh_token || aktuell.access_token !== konto.access_token) {
    return { ok: true, konto: aktuell };
  }
  if (signal?.aborted) return { ok: false, code: "verworfen" };
  if (!speicher.hinweisGueltig()) return { ok: false, code: "datenschutz-offen" };
  const antwort = await erneuern({ clientId, refresh_token: aktuell.refresh_token,
    earliest_refresh_at: aktuell.earliest_refresh_at }, transport);
  if (!antwort.ok) {
    if (antwort.code === "anmelden-erneut") {
      const ende = await speicher.abmelden(clientId, subject);
      if (!ende.ok) return ende;
    }
    return antwort;
  }
  const token = antwort.token;
  // Keine neue Identität aus der Refresh-Antwort übernehmen, keine Rechte erweitern.
  const scopes = typeof token.scope === "string" ? token.scope.split(/\s+/).filter(Boolean) : aktuell.scopes;
  const dauer = Number(token.expires_in);
  const jetzt = Date.now();
  const satz = { ...aktuell, access_token: token.access_token,
    refresh_token: typeof token.refresh_token === "string" && token.refresh_token ? token.refresh_token : aktuell.refresh_token,
    expires_in: token.expires_in, earliest_refresh_at: token.earliest_refresh_at,
    expires_at: dauer > 0 && dauer <= 86400 * 365 ? new Date(jetzt + dauer * 1000).toISOString() : "",
    saved_at: new Date(jetzt).toISOString(), scopes,
    plan: aktuell.plan && (token.scope === undefined || Boolean(scopes?.includes(PLAN))) };
  const gespeichert = await speicher.sichern(satz);
  if (!gespeichert.ok) return gespeichert;
  return satz.plan ? { ok: true, konto: satz } : { ok: false, code: "berechtigung-fehlt" };
}

function zugriff(speicher, konto, transport, signal, nach401) {
  const fehlt = { ok: false, code: "berechtigung-fehlt" };
  if (!konto.refresh_token) return nach401 ? fehlt : { ok: true, konto };
  if (!speicher) return fehlt;
  const id = schluessel(konto.client_id, konto.subject);
  if (!laufend.has(speicher)) laufend.set(speicher, new Map());
  const map = laufend.get(speicher);
  if (map.has(id)) return map.get(id);
  const jetzt = Date.now();
  const ablauf = zeitpunkt(konto.expires_at);
  if (!nach401 && (ablauf > jetzt + 60000 || (ablauf > jetzt && zeitpunkt(konto.earliest_refresh_at) > jetzt))) {
    return { ok: true, konto };
  }
  const tausch = rotieren(speicher, konto, transport, signal)
    .catch(() => ({ ok: false, code: "konto-fehler" }))
    .finally(() => map.delete(id));
  map.set(id, tausch);
  return tausch;
}

module.exports = { zugriff, warteAufRotation };