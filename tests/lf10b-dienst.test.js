"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const web = path.join(__dirname, "../modules/it-systemintegration/web");
const api = require("../modules/it-systemintegration/web/js/lf10b-dienst.js");

test("Die Regel erkennt nur automatisch startende, gestoppte Dienste als auffällig", () => {
  assert.equal(api.DIENSTE.length, 5);
  assert.deepEqual(api.auffaellige(), ["inventar"]);
  assert.equal(api.bewerteDienst({ id: "x", zustand: "gestoppt", start: "manuell" }), "ok");
  assert.equal(api.bewerteDienst({ id: "x", zustand: "gestoppt", start: "deaktiviert" }), "ok");
  assert.equal(api.bewerteDienst({ id: "x", zustand: "laeuft", start: "automatisch" }), "ok");
  assert.equal(api.bewerteDienst({ id: "x", zustand: "gestoppt", start: "automatisch" }), "auffaellig");
  assert.throws(() => api.bewerteDienst({ id: "x", zustand: "kaputt", start: "automatisch" }), /Unbekannter Dienstzustand/);
});

test("Die Prüfschleife wendet die Regel auf eigene Listen an und verändert nichts", () => {
  const liste = [
    { id: "a", name: "A", zustand: "gestoppt", start: "automatisch" },
    { id: "b", name: "B", zustand: "gestoppt", start: "automatisch" },
    { id: "c", name: "C", zustand: "laeuft", start: "manuell" }
  ];
  assert.deepEqual(api.auffaellige(liste), ["a", "b"]);
  assert.equal(liste[0].zustand, "gestoppt");
  assert.equal(Object.isFrozen(api.DIENSTE), true);
  assert.equal(Object.isFrozen(api.DIENSTE[0]), true);
  assert.match(api.alsSkriptText(), /1 auffällige Dienste/);
});

test("Antworten, Fortschritt und Abschluss", () => {
  const richtig = { q1: "inventar", q2: "protokoll", q3: "gleich", q4: "lesen" };
  assert.equal(api.alleRichtig(richtig), true);
  assert.equal(api.alleRichtig({ ...richtig, q2: "neustart" }), false);
  assert.equal(api.progress({}), 0);
  assert.equal(api.progress({ answers: richtig, checked: false }), 0, "ungeprüfte Antworten zählen nicht");
  assert.equal(api.progress({ answers: richtig, checked: true, finish: true }), 5);
  assert.equal(api.barWidth({ answers: { q1: "inventar" }, checked: true }), 20);
  assert.equal(api.abgeschlossen({ answers: richtig, checked: true, finish: true }), true);
  assert.equal(api.abgeschlossen({ answers: richtig, checked: true, finish: false }), false);
});

test("Jede Frage hat genau eine richtige Option unter ihren Optionen", () => {
  for (const f of api.FRAGEN) {
    const ids = f.optionen.map((o) => o.id);
    assert.equal(new Set(ids).size, ids.length, f.id);
    assert.ok(ids.includes(f.richtig), f.id);
  }
});

test("Keine Server-, Netz- oder Zugangsdatenanbindung", () => {
  const quelle = fs.readFileSync(path.join(web, "js", "lf10b-dienst.js"), "utf8");
  assert.doesNotMatch(quelle, /fetch\(|XMLHttpRequest|WebSocket|require\(|EventSource|sendBeacon/);
  assert.doesNotMatch(quelle, /passwor[td]\s*[:=]|kennwort\s*[:=]|token\s*[:=]/i);
  assert.match(quelle, /':checked'|":checked"|:checked/);
});

test("Katalog, Seite und Fortschritt passen zusammen, LF10b bleibt im Aufbau", () => {
  const sandbox = {};
  new Function("window", fs.readFileSync(path.join(web, "js", "module-daten.js"), "utf8"))(sandbox);
  const lf10b = sandbox.MODULE_DATEN.flatMap((j) => j.module).find((m) => m.id === "lf10b");
  assert.equal(lf10b.abdeckung, "inhaltlich");
  assert.notEqual(lf10b.abdeckung, "verfuegbar");
  const eintrag = lf10b.unterthemen.filter((u) => u.id === "lf10b-dienst");
  assert.equal(eintrag.length, 1);
  assert.equal(eintrag[0].datei, "module/lf10b-dienst.html");
  assert.equal(sandbox.UEBERSICHT_STATUS.lektionOffen(eintrag[0], lf10b), true);
  const html = fs.readFileSync(path.join(web, "module", "lf10b-dienst.html"), "utf8");
  assert.match(html, /data-page="lf10b-dienst"/);
  assert.match(html, /\.\.\/js\/lf10b-dienst\.js/);
  assert.match(html, /id="questions"/);

  const store = {};
  const ctx = { localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } }, setTimeout, dispatchEvent() {} };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(web, "js", "fortschritt.js"), "utf8"), ctx);
  const L = ctx.LERNFORTSCHRITT;
  assert.ok(L.bekannteSchluessel[api.KEY]);
  store[api.KEY] = JSON.stringify({ answers: { q1: "inventar", q2: "protokoll", q3: "gleich", q4: "lesen" }, checked: true, finish: true });
  assert.equal(L.abgeschlossen("lf10b-dienst"), true);
  store[api.KEY] = JSON.stringify({ answers: { q1: "alt" }, checked: true, finish: true });
  assert.equal(L.abgeschlossen("lf10b-dienst"), false);
});
