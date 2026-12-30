"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const web = path.join(__dirname, "../modules/it-systemintegration/web");
const api = require("../modules/it-systemintegration/web/js/lf5-abfrage.js");

const ids = (zeilen) => zeilen.map((z) => z.id);

test("Die Abfrage filtert die mitgelieferten Übungszeilen wirklich", () => {
  assert.equal(api.ZEILEN.length, 8);
  assert.deepEqual(ids(api.abfrage({})), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(ids(api.abfrage({ bedingungen: [{ feld: "abteilung", op: "=", wert: "Lager" }, { feld: "status", op: "=", wert: "defekt" }] })), [2]);
  assert.deepEqual(ids(api.abfrage({ bedingungen: [{ feld: "status", op: "=", wert: "aktiv" }, { feld: "ram", op: ">=", wert: "16" }] })), [3, 5]);
  assert.deepEqual(ids(api.abfrage({ bedingungen: [{ feld: "baujahr", op: "<", wert: 2018 }] })), [2, 7]);
  assert.deepEqual(ids(api.abfrage({ bedingungen: [{ feld: "status", op: "!=", wert: "aktiv" }] })), [2, 6, 7]);
  assert.deepEqual(api.abfrage({ bedingungen: [{ feld: "abteilung", op: "=", wert: "Keller" }] }), []);
});

test("Sortierung und Spaltenauswahl arbeiten auf denselben Zeilen", () => {
  const z = api.abfrage({ bedingungen: [{ feld: "abteilung", op: "=", wert: "Technik" }], sortierung: { feld: "ram", absteigend: true }, spalten: ["id", "ram"] });
  assert.deepEqual(z, [{ id: 5, ram: 32 }, { id: 6, ram: 16 }, { id: 8, ram: 8 }]);
});

test("Ungültige Eingaben werden abgelehnt und Übungszeilen bleiben unverändert", () => {
  assert.throws(() => api.abfrage({ bedingungen: [{ feld: "passwort", op: "=", wert: "x" }] }), /Unbekanntes Feld/);
  assert.throws(() => api.abfrage({ bedingungen: [{ feld: "status", op: ">", wert: "aktiv" }] }), /nur = und !=/);
  assert.throws(() => api.abfrage({ bedingungen: [{ feld: "ram", op: ">", wert: "viel" }] }), /ganze Zahl/);
  assert.equal(Object.isFrozen(api.ZEILEN), true);
  assert.equal(Object.isFrozen(api.ZEILEN[0]), true);
});

test("Die Aufgabenprüfung vergleicht Treffermengen, nicht Schreibweisen", () => {
  assert.equal(api.pruefeAufgabe("a1", { bedingungen: [{ feld: "status", op: "=", wert: "defekt" }, { feld: "abteilung", op: "=", wert: "Lager" }] }), true);
  assert.equal(api.pruefeAufgabe("a2", { bedingungen: [{ feld: "status", op: "=", wert: "aktiv" }, { feld: "ram", op: ">", wert: 8 }] }), true);
  assert.equal(api.pruefeAufgabe("a3", { bedingungen: [{ feld: "baujahr", op: "<=", wert: 2018 }] }), false);
  assert.equal(api.pruefeAufgabe("a1", { bedingungen: [] }), false);
});

test("Die Leseschreibweise wird nur erzeugt und enthält keine Verbindung", () => {
  assert.equal(api.alsText({ bedingungen: [{ feld: "ram", op: ">=", wert: "16" }], sortierung: { feld: "baujahr" } }), "SELECT * FROM geraete WHERE ram >= 16 ORDER BY baujahr ASC;");
  const quelle = fs.readFileSync(path.join(web, "js", "lf5-abfrage.js"), "utf8");
  assert.doesNotMatch(quelle, /fetch\(|XMLHttpRequest|WebSocket|require\(/);
});

test("Fortschritt zählt gelöste Aufgaben und Abschluss", () => {
  assert.equal(api.progress({}), 0);
  assert.equal(api.progress({ geloest: { a1: true, a2: true, a3: true }, finish: true }), 4);
  assert.equal(api.barWidth({ geloest: { a1: true } }), 25);
});

test("Katalog und Seite passen zusammen, Lernfeld 5 bleibt im Aufbau", () => {
  const sandbox = {};
  new Function("window", fs.readFileSync(path.join(web, "js", "module-daten.js"), "utf8"))(sandbox);
  const lf5 = sandbox.MODULE_DATEN.flatMap((j) => j.module).find((m) => m.id === "lf5");
  assert.equal(lf5.abdeckung, "inhaltlich");
  const eintrag = lf5.unterthemen.filter((u) => u.id === "lf5-abfrage");
  assert.equal(eintrag.length, 1);
  assert.equal(eintrag[0].datei, "module/lf5-abfrage.html");
  const html = fs.readFileSync(path.join(web, "module", "lf5-abfrage.html"), "utf8");
  assert.match(html, /data-page="lf5-abfrage"/);
  assert.match(html, /\.\.\/js\/lf5-abfrage\.js/);
  assert.match(html, /id="questions"/);
});
