"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const api = require("../modules/it-systemintegration/web/js/lf4-massnahmen.js");

test("Die Raumplan-Erklärung behauptet nicht, Verschlüsselung verhindere den Aushang", () => {
  const frage = api.QUESTIONS.find((eintrag) => eintrag.id === "q3");
  const falsch = frage.options.find((eintrag) => eintrag.id === "verschluesseln");
  assert.equal(falsch.feedback.includes("Verschlüsselung verhindert"), false);
  assert.match(falsch.feedback, /auf Anfrage/);
  assert.match(falsch.feedback, /Übungsfall/);
});

test("Ein Antwortwechsel blendet die alte Einzelrückmeldung aus", () => {
  const quelle = fs.readFileSync(path.join(__dirname, "../modules/it-systemintegration/web/js/lf4-massnahmen.js"), "utf8");
  const start = quelle.indexOf("function hide()");
  const ende = quelle.indexOf("function build()");
  const hide = quelle.slice(start, ende);
  assert.match(hide, /fb-/);
  assert.match(hide, /hidden = true/);
});
