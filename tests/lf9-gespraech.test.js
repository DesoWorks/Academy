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

test("Kundenkarte: Teilantworten und konkrete Lücken statt Alles-oder-nichts", () => {
  const fragenStellen = lektion.fragenStellen;
  assert.equal(fragenStellen([]).antworten.length, 0);
  assert.equal(fragenStellen([]).bereit, false);
  const luecke = { ort: /Wo /, last: /Wie viele Geräte/, grenze: /Obergrenze/, zugriff: /intern/ };
  for (const id of fragen) {
    const teil = fragenStellen(fragen.filter(f => f !== id));
    assert.equal(teil.bereit, false);
    assert.equal(teil.antworten.length, 3);
    assert.match(teil.hinweis, luecke[id]);
  }
  const ohneLast = fragenStellen(["ort", "tageszahl", "grenze", "zugriff"]);
  assert.equal(ohneLast.bereit, false);
  assert.match(ohneLast.hinweis, /Wie viele Geräte/);
  assert.doesNotMatch(ohneLast.antworten.join(" "), /zehn Geräte/i);
  for (const id of ["kauf", "kabel", "passwort"]) {
    const versuch = fragenStellen([...fragen, id]);
    assert.equal(versuch.bereit, false);
    assert.equal(versuch.antworten.length, 4);
    assert.match(versuch.hinweis, /Umsetzung/);
  }
});

test("Kundenkarte: kombinierte Spitzenfrage oder ergänzende Tageszahl sind zulässig", () => {
  const klassisch = lektion.fragenStellen([...fragen].reverse());
  assert.equal(klassisch.bereit, true);
  const antworten = klassisch.antworten;
  assert.deepEqual(lektion.fragenStellen(["ort", "spitze", "zugriff"]), klassisch);
  assert.deepEqual(lektion.fragenStellen([...fragen, "spitze"]), klassisch);
  const zusatz = lektion.fragenStellen([...fragen, "tageszahl"]);
  assert.equal(zusatz.bereit, true);
  assert.equal(zusatz.antworten.length, 5);
  assert.match(zusatz.hinweis, /Tageszahl/);
  assert.equal(antworten.length, 4);
  for (const muster of [/Besprechungsraum/, /zehn Geräte gleichzeitig/i, /Mindestkapazität/i, /Kasse.*nicht erreichbar/]) {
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
    const frage = wert => klick(`#rueckfragen input[value="${wert}"]`);
    await frage("ort");
    await klick("#fragen-stellen");
    assert.match(await text(), /Besprechungsraum/);
    assert.match(await text(), /Noch offen/);
    assert.doesNotMatch(await text(), /zehn Geräte|Kasse|Dein Gesprächsprotokoll/i);
    for (const wert of ["spitze", "zugriff", "kauf"]) await frage(wert);
    await klick("#fragen-stellen");
    assert.match(await text(), /Umsetzung/);
    assert.doesNotMatch(await text(), /Dein Gesprächsprotokoll/);
    await frage("kauf");
    await klick("#fragen-stellen");
    assert.equal(await b.auswerten("document.querySelectorAll('#aussagen li').length"), 4);
    assert.match(await text(), /Dein Gesprächsprotokoll/);
    await klick("#gespraech-neu");
    assert.doesNotMatch(await text(), verdeckt);
    for (const wert of [...fragen, "tageszahl"]) await frage(wert);
    await klick("#fragen-stellen");
    assert.match(await text(), /Tageszahl/);
    assert.match(await text(), /Besprechungsraum/);
    assert.doesNotMatch(await text(), /Samira fragt/);
    await klick("#soll-pruefen");
    assert.match(await text(), /Ergänze im Protokoll: Nutzungsort, Auslastung, Kapazität, Zugriffsgrenze/);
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
    await klick('[data-step="case"]');
    for (const wert of fragen) await frage(wert);
    await klick("#fragen-stellen");
    await klick("#gespraech-neu");
    await klick('[data-step="exercise"]');
    assert.match(await text(), /Alle Antworten richtig/);
    assert.equal(await b.auswerten("document.querySelectorAll('#questions input:checked').length"), 4);
    assert.deepEqual(b.fehler, []);
  } finally { await b.beenden(); }
});

test("Hafenblick: Auswahl bleibt neutral, nur geprüfte Antworten erhalten Farbe und Text", {
  skip: browser.chromePfad() ? false : "Kein lokaler Chrome oder Edge"
}, async () => {
  const b = await browser.starte();
  const klick = selector => b.auswerten(`document.querySelector(${JSON.stringify(selector)}).click()`);
  const markierungen = () => b.auswerten(`Array.from(document.querySelectorAll('#questions [data-feedback-state]'), label => ({
    name: label.querySelector('input').name,
    gewaehlt: label.querySelector('input').checked,
    status: label.dataset.feedbackState,
    text: getComputedStyle(label, '::after').content,
    farbe: getComputedStyle(label).backgroundColor
  }))`);
  try {
    await b.gehe("module/lf9-anforderung.html");
    await klick('[data-step="case"]');
    for (const wert of ["ort", "spitze", "zugriff", "tageszahl"]) await klick(`#rueckfragen input[value="${wert}"]`);
    assert.equal(await b.auswerten("document.querySelectorAll('#rueckfragen [data-feedback-state]').length"), 0);
    await klick("#fragen-stellen");
    assert.equal(await b.auswerten("document.querySelector('#gespraech-notiz').hidden"), false);
    for (const wert of Object.values(soll)) await klick(`#kriterien input[value="${wert}"]`);
    assert.equal(await b.auswerten("document.querySelectorAll('#kriterien [data-feedback-state]').length"), 0);
    await klick("#soll-pruefen");
    await klick("#zur-uebung");
    await klick('#questions input[name="q1"][value="trennung"]');
    await klick('#questions input[name="q2"]:not([value="zehn"])');
    assert.deepEqual(await markierungen(), []);
    await klick("#check");
    const feedback = await markierungen();
    assert.equal(feedback.length, 2);
    assert.ok(feedback.every(m => m.gewaehlt));
    const richtig = feedback.find(m => m.name === "q1");
    const falsch = feedback.find(m => m.name === "q2");
    assert.equal(richtig.status, "richtig");
    assert.equal(falsch.status, "falsch");
    assert.match(richtig.text, /Richtig gewählt/);
    assert.match(falsch.text, /Nicht richtig/);
    assert.notEqual(richtig.farbe, falsch.farbe);
    await klick('#questions input[name="q2"][value="zehn"]');
    assert.deepEqual(await markierungen(), []);
    assert.deepEqual(b.fehler, []);
  } finally { await b.beenden(); }
});
