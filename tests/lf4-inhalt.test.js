"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const web = path.join(__dirname, "../modules/it-systemintegration/web");
const lesen = datei => fs.readFileSync(path.join(web, datei), "utf8");
const ausfuehren = (name, kontext) => vm.runInNewContext(lesen(`js/${name}.js`), kontext, { filename: name });
const key = "it-ausbildung.lf4-lernziel.v1";
const daten = {};
ausfuehren("lf4-lernziel", daten);
const aktuell = daten.__LF4_FRAGEN;
const alt = daten.__LF4_ALTFRAGEN;
const antworten = fragen => Object.fromEntries(fragen.map((f, i) => [i, f.richtig]));

function speicher() {
  const werte = new Map();
  return {
    getItem: k => werte.get(k) ?? null,
    setItem: (k, wert) => werte.set(k, wert),
    removeItem: k => werte.delete(k)
  };
}

test("LF4: sieben Übungen und beide Fragensätze passen zum zentralen Abschluss", () => {
  const localStorage = speicher();
  const kontext = { localStorage };
  ausfuehren("fortschritt", kontext);
  const { abgeschlossen } = kontext.LERNFORTSCHRITT;
  const texte = new Set();
  for (const thema of ["schutzbedarf", "schutzziele", "massnahmen", "risiken", "handlungen", "zugang", "vorfall"]) {
    const lektion = require(path.join(web, `js/lf4-${thema}.js`));
    const answers = Object.fromEntries(lektion.QUESTIONS.map(q => [q.id, q.correct]));
    lektion.QUESTIONS.forEach(q => texte.add(q.prompt));
    assert.equal(lektion.evaluate(answers).allCorrect, true);
    localStorage.setItem(lektion.KEY, JSON.stringify({ answers, checked: true, finish: true }));
    assert.equal(abgeschlossen(lektion.ID), true, thema);
  }
  assert.equal(new Set(aktuell.map(f => f.text)).size, 24);
  assert.equal(aktuell.filter(f => texte.has(f.text)).length, 0);
  assert.equal(aktuell.filter((f, i) => f.text !== alt[i].text).length, 23);
  assert.deepEqual(antworten(aktuell), antworten(alt));
  for (const f of aktuell) {
    assert.equal(new Set(f.optionen).size, 3);
    assert.match(f.richtig, /^[abc]$/);
    assert.ok(f.hinweis && !/^Richtig[., ]/.test(f.hinweis));
  }
  for (const stand of [{}, { fragensatz: "fallarbeit" }]) {
    const answers = antworten(aktuell);
    localStorage.setItem(key, JSON.stringify({ ...stand, answers, finish: true }));
    assert.equal(abgeschlossen("lf4-lernziel"), true);
    for (const i of Object.keys(answers)) {
      const falsch = { ...answers, [i]: answers[i] === "a" ? "b" : "a" };
      localStorage.setItem(key, JSON.stringify({ ...stand, answers: falsch, finish: true }));
      assert.equal(abgeschlossen("lf4-lernziel"), false, i);
    }
  }
});

test("LF4: öffentliche Einsicht, falsche Räume, Ausfall und Risikoregel bleiben getrennt", () => {
  const loesung = nr => {
    const f = aktuell[nr - 1];
    return f.optionen["abc".indexOf(f.richtig)];
  };
  assert.match(loesung(1), /Hohe Integrität/);
  assert.match(loesung(13), /nichts Internes/);
  assert.match(loesung(14), /Verfügbarkeit/);
  assert.match(loesung(15), /3 statt 2/);
  assert.equal(aktuell[18].text, alt[18].text);
  assert.match(loesung(19), /ersetzt den alten Plan/);
  assert.match(loesung(21), /nicht selbst ausprobieren/);
  assert.match(loesung(22), /Schrank/);
  assert.match(lesen("module/lf4-schutzbedarf.html"), /Vertraulichkeit: niedrig[\s\S]*Integrität: hoch[\s\S]*Verfügbarkeit: hoch/);
  assert.match(lesen("module/lf4-risiken.html"), /2 × 1 = 2[\s\S]*1 × 3 = 3[\s\S]*2 × 3 = 6/);
  assert.doesNotMatch(lesen("module/lf4-lernziel.html"), /zusammenhängende Übungsaufgabe/);
});

