"use strict";

/* DEV.22: Startseite des FISI-Moduls und schwebende Schaltflächen. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.join(__dirname, "..");
const WEB = path.join(ROOT, "modules", "it-systemintegration", "web");
const lies = (...teile) => fs.readFileSync(path.join(...teile), "utf8");

/* Kleines Element mit dem, was configureDisclosure und makeProgress brauchen. */
function element(tag) {
  const kinder = [];
  const listener = {};
  let eigener = "";
  const el = {
    tagName: String(tag).toUpperCase(), className: "", dataset: {}, children: kinder, open: false,
    classList: { add() {} },
    setAttribute(key, value) { el[key] = String(value); },
    getAttribute(key) { return el[key]; },
    appendChild(child) { kinder.push(child); return child; },
    addEventListener(name, fn) { (listener[name] = listener[name] || []).push(fn); },
    feuere(name) { (listener[name] || []).forEach((fn) => fn()); }
  };
  Object.defineProperty(el, "textContent", {
    get() { return kinder.length ? kinder.map((k) => k.textContent || "").join("") : eigener; },
    set(wert) { eigener = String(wert); kinder.length = 0; }
  });
  return el;
}

function lade(gespeichert) {
  const speicher = new Map();
  if (gespeichert) for (const [k, v] of Object.entries(gespeichert)) speicher.set(k, v);
  const src = lies(WEB, "js", "startseite.js");
  const code = src.slice(src.indexOf("function erzeuge("), src.indexOf("function makeField("));
  const keyZeile = src.match(/var STORAGE_KEY = "[^"]+";/)[0];
  const abgeschlossen = new Set(["a"]);
  const kontext = {
    window: { LERNFORTSCHRITT: { abgeschlossen: (id) => abgeschlossen.has(id) } },
    document: { createElement: element },
    localStorage: {
      getItem: (k) => (speicher.has(k) ? speicher.get(k) : null),
      setItem: (k, v) => speicher.set(k, String(v))
    }
  };
  const fns = vm.runInNewContext(keyZeile + "\n" + code +
    "\n({ readState, configureDisclosure, completionCount, countableCount, makeProgress })", kontext);
  return { fns, speicher };
}

test("DEV.22: neuer Aufklappschlüssel v2, kein Default für Jahr 1, v1 wird nicht gelesen", () => {
  const src = lies(WEB, "js", "startseite.js");
  assert.match(src, /it-ausbildung\.uebersicht-aufklappzustand\.v2/);
  assert.equal(src.includes("it-ausbildung.uebersicht-aufklappzustand.v1"), false);
  assert.equal(src.includes("year.jahr === 1"), false);
  assert.match(src, /it-ausbildung\.uebersicht-letztes-lernfeld\.v1/, "Rückkehrschlüssel bleibt");
});

test("DEV.22: Jahr ohne gespeicherten Zustand startet geschlossen und speichert nichts", () => {
  const { fns, speicher } = lade({ "it-ausbildung.uebersicht-aufklappzustand.v1": JSON.stringify({ "year:1": true }) });
  const state = fns.readState();
  assert.deepEqual(JSON.parse(JSON.stringify(state)), {}, "alter v1-Zustand wird ignoriert");
  const details = element("details");
  const summary = element("summary");
  summary.textContent = "1. Ausbildungsjahr";
  fns.configureDisclosure(details, summary, state, "year:1", false, null);
  assert.equal(details.open, false);
  assert.equal(summary["aria-expanded"], "false");
  assert.equal(speicher.has("it-ausbildung.uebersicht-aufklappzustand.v2"), false, "Vorgabe wird nicht mitgespeichert");
  details.open = true;
  details.feuere("toggle");
  assert.deepEqual(JSON.parse(speicher.get("it-ausbildung.uebersicht-aufklappzustand.v2")), { "year:1": true }, "Nutzerwahl bleibt");
});

