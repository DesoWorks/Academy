"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const browser = require("./_browser-helper.js");
const lektion = require("../modules/it-systemintegration/web/js/lf9-anforderung.js");

const fragen = ["ort", "last", "grenze", "zugriff"];
const soll = { ort: "raum", last: "gleichzeitig", grenze: "minimum", zugriff: "gesperrt" };
const falsch = { ort: "theke", last: "tag", grenze: "maximum", zugriff: "lesen" };
const alt = { answers: { q1: "trennung", q2: "zehn", q3: "nein", q4: "an" }, checked: true, finish: true, step: "exercise" };

test("LF9: q1–q4 samt Lösungsschlüssel und abgeschlossener Lernleistung bleiben erhalten", () => {
  assert.equal(lektion.KEY, "it-ausbildung.lf9-anforderung.v1");
  assert.deepEqual(lektion.QUESTIONS.map(q => [q.id, q.correct]), Object.entries(alt.answers));
  assert.deepEqual(lektion.normalize(alt), alt);
  assert.equal(lektion.progress(alt), 5);
  assert.equal(lektion.barWidth(alt), 100);
});

test("Kundenkarte: Erst vier passende Rückfragen liefern die Aussagen der Caféleitung", () => {
  const fragenStellen = lektion.fragenStellen;
  assert.equal(fragenStellen([]).antworten.length, 0);
  for (const id of fragen) {
    assert.equal(fragenStellen(fragen.filter(f => f !== id)).antworten.length, 0);
  }
  for (const id of ["kauf", "kabel", "passwort", "tageszahl"]) {
    const versuch = fragenStellen([...fragen, id]);
    assert.equal(versuch.antworten.length, 0);
    assert.ok(versuch.hinweis);
  }
  const antworten = fragenStellen([...fragen].reverse()).antworten;
  assert.equal(antworten.length, 4);
  for (const muster of [/Besprechungsraum/, /zehn Geräte gleichzeitig/i, /mindestens/i, /Kasse.*nicht erreichbar/]) {
    assert.match(antworten.join(" "), muster);
  }
});

test("Sollvergleich: Fehlende oder falsche Einträge scheitern einzeln, die übrigen bleiben richtig", () => {
  assert.deepEqual(lektion.vergleichen(soll), []);
  for (const id of fragen) {
    for (const wert of [falsch[id], undefined]) {
      assert.deepEqual(lektion.vergleichen({ ...soll, [id]: wert }), [id]);
    }
  }
});

test("Browser: keine Vorwegnahme über Beispiel oder Übung, danach Auswahl, Sollvergleich und Wiederholung", {
  skip: browser.chromePfad() ? false : "Kein lokaler Chrome oder Edge"
}, async () => {
  const b = await browser.starte();
  const klick = selector => b.auswerten(`document.querySelector(${JSON.stringify(selector)}).click()`);
  const text = () => b.auswerten("document.querySelector('main').innerText");
  const verdeckt = /Besprechungsraum|zehn Geräte|mindestens zehn|Kasse/i;
  try {
    await b.gehe("module/lf9-anforderung.html");
    assert.doesNotMatch(await text(), verdeckt);
    await klick('[data-step="exercise"]');
    assert.doesNotMatch(await text(), verdeckt);
    await klick('[data-step="case"]');
    assert.match(await text(), /Caféleitung/);
    assert.doesNotMatch(await text(), verdeckt);
    const stand = `localStorage.getItem('${lektion.KEY}')`;
    const vorher = await b.auswerten(stand);
    for (const wert of [...fragen, "kauf"]) await klick(`#rueckfragen input[value="${wert}"]`);
    await klick("#fragen-stellen");
    assert.doesNotMatch(await text(), verdeckt);
    await klick('#rueckfragen input[value="kauf"]');
    assert.doesNotMatch(await text(), verdeckt);
    await klick("#fragen-stellen");
    assert.match(await text(), /Besprechungsraum/);
    assert.doesNotMatch(await text(), /Samira fragt/);
    await klick("#soll-pruefen");
    assert.doesNotMatch(await text(), /Samira fragt/);
    for (const wert of Object.values(falsch)) await klick(`#kriterien input[value="${wert}"]`);
    await klick("#soll-pruefen");
    assert.match(await text(), /0 von 4/);
    for (const wert of Object.values(soll)) await klick(`#kriterien input[value="${wert}"]`);
    assert.doesNotMatch(await text(), /0 von 4/);
    await klick("#soll-pruefen");
    assert.match(await text(), /4 von 4/);
    assert.match(await text(), /Samira fragt/);
    await klick("#gespraech-neu");
    assert.doesNotMatch(await text(), verdeckt);
    assert.equal(await b.auswerten(stand), vorher);
    await b.auswerten(`localStorage.setItem('${lektion.KEY}', JSON.stringify(${JSON.stringify(alt)}))`);
    await b.gehe("module/lf9-anforderung.html");
    assert.match(await text(), /Alle Antworten richtig/);
    assert.equal(await b.auswerten("document.querySelectorAll('#questions input:checked').length"), 4);
    assert.deepEqual(b.fehler, []);
  } finally { await b.beenden(); }
});
