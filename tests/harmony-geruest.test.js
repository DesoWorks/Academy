"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");

const web = path.join(__dirname, "..", "modules", "it-systemintegration", "web");
const ipv4 = require(path.join(web, "js", "ipv4-rechner.js"));
const katalog = require(path.join(web, "js", "module-daten.js"));

test("Zielpräfix /32 ist nicht teilbar und zeigt kein /7", () => {
  const grenze = ipv4.zielGrenze(32);
  assert.equal(grenze.teilbar, false);
  assert.equal(grenze.min, null);
  assert.equal(grenze.max, null);
  assert.equal(ipv4.klemmeZiel(32, 7), null);
  assert.match(grenze.hinweis, /weitere Teilung ist nicht möglich/);
  const teilung = ipv4.teile("192.168.1.1", 32, 7);
  assert.equal(teilung.ok, false);
  assert.equal(teilung.code, "kein-teilen");
});

test("Wechsel von /32 zurück auf /24 klemmt das Ziel in den gültigen Bereich", () => {
  assert.equal(ipv4.klemmeZiel(24, 7), 25);
  assert.equal(ipv4.klemmeZiel(31, 7), 32);
  assert.equal(ipv4.zielGrenze(24).max, 28);
  const normal = ipv4.teile("192.168.1.0", 24, 25);
  assert.equal(normal.ok, true);
  assert.equal(normal.teilnetze.length, 2);
});

test("Katalog zeigt zwölf Systemintegrations-Lernfelder und trennt geplante Pfade", () => {
  const felder = katalog.MODULE_DATEN.flatMap((jahr) => jahr.module);
  assert.equal(felder.length, 12);
  assert.equal(katalog.AUSBILDUNGSPFADE.filter((pfad) => pfad.stand === "geplant").length, 4);
  assert.equal(katalog.AUSBILDUNGSPFADE.some((pfad) => pfad.id === "fi-systemintegration" && pfad.stand === "aktiv"), true);
});

test("Programmierwerkstatt ist angekündigt und hat keine Seite", () => {
  const liste = katalog.WERKSTATT_LISTE();
  const werkstatt = liste.find((eintrag) => eintrag.id === "programmierwerkstatt");
  assert.ok(werkstatt);
  assert.equal(werkstatt.status, "geplant");
  assert.equal(werkstatt.datei, "");
  assert.equal(werkstatt.oeffenbar, false);
  assert.equal(liste.some((eintrag) => eintrag.id === "lf3-ipv4-rechner" && eintrag.oeffenbar), true);
  assert.equal(liste.filter((eintrag) => !eintrag.oeffenbar).every((eintrag) => eintrag.datei === ""), true);
});

const fs = require("node:fs");

test("Zahlenrechner-Beispiele sind dieselbe Zahl in jedem System", () => {
  const zahlen = require(path.join(web, "js", "zahlensysteme.js"));
  for (const basis of [2, 8, 10, 16]) {
    const text = zahlen.beispielFuer(basis);
    const ergebnis = zahlen.convert(text, basis);
    assert.equal(ergebnis.ok, true, text);
    assert.equal(ergebnis.results.dec, "192");
  }
});

test("Katalog unterscheidet Lerninhalt und Übung anhand der Seitendatei", () => {
  const dir = path.join(web, "module");
  const mitFrage = new Set(fs.readdirSync(dir).filter((name) => name.endsWith(".html") && fs.readFileSync(path.join(dir, name), "utf8").includes('id="questions"')).map((name) => name.replace(/\.html$/, "")));
  const lektionen = katalog.MODULE_DATEN.flatMap((jahr) => jahr.module).flatMap((feld) => feld.unterthemen || []).filter((lesson) => lesson.typ === "lektion");
  for (const lesson of lektionen) {
    const art = katalog.LEKTION_ART(lesson);
    assert.equal(art, mitFrage.has(lesson.page) ? "Mit Übung" : "Lerninhalt", lesson.page);
  }
  assert.equal(katalog.LEKTION_ART({ typ: "lernzielkontrolle", page: "lf1-lernziel" }), "");
});

test("Ausgewertete Antworten verraten die nicht gewählte Lösung nicht", () => {
  const quelle = fs.readFileSync(path.join(web, "js", "harmony-feedback.js"), "utf8");
  assert.equal(quelle.includes("nicht ausgewählt"), false);
  assert.equal(quelle.includes("Falsch ausgewählt"), false);
  assert.equal(quelle.includes("Richtig ausgewählt"), false);
  assert.equal(quelle.includes("input.checked"), true);
});

test("Themenkacheln werden nicht jede zweite abgedunkelt", () => {
  const css = fs.readFileSync(path.join(web, "css", "nav-b.css"), "utf8");
  assert.equal(/\.thema-kachel:nth-child\(even\)/.test(css), false);
});

test("Zurück nach oben fokussiert erst nach der eigenen Fahrt", () => {
  const quelle = fs.readFileSync(path.join(web, "js", "navigation.js"), "utf8");
  assert.equal(quelle.includes('behavior: "smooth"'), false);
  assert.equal(quelle.includes("requestAnimationFrame"), true);
  assert.equal(quelle.includes("prefers-reduced-motion"), true);
});

test("Fehlerbericht enthält nur die freigegebenen Felder", () => {
  const bericht = require(path.join(__dirname, "..", "src", "renderer", "fehlerbericht.js"));
  const text = bericht.baueBericht({ academy: "0.3.1-dev.12", modul: "it-systemintegration", modulVersion: "1.0.12", seite: "/web/index.html", beschreibung: "Die Seite springt." });
  assert.match(text, /^Academy-Fehlerbericht\n/);
  assert.match(text, /Nichts wurde automatisch gesendet/);
  assert.match(text, /keine Lernantworten/);
  assert.equal(text.includes("geheim"), false);
  assert.throws(() => bericht.baueBericht({ academy: "x", token: "geheim" }));
});

test("Meldeskript wird vom Protokoll eingehängt und bleibt aus injectHost heraus", () => {
  const quelle = fs.readFileSync(path.join(__dirname, "..", "src", "protocol.js"), "utf8");
  const host = quelle.slice(quelle.indexOf("function injectHost"), quelle.indexOf("function injectWorkshopHost"));
  const meldung = quelle.slice(quelle.indexOf("function injectMeldung"), quelle.indexOf("function themeFromUrl"));
  assert.equal(host.includes("fehlerbericht.js"), false);
  assert.equal(host.includes("<script"), false);
  assert.match(meldung, /fehlerbericht\.js/);
  assert.match(meldung, /id="fehler"/);
});
