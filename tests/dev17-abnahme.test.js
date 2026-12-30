"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const katalog = require("../modules/it-systemintegration/web/js/module-daten.js");

function feld(id) {
  return katalog.MODULE_DATEN.flatMap((jahr) => jahr.module || []).find((eintrag) => eintrag.id === id);
}

test("DEV.19 öffnet vorhandene Lektionen ohne Abnahmeschalter", () => {
  const status = katalog.UEBERSICHT_STATUS;
  assert.equal(status.abnahmeSetzen, undefined);
  assert.equal(status.lektionAbnahme, undefined);
  for (const id of ["lf1", "lf2", "lf3", "lf4", "lf5", "lf6", "lf7", "lf8", "lf9", "lf10b", "lf11b", "lf12b"]) {
    const field = feld(id);
    const lesson = field.unterthemen.find((eintrag) => eintrag.typ === "lektion" && eintrag.datei);
    const kontrolle = field.unterthemen.find((eintrag) => eintrag.typ === "lernzielkontrolle");
    assert.equal(field.status, "verfuegbar", id);
    assert.equal(status.lektionOffen(lesson, field), true, id);
    assert.equal(status.lektionOffen(kontrolle, field), true, id + "-kontrolle");
    assert.notEqual(status.feldzeile(field, 0), "In Vorbereitung · nicht freigegeben", id);
  }
  const seiten = ["startseite.js", "navigation.js", "bereich-seite.js", "interne-abnahme.js"];
  for (const name of seiten) {
    const text = fs.readFileSync(path.join(__dirname, "..", "modules", "it-systemintegration", "web", "js", name), "utf8");
    assert.equal(text.includes("abnahmeSetzen"), false, name);
    assert.equal(text.includes("Interne Abnahme öffnen"), false, name);
  }
  const host = { UEBERSICHT_STATUS: status };
  vm.runInNewContext(
    fs.readFileSync(path.join(__dirname, "..", "modules", "it-systemintegration", "web", "js", "interne-abnahme.js"), "utf8"),
    host
  );
  assert.equal(status.abnahmeSetzen, undefined);
});
