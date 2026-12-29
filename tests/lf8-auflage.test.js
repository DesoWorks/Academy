"use strict";
/* LF8 K6/K7: Übergang zur namenlosen Übersicht und Kontrollwerte nur für unveränderte Beispieldaten. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const web = path.join(__dirname, "..", "modules", "it-systemintegration", "web");

test("K6: Übersicht braucht keinen Namen und liest die Ursprungstabelle nicht automatisch", () => {
  const js = fs.readFileSync(path.join(web, "js", "lf8-aufbereiten.js"), "utf8");
  assert.match(js, /tag, schicht und personen/);
  assert.match(js, /Namen werden dafür nicht gebraucht/);
  assert.match(js, /nicht automatisch eingelesen/);
  assert.match(js, /keine pauschale Erlaubnis, Namen weiterzugeben/);
});

test("K7: Kontrollwerte gelten für unveränderte Beispieldaten", () => {
  const html = fs.readFileSync(path.join(web, "module", "lf8-aufbereiten.html"), "utf8");
  assert.match(html, /Für die unveränderten Beispieldaten kontrolliert Person B/);
  assert.match(html, /13\.10\. enthält 0 EUR/);
  assert.match(html, /14\.10\. enthält keinen Umsatz und zwei Schichten/);
  assert.match(html, /neuen erwarteten Wert vorher/);
});
