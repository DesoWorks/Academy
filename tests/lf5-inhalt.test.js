"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const browser = require("./_browser-helper.js");
const kurs = require("../modules/it-systemintegration/content/course.json");
const lf5 = kurs.sections.flatMap(s => s.lessons).find(l => l.id === "lf5");
const lektionen = lf5.blocks.filter(b => b.type === "lerninhalt");
const lesen = datei => fs.readFileSync(path.join(browser.WEB, datei), "utf8");
const abfrage = require("../modules/it-systemintegration/web/js/lf5-abfrage.js");
const muster = {
  anweisung: ["Drucke", "007", "008"], werte: ["Ja/Nein", "Text", "Zahl"], ablauf: ["123", "124"],
  wiederholung: ["4", "1", "2", "0"], ablage: ["008.txt", "3"], einordnen: ["Inventar", "Text", "nein", "6"],
  testfall: ["2", "4", "3", "1"], doku: ["3", "2", "4", "1"], format: ["Text", "Zahl", "2"],
  prozess: ["2", "008", "010", "nein"], abfrage: ["5", "8", "2"]
};
const daten = {};
vm.runInNewContext(lesen("js/lf5-lernziel.js"), daten);
vm.runInNewContext(lesen("js/lf5-lernziel-rest.js"), daten);
const fragen = daten.LF5_LERNZIEL.FRAGEN;

test("LF5 ist inhaltlich fertig: jedes Kursziel hat eine beschriftete Praxisaufgabe mit Lösung und Hilfen", () => {
  assert.equal(lf5.coverage, "inhaltlich");
  assert.equal(lektionen.length, 11);
  assert.deepEqual(lektionen.map(b => b.id).sort(), Object.keys(muster).map(k => "lf5-" + k).sort());
  for (const b of lektionen) {
    assert.ok(b.objective);
    const html = lesen(b.page);
    assert.ok(html.includes(`../js/${b.id}.js`));
    assert.ok(html.includes("../js/lf5-praxis.js"));
    const form = html.match(/<form class="lf5-praxis"[\s\S]*?<\/form>/g);
    assert.equal(form?.length, 1, b.id);
    assert.deepEqual(Array.from(form[0].matchAll(/<label>[^<]+<input [^>]*data-soll="([^"]+)" data-tipp="[^"]+"><\/label>/g), m => m[1]), muster[b.id.slice(4)], b.id);
    assert.match(form[0], /data-erklaerung="[^"]+"/);
  }
});

test("Leihpool: Treffer aus der echten Übungstabelle und keine Bruchzahl als RAM-Ganzzahl", () => {
  const ids = abfrage.abfrage({ bedingungen: [{ feld: "abteilung", op: "=", wert: "Technik" }, { feld: "status", op: "=", wert: "aktiv" }] }).map(z => z.id);
  assert.deepEqual([Math.min(...ids), Math.max(...ids), ids.length].map(String), muster.abfrage);
  assert.throws(() => abfrage.abfrage({ bedingungen: [{ feld: "ram", op: ">", wert: "8.5" }] }), /ganze Zahl/);
});

test("24 verschiedene Transferfälle, mindestens zwei je Lernziel, keine kopierten Fragen oder Lösungen", () => {
  assert.equal(fragen.length, 24);
  assert.equal(new Set(fragen.map(f => f.text)).size, 24);
  const text = lektionen.map(b => lesen(b.page).replace(/<[^>]+>/g, " ") + lesen(`js/${b.id}.js`)).join("\n");
  for (const ziel of Object.keys(muster)) assert.ok(fragen.filter(f => f.ziel === ziel).length >= 2, ziel);
  for (const f of fragen) {
    assert.ok(Object.hasOwn(muster, f.ziel));
    assert.equal(f.optionen.length, 3);
    assert.equal(new Set(f.optionen).size, 3);
    assert.match(f.richtig, /^[abc]$/);
    assert.doesNotMatch(f.hinweis, /^Richtig\b/);
    assert.ok(f.hinweis.length > 35);
    assert.ok(!text.includes(f.text), f.text);
    assert.ok(!text.includes(f.optionen["abc".indexOf(f.richtig)]), f.text);
  }
});

