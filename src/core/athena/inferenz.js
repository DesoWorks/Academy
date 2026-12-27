"use strict";

/* Minimale Tutor-Anfrage. Wird erst nach gültiger Anmeldung gesendet.
   store bleibt false. Kein backend-api, kein zweiter Abrechnungsweg. */

const ENDPUNKT = "https://api.openai.com/v1/responses";
const MODELLE = "https://api.openai.com/v1/models";
const FRAGE = "Erkläre in zwei Sätzen, was ein Subnetz ist. Das ist eine Übungsfrage im Lernmodus, keine Prüfung und keine Musterlösung.";

function vorbereiten(konto) {
  if (!konto || !konto.plan || !konto.access_token) {
    return { ok: false, code: "berechtigung-fehlt", gesendet: false };
  }
  return {
    ok: true,
    gesendet: false,
    anfrage: {
      url: ENDPUNKT,
      model: "",
      input: [{ role: "user", content: FRAGE }],
      store: false,
      stream: true
    }
  };
}

function modellWaehlen(body) {
  const liste = body && (body.models || body.data) || [];
  const sichtbar = liste.find((eintrag) => eintrag && eintrag.visibility === "list" && (eintrag.slug || eintrag.id));
  if (!sichtbar) return "";
  return sichtbar.slug || sichtbar.id;
}

function textAusStrom(body) {
  const text = typeof body === "string" ? body : "";
  let ausgabe = "";
  let abgeschlossen = false;
  let fehler = "";
  for (const zeile of text.split(/\r?\n/)) {
    if (!zeile.startsWith("data:")) continue;
    const daten = zeile.slice(5).trim();
    if (!daten || daten === "[DONE]") continue;
    let ereignis;
    try { ereignis = JSON.parse(daten); } catch { continue; }
    if (ereignis.type === "response.output_text.delta" && typeof ereignis.delta === "string") ausgabe += ereignis.delta;
    if (ereignis.type === "response.completed") abgeschlossen = true;
    if (ereignis.type === "response.failed") {
      fehler = ereignis.response && ereignis.response.error && ereignis.response.error.code || "anbieter";
    }
  }
  return { ausgabe, abgeschlossen, fehler };
}

async function senden(konto, transport) {
  const bereit = vorbereiten(konto);
  if (!bereit.ok) return bereit;
  if (typeof transport !== "function") return { ok: false, code: "live-gesperrt", gesendet: false };
  const katalog = await transport({
    url: MODELLE,
    method: "GET",
    headers: { authorization: "Bearer " + konto.access_token, accept: "application/json" }
  });
  if (!katalog || katalog.status !== 200) {
    return { ok: false, code: "katalog-fehlt", status: katalog && katalog.status, gesendet: false };
  }
  const model = modellWaehlen(katalog.body);
  if (!model) return { ok: false, code: "katalog-leer", gesendet: false };
  const body = {
    model,
    input: bereit.anfrage.input,
    store: false,
    stream: true
  };
  if (body.store !== false || body.stream !== true) return { ok: false, code: "anfrage-ungueltig", gesendet: false };
  const antwort = await transport({
    url: ENDPUNKT,
    method: "POST",
    headers: {
      authorization: "Bearer " + konto.access_token,
      "content-type": "application/json",
      accept: "text/event-stream"
    },
    body: JSON.stringify(body),
    grenze: 2000000
  });
  if (!antwort || antwort.status !== 200) {
    return { ok: false, code: "anbieter", status: antwort && antwort.status, body: antwort && antwort.body, gesendet: true };
  }
  const strom = textAusStrom(antwort.body);
  if (strom.fehler) return { ok: false, code: strom.fehler, gesendet: true };
  if (!strom.abgeschlossen || !strom.ausgabe.trim()) return { ok: false, code: "strom-unvollstaendig", gesendet: true };
  return { ok: true, text: strom.ausgabe.trim(), model, store: false, test: false };
}

module.exports = { ENDPUNKT, MODELLE, FRAGE, vorbereiten, modellWaehlen, senden };
