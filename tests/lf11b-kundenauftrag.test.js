"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const web = path.join(__dirname, "../modules/it-systemintegration/web");
const lesen = (name) => fs.readFileSync(path.join(web, name), "utf8");
const auftrag = require("../modules/it-systemintegration/web/js/lf11b-kundenauftrag.js");

// Eigene Sollwerte statt Übernahme der Lösung aus den Fragen.
const plan = { person: "leitung", zugang: "kreis", folgen: "schaden" };
const bedarf = { liste: "vertraulich-hoch", zahl: "integer-hoch", pause: "verfuegbar-normal" };
const regel = { dispo: "pflege", kai: "lesen", gast: "kein" };
const bericht = { niveau: "teil", kosten: "rahmen", rest: "sitzung", vorschlag: "entzug" };

function pruefeSchritt(nr, soll) {
  const schritt = auftrag.schritte[nr];
  assert.deepEqual(schritt.fragen.map(f => f.id), Object.keys(soll));
  assert.equal(auftrag.pruefen(nr, {}).ok, false);
  assert.equal(auftrag.pruefen(nr, soll).ok, true);
  for (const f of schritt.fragen) {
    assert.ok(f.optionen.length >= 2);
    assert.ok(f.optionen.some(([id]) => id === soll[f.id]));
    for (const [id] of f.optionen) {
      if (id === soll[f.id]) continue;
      const falsch = auftrag.pruefen(nr, { ...soll, [f.id]: id });
      assert.equal(falsch.ok, false, f.id + ": " + id);
      assert.ok(falsch.zeilen.some(z => z.includes(f.hinweis)), f.id);
    }
  }
}

test("LF11b: Gespräch vorbereiten und Schutzbedarf je Kundenaussage herleiten", () => {
  pruefeSchritt(0, plan);
  pruefeSchritt(1, bedarf);
  const text = JSON.stringify(auftrag.schritte.slice(0, 2));
  for (const wort of [/Schutzbedarfsgespräch/, /Wer darf/, /Welche Folgen/, /Vertraulichkeit/, /Integrität/, /Verfügbarkeit/, /Ersatzliste/]) assert.match(text, wort);
  assert.ok(auftrag.schritte[1].fragen.every(f => /„.+“/.test(f.text)));
});

test("LF11b: eigene Rechte im freigegebenen Modell anwenden, erlaubte und verbotene Vorgänge prüfen", () => {
  pruefeSchritt(2, regel);
  assert.match(auftrag.schritte[2].info, /verbindlich/i);
  assert.match(auftrag.schritte[2].info, /freigegeben/i);
  assert.match(auftrag.schritte[2].info, /DSGVO/);
  assert.match(auftrag.schritte[2].info, /P7/);
  const protokoll = auftrag.pruefen(2, regel).zeilen.join(" ");
  assert.match(protokoll, /Disposition: Lesen erlaubt, Ändern erlaubt/);
  assert.match(protokoll, /Kai: Lesen erlaubt, Ändern gesperrt/);
  assert.match(protokoll, /Gast: Lesen gesperrt, Ändern gesperrt/);
  assert.match(auftrag.pruefen(2, { ...regel, kai: "pflege" }).zeilen.join(" "), /Kai: Lesen erlaubt, Ändern erlaubt/);
  assert.match(auftrag.pruefen(2, { ...regel, dispo: "kein" }).zeilen.join(" "), /Disposition: Lesen gesperrt, Ändern gesperrt/);
  const einsicht = auftrag.pruefen(2, { ...regel, gast: "lesen" });
  assert.equal(einsicht.ok, false);
  assert.match(einsicht.zeilen.join(" "), /Gast: Lesen erlaubt, Ändern gesperrt.*Vertraulichkeit/);
  assert.doesNotMatch(auftrag.pruefen(2, {}).zeilen.join(" "), /Lesen (erlaubt|gesperrt)/);
});

test("LF11b: Kundenbericht setzt Soll-Ist-Vergleich, Wirtschaftlichkeit, Restrisiko und Verbesserung voraus", () => {
  pruefeSchritt(3, bericht);
  const text = auftrag.pruefen(3, bericht).zeilen.join(" ");
  for (const wort of [/Fährgesellschaft/, /6 von 6/, /30 statt 5 Minuten/, /180 Euro/, /Restrisiko/, /Leitung/, /225 Euro/, /erneut/]) assert.match(text, wort);
  for (const befund of [/P7/, /Disposition/, /Kai/, /Gäste/, /25 Minuten/, /600 Euro/, /18:05 Uhr/]) assert.match(text, befund);
  assert.doesNotMatch(auftrag.pruefen(3, { ...bericht, rest: "" }).zeilen.join(" "), /Bericht an die Fährgesellschaft/);
});

test("LF11b: Kundenauftrag bleibt lokal und außerhalb der vier Lektionsfragen", () => {
  const html = lesen("module/lf11b-dokumentation.html");
  assert.match(html, /id="praxis"[^>]*>[\s\S]*?id="kundenauftrag"[\s\S]*?<\/section>\s*<section id="exercise"/);
  assert.match(html, /src="\.\.\/js\/lf11b-kundenauftrag\.js"/);
  const js = lesen("js/lf11b-kundenauftrag.js");
  assert.doesNotMatch(js, /localStorage|sessionStorage|indexedDB|fetch\(|WebSocket|XMLHttpRequest|sendBeacon|\.innerHTML|LERNFORTSCHRITT/);
});
