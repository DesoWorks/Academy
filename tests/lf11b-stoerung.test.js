"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const web = path.join(__dirname, "../modules/it-systemintegration/web");
const api = require("../modules/it-systemintegration/web/js/lf11b-stoerung.js");

const RICHTIG = { q1: "beeintraechtigung", q2: "messwert", q3: "p1", q4: "melden" };

test("Die Art der Störung folgt Erreichbarkeit, Antwortzeit und Abbrüchen", () => {
  const basis = { erreichbar: true, antwortzeitSek: 1, grenzwertSek: 2, abbrueche: 0 };
  assert.equal(api.stoerungsart({ ...basis, erreichbar: false }), "ausfall");
  assert.equal(api.stoerungsart({ ...basis, antwortzeitSek: 9 }), "beeintraechtigung");
  assert.equal(api.stoerungsart({ ...basis, abbrueche: 1 }), "beeintraechtigung");
  assert.equal(api.stoerungsart({ ...basis, antwortzeitSek: 2 }), "keine", "Richtwert genau erreicht ist keine Störung");
  assert.equal(api.stoerungsart(basis), "keine");
  assert.throws(() => api.stoerungsart({}), /Unvollständige Messung/);
});

test("Auswirkung, Dringlichkeit und Priorität nach der Regel der Lektion", () => {
  assert.equal(api.auswirkung({ betroffen: 6, team: 12 }), "viele");
  assert.equal(api.auswirkung({ betroffen: 5, team: 12 }), "wenige");
  assert.throws(() => api.auswirkung({ betroffen: 1, team: 0 }), /Unvollständige Messung/);
  assert.equal(api.dringlichkeit({ kundschaftWartet: true }), "hoch");
  assert.equal(api.dringlichkeit({ kundschaftWartet: false }), "niedrig");
  assert.equal(api.prioritaet("viele", "hoch"), 1);
  assert.equal(api.prioritaet("viele", "niedrig"), 2);
  assert.equal(api.prioritaet("wenige", "hoch"), 2);
  assert.equal(api.prioritaet("wenige", "niedrig"), 3);
  assert.throws(() => api.prioritaet("alle", "hoch"), /Unbekannte Einordnung/);
});

test("Die Einordnung des Übungsfalls passt zu den richtigen Antworten und verändert nichts", () => {
  const vorher = JSON.stringify(api.MESSUNG);
  assert.deepEqual(api.einordnen(), { art: "beeintraechtigung", auswirkung: "viele", dringlichkeit: "hoch", prioritaet: 1 });
  assert.equal(JSON.stringify(api.MESSUNG), vorher);
  assert.equal(Object.isFrozen(api.MESSUNG), true);
  assert.equal(Object.isFrozen(api.AUSSAGEN), true);
  assert.equal(Object.isFrozen(api.AUSSAGEN[0]), true);
  assert.deepEqual(api.beobachtungen(), ["antwortzeit", "abbrueche", "anmeldung"]);
  assert.equal(api.AUSSAGEN.filter((a) => a.typ === "vermutung").length, 2);
  assert.equal(RICHTIG.q1, api.einordnen().art);
  assert.equal(RICHTIG.q3, "p" + api.einordnen().prioritaet);
});

test("Antworten, Fortschritt und Abschluss", () => {
  assert.equal(api.alleRichtig(RICHTIG), true);
  assert.equal(api.alleRichtig({ ...RICHTIG, q4: "neustart" }), false);
  assert.equal(api.progress({}), 0);
  assert.equal(api.progress({ answers: RICHTIG, checked: false }), 0, "ungeprüfte Antworten zählen nicht");
  assert.equal(api.progress({ answers: RICHTIG, checked: true, finish: true }), 5);
  assert.equal(api.barWidth({ answers: { q1: "beeintraechtigung" }, checked: true }), 20);
  assert.equal(api.abgeschlossen({ answers: RICHTIG, checked: true, finish: true }), true);
  assert.equal(api.abgeschlossen({ answers: RICHTIG, checked: true, finish: false }), false);
  assert.match(api.progressText({ finish: true }), /1 von 5 Schritten · Abschluss geöffnet/);
});

