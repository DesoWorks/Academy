"use strict";

/* Minimale Tutor-Anfrage. Wird erst nach gültiger Anmeldung gesendet.
   store bleibt false. Kein backend-api, kein zweiter Abrechnungsweg. */

const { idsAusAntwort, waehlen } = require("./modelle");
const { messwerte } = require("./nutzung");
const { fehlerEinordnen } = require("./fehler");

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
      ({ modell, nutzung } = messwerte(ereignis.response));
    }
    if (ereignis.type === "response.failed") {
      fehler = fehlerEinordnen({ status: 400, body: ereignis.response }).code;
    }
  }
  return { ausgabe, abgeschlossen, fehler, modell, nutzung };
}

function nutzungAus(usage) {
  return messwerte({ usage }).nutzung;
}

async function senden(konto, transport, wahl, { signal, frage } = {}) {
  signal?.throwIfAborted();
  const bereit = vorbereiten(konto);
  if (!bereit.ok) return bereit;
  if (frage !== undefined) {
    const text = typeof frage === "string" && frage.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 400);
    if (!text) return { ok: false, code: "leer", gesendet: false };
    bereit.anfrage.input[0].content = text;
  }
  if (typeof transport !== "function") return { ok: false, code: "live-gesperrt", gesendet: false };
  const katalog = await transport({
    signal,
    url: MODELLE,
    method: "GET",
    headers: { authorization: "Bearer " + konto.access_token, accept: "application/json" }
  });
  signal?.throwIfAborted();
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
    signal,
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
  signal?.throwIfAborted();
  if (!antwort || antwort.status !== 200) {
    return { ok: false, code: fehlerEinordnen(antwort).code, status: antwort && antwort.status, gesendet: true };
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