test("DEV.22: Rückkehr öffnet nur für diesen Aufbau und überschreibt den gespeicherten Zustand nicht", () => {
  const { fns, speicher } = lade({ "it-ausbildung.uebersicht-aufklappzustand.v2": JSON.stringify({ "year:2": true, "year:1": false }) });
  const state = fns.readState();
  const jahr1 = element("details"); const s1 = element("summary"); s1.textContent = "Jahr 1";
  const jahr2 = element("details"); const s2 = element("summary"); s2.textContent = "Jahr 2";
  fns.configureDisclosure(jahr1, s1, state, "year:1", false, true);
  fns.configureDisclosure(jahr2, s2, state, "year:2", false, false);
  assert.equal(jahr1.open, true, "Jahr des aktiven Lernfelds offen");
  assert.equal(jahr2.open, false, "anderes Jahr für die Rückkehr geschlossen");
  jahr1.feuere("toggle"); /* asynchrones toggle des programmatischen Öffnens */
  assert.deepEqual(JSON.parse(speicher.get("it-ausbildung.uebersicht-aufklappzustand.v2")), { "year:2": true, "year:1": false });
  jahr1.open = false;
  jahr1.feuere("toggle");
  assert.equal(JSON.parse(speicher.get("it-ausbildung.uebersicht-aufklappzustand.v2"))["year:1"], false);
});

test("DEV.22: Fortschrittsbalken nutzt dieselbe Zählung wie completionCount", () => {
  const { fns } = lade();
  const field = { id: "lf1", lernfeld: "LF 1", titel: "Test", status: "verfuegbar" };
  const lessons = [
    { id: "a", status: "verfuegbar", datei: "a.html" },
    { id: "b", status: "verfuegbar", datei: "b.html" },
    { id: "c", status: "verfuegbar", datei: "c.html", fortschritt: "isoliert" },
    { id: "d", status: "geplant" }
  ];
  assert.equal(fns.completionCount(lessons, field), 1);
  assert.equal(fns.countableCount(lessons, field), 2);
  const wrap = fns.makeProgress(field, 1, 2);
  const bar = wrap.children[0];
  assert.equal(bar.tagName, "PROGRESS");
  assert.equal(bar.max, 2);
  assert.equal(bar.value, 1);
  assert.match(bar["aria-label"], /1 von 2 Lektionen/);
  assert.equal(wrap.textContent, "1 von 2 Lektionen", "Stand steht auch als Text");
});

test("DEV.22: keine internen Statuswörter neu in der Übersicht", () => {
  const src = lies(WEB, "js", "startseite.js");
  for (const wort of ["Inhaltlich fertig", "Im Aufbau", "In Kürze"]) assert.equal(src.includes(wort), false, wort);
});

test("DEV.22: Eule und Back-to-top mit gleicher Form, 44 px und ohne Überlappung", () => {
  const shell = lies(ROOT, "src", "renderer", "shell.css");
  /* Eigene Regel des Wiederaufrufs (position: fixed), nicht die gemeinsame Knopfregel davor. */
  const anfang = shell.indexOf(".academy-tutor-ruf {\n  position: fixed");
  assert.ok(anfang > 0, "eigene Regel des Wiederaufrufs vorhanden");
  const ruf = shell.slice(anfang, shell.indexOf("}", anfang));
  assert.match(ruf, /width: 2\.9rem/);
  assert.match(ruf, /min-width: 44px/);
  assert.match(ruf, /min-height: 44px/);
  assert.match(ruf, /bottom: calc\(max\(0\.9rem, env\(safe-area-inset-bottom\)\) \+ 4\.1rem\)/);
  assert.equal(/#[0-9a-f]{3,8}\b/i.test(ruf), false, "keine festen Farben");
  const nav = lies(WEB, "css", "nav-b.css");
  assert.match(nav, /\.nach-oben \{[\s\S]*?bottom: max\(0\.9rem, env\(safe-area-inset-bottom\)\);[\s\S]*?height: 2\.9rem;/);
});

test("DEV.22: Tutor-Statuszeilen brechen um, Shell-CSS ohne verirrte Klammer", () => {
  const shell = lies(ROOT, "src", "renderer", "shell.css");
  const block = shell.slice(shell.indexOf(".academy-tutor-hinweis,"), shell.indexOf(".academy-tutor-hinweis { font-weight"));
  assert.equal(block.includes("nowrap"), false);
  assert.equal(block.includes("ellipsis"), false);
  let tiefe = 0;
  const ohneKommentare = shell.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const zeichen of ohneKommentare) {
    if (zeichen === "{") tiefe += 1;
    if (zeichen === "}") tiefe -= 1;
    assert.ok(tiefe >= 0, "schließende Klammer ohne Regel");
  }
  assert.equal(tiefe, 0);
});
