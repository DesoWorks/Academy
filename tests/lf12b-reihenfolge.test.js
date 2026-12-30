"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const web = path.join(__dirname, "../modules/it-systemintegration/web");
const api = require("../modules/it-systemintegration/web/js/lf12b-reihenfolge.js");

const RICHTIG = { q1: "anforderung", q2: "grundlage", q3: "warten", q4: "nachtest" };
const FOLGE = ["anforderung", "ist", "konzept", "freigabe", "umsetzung", "test", "abnahme"];

test("Die begründete Reihenfolge folgt aus den Voraussetzungen", () => {
  assert.deepEqual(api.begruendeteFolge(), FOLGE);
  assert.equal(api.reihenfolgeRichtig(FOLGE), true);
  assert.deepEqual(api.verstoesse(FOLGE), []);
  for (const s of api.SCHRITTE) {
    assert.ok(s.grund && s.grund.length > 20, s.id + " hat eine Begründung");
    for (const v of s.braucht) assert.ok(api.SCHRITTE.some((x) => x.id === v), s.id + " → " + v);
  }
});

test("Verstöße nennen den Schritt, seine fehlende Voraussetzung und die Begründung", () => {
  const umsetzungVorFreigabe = ["anforderung", "ist", "konzept", "umsetzung", "freigabe", "test", "abnahme"];
  assert.equal(api.reihenfolgeRichtig(umsetzungVorFreigabe), false);
  const v = api.verstoesse(umsetzungVorFreigabe);
  assert.equal(v.length, 1);
  assert.equal(v[0].schritt, "umsetzung");
  assert.equal(v[0].braucht, "freigabe");
  assert.match(v[0].grund, /Freigabe/);
  const abnahmeVorTest = ["anforderung", "ist", "konzept", "freigabe", "umsetzung", "abnahme", "test"];
  assert.deepEqual(api.verstoesse(abnahmeVorTest).map((x) => x.schritt), ["abnahme"]);
  assert.equal(api.reihenfolgeRichtig(api.START_FOLGE.slice()), false, "Der Notizzettel ist anfangs nicht stimmig");
  assert.ok(api.verstoesse(api.START_FOLGE.slice()).length > 0);
});

test("Unvollständige oder doppelte Folgen werden nicht als richtig gewertet", () => {
  assert.equal(api.vollstaendig(FOLGE.slice(0, 6)), false);
  assert.equal(api.vollstaendig([...FOLGE.slice(0, 6), "anforderung"]), false);
  assert.equal(api.vollstaendig([...FOLGE.slice(0, 6), "bestellen"]), false);
  assert.equal(api.vollstaendig("anforderung"), false);
  assert.throws(() => api.verstoesse(FOLGE.slice(0, 3)), /Unvollständige Reihenfolge/);
  assert.equal(api.reihenfolgeRichtig(FOLGE.slice(0, 3)), false);
  assert.equal(api.reihenfolgeRichtig(undefined), false);
});

test("Verschieben erzeugt eine neue Folge und lässt die alte unverändert", () => {
  const alt = FOLGE.slice();
  const neu = api.verschiebe(alt, 4, -1);
  assert.deepEqual(alt, FOLGE);
  assert.deepEqual(neu.slice(3, 5), ["umsetzung", "freigabe"]);
  assert.deepEqual(api.verschiebe(alt, 0, -1), FOLGE, "Oberer Rand bleibt stehen");
  assert.deepEqual(api.verschiebe(alt, 6, 1), FOLGE, "Unterer Rand bleibt stehen");
  assert.equal(Object.isFrozen(api.SCHRITTE), true);
  assert.equal(Object.isFrozen(api.SCHRITTE[0]), true);
  assert.equal(Object.isFrozen(api.START_FOLGE), true);
  assert.equal(Object.isFrozen(api.PROJEKT), true);
});

