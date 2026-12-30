"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const katalog = require("../modules/it-systemintegration/web/js/module-daten.js");

function feld(id) {
  return katalog.MODULE_DATEN.flatMap((jahr) => jahr.module || []).find((eintrag) => eintrag.id === id);
}

test("interne Abnahme öffnet vorhandene Lektionen, ohne den Katalogstatus zu ändern", () => {
  const status = katalog.UEBERSICHT_STATUS;
  const speicher = new Map();
  global.localStorage = {
    getItem: (key) => (speicher.has(key) ? speicher.get(key) : null),
    setItem: (key, value) => speicher.set(key, String(value)),
    removeItem: (key) => speicher.delete(key)
  };
  try {
    status.abnahmeSetzen(false);
    for (const id of ["lf7", "lf8", "lf9"]) {
      const field = feld(id);
      const lesson = field.unterthemen[0];
      assert.equal(field.status, "kommt-bald", id);
      assert.equal(field.abdeckung, "in-vorbereitung", id);
      assert.equal(status.lektionOffen(lesson, field), false, id);
      assert.equal(status.lektionAbnahme(lesson, field), false, id);
      assert.equal(status.feldzeile(field, 0), "In Vorbereitung · nicht freigegeben", id);
    }
    assert.equal(status.abnahmeSetzen(true), true);
    for (const id of ["lf7", "lf8", "lf9"]) {
      const field = feld(id);
      const lesson = field.unterthemen.find((eintrag) => eintrag.typ === "lernzielkontrolle");
      assert.equal(field.status, "kommt-bald", id);
      assert.equal(status.lektionOffen(lesson, field), false, id);
      assert.equal(status.lektionAbnahme(lesson, field), true, id);
    }
    assert.equal(status.lektionAbnahme({ id: "leer", status: "verfuegbar" }, feld("lf7")), false);
    status.abnahmeSetzen(false);
    assert.equal(status.lektionAbnahme(feld("lf7").unterthemen[0], feld("lf7")), false);
  } finally {
    delete global.localStorage;
  }
});
