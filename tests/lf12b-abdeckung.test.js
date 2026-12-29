"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../modules/it-systemintegration/web/js/lf12b-lektionen.js");
const W = require("../modules/it-systemintegration/web/js/lf12b-projektwerkstatt.js");
const praxis = id => L.lektion("lf12b-" + id).praxis;

test("LF12b: vom Kundenwunsch über das Angebot bis zur Freigabe", () => {
  assert.match(praxis("anforderungen").einleitung, /Lastenheft.*Pflichtenheft/);
  assert.match(praxis("anforderungen").hinweis, /50 MB.*5 Sekunden/);
  assert.match(praxis("kalkulation").hinweis, /Samstag.*14 Tage.*30 Tage/);
  const mehr = W.kalkulation({ ...W.BEISPIELE.kalkulation, material: [], stunden: 2 });
  const status = praxis("aenderung").hinweis;
  assert.ok(status.includes(W.euro(mehr.netto)));
  assert.match(status, /gelb.*Freigabe/);
});

test("LF12b: Empfehlung und zusätzlicher Vorgang mit der Projektwerkstatt nachrechenbar", () => {
  const n = W.nutzwert({ gewichte: [60, 40], varianten: W.leseVarianten("A;ja;8;5\nB;ja;6;9") });
  assert.equal(n.empfehlung, "B");
  for (const e of n.ergebnisse) assert.ok(praxis("varianten").hinweis.includes(e.nutzwert.toFixed(1).replace(".", ",")));
  const plan = W.BEISPIELE.netzplan.vorgaenge.map(v => v.id === "I" ? { ...v, vor: ["H", "J"] } : v);
  const p = W.netzplan({ vorgaenge: plan.concat(W.leseVorgaenge("J;2;F")) });
  assert.equal(p.dauer, 14);
  assert.equal(p.vorgaenge.find(v => v.id === "J").puffer, 3);
  assert.equal(W.netzplan({ vorgaenge: plan.concat(W.leseVorgaenge("J;6;F")) }).dauer, 15);
  assert.match(praxis("zeitplan").hinweis, /J;2;F.*I;1;H,J.*3 Tage Puffer/);
});

test("LF12b: T3b bleibt als Fehlversuch nachvollziehbar, erst der Nachtest zählt zur Übergabe", () => {
  const t = praxis("test");
  assert.match(t.einleitung, /Ausgangslage.*Schritte.*Soll/);
  assert.match(t.hinweis, /Testordner.*30 Minuten.*55 Minuten.*Nachtest/);
  const abnahme = praxis("uebergabe");
  assert.match(abnahme.tabellen[0].zeilen.find(z => z[0] === "Ergebnis Tests")[1], /T3b.*18 Minuten bestanden/);
  assert.match(abnahme.hinweis, /Sicherungsplan.*Wiederherstellung.*Datum.*Unterschriften/);
});

test("LF12b: Freigabe und Sicherung bei Kettenblatt getrennt prüfen", () => {
  const plan = { ablage: "nas", team: "schreiben", gast: "kein", kopie: "wechsel" };
  assert.deepEqual(W.pruefeEinrichtung(plan).map(p => p.ok), [true, true, true, true]);
  for (const [i, feld] of Object.keys(plan).entries()) {
    for (const wert of ["", ["cloud", "lesen", "lesen", "nas"][i]]) {
      const lauf = W.pruefeEinrichtung({ ...plan, [feld]: wert });
      assert.deepEqual(lauf.map(p => p.ok), [0, 1, 2, 3].map(n => n !== i), feld);
      assert.ok(lauf[i].text, feld);
    }
  }
  assert.equal(W.pruefeEinrichtung({ ...plan, kopie: "cloud" })[3].ok, false);
});
