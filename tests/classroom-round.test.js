"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const WEB = path.join(ROOT, "modules", "fachinformatiker-systemintegration", "web");
const daten = require(path.join(WEB, "js", "daten.js"));
const runde = require(path.join(ROOT, "src", "renderer", "learn", "round.js"));
const ordnung = require(path.join(ROOT, "src", "renderer", "learn", "order.js"));
const app = fs.readFileSync(path.join(WEB, "js", "app.js"), "utf8");
const protocol = fs.readFileSync(path.join(ROOT, "src", "protocol.js"), "utf8");
const html = fs.readFileSync(path.join(WEB, "index.html"), "utf8");

function aufgabe(frage) {
  return {
    id: frage.id,
    type: frage.typ,
    fixed: !!frage.reihenfolgeFest,
    optionIds: (frage.optionen || []).map((p) => p[0])
  };
}

function zustandMit(fragen, fremd) {
  const tasks = {};
  const orders = {};
  const hints = {};
  for (const frage of fragen) {
    const erste = frage.optionen ? frage.optionen[0][0] : "";
    tasks[frage.id] = {
      id: frage.id,
      type: frage.typ,
      value: frage.typ === "multi" ? [erste] : (frage.typ === "match" ? { zeile: "x" } : erste),
      parts: null,
      checkedValue: frage.typ === "multi" ? [erste] : erste,
      verdict: "falsch",
      partVerdicts: null
    };
    if (frage.optionen) orders[frage.id] = { round: 1, order: frage.optionen.map((p) => p[0]) };
    hints[frage.id] = 3;
  }
  Object.assign(tasks, fremd.tasks || {});
  Object.assign(orders, fremd.orders || {});
  return {
    tasks,
    orders,
    hints,
    hintsView: {},
    drafts: fremd.drafts || { "p1-profil": "bleibt" },
    attempts: fremd.attempts || [{ id: "attempt-alt", verdict: "richtig" }]
  };
}

test("Gemeinsame Runde setzt nur den aktuellen Wissenscheck zurück und mischt unabhängig", () => {
  const e1 = daten.FRAGEN.filter((f) => f.etappe === "e1");
  const e2 = daten.FRAGEN.filter((f) => f.etappe === "e2");
  const vorher = zustandMit(e1.concat(e2), {
    tasks: { "p1-profil": { id: "p1-profil", type: "text", value: "Entwurf bleibt", checkedValue: "Entwurf bleibt", verdict: "richtig" } },
    orders: { "q-e2-angebot": { round: 4, order: ["fest", "bleibt"] } }
  });
  const versuche = JSON.stringify(vorher.attempts);
  const entwurf = JSON.stringify(vorher.drafts);
  const e2Vorher = JSON.stringify(e2.map((f) => ({ task: vorher.tasks[f.id], order: vorher.orders[f.id], hint: vorher.hints[f.id] })));
  const sequenz = [0, 0, 0, 0.99, 0.99, 0.99, 0.2, 0.2, 0.2, 0.5, 0.5, 0.5];
  let zeiger = 0;
  const random = () => sequenz[zeiger++] ?? 0.5;
  const nachher = runde.starteRunde(vorher, e1.map(aufgabe), { random });
  assert.equal(JSON.stringify(vorher.attempts), versuche);
  assert.equal(JSON.stringify(vorher.drafts), entwurf);
  assert.equal(JSON.stringify(vorher.tasks["p1-profil"]), JSON.stringify(nachher.tasks["p1-profil"]));
  assert.equal(JSON.stringify(e2.map((f) => ({ task: nachher.tasks[f.id], order: nachher.orders[f.id], hint: nachher.hints[f.id] }))), e2Vorher);
  for (const frage of e1) {
    assert.equal(nachher.hints[frage.id], 3);
    assert.equal(nachher.hintsView[frage.id], "zu");
    const task = nachher.tasks[frage.id];
    assert.equal(task.verdict, null);
    assert.equal(task.checkedValue, null);
    assert.equal(runde.hatEingabe(task), false);
    if (frage.typ === "single" || frage.typ === "multi") {
      assert.equal(nachher.orders[frage.id].round, 2);
      assert.deepEqual(nachher.orders[frage.id].order.slice().sort(), frage.optionen.map((p) => p[0]).sort());
    }
  }
  const gemischt = e1.filter((f) => f.typ === "single" || f.typ === "multi").map((f) => nachher.orders[f.id].order.join(","));
  assert.ok(new Set(gemischt).size > 1, "jede Aufgabe bekommt einen eigenen Zufallslauf");
  const wieder = ordnung.reihenfolge(e1[0].optionen.map((p) => p[0]), nachher.orders[e1[0].id], { random: () => 0.1 });
  assert.deepEqual(wieder.order, nachher.orders[e1[0].id].order);
  assert.equal(wieder.created, false);
});

test("Abbruch der Bestätigung ändert keine Daten", () => {
  const frage = daten.FRAGEN.find((f) => f.etappe === "e1");
  const vorher = zustandMit([frage], {});
  const bild = JSON.stringify(vorher);
  assert.equal(runde.darfStarten(true, false), false);
  assert.equal(runde.darfStarten(true, undefined), false);
  assert.equal(runde.darfStarten(false, false), true);
  if (!runde.darfStarten(true, false)) {
    assert.equal(JSON.stringify(vorher), bild);
  } else {
    runde.starteRunde(vorher, [aufgabe(frage)]);
  }
  assert.equal(JSON.stringify(vorher), bild);
  assert.match(app, /if \(!runde\.darfStarten\(hat, true\)\) return;/);
  assert.doesNotMatch(app, /window\.confirm\(/);
  assert.match(app, /cr-runde-frage/);
  assert.match(app, /Abbrechen/);
});

test("Hilfen bleiben geschlossen, die Stufe bleibt, die Oberfläche zeigt den Knopf nur einmal", () => {
  assert.match(app, /hintsView\[schluessel\] === "zu"/);
  assert.match(app, /delete dok\.progress\.hintsView\[schluessel\]/);
  assert.doesNotMatch(app, /dok\.progress\.hints\[schluessel\] = 0/);
  assert.equal((app.match(/knopf\("Neue Aufgabenrunde"/g) || []).length, 1);
  assert.match(app, /function wissenscheckKopf/);
  assert.doesNotMatch(fs.readFileSync(path.join(ROOT, "src", "renderer", "learn", "render.js"), "utf8"), /Neue Aufgabenrunde/);
  assert.match(protocol, /learn\/round\.js/);
  assert.match(html, /\/__academy\/learn\/round\.js/);
  assert.equal(fs.existsSync(path.join(ROOT, "src", "renderer", "learn", "round.js")), true);
});

test("Feste Reihenfolge und Zuordnung werden nicht gemischt", () => {
  const fest = { id: "fest", type: "single", fixed: true, optionIds: ["a", "b", "c"] };
  const zuordnung = { id: "zu", type: "match", fixed: false, optionIds: ["a", "b"] };
  const vorher = {
    tasks: {},
    orders: { fest: { round: 1, order: ["a", "b", "c"] } },
    hints: { fest: 1 },
    hintsView: {}
  };
  const nachher = runde.starteRunde(vorher, [fest, zuordnung], { random: () => 0 });
  assert.deepEqual(nachher.orders.fest.order, ["a", "b", "c"]);
  assert.equal(nachher.orders.zu, undefined);
  assert.equal(nachher.hints.fest, 1);
  assert.equal(nachher.hintsView.fest, "zu");
  assert.equal(nachher.hintsView.zu, "zu");
});
