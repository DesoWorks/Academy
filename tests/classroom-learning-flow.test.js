"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const WEB = path.join(__dirname, "..", "modules", "fachinformatiker-systemintegration", "web");
const daten = require(path.join(WEB, "js", "daten.js"));
const KAT = require(path.join(WEB, "js", "katalog.js"));
const html = fs.readFileSync(path.join(WEB, "index.html"), "utf8");
const app = fs.readFileSync(path.join(WEB, "js", "app.js"), "utf8");
const css = fs.readFileSync(path.join(WEB, "css", "classroom.css"), "utf8");
const werkstatt = fs.readFileSync(path.join(__dirname, "..", "internal", "referenzwerkstatt", "hilfslehrer.html"), "utf8");

test("Lernschritte kommen aus den Moduldaten und tragen die kurzen Namen", () => {
  const katalog = KAT.baue(daten);
  const e1 = katalog.sections.filter((s) => s.lessonId.endsWith(":e1")).sort((a, b) => a.order - b.order);
  assert.deepEqual(e1.map((s) => s.shortTitle), ["Einstieg", "Grundlagen", "Organigramm", "Ausbildung", "Wissenscheck", "Praxis"]);
  e1.forEach((s) => assert.ok(s.title && s.title !== s.shortTitle));
});

test("Die Navigation unterscheidet gesehen, bearbeitet und bestanden und täuscht keinen Abschluss vor", () => {
  assert.ok(app.includes("function schrittStand"));
  assert.ok(app.includes("Aufgabe bestanden"));
  assert.ok(app.includes('taskType === "composite"'));
  assert.ok(!app.includes("Etappe abgeschlossen"));
});

test("Lernbereich zeigt nur den schlafenden Hilfslehrer ohne AUS-Schild", () => {
  assert.ok(html.includes('data-zustand="schlafend"'));
  assert.ok(!html.includes("cr-rund-badge"));
  assert.ok(!html.includes('data-zustand="wach"'));
  assert.match(html, /id="helfer"[^>]*disabled/);
});

test("Die Werkstatt zeigt alle vier Zustände, der Lernbereich nicht", () => {
  ["Schlafend", "Wach", "Nachdenkend", "Offline"].forEach((z) => assert.ok(werkstatt.includes("<h2>" + z + "</h2>")));
  assert.ok(werkstatt.includes('data-zustand="denkt"'));
  assert.ok(werkstatt.includes("hl-stoerung"));
  assert.ok(!html.includes("hl-stoerung"));
});

test("Aufgabenführung spricht von Antwort prüfen und behält die Bewertungslogik", () => {
  assert.ok(app.includes("Antwort prüfen"));
  assert.ok(app.includes("Lerne deinen Ausbildungsbetrieb kennen"));
  assert.ok(app.includes("bewertung.bewerteFeld"));
  assert.ok(app.includes("bewertung.bewerteProdukt"));
  assert.ok(app.includes("kein Lernerfolg"));
});

test("Fortschritt ist ein Academy-Balken und kein natives progress-Element", () => {
  assert.ok(app.includes('role", "meter"'));
  assert.ok(!app.includes('el("progress"'));
  assert.ok(css.includes(".cr-balken"));
});

test("Organigramm bleibt datengetrieben und die Kanten nutzen die Textfarbe", () => {
  assert.ok(app.includes("organigrammSvg"));
  assert.ok(css.includes(".cr-svg-kante"));
  assert.ok(css.includes("color-mix"));
});
