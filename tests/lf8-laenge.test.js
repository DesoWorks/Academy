"use strict";
const assert = require("node:assert/strict");
const test = require("node:test");
const { FRAGEN } = require("../modules/it-systemintegration/web/js/lf8-kontrolle.js");

test("LF8: Bei 0 von 24 Fragen ist die richtige Antwort eindeutig die kürzeste", () => {
  assert.equal(FRAGEN.length, 24);
  const treffer = [];
  FRAGEN.forEach(({ optionen, richtig }, index) => {
    assert.equal(optionen.length, 3);
    assert.match(richtig, /^[abc]$/);
    const laengen = optionen.map(text => text.trim().length);
    const position = "abc".indexOf(richtig);
    if (laengen.every((laenge, i) => i === position || laenge > laengen[position])) {
      treffer.push(index + 1);
    }
  });
  assert.deepEqual(treffer, [], `Eindeutig kürzeste Lösung bei Frage(n): ${treffer.join(", ")}`);
});

test("LF8: Alle acht Themen behalten je drei Fragen", () => {
  const themen = ["quellen", "struktur", "recht", "auswahl", "konzept", "aufbereiten", "uebergabe", "reflexion"];
  for (const thema of themen) {
    assert.equal(FRAGEN.filter(frage => frage.quelle === `lf8-${thema}`).length, 3, thema);
  }
});
