"use strict";
/* LF2 Vertrag und Quellenwahl. Prüft nur die ergänzten Übungen und die unveränderten Altfragen. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");

const web = path.join(__dirname, "..", "modules", "it-systemintegration", "web");

function load(file, name) {
  const ctx = {};
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(web, "js", file), "utf8"), ctx);
  return ctx[name];
}

test("Beschaffung: q1 bis q6 unverändert, Vertrag als eigene Fassung 1", () => {
  const api = load("lf2-beschaffung.js", "LF2_BESCHAFFUNG");
  assert.deepEqual(JSON.parse(JSON.stringify(api.QUESTIONS.map((q) => q.id))), ["q1", "q2", "q3", "q4", "q5", "q6"]);
  assert.deepEqual(JSON.parse(JSON.stringify(api.QUESTIONS.map((q) => q.correct))), ["ablegen", "abgleich", "mittwoch", "fehlt", "sachlich", "melden"]);
  assert.equal(api.FASSUNG_VERTRAG, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(api.VERTRAG.map((q) => q.id))), ["v1", "v2"]);
  assert.equal(api.evaluateVertrag({ v1: "vertrag", v2: "abweichend" }).allCorrect, true);
  assert.equal(api.evaluateVertrag({ v1: "geaendert", v2: "passend" }).correct, 0);
  const alt = api.evaluate({ q1: "ablegen", q2: "abgleich", q3: "mittwoch", q4: "fehlt", q5: "sachlich", q6: "melden" });
  assert.equal(alt.allCorrect, true);
  assert.equal(alt.correct, 6);
});

test("Beschaffung: Seite übt Angebot, Annahme und abweichende Bestätigung", () => {
  const html = fs.readFileSync(path.join(web, "module", "lf2-beschaffung.html"), "utf8");
  assert.match(html, /AN-ÜBUNG-014/);
  assert.match(html, /abweichende Bestätigung/);
  assert.match(html, /id="vertrag-fragen"/);
  assert.match(html, /keine Rechtsauskunft/);
});

test("Technische Daten: q1 bis q4 unverändert, Quellenwahl als eigene Fassung 1", () => {
  const api = load("lf2-technische-daten.js", "LF2_TECHNISCHE_DATEN");
  assert.deepEqual(JSON.parse(JSON.stringify(api.QUESTIONS.map((q) => [q.id, q.correct]))), [
    ["q1", "erweiterbar"], ["q2", "brisa"], ["q3", "typisch"], ["q4", "einsenden"]
  ]);
  assert.equal(api.FASSUNG_QUELLEN, 2);
  assert.deepEqual(JSON.parse(JSON.stringify(api.QUELLEN.map((q) => q.id))), ["s0", "s0b", "s1", "s2"]);
  assert.equal(api.evaluateQuellen({ s0: "modell", s0b: "video", s1: "hersteller", s2: "unzureichend" }).allCorrect, true);
  assert.equal(api.evaluateQuellen({ s0: "symptom", s0b: "garantie", s1: "forum", s2: "widerspruch" }).correct, 0);
});

test("Technische Daten: Seite enthält den Such- und Vergleichsschritt", () => {
  const html = fs.readFileSync(path.join(web, "module", "lf2-technische-daten.html"), "utf8");
  assert.match(html, /Brisa M5 video outputs/);
  assert.match(html, /Quelle H/);
  assert.match(html, /Quelle K/);
  assert.match(html, /kein nachgewiesener Widerspruch|Keine Anschlusszahl|keine Anschlusszahl/i);
  assert.match(html, /id="quellen-fragen"/);
});
