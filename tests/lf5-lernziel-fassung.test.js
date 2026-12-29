"use strict";
/* LF5: Fassung 2 für neue Versuche. Altstände mit Antworten oder Sperre bleiben bei Fassung 1. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const JS = path.join(__dirname, "..", "modules", "it-systemintegration", "web", "js");
const KEY = "it-ausbildung.lf5-lernziel.v1";

function api() {
  const ctx = {};
  vm.runInNewContext(fs.readFileSync(path.join(JS, "lf5-lernziel.js"), "utf8"), ctx);
  vm.runInNewContext(fs.readFileSync(path.join(JS, "lf5-lernziel-rest.js"), "utf8"), ctx);
  return ctx.LF5_LERNZIEL;
}

function zeichnen(roh) {
  const store = {};
  if (roh !== null) store[KEY] = roh;
  const kids = [];
  function knoten() {
    return {
      hidden: true, value: "", className: "", children: [], _text: "",
      attrs: {},
      setAttribute(name, wert) { this.attrs[name] = wert; },
      getAttribute(name) { return this.attrs[name]; },
      set textContent(wert) { this._text = wert; if (wert === "") this.children = []; },
      get textContent() { return this._text || ""; },
      appendChild(kind) { this.children.push(kind); kids.push(kind); },
      addEventListener() {}, querySelectorAll() { return []; }, focus() {}
    };
  }
  const fest = {};
  const doc = {
    getElementById(id) { if (!fest[id]) fest[id] = knoten(); return fest[id]; },
    createElement: knoten,
    createTextNode(text) { return { textContent: text }; }
  };
  const listeners = {};
  const ctx = {
    document: doc,
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; }
    },
    addEventListener(typ, fn) { listeners[typ] = fn; },
    TextEncoder, crypto: globalThis.crypto
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(JS, "lf5-lernziel.js"), "utf8"), ctx);
  vm.runInContext(fs.readFileSync(path.join(JS, "lf5-lernziel-rest.js"), "utf8"), ctx);
  const legend = fest["lernziel-fragen"].children.map((feld) => feld.children[0].textContent);
  return { fest, store, listeners, legend };
}

test("Alte Fragen bleiben lesbar, neue Fragen sind ein anderer Satz", () => {
  const a = api();
  assert.equal(a.FASSUNG, 2);
  assert.equal(a.FRAGEN.length, 24);
  assert.equal(a.FRAGEN_V1.length, 24);
  assert.match(a.FRAGEN_V1[0].text, /Anweisung/);
  assert.match(a.FRAGEN_V1[0].optionen[1], /Zeige die Zahl/);
  assert.doesNotMatch(a.FRAGEN[0].text, /Zeige die Zahl/);
  assert.notEqual(a.FRAGEN[0].text, a.FRAGEN_V1[0].text);
});

test("Altversuch mit einer Antwort zeigt die alte Druckerfrage nicht", () => {
  const gezeichnet = zeichnen(JSON.stringify({ answers: { 0: "b" }, finish: false }));
  assert.equal(gezeichnet.fest["lernziel-form"].getAttribute("data-fassung"), "1");
  assert.match(gezeichnet.legend[0], /Anweisung/);
  assert.equal(gezeichnet.fest["alter-versuch"].hidden, false);
});

test("Gesperrter Altstand bleibt bei den alten Fragen und zählt zentral nicht als Fassung 2", () => {
  const a = api();
  const answers = Object.fromEntries(a.FRAGEN_V1.map((f, i) => [i, f.richtig]));
  const gezeichnet = zeichnen(JSON.stringify({ answers, finish: true }));
  assert.match(gezeichnet.legend[0], /Anweisung/);
  assert.match(gezeichnet.fest["lernziel-status"].textContent, /^Bestanden/);
  const ctx = { localStorage: { getItem: () => JSON.stringify({ answers, finish: true }) } };
  vm.runInNewContext(fs.readFileSync(path.join(JS, "fortschritt.js"), "utf8"), ctx);
  assert.equal(ctx.LERNFORTSCHRITT.abgeschlossen("lf5-lernziel"), false);
  const neu = { localStorage: { getItem: () => JSON.stringify({ answers, finish: true, fassung: 2 }) } };
  vm.runInNewContext(fs.readFileSync(path.join(JS, "fortschritt.js"), "utf8"), neu);
  assert.equal(neu.LERNFORTSCHRITT.abgeschlossen("lf5-lernziel"), true);
});

test("Leerer Stand und Cache-Rückkehr starten mit Fassung 2", () => {
  const leer = zeichnen(null);
  assert.equal(leer.fest["lernziel-form"].getAttribute("data-fassung"), "2");
  assert.match(leer.legend[0], /Bitte warten/);
  assert.equal(leer.fest["alter-versuch"].hidden, true);
  leer.store[KEY] = JSON.stringify({ answers: { 0: "b" }, finish: false });
  leer.listeners.pageshow({ persisted: true });
  const nachCache = leer.fest["lernziel-fragen"].children.map((feld) => feld.children[0].textContent);
  assert.match(nachCache[0], /Anweisung/);
});
