"use strict";

/* Minimale Tutor-Anfrage. Wird erst nach gültiger Anmeldung gesendet.
   store bleibt false. Kein backend-api, kein zweiter Abrechnungsweg. */

const { idsAusAntwort, waehlen } = require("./modelle");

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
  return idsAusAntwort(body);
}

function textAusStrom(body) {
  const text = typeof body === "string" ? body : "";
  let ausgabe = "";
  let abgeschlossen = false;
  let fehler = "";
  let modell = "";
  let nutzung = null;
  for (const zeile of text.split(/\r?\n/)) {
    if (!zeile.startsWith("data:")) continue;
    const daten = zeile.slice(5).trim();
    if (!daten || daten === "[DONE]") continue;
    let ereignis;
    try { ereignis = JSON.parse(daten); } catch { continue; }
    if (ereignis.type === "response.output_text.delta" && typeof ereignis.delta === "string") ausgabe += ereignis.delta;
    if (ereignis.type === "response.completed") abgeschlossen = true;
    if (ereignis.type === "response.completed" && ereignis.response) {
      if (typeof ereignis.response.model === "string") modell = ereignis.response.model;
      nutzung = nutzungAus(ereignis.response.usage);
    }
    if (ereignis.type === "response.failed") {
      fehler = ereignis.response && ereignis.response.error && ereignis.response.error.code || "anbieter";
    }
  }
  return { ausgabe, abgeschlossen, fehler, modell, nutzung };
}

function nutzungAus(usage) {
  if (!usage || typeof usage !== "object") return null;
  const erg = { quelle: "antwort", plan: false };
  for (const feld of ["input_tokens", "output_tokens", "total_tokens"]) {
    if (typeof usage[feld] === "number") erg[feld] = usage[feld];
  }
  const details = usage.output_tokens_details;
  if (details && typeof details.reasoning_tokens === "number") erg.reasoning_tokens = details.reasoning_tokens;
  return Object.keys(erg).length > 2 ? erg : null;
}

async function senden(konto, transport, wahl) {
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
  if (!model.length) return { ok: false, code: "katalog-leer", gesendet: false };
  const entscheidung = waehlen(wahl, model);
  if (!entscheidung.ok) return entscheidung;
  const body = {
    model: entscheidung.model,
    input: bereit.anfrage.input,
    store: false,
    stream: true
  };
  if (entscheidung.effort) body.reasoning = { effort: entscheidung.effort };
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
  const tatsaechlich = strom.modell || "";
  return {
    ok: true,
    text: strom.ausgabe.trim(),
    model: entscheidung.model,
    angefordert: entscheidung.model,
    tatsaechlich,
    abweichung: Boolean(tatsaechlich) && tatsaechlich !== entscheidung.model,
    effort: entscheidung.effort,
    nutzung: strom.nutzung,
    store: false,
    test: false
  };
}

module.exports = { ENDPUNKT, MODELLE, FRAGE, vorbereiten, modellWaehlen, nutzungAus, senden };