// Nur das für die Kontrolle benötigte DOM. Kein Zugriff auf Benutzerprofile.
function kontrolle(localStorage) {
  const elemente = new Map();
  function element() {
    return {
      kinder: [], ereignisse: {},
      appendChild(kind) { this.kinder.push(kind); },
      set textContent(text) { this.text = text; this.kinder = []; },
      get textContent() { return this.text; },
      addEventListener(art, fn) { this.ereignisse[art] = fn; },
      setAttribute() {}, querySelectorAll() { return []; }, focus() {}
    };
  }
  function id(name) {
    if (!elemente.has(name)) elemente.set(name, element());
    return elemente.get(name);
  }
  const document = { getElementById: id, createElement: element, createTextNode: text => ({ text }) };
  const kontext = { document, localStorage };
  ausfuehren("lf4-lernziel", kontext);
  ausfuehren("lf4-lernziel-rest", kontext);
  const feld = i => id("lernziel-fragen").kinder[i];
  const option = (i, wert) => feld(i).kinder[1 + "abc".indexOf(wert)].kinder[0];
  return { id, feld, option, abgeben: () => id("lernziel-form").ereignisse.submit({ preventDefault() {} }) };
}

for (const bisher of [false, true]) {
  test(`LF4: ${bisher ? "Altversuch" : "Fallarbeit"} bleibt bei Wiederaufnahme und nach Abgabe zugeordnet`, () => {
    const localStorage = speicher();
    const fragen = bisher ? alt : aktuell;
    if (bisher) localStorage.setItem(key, JSON.stringify({ answers: { 0: "b" }, finish: false }));
    let seite = kontrolle(localStorage);
    assert.equal(seite.id("alter-versuch").hidden, !bisher);
    seite.option(0, "a").ereignisse.change();
    seite.option(0, "b").ereignisse.change();
    assert.match(seite.id("lernziel-status").text, /23 von 24/);
    seite.abgeben();
    assert.match(seite.id("lernziel-status").text, /Noch offen/);
    seite = kontrolle(localStorage);
    assert.equal(seite.option(0, "b").checked, true);
    for (const [i, f] of fragen.entries()) {
      assert.equal(seite.feld(i).kinder[0].text, `${i + 1}. ${f.text}`);
      seite.option(i, f.richtig).ereignisse.change();
    }
    seite.abgeben();
    const gespeichert = localStorage.getItem(key);
    assert.equal(JSON.parse(gespeichert).fragensatz, bisher ? undefined : "fallarbeit");
    seite = kontrolle(localStorage);
    assert.match(seite.id("lernziel-status").text, /^Bestanden/);
    assert.equal(seite.option(0, "b").disabled, true);
    assert.equal(seite.feld(0).kinder.at(-1).text, `Richtig. ${fragen[0].hinweis}`);
    seite.option(0, "a").ereignisse.change();
    assert.equal(localStorage.getItem(key), gespeichert);
  });
}

test("LF4: leerer Altstand startet neu, unbekannter Satz bleibt unangetastet", () => {
  const localStorage = speicher();
  localStorage.setItem(key, JSON.stringify({ answers: {}, finish: false }));
  assert.equal(kontrolle(localStorage).feld(0).kinder[0].text, `1. ${aktuell[0].text}`);
  const fremd = JSON.stringify({ answers: { 0: "c" }, finish: true, fragensatz: "unbekannt" });
  localStorage.setItem(key, fremd);
  assert.equal(kontrolle(localStorage).id("lernziel-form").hidden, true);
  assert.equal(localStorage.getItem(key), fremd);
});