test("Antworten, Fortschritt und Abschluss", () => {
  const voll = { answers: RICHTIG, checked: true, order: FOLGE, orderChecked: true, finish: true };
  assert.equal(api.alleRichtig(RICHTIG), true);
  assert.equal(api.alleRichtig({ ...RICHTIG, q3: "vorziehen" }), false);
  assert.equal(api.progress({}), 0);
  assert.equal(api.progress({ answers: RICHTIG, checked: false }), 0, "ungeprüfte Antworten zählen nicht");
  assert.equal(api.progress({ order: FOLGE, orderChecked: false }), 0, "ungeprüfte Reihenfolge zählt nicht");
  assert.equal(api.progress(voll), 6);
  assert.equal(api.barWidth({ answers: { q1: "anforderung" }, checked: true }), 17);
  assert.equal(api.abgeschlossen(voll), true);
  assert.equal(api.abgeschlossen({ ...voll, finish: false }), false);
  assert.equal(api.abgeschlossen({ ...voll, order: api.START_FOLGE.slice() }), false);
  assert.equal(api.abgeschlossen({ ...voll, orderChecked: false }), false);
  assert.match(api.progressText({ finish: true }), /1 von 6 Schritten · Abschluss geöffnet/);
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
  const quelle = fs.readFileSync(path.join(web, "js", "lf12b-reihenfolge.js"), "utf8");
  assert.doesNotMatch(quelle, /fetch\(|XMLHttpRequest|WebSocket|require\(|EventSource|sendBeacon|import\(/);
  assert.doesNotMatch(quelle, /passwor[td]\s*[:=]|kennwort\s*[:=]|token\s*[:=]/i);
  assert.match(quelle, /input\.value = option\.id/);
  assert.match(quelle, /:checked/);
  const html = fs.readFileSync(path.join(web, "module", "lf12b-reihenfolge.html"), "utf8");
  assert.doesNotMatch(html, /https?:\/\//);
  assert.doesNotMatch(html, /KMK|Rahmenlehrplan/);
});

test("Katalog, Seite und Fortschritt passen zusammen, LF12b bleibt im Aufbau", () => {
  const sandbox = {};
  new Function("window", fs.readFileSync(path.join(web, "js", "module-daten.js"), "utf8"))(sandbox);
  const felder = sandbox.MODULE_DATEN.flatMap((j) => j.module);
  const lf12b = felder.find((m) => m.id === "lf12b");
  assert.equal(lf12b.status, "verfuegbar");
  assert.equal(lf12b.abdeckung, "inhaltlich");
  assert.notEqual(lf12b.abdeckung, "verfuegbar");
  const eintrag = lf12b.unterthemen.filter((u) => u.id === "lf12b-reihenfolge");
  assert.equal(eintrag.length, 1);
  assert.equal(eintrag[0].datei, "module/lf12b-reihenfolge.html");
  assert.equal(eintrag[0].page, "lf12b-reihenfolge");
  assert.equal(sandbox.UEBERSICHT_STATUS.lektionOffen(eintrag[0], lf12b), true);
  assert.equal(sandbox.LEKTION_ART(eintrag[0]), "Mit Übung");

  const html = fs.readFileSync(path.join(web, "module", "lf12b-reihenfolge.html"), "utf8");
  assert.match(html, /data-page="lf12b-reihenfolge"/);
  assert.match(html, /\.\.\/js\/lf12b-reihenfolge\.js/);
  for (const id of ["start", "case", "exercise", "finish", "bar", "pct", "projekt", "notizzettel", "sortierung", "order-status", "order-check", "order-result", "order-feedback", "questions", "check", "result", "feedback", "begruendung", "reset", "reset-all", "done"]) {
    assert.match(html, new RegExp('id="' + id + '"'), id);
  }

  const store = {};
  const ctx = { localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } }, setTimeout, dispatchEvent() {} };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(web, "js", "fortschritt.js"), "utf8"), ctx);
  const L = ctx.LERNFORTSCHRITT;
  assert.ok(L.bekannteSchluessel[api.KEY]);
  const voll = { answers: RICHTIG, checked: true, order: FOLGE, orderChecked: true, finish: true };
  store[api.KEY] = JSON.stringify(voll);
  assert.equal(L.abgeschlossen("lf12b-reihenfolge"), true);
  assert.equal(L.abgeschlossen("lf12b-reihenfolge"), api.abgeschlossen(voll), "Fortschritt und Lektion urteilen gleich");
  store[api.KEY] = JSON.stringify({ ...voll, answers: { ...RICHTIG, q3: "vorziehen" } });
  assert.equal(L.abgeschlossen("lf12b-reihenfolge"), false);
  store[api.KEY] = JSON.stringify({ ...voll, order: api.START_FOLGE.slice() });
  assert.equal(L.abgeschlossen("lf12b-reihenfolge"), false);
  store[api.KEY] = JSON.stringify({ ...voll, orderChecked: false });
  assert.equal(L.abgeschlossen("lf12b-reihenfolge"), false);
});

test("Die Seite läuft mit einem Minimal-DOM ohne Server und speichert lokal", () => {
  const elemente = {};
  function el(id) {
    if (!elemente[id]) {
      elemente[id] = { id, hidden: false, textContent: "", style: {}, dataset: {}, children: [], disabled: false,
        appendChild(c) { this.children.push(c); return c; }, append(...c) { this.children.push(...c); },
        addEventListener(t, f) { this["on" + t] = f; }, setAttribute() {}, removeAttribute() {}, focus() {} };
    }
    return elemente[id];
  }
  const store = {};
  const ctx = {
    localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
    scrollTo() {}, confirm: () => true,
    document: {
      getElementById: el,
      createElement: (t) => { const e = el("neu-" + Math.random()); e.tag = t; return e; },
      querySelectorAll: () => [],
      querySelector: () => null
    }
  };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(web, "js", "lf12b-reihenfolge.js"), "utf8"), ctx);
  assert.equal(el("sortierung").children.length, 7);
  el("order-check").onclick();
  assert.equal(el("order-result").hidden, false);
  const gespeichert = JSON.parse(store[api.KEY]);
  assert.equal(gespeichert.orderChecked, true);
  assert.deepEqual(gespeichert.order, api.START_FOLGE.slice());
  assert.ok(el("order-feedback").children.length > 0, "Verstöße werden gezeigt");
});
