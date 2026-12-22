"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const JS = path.join(__dirname, "..", "modules", "it-systemintegration", "web", "js");
const lies = (name) => fs.readFileSync(path.join(JS, name), "utf8");

test("Q1: Feldzähler wird bei Fortschrittsänderung und Seiten-Cache nachgeführt", () => {
  const src = lies("startseite.js");
  assert.match(src, /function aktualisiereFeldzaehler\(/);
  assert.match(src, /addEventListener\("lernfortschritt-geaendert", aktualisiereFeldzaehler\)/);
  assert.match(src, /addEventListener\("pageshow"[\s\S]{0,120}event\.persisted[\s\S]{0,80}aktualisiereFeldzaehler\(\)/);
  assert.match(src, /querySelectorAll\("details\.overview-field\[data-field-id\]"\)/);
  assert.match(src, /UEBERSICHT_STATUS\.feldzeile\(field, completionCount\(allLessons\(field\), field\)\)/);
  assert.match(src, /\.overview-field-count/);
});

test("Q1: aria-label der Feldzeile wird mit dem sichtbaren Zähler nachgeführt", () => {
  const src = lies("startseite.js");
  const start = src.indexOf("function aktualisiereFeldzaehler(");
  const ende = src.indexOf('addEventListener("lernfortschritt-geaendert"', start);
  const body = src.slice(start, ende);
  assert.match(body, /count\.closest\("summary"\)/);
  assert.match(body, /summary\.dataset\.baseLabel = summary\.textContent\.trim\(\)/);
  assert.match(body, /summary\.setAttribute\("aria-label", summary\.dataset\.baseLabel \+ \(details\.open/);
});

test("Q1: Haken-Aktualisierung und Fortschritts-IDs in navigation.js bleiben erhalten", () => {
  const nav = lies("navigation.js");
  assert.match(nav, /a\[data-progress-id\]/);
  assert.match(nav, /addEventListener\("lernfortschritt-geaendert", stand\)/);
  assert.match(nav, /event\.persisted\) stand\(\)/);
});

test("Q3: Back-to-Top fokussiert #hauptinhalt oder main#main mit tabindex", () => {
  const nav = lies("navigation.js");
  assert.match(nav, /getElementById\("hauptinhalt"\) \|\| document\.querySelector\("main#main\[tabindex\]"\)/);
  assert.match(nav, /main\[tabindex='-1'\]/);
  assert.match(nav, /haupt\.focus\(\{ preventScroll: true \}\)/);
  assert.match(nav, /Math\.max\(500, window\.innerHeight \* 0\.8\)/);
  assert.match(nav, /prefers-reduced-motion: reduce/);
});
