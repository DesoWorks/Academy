"use strict";
// Quelltextprüfungen für HARMONY FINAL POLISH (H14-01, -02, -03, -08 bis -10).
// Sie beweisen Struktur und Selektoren, nicht das Laufzeitbild in Electron.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const web = path.join(__dirname, "..", "modules", "it-systemintegration", "web");
const read = (...teile) => fs.readFileSync(path.join(web, ...teile), "utf8");

test("H14-08: Zurück nach oben ermittelt den scrollenden Container und fährt ihn", () => {
  const nav = read("js", "navigation.js");
  assert.match(nav, /function scroller\(\)/);
  assert.match(nav, /document\.scrollingElement/);
  assert.match(nav, /fahrBehaelter/);
  assert.match(nav, /addEventListener\("scroll", pruefen, \{ passive: true, capture: true \}\)/);
});

test("H14-08: Fokus wandert erst nach der Fahrt, reduzierte Bewegung springt weiter hart", () => {
  const nav = read("js", "navigation.js");
  const schritt = nav.slice(nav.indexOf("function fahreNachOben"), nav.indexOf("function pruefen"));
  assert.ok(schritt.indexOf("fokusNachOben()") > schritt.indexOf("setY(0)"));
  assert.match(nav, /if \(ruhigScroll\) \{ setY\(0\);/);
  assert.match(nav, /prefers-reduced-motion: reduce/);
  assert.match(nav, /ruhige-ansicht/);
});

test("H14-09: Fade bleibt auch bei reduzierter Bewegung als reines Deckkraft-Fading", () => {
  const css = read("css", "nav-b.css");
  assert.match(css, /body\.hat-nach-oben \.nach-oben\.sichtbar \{ transition: opacity 0\.2s ease, visibility 0s !important; \}/);
  assert.match(css, /html\.ruhige-ansicht body\.hat-nach-oben \.nach-oben/);
  const nav = read("js", "navigation.js");
  assert.equal(nav.includes("if (ruhigAktiv()) { knopf.hidden = true; return; }"), false);
});

test("H14-10: Ring hängt am echten Scrollwert und wird nicht animiert neu gezeichnet", () => {
  const nav = read("js", "navigation.js");
  assert.match(nav, /s\.scrollHeight - s\.clientHeight/);
  assert.match(nav, /ringSetzen\(y\)/);
});

test("H14-01: geplante Werkstätten sind neutral, verfügbare Kacheln bleiben unverändert", () => {
  const css = read("css", "nav-b.css");
  assert.match(css, /\.thema-kachel\.werkzeug-geplant \{[^}]*--farbe-geplant-flaeche/);
  assert.match(css, /\.thema-kachel \{[^}]*background: var\(--farbe-akzent/);
  const js = read("js", "bereich-seite.js");
  assert.match(js, /el\("div", "thema-kachel werkzeug-kachel werkzeug-geplant"\)/);
});

test("H14-02: alle geplanten Werkstätten haben ein Piktogramm", () => {
  const js = read("js", "bereich-seite.js");
  for (const id of ["ipv6-erweiterung", "mac-labor", "switch-labor", "router-labor", "osi-labor", "programmierwerkstatt"]) {
    assert.match(js, new RegExp('"' + id + '": \'<'), id);
  }
});

test("H14-03: Fehlerfarbe im dunklen Thema ist nicht der Akzent", () => {
  const tokens = fs.readFileSync(path.join(__dirname, "..", "src", "renderer", "design-tokens.css"), "utf8");
  assert.equal(tokens.includes("--farbe-fehler: var(--dw-accent-hover)"), false);
  assert.match(tokens, /--farbe-fehler: var\(--dw-grade-bad-border\)/);
  const css = read("css", "harmony-feedback.css");
  assert.match(css, /#questions \.opt\[data-feedback-state\]:focus-within/);
  assert.equal(css.includes("nicht ausgewählt"), false);
});
