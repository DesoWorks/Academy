"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.join(__dirname, "..", "modules", "it-systemintegration");
const read = file => fs.readFileSync(path.join(root, "web", file), "utf8");
const fachseiten = ["lf2-cpu-ram", "lf2-mainboard", "lf2-massenspeicher", "lf2-strom-kuehlung"];
const transfer = ["lf2-monitore", "lf2-betriebssystem", "lf2-wirtschaftlichkeit", "lf2-praxisfall"];
const bestand = ["kundenbedarf", "kriterien", "sichere-auswahl", "technische-daten", "varianten", "energie",
  "angebote", "angebot", "beschaffung", "einrichten", "uebergabe", "auswertung", "lernziel"].map(id => `lf2-${id}`);

function katalog() {
  const speicher = new Map();
  const context = vm.createContext({ localStorage: {
    getItem: key => speicher.get(key), setItem: (key, value) => speicher.set(key, value)
  } });
  for (const script of ["module-daten", "katalog-hilfe"]) vm.runInContext(read(`js/${script}.js`), context);
  return context.KATALOG_HILFE;
}

test("LF2: Der Hardwarepfad ergänzt den Kundenauftrag zwischen Datenblatt und Varianten", () => {
  const k = katalog();
  const feld = k.findeId(bestand[0]).field;
  assert.deepEqual(Array.from(feld.unterthemen, x => x.id), [...bestand.slice(0, 4), ...fachseiten, ...bestand.slice(4, -1), ...transfer, bestand.at(-1)]);
  assert.equal(feld.unterthemen.at(-1).typ, "lernzielkontrolle");
  const hardware = k.themen.find(t => t.id === "hardware");
  assert.deepEqual(Array.from(hardware.lektionen).filter(id => fachseiten.includes(id)), fachseiten);
  for (const [i, id] of [bestand[3], ...fachseiten].entries()) {
    const html = read(k.findeId(id).lesson.datei);
    const ziel = fachseiten[i] || bestand[4];
    assert.deepEqual(Array.from(html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>Weiter:/g), m => m[1]), [`${ziel}.html`], id);
  }
});

test("LF2: Fachseiten sind lokal erreichbar und die freiwillige Übung verlangt keine Abgabe", () => {
  const k = katalog();
  for (const id of [...fachseiten, ...transfer]) {
    const { lesson, field } = k.findeId(id);
    assert.equal(k.lektionen().filter(x => x.lesson.id === id).length, 1);
    assert.equal(k.offen(lesson, field), true);
    assert.equal(lesson.typ, "lektion");
    assert.equal(lesson.fortschritt, "isoliert");
    const html = read(lesson.datei);
    assert.equal(k.findeSeite(html.match(/<body data-page="([^"]+)"/)[1]).lesson.id, id);
    assert.ok(html.includes(`<h1>${lesson.titel}</h1>`));
    assert.match(html, /Praxis am Park/);
    assert.match(html, /lang="en"[\s\S]+Freiwillige Übung[\s\S]+<details[\s\S]+<summary>/);
    assert.doesNotMatch(html, /Mira|<form|<input|<script(?! src=)|\son\w+=|javascript:/i);
    for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const [file, hash] = ref.split("#");
      const target = file ? read(path.join("module", file)) : html;
      if (hash) assert.ok(target.includes(`id="${hash}"`), ref);
    }
  }
});

test("LF2: Auch Zugriffe aus dem Fachwissen verdrängen das Lesezeichen nicht", () => {
  const k = katalog();
  k.merkeLektion("lf2-kriterien");
  for (const id of [...fachseiten, ...transfer]) {
    k.merkeLektion(id);
    assert.equal(k.weiterZiel().row.lesson.id, "lf2-kriterien");
  }
});

test("LF2: Der Zusatzauftrag verknüpft die Fachseiten mit dem Bestand, ohne die Kontrolle zu starten", () => {
  const k = katalog();
  for (const [i, id] of transfer.entries()) {
    const html = read(k.findeId(id).lesson.datei);
    assert.ok(k.themen.some(t => t.lektionen.includes(id)), id);
    assert.doesNotMatch(html, /lf2-lernziel|type="radio"|type="checkbox"/);
    if (i < transfer.length - 1) assert.ok(html.includes(`href="${transfer[i + 1]}.html">Weiter:`), id);
  }
  const fall = read(k.findeId("lf2-praxisfall").lesson.datei);
  for (const id of [...transfer.slice(0, -1), "lf2-kundenbedarf", "lf2-beschaffung", "lf2-einrichten", "lf2-uebergabe", "lf2-auswertung"]) {
    assert.ok(fall.includes(`href="${id}.html"`), id);
  }
  assert.match(fall, /Soll[\s\S]+Ist[\s\S]+Nachprüfung/);
});
