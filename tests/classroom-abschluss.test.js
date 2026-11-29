"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const WEB = path.join(ROOT, "modules", "fachinformatiker-systemintegration", "web");
const daten = require(path.join(WEB, "js", "daten.js"));
const KAT = require(path.join(WEB, "js", "katalog.js"));
const Abschluss = require(path.join(WEB, "js", "abschluss.js"));

const app = fs.readFileSync(path.join(WEB, "js", "app.js"), "utf8");
const css = fs.readFileSync(path.join(WEB, "css", "classroom.css"), "utf8");
const html = fs.readFileSync(path.join(WEB, "index.html"), "utf8");

function modell(versuche, extra) {
  const katalog = KAT.baue(daten);
  const lesson = katalog.lessons.filter((l) => l.id.endsWith(":lesson:e1"))[0];
  const regel = katalog.completionRules.filter((r) => r.id === lesson.completionRuleId)[0];
  const ids = regel.requiredTaskIds.filter((id) => KAT.oeffenbar(katalog, id).ok);
  const tasks = ids.map((id) => katalog.tasks.filter((t) => t.id === id)[0]);
  const feld = katalog.fields.filter((f) => f.id === lesson.fieldId)[0];
  return Abschluss.baue(Object.assign({
    lesson: lesson,
    field: feld,
    lessons: katalog.lessons,
    tasks: tasks,
    attempts: versuche,
    contentVersion: katalog.contentVersion,
    fortschritt: { bearbeitet: versuche.length, gesamt: ids.length },
    wissen: { richtig: 0, teilweise: 0, falsch: 0, bewertet: 0 },
    oeffenbar: (id) => KAT.oeffenbar(katalog, id)
  }, extra || {}));
}

test("Vollständig bearbeitete Etappe weist keine offenen Pflichtaufgaben aus und bescheinigt nichts", () => {
  const katalog = KAT.baue(daten);
  const lesson = katalog.lessons.filter((l) => l.id.endsWith(":lesson:e1"))[0];
  const regel = katalog.completionRules.filter((r) => r.id === lesson.completionRuleId)[0];
  const versuche = regel.requiredTaskIds.map((id) => ({ taskId: id, verdict: "richtig", contentVersion: katalog.contentVersion }));
  const vorher = JSON.stringify(versuche);
  const m = modell(versuche);
  assert.equal(m.offen.length, 0);
  assert.equal(m.titel, "Etappe 1: Betrieb und Ausbildung");
  assert.match(m.hinweis, /kein fachliches Bestehen/);
  assert.equal(JSON.stringify(versuche), vorher);
});

test("Unvollständige Bearbeitung weist die offenen Aufgaben aus und behält die Versuche", () => {
  const katalog = KAT.baue(daten);
  const lesson = katalog.lessons.filter((l) => l.id.endsWith(":lesson:e1"))[0];
  const regel = katalog.completionRules.filter((r) => r.id === lesson.completionRuleId)[0];
  const einer = { taskId: regel.requiredTaskIds[0], verdict: "falsch", contentVersion: katalog.contentVersion, answer: "bleibt" };
  const m = modell([einer]);
  assert.ok(m.offen.length >= 1);
  assert.equal(m.offen.some((o) => o.id === regel.requiredTaskIds[0]), false);
  assert.equal(einer.answer, "bleibt");
  assert.equal(einer.verdict, "falsch");
});

test("Rückkehr zielt auf das Lernfeld der Etappe, die Folgeetappe bleibt gesperrt", () => {
  const m = modell([]);
  assert.equal(m.fieldId.endsWith(":field:lf01"), true);
  assert.equal(m.yearId.endsWith(":year:1"), true);
  assert.equal(m.naechste.vorhanden, true);
  assert.equal(m.naechste.verfuegbar, false);
  assert.match(m.naechste.grund, /Noch nicht in der Lernplattform/);
  assert.match(m.naechste.label, /Etappe 2/);
});

