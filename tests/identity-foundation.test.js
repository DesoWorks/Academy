"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const learn = require("../src/renderer/learn/machine");
const updates = require("../src/renderer/learn/update-state");
const { THEME_CONTRACT_SUPPORTED, ACCENT_IDS } = require("../src/modules/spec");
const { resolveAcademyPath } = require("../src/protocol-path");

const root = path.join(__dirname, "..");

test("Zustandsmaschine verrät vor der Prüfung nichts und entwertet danach", () => {
  let task = learn.createTask("single", "frage");
  assert.equal(learn.statusLine(task).state, "unbeantwortet");
  assert.equal(learn.statusLine(task).reveal, false);
  const refused = learn.check(task, () => ({ verdict: "richtig" }));
  assert.equal(refused.accepted, false);
  assert.equal(refused.task.verdict, null);
  task = learn.setValue(task, "a");
  assert.equal(learn.statusLine(task).state, "beantwortet");
  assert.equal(learn.statusLine(task).symbol, "●");
  assert.equal(learn.statusLine(task).reveal, false);
  const graded = learn.check(task, () => ({ verdict: "falsch" }));
  assert.equal(graded.accepted, true);
  assert.equal(learn.statusLine(graded.task).reveal, true);
  assert.equal(learn.statusLine(graded.task).state, "falsch");
  const changed = learn.setValue(graded.task, "b");
  assert.equal(learn.statusLine(changed).state, "geaendert");
  assert.equal(learn.statusLine(changed).reveal, false);
  const restored = learn.setValue(changed, "a");
  assert.equal(learn.statusLine(restored).state, "falsch");
  const cleared = learn.setValue(changed, "");
  assert.equal(learn.statusLine(cleared).state, "unbeantwortet");
});

test("Einfachauswahl hat kein Teilergebnis, IP-Format ist kein Fachurteil", () => {
  const task = learn.setValue(learn.createTask("single", "s"), "a");
  assert.throws(() => learn.check(task, () => ({ verdict: "teilweise" })), /Teilergebnis/);
  const ip = learn.setValue(learn.createTask("ip", "netz"), "10.0.0");
  assert.equal(learn.statusLine(ip).state, "unbeantwortet");
  assert.match(learn.statusLine(ip).hint, /kein Fachurteil/);
  assert.equal(learn.check(ip, () => ({ verdict: "richtig" })).accepted, false);
  const valid = learn.setValue(ip, "10.0.0.1");
  assert.equal(learn.statusLine(valid).state, "beantwortet");
  assert.equal(learn.statusLine(valid).hint, "");
});

test("Mehrteilige Aufgabe bleibt getrennt und unvollständig ungeprüft", () => {
  let task = learn.createTask("composite", "mix");
  task.parts = [
    { id: "netz", type: "ip", value: "" },
    { id: "wahl", type: "bool", value: "" }
  ];
  task = learn.setPart(task, "netz", "192.168.1.1");
  assert.equal(learn.statusLine(task).state, "unbeantwortet");
  task = learn.setPart(task, "wahl", "ja");
  const graded = learn.check(task, () => ({
    verdict: "teilweise",
    parts: [
      { id: "netz", verdict: "richtig", title: "Richtig", symbol: "✓", label: "Netz" },
      { id: "wahl", verdict: "falsch", title: "Falsch", symbol: "✕", label: "Auswahl" }
    ]
  }));
  assert.equal(learn.statusLine(graded.task).state, "teilweise");
  assert.equal(graded.task.partVerdicts.length, 2);
});

test("Neuere Lernstandfassung wird nicht überschrieben", () => {
  assert.equal(learn.acceptWrite('{"schema":"academy.learn.v2","tasks":{}}', learn.emptyDocument()), false);
  assert.equal(learn.acceptWrite('{"schema":"academy.learn.v1","tasks":{}}', learn.emptyDocument()), true);
  assert.equal(learn.readDocument('{"schema":"academy.learn.v9"}').schema, learn.SCHEMA);
});

test("Updatephasen erfinden keinen Fortschritt und behaupten keine Gesamtabnahme", () => {
  const ready = updates.describeUpdate({ phase: "ready", message: "Paket bereit." });
  assert.equal(ready.title, "Bereit zur Installation");
  assert.equal(ready.claimsAllChecks, false);
  assert.equal(ready.received, null);
  const download = updates.describeUpdate({ phase: "downloading", received: 20, total: 100 });
  assert.equal(download.indeterminate, false);
  assert.equal(download.total, 100);
  const unknown = updates.describeUpdate({ phase: "downloading" });
  assert.equal(unknown.indeterminate, true);
  assert.equal(updates.describeUpdate({ phase: "verifying" }).detail.includes("Herausgebersignatur"), true);
});

test("Theme-Vertrag 1 bleibt, Akzent ist ein Zusatzvertrag", () => {
  assert.equal(THEME_CONTRACT_SUPPORTED, 1);
  assert.ok(ACCENT_IDS.includes("standard"));
  assert.ok(ACCENT_IDS.includes("steel-blue"));
  assert.equal(ACCENT_IDS.includes("hell"), false);
});

test("Werkstatt liegt nicht im Paketpfad und lässt keine Traversierung zu", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  const listed = JSON.stringify(pkg.build.files) + JSON.stringify(pkg.build.extraResources);
  assert.equal(listed.includes("internal"), false);
  assert.equal(listed.includes("referenzwerkstatt"), false);
  assert.throws(() => resolveAcademyPath(path.join(root, "internal", "referenzwerkstatt"), "../package.json"), /gesperrt|traversal|außerhalb/i);
  assert.equal(fs.existsSync(path.join(root, "modules", "intern.referenzwerkstatt")), false);
});