test("Zentraler Abschluss akzeptiert 24 richtige Antworten und verwirft jede einzelne falsche Auswahl", () => {
  const answers = Object.fromEntries(fragen.map((f, i) => [i, f.richtig]));
  const state = { answers, finish: false, fassung: 2 };
  const ctx = { localStorage: { getItem: () => JSON.stringify(state) } };
  vm.runInNewContext(lesen("js/fortschritt.js"), ctx);
  const fertig = () => ctx.LERNFORTSCHRITT.abgeschlossen("lf5-lernziel");
  assert.equal(fertig(), false);
  state.finish = true;
  state.fassung = undefined;
  assert.equal(fertig(), false, "Altstand ohne Fassung 2");
  state.fassung = 2;
  assert.equal(fertig(), true);
  fragen.forEach((f, i) => {
    for (const wert of "abc") {
      answers[i] = wert;
      assert.equal(fertig(), wert === f.richtig, `Frage ${i + 1}, ${wert}`);
    }
    answers[i] = f.richtig;
  });
});

test("Browser: alle elf Praxisfälle mit leerer, fehlerhafter und richtiger Eingabe sowie Reset; Kontrolle mit Abgabe und Neuladen", { skip: !browser.chromePfad() && "Kein lokaler Testbrowser" }, async () => {
  const b = await browser.starte();
  try {
    for (const block of lektionen) {
      await b.gehe(block.page);
      const ergebnis = await b.auswerten(`(() => {
        document.querySelector('[data-step="case"]').click();
        const form = document.querySelector('.lf5-praxis');
        const felder = [...form.querySelectorAll('input')];
        const status = form.querySelector('[role=status]');
        const stand = () => localStorage.getItem('it-ausbildung.${block.id}.v1');
        const vorher = stand();
        form.requestSubmit();
        const leer = document.activeElement === felder[0] && form.querySelectorAll('[aria-invalid=true]').length === felder.length;
        const werte = ${JSON.stringify(muster[block.id.slice(4)])};
        felder.forEach((feld, i) => feld.value = werte[i]);
        felder[1].value = 'falsch';
        form.requestSubmit();
        const falsch = document.activeElement === felder[1] && form.querySelectorAll('[aria-invalid=true]').length === 1 && form.textContent.includes(felder[1].dataset.tipp);
        felder[1].value = werte[1];
        felder[1].dispatchEvent(new Event('input', { bubbles: true }));
        const neu = !status.textContent && !felder[1].hasAttribute('aria-invalid');
        form.requestSubmit();
        const richtig = status.textContent.startsWith('Alles richtig.');
        form.reset();
        const leerDanach = !status.textContent && felder.every(f => !f.value);
        return { leer, falsch, neu, richtig, leerDanach, getrennt: stand() === vorher };
      })()`);
      assert.deepEqual(ergebnis, { leer: true, falsch: true, neu: true, richtig: true, leerDanach: true, getrennt: true }, block.id);
    }
    assert.match(await b.auswerten(`(() => {
      document.querySelector('[data-step="exercise"]').click();
      document.getElementById('bed1-feld').value = 'ram';
      document.getElementById('abfrage-formular').requestSubmit();
      return document.getElementById('meldung').textContent;
    })()`), /Feld und Wert/);
    const kontrolle = lf5.blocks.find(x => x.type === 'lernzielkontrolle').page;
    await b.gehe(kontrolle);
    const status = `document.getElementById('lernziel-status').textContent`;
    await b.auswerten(`document.getElementById('lernziel-form').requestSubmit()`);
    assert.match(await b.auswerten(status), /Noch offen/);
    await b.auswerten(`LF5_LERNZIEL.FRAGEN.forEach((f,i) => document.getElementById('f'+i+f.richtig).click()); document.getElementById('lernziel-form').requestSubmit()`);
    assert.match(await b.auswerten(status), /^Bestanden/);
    await b.gehe(kontrolle);
    assert.match(await b.auswerten(status), /^Bestanden/);
    assert.equal(await b.auswerten(`document.querySelectorAll('#lernziel-fragen input:disabled').length`), 72);
    assert.deepEqual(b.fehler, []);
  } finally { await b.beenden(); }
});
