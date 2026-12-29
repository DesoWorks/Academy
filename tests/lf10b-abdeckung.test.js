"use strict";

/* LF10b Abdeckung: Fassung 2 der Lernzielkontrolle (k34 bis k51) schließt Lernziele ohne eigene Transferfrage.
 * Prüft Altstände (Fassung 1), neue Versuche (Fassung 2), den zentralen Schlüssel in fortschritt.js,
 * Antwortlängen der neuen Fragen und die ergänzte Theorie der Anforderungslektion.
 * Nachweis je Lernziel: D:\Desoworks\01_Kurzzeitgedaechtnis\Crew\Jarvis\LF10b-FERTIG.md */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const web = path.join(__dirname, "../modules/it-systemintegration/web");
const K = require("../modules/it-systemintegration/web/js/lf10b-kontrolle.js");
const seite = (id) => fs.readFileSync(path.join(web, "module", id + ".html"), "utf8");

/* Lernziel je neuer Frage: Lektion und Nummer des Ziels unter „Was du lernst“. */
const NEU = {
  k34: ["lf10b-dienst", 3], k35: ["lf10b-anforderung", 1], k36: ["lf10b-rechte", 4], k37: ["lf10b-skript", 1],
  k38: ["lf10b-skript", 3], k39: ["lf10b-ueberwachung", 1], k40: ["lf10b-ueberwachung", 3], k41: ["lf10b-sicherung", 2],
  k42: ["lf10b-verzeichnis", 4], k43: ["lf10b-verzeichnis", 5], k44: ["lf10b-fernwartung", 3], k45: ["lf10b-fernwartung", 4],
  k46: ["lf10b-haertung", 2], k47: ["lf10b-virtualisierung", 1], k48: ["lf10b-virtualisierung", 4], k49: ["lf10b-virtualisierung", 5],
  k50: ["lf10b-shell", 1], k51: ["lf10b-shell", 3]
};

function fortschritt() {
  const store = {};
  const ctx = { localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
    addEventListener() {}, dispatchEvent() {}, CustomEvent: function () {} };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(web, "js", "module-daten.js"), "utf8"), ctx);
  vm.runInNewContext(fs.readFileSync(path.join(web, "js", "fortschritt.js"), "utf8"), ctx);
  return { store, L: ctx.LERNFORTSCHRITT };
}
const richtig = (liste) => Object.fromEntries(liste.map((q) => [q.id, q.richtig]));

test("Fassung 1 bleibt k1 bis k33 unverändert, Fassung 2 ergänzt genau k34 bis k51 mit Lernzielbezug", () => {
  assert.equal(K.FASSUNG, 2);
  assert.deepEqual(K.FRAGEN_FASSUNG_1.map((q) => q.id), Array.from({ length: 33 }, (_, i) => "k" + (i + 1)));
  assert.deepEqual(K.FRAGEN.slice(33).map((q) => q.id), Object.keys(NEU));
  for (const q of K.FRAGEN.slice(33)) {
    const [quelle, ziel] = NEU[q.id];
    assert.equal(q.quelle, quelle, q.id);
    const start = seite(quelle).match(/<section id="start"[\s\S]*?<\/section>/)[0];
    assert.ok((start.match(/<li>/g) || []).length >= ziel, q.id + " verweist auf vorhandenes Ziel " + ziel);
    assert.equal(q.optionen.length, 3, q.id);
  }
});

test("Neue Fragen: richtige Antwort ist nie eindeutig die kürzeste", () => {
  for (const q of K.FRAGEN.slice(33)) {
    const r = q.optionen.find((o) => o.id === q.richtig).text.length;
    const andere = q.optionen.filter((o) => o.id !== q.richtig).map((o) => o.text.length);
    assert.ok(andere.some((n) => n <= r), q.id + " richtige Antwort eindeutig kürzeste");
  }
});

test("Altstand ohne Fassung behält Bewertung und Abschluss nach 33er-Schlüssel", () => {
  const alt = richtig(K.FRAGEN_FASSUNG_1);
  assert.equal(K.fassungVon({ answers: alt, finish: true }), 1);
  assert.equal(K.fassungVon({ answers: { k1: "unauffaellig" }, finish: false }), 1);
  assert.equal(K.bestanden({ answers: alt, finish: true }), true);
  assert.equal(K.normalize({ answers: alt, finish: true }).fassung, 1);
  const { store, L } = fortschritt();
  store[K.KEY] = JSON.stringify({ answers: alt, finish: true });
  assert.equal(L.abgeschlossen("lf10b-kontrolle"), true, "alter bestandener Versuch bleibt abgeschlossen");
  store[K.KEY] = JSON.stringify({ answers: { ...alt, k5: "offen" }, finish: true });
  assert.equal(L.abgeschlossen("lf10b-kontrolle"), false, "alter nicht bestandener Versuch wird nicht nachträglich bestanden");
});

test("Neuer Versuch ist Fassung 2 und zählt nur mit allen 51 Antworten, lokal und zentral", () => {
  assert.equal(K.fassungVon(null), 2);
  assert.equal(K.fassungVon({}), 2);
  const alle = richtig(K.FRAGEN), alt = richtig(K.FRAGEN_FASSUNG_1);
  assert.equal(K.bestanden({ fassung: 2, answers: alle, finish: true }), true);
  assert.equal(K.bestanden({ fassung: 2, answers: alt, finish: true }), false, "nur alte Antworten reichen in Fassung 2 nicht");
  assert.equal(K.evaluate(alle, 2).anzahl, 51);
  const { store, L } = fortschritt();
  store[K.KEY] = JSON.stringify({ fassung: 2, answers: alle, finish: true });
  assert.equal(L.abgeschlossen("lf10b-kontrolle"), true);
  store[K.KEY] = JSON.stringify({ fassung: 2, answers: alt, finish: true });
  assert.equal(L.abgeschlossen("lf10b-kontrolle"), false);
  for (const q of K.FRAGEN.slice(33)) {
    store[K.KEY] = JSON.stringify({ fassung: 2, answers: { ...alle, [q.id]: q.optionen.find((o) => o.id !== q.richtig).id }, finish: true });
    assert.equal(L.abgeschlossen("lf10b-kontrolle"), false, q.id + " im zentralen Schlüssel");
  }
});

test("Kontrollseite zeigt die Fassung im Kopf, Anforderungslektion erklärt Was statt Wie", () => {
  const ctrl = seite("lf10b-kontrolle");
  assert.match(ctrl, /id="kopf-dauer"/);
  assert.doesNotMatch(ctrl, /Alle 33 Antworten/);
  const theorie = seite("lf10b-anforderung").match(/<section id="theorie"[\s\S]*?<\/section>/)[0];
  assert.match(theorie, /was ein System leisten soll, nicht wie es gebaut wird/);
});