test("Ohne Folgeetappe bleibt der Weitergang deaktiviert und begründet", () => {
  const m = modell([], {
    lessons: [{ id: "m:lesson:nur", fieldId: "m:field:x", order: 1, label: "Etappe 1", title: "Einzig" }],
    lesson: { id: "m:lesson:nur", fieldId: "m:field:x", order: 1, label: "Etappe 1", title: "Einzig" },
    field: { id: "m:field:x", yearId: "m:year:1" },
    tasks: [],
    oeffenbar: () => ({ ok: false, reason: "soll nicht gefragt werden" })
  });
  assert.equal(m.naechste.vorhanden, false);
  assert.equal(m.naechste.verfuegbar, false);
  assert.match(m.naechste.grund, /keine weitere Etappe/);
});

test("Historische Formalbezeichnungen ersetzen nur die Anzeige", () => {
  const roh = { verdict: "teilweise belegt" };
  assert.equal(Abschluss.sichtbaresUrteil(roh.verdict), "Nur ein Teil der Angaben erkannt");
  assert.equal(Abschluss.sichtbaresUrteil("belegt"), "Angaben im Text erkannt");
  assert.equal(Abschluss.sichtbaresUrteil("noch nicht belegt"), "Angaben im Text noch nicht erkannt");
  assert.equal(Abschluss.sichtbaresUrteil("richtig"), "richtig");
  assert.equal(Abschluss.sichtbaresUrteil("teilweise"), "teilweise");
  assert.equal(roh.verdict, "teilweise belegt");
});

test("Formale Praxisprüfung bleibt getrennt von den Verständnisfragen", () => {
  const katalog = KAT.baue(daten);
  const produkt = katalog.tasks.filter((t) => t.taskType === "composite")[0];
  const m = modell([{ taskId: produkt.id, verdict: "belegt", contentVersion: katalog.contentVersion }]);
  assert.equal(m.praxis.length, 1);
  assert.equal(m.praxis[0].anzeige, "Angaben im Text erkannt");
  assert.equal(m.praxis[0].id, produkt.id);
  assert.equal(m.offen.some((o) => o.id === produkt.id), false);
});

test("Die Lernfläche verdrahtet den Abschluss ohne Bescheinigung und ohne neue Zählung", () => {
  assert.match(html, /js\/abschluss\.js/);
  assert.match(app, /AcademyAbschluss/);
  assert.match(app, /Etappe abschließen/);
  assert.doesNotMatch(app, /Etappe abgeschlossen/);
  assert.match(app, /Zurück zum Lernfeld/);
  assert.match(app, /Nächste Etappe/);
  assert.match(app, /abschluss: true/);
  assert.match(app, /sichtbaresUrteil\(a\.verdict\)/);
  assert.match(app, /verfügbaren Lerninhalte/);
  assert.match(app, /function lektionsFortschritt/);
  assert.doesNotMatch(app, /Etappe bestanden|Auszeichnung verdient|künstliche Punkte/);
  assert.match(css, /\.cr-abschluss[\s\S]*var\(--farbe-akzent/);
  assert.doesNotMatch(css, /\.cr-abschluss[^{]*\{[^}]*color:\s*#000/);
});

test("Der QA-Start öffnet nur den exakten Abschluss und keine fremde Einheit", () => {
  const fenster = fs.readFileSync(path.join(ROOT, "src", "window.js"), "utf8");
  const modul = fs.readFileSync(path.join(ROOT, "src", "renderer", "module.js"), "utf8");
  const start = /^academy:\/\/app\/[A-Za-z0-9./_-]+(\?lernstart=(?:e1-verstaendnis|e1-abschluss|e1))?(#[A-Za-z0-9._-]+)?$/;
  assert.match(app, /lernstart === "e1-abschluss"/);
  assert.doesNotMatch(app, /sectionId: lernstart/);
  assert.match(fenster, /e1-abschluss/);
  assert.match(modul, /lernstart === "e1-abschluss"/);
  assert.equal(start.test("academy://app/module.html?lernstart=e1-abschluss#desoworks.fachinformatiker-systemintegration"), true);
  assert.equal(start.test("academy://app/module.html?lernstart=e1-evil#modul"), false);
  assert.equal(start.test("academy://app/module.html?lernstart=e1-abschluss&x=1"), false);
});