test("Jede Frage hat eindeutige Optionen und genau eine richtige darunter", () => {
  assert.equal(api.FRAGEN.length, 4);
  for (const f of api.FRAGEN) {
    const ids = f.optionen.map((o) => o.id);
    assert.equal(new Set(ids).size, ids.length, f.id);
    assert.ok(ids.includes(f.richtig), f.id);
    assert.equal(RICHTIG[f.id], f.richtig, f.id);
  }
});

test("Keine Server-, Netz- oder Zugangsdatenanbindung, Radios über :checked", () => {
  const quelle = fs.readFileSync(path.join(web, "js", "lf11b-stoerung.js"), "utf8");
  assert.doesNotMatch(quelle, /fetch\(|XMLHttpRequest|WebSocket|require\(|EventSource|sendBeacon|import\(/);
  assert.doesNotMatch(quelle, /passwor[td]\s*[:=]|kennwort\s*[:=]|token\s*[:=]/i);
  assert.match(quelle, /input\.value = option\.id/);
  assert.match(quelle, /:checked/);
  const html = fs.readFileSync(path.join(web, "module", "lf11b-stoerung.html"), "utf8");
  assert.doesNotMatch(html, /https?:\/\//);
  assert.doesNotMatch(html, /KMK|Rahmenlehrplan/);
});

test("Katalog, Seite und Fortschritt passen zusammen, LF11b bleibt im Aufbau", () => {
  const sandbox = {};
  new Function("window", fs.readFileSync(path.join(web, "js", "module-daten.js"), "utf8"))(sandbox);
  const felder = sandbox.MODULE_DATEN.flatMap((j) => j.module);
  const lf11b = felder.find((m) => m.id === "lf11b");
  assert.equal(lf11b.status, "verfuegbar");
  assert.equal(lf11b.abdeckung, "inhaltlich");
  assert.notEqual(lf11b.abdeckung, "verfuegbar");
  const eintrag = lf11b.unterthemen.filter((u) => u.id === "lf11b-stoerung");
  assert.equal(eintrag.length, 1);
  assert.equal(eintrag[0].datei, "module/lf11b-stoerung.html");
  assert.equal(eintrag[0].page, "lf11b-stoerung");
  assert.equal(sandbox.UEBERSICHT_STATUS.lektionOffen(eintrag[0], lf11b), true);
  assert.equal(sandbox.LEKTION_ART(eintrag[0]), "Mit Übung");
  const lf12b = felder.find((m) => m.id === "lf12b");
  assert.equal(lf12b.status, "verfuegbar");
  assert.equal(lf12b.abdeckung, "inhaltlich");

  const html = fs.readFileSync(path.join(web, "module", "lf11b-stoerung.html"), "utf8");
  assert.match(html, /data-page="lf11b-stoerung"/);
  assert.match(html, /\.\.\/js\/lf11b-stoerung\.js/);
  assert.match(html, /id="questions"/);
  for (const id of ["start", "case", "exercise", "finish", "bar", "pct", "messung", "aussagen", "check", "result", "feedback", "einordnung", "aussagen-ergebnis", "reset", "reset-all", "done"]) {
    assert.match(html, new RegExp('id="' + id + '"'), id);
  }

  const store = {};
  const ctx = { localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } }, setTimeout, dispatchEvent() {} };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(web, "js", "fortschritt.js"), "utf8"), ctx);
  const L = ctx.LERNFORTSCHRITT;
  assert.ok(L.bekannteSchluessel[api.KEY]);
  store[api.KEY] = JSON.stringify({ answers: RICHTIG, checked: true, finish: true });
  assert.equal(L.abgeschlossen("lf11b-stoerung"), true);
  store[api.KEY] = JSON.stringify({ answers: { ...RICHTIG, q3: "p2" }, checked: true, finish: true });
  assert.equal(L.abgeschlossen("lf11b-stoerung"), false);
});
