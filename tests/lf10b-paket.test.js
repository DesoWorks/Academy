"use strict";

/* Lernfeld 10b als Paket: zehn Lektionen mit Übungsdaten (fünf aus dem ersten Paket, fünf aus dem Lückenpaket),
 * Serverwerkstatt, Lernzielkontrolle.
 * Prüft Daten, Ablauf, Fortschrittsregeln, Katalog, Seiten und die Abwesenheit von Netz- und Zugangsdaten. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const web = path.join(__dirname, "../modules/it-systemintegration/web");
const LEKTIONEN = require("../modules/it-systemintegration/web/js/lf10b-lektionen.js");
const engine = require("../modules/it-systemintegration/web/js/lf10b-lektion.js");
const kontrolle = require("../modules/it-systemintegration/web/js/lf10b-kontrolle.js");
const werkstatt = require("../modules/it-systemintegration/web/js/lf10b-werkstatt.js");

const NEU = ["lf10b-anforderung", "lf10b-rechte", "lf10b-skript", "lf10b-ueberwachung", "lf10b-sicherung",
  "lf10b-verzeichnis", "lf10b-fernwartung", "lf10b-haertung", "lf10b-virtualisierung", "lf10b-shell"];
const ALLE_LEKTIONEN = ["lf10b-dienst", ...NEU];

function richtigeAntworten(l) {
  return Object.fromEntries(l.fragen.map((f) => [f.id, f.richtig]));
}
function fortschrittKontext() {
  const store = {};
  const ctx = { localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } }, setTimeout, dispatchEvent() {} };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(web, "js", "fortschritt.js"), "utf8"), ctx);
  return { store, L: ctx.LERNFORTSCHRITT };
}
function katalog() {
  const sandbox = {};
  new Function("window", fs.readFileSync(path.join(web, "js", "module-daten.js"), "utf8"))(sandbox);
  return sandbox;
}

test("Zehn Lektionen mit eindeutigen Options-IDs und genau einer richtigen Option", () => {
  assert.deepEqual(Object.keys(LEKTIONEN).sort(), [...NEU].sort());
  for (const id of NEU) {
    const l = LEKTIONEN[id];
    assert.equal(l.id, id);
    assert.equal(l.key, "it-ausbildung." + id + ".v1");
    assert.equal(l.fragen.length, 4, id);
    assert.equal(Object.isFrozen(l), true);
    for (const f of l.fragen) {
      const ids = f.optionen.map((o) => o.id);
      assert.equal(new Set(ids).size, ids.length, id + " " + f.id);
      assert.ok(ids.includes(f.richtig), id + " " + f.id);
      assert.ok(f.hinweis.length > 20, id + " " + f.id + " braucht einen Hinweis");
      for (const o of f.optionen) assert.ok(o.text.length > 3);
    }
  }
});

test("Lektionsablauf: ungeprüfte Antworten zählen nicht, Abschluss braucht alle richtigen Antworten", () => {
  const l = engine.lektion("lf10b-rechte");
  const richtig = richtigeAntworten(l);
  assert.deepEqual(engine.STEPS, ["start", "theorie", "case", "exercise", "finish"]);
  assert.equal(engine.total(l), 5);
  assert.equal(engine.progress(l, { answers: richtig, checked: false }), 0);
  assert.equal(engine.progress(l, { answers: richtig, checked: true, finish: true }), 5);
  assert.equal(engine.abgeschlossen(l, { answers: richtig, checked: true, finish: true }), true);
  assert.equal(engine.abgeschlossen(l, { answers: richtig, checked: true, finish: false }), false);
  assert.equal(engine.abgeschlossen(l, { answers: { ...richtig, q2: "aendern" }, checked: true, finish: true }), false);
  assert.throws(() => engine.lektion("lf10b-gibtsnicht"), /Unbekannte LF10b-Lektion/);
});

test("Gespeicherte Antworten werden über Options-ID geprüft, Beschriftungen und Fremdwerte fallen weg", () => {
  const l = engine.lektion("lf10b-sicherung");
  const beschriftung = l.fragen[0].optionen.find((o) => o.id === l.fragen[0].richtig).text;
  const s = engine.normalize(l, { answers: { q1: beschriftung, q2: "morgen", q9: "x" }, checked: true, finish: true, step: "irgendwo" });
  assert.deepEqual(s.answers, { q2: "morgen" });
  assert.equal(s.step, "start");
  const k = kontrolle.normalize({ answers: { k1: "Unauffällig", k2: "meldet", k99: "x" }, finish: "ja" });
  assert.deepEqual(k.answers, { k2: "meldet" });
  assert.equal(k.finish, false);
});

test("Mischen verändert nur die Reihenfolge, nie die Werte", () => {
  const folgen = [0.9, 0.1, 0.5, 0.3];
  let i = 0;
  const rnd = () => folgen[i++ % folgen.length];
  for (const n of [3, 4, 5]) {
    const order = engine.mischen(n, rnd);
    assert.deepEqual([...order].sort(), [...Array(n).keys()]);
  }
  assert.deepEqual(kontrolle.mischen(3, () => 0.999).sort(), [0, 1, 2]);
  assert.deepEqual(engine.mischen(3, () => 0), [1, 2, 0]);
});

test("Fortschritt.js kennt alle Schlüssel und spiegelt die richtigen Options-IDs der Daten", () => {
  const { store, L } = fortschrittKontext();
  for (const id of NEU) {
    const l = LEKTIONEN[id];
    assert.ok(L.bekannteSchluessel[l.key], id);
    store[l.key] = JSON.stringify({ answers: richtigeAntworten(l), checked: true, finish: true });
    assert.equal(L.abgeschlossen(id), true, id + " richtig");
    store[l.key] = JSON.stringify({ answers: richtigeAntworten(l), checked: false, finish: true });
    assert.equal(L.abgeschlossen(id), false, id + " ungeprüft");
    for (const f of l.fragen) {
      const falsch = f.optionen.find((o) => o.id !== f.richtig).id;
      store[l.key] = JSON.stringify({ answers: { ...richtigeAntworten(l), [f.id]: falsch }, checked: true, finish: true });
      assert.equal(L.abgeschlossen(id), false, id + " " + f.id + " falsch");
    }
  }
});

test("Lernzielkontrolle: Fassung 1 mit 33 Fragen, drei je Lektion, bestanden nur nach Abgabe mit allen richtigen IDs", () => {
  assert.equal(kontrolle.KEY, "it-ausbildung.lf10b-kontrolle.v1");
  assert.equal(kontrolle.FRAGEN_FASSUNG_1.length, 33);
  for (const id of ALLE_LEKTIONEN) assert.equal(kontrolle.FRAGEN_FASSUNG_1.filter((q) => q.quelle === id).length, 3, id);
  for (const q of kontrolle.FRAGEN) {
    const ids = q.optionen.map((o) => o.id);
    assert.equal(new Set(ids).size, ids.length, q.id);
    assert.ok(ids.includes(q.richtig), q.id);
  }
  assert.equal(new Set(kontrolle.FRAGEN.map((q) => q.id)).size, kontrolle.FRAGEN.length);
  const lektionsTexte = new Set(Object.values(LEKTIONEN).flatMap((l) => l.fragen.map((f) => f.text)));
  for (const q of kontrolle.FRAGEN) assert.equal(lektionsTexte.has(q.text), false, q.id + " darf keine Lektionsfrage wiederholen");

  const richtig = Object.fromEntries(kontrolle.FRAGEN.map((q) => [q.id, q.richtig]));
  assert.equal(kontrolle.bestanden({ answers: richtig, finish: false }), false);
  assert.equal(kontrolle.bestanden({ answers: richtig, finish: true }), true);
  assert.equal(kontrolle.evaluate({ ...richtig, k7: "voll" }).wrong, 1);

  const { store, L } = fortschrittKontext();
  assert.ok(L.bekannteSchluessel[kontrolle.KEY]);
  store[kontrolle.KEY] = JSON.stringify({ answers: richtig, finish: true });
  assert.equal(L.abgeschlossen("lf10b-kontrolle"), true);
  store[kontrolle.KEY] = JSON.stringify({ answers: richtig, finish: false });
  assert.equal(L.abgeschlossen("lf10b-kontrolle"), false);
  store[kontrolle.KEY] = JSON.stringify({ answers: { ...richtig, k18: "meldung" }, finish: true });
  assert.equal(L.abgeschlossen("lf10b-kontrolle"), false);
});

test("Kontrolle nutzt den gemeinsamen Passwort-Hash, hält kein Passwort und sperrt Eingaben nach der Abgabe", () => {
  const quelle = fs.readFileSync(path.join(web, "js", "lf10b-kontrolle.js"), "utf8");
  const gemeinsam = fs.readFileSync(path.join(web, "js", "lernziel-reset.js"), "utf8").match(/[0-9a-f]{64}/)[0];
  assert.ok(quelle.includes(gemeinsam));
  assert.match(quelle, /input\.disabled = state\.finish/);
  assert.match(quelle, /if \(state\.finish\) return;/);
  assert.match(quelle, /crypto\.subtle\.digest\("SHA-256"/);
});

test("Werkstatt rechnet Rechte, Ketten und Schwellwerte korrekt", () => {
  assert.equal(werkstatt.effektivesRecht("aendern", "lesen"), "lesen");
  assert.equal(werkstatt.effektivesRecht("lesen", "aendern"), "lesen");
  assert.equal(werkstatt.effektivesRecht("voll", "aendern"), "aendern");
  assert.equal(werkstatt.effektivesRecht("aendern", "keine"), "keine");
  assert.equal(werkstatt.lokalesRecht("aendern"), "aendern");
  assert.throws(() => werkstatt.effektivesRecht("alles", "lesen"), /Unbekanntes Recht/);

  assert.equal(werkstatt.kette("inkrementell", 3).anzahl, 4);
  assert.equal(werkstatt.kette("differenziell", 3).anzahl, 2);
  assert.equal(werkstatt.kette("voll", 3).anzahl, 1);
  assert.equal(werkstatt.kette("inkrementell", 0).anzahl, 1);
  assert.match(werkstatt.kette("inkrementell", 3).verlust, /Donnerstag/);
  assert.throws(() => werkstatt.kette("inkrementell", 6), /Unbekannter Tag/);
  assert.throws(() => werkstatt.kette("spiegel", 1), /Unbekanntes Verfahren/);

  assert.equal(werkstatt.stufe(12, 20, 10, "frei").stufe, "warnung");
  assert.equal(werkstatt.stufe(9, 20, 10, "frei").stufe, "kritisch");
  assert.equal(werkstatt.stufe(10, 20, 10, "frei").stufe, "warnung");
  assert.equal(werkstatt.stufe(72, 80, 95, "last").stufe, "ok");
  assert.equal(werkstatt.stufe(95, 80, 95, "last").stufe, "kritisch");
  assert.ok(werkstatt.stufe(50, 10, 20, "frei").fehler);
  assert.ok(werkstatt.stufe(150, 80, 95, "last").fehler);
  assert.equal(werkstatt.tageBis(12, 10, 2), 2, "Praxisbeispiel: nach zwei Tagen unter 10 %");
  assert.equal(werkstatt.tageBis(12, 10, 0), null);
  assert.equal(werkstatt.tageBis(8, 10, 2), 0);
});

test("Keine Server-, Netz- oder Zugangsdatenanbindung in den neuen Skripten", () => {
  for (const datei of ["lf10b-lektionen.js", "lf10b-lektion.js", "lf10b-kontrolle.js", "lf10b-werkstatt.js"]) {
    const quelle = fs.readFileSync(path.join(web, "js", datei), "utf8");
    assert.doesNotMatch(quelle, /fetch\(|XMLHttpRequest|WebSocket|require\(|EventSource|sendBeacon|import\(/, datei);
    assert.doesNotMatch(quelle, /passwor[td]\s*[:=]|kennwort\s*[:=]|token\s*[:=]/i, datei);
    assert.doesNotMatch(quelle, /https?:\/\//, datei);
  }
  const werk = fs.readFileSync(path.join(web, "js", "lf10b-werkstatt.js"), "utf8");
  assert.doesNotMatch(werk, /localStorage|sessionStorage/, "Werkstatt speichert nichts");
});

test("Katalog: bestehende Lektion bleibt, neue Einträge vollständig, Werkstatt isoliert, Feld bleibt im Aufbau", () => {
  const k = katalog();
  const lf10b = k.MODULE_DATEN.flatMap((j) => j.module).find((m) => m.id === "lf10b");
  assert.equal(lf10b.abdeckung, "inhaltlich");
  const ids = lf10b.unterthemen.map((u) => u.id);
  assert.deepEqual(ids, [...ALLE_LEKTIONEN, "lf10b-werkstatt", "lf10b-kontrolle"]);
  for (const u of lf10b.unterthemen) {
    assert.equal(u.datei, "module/" + u.page + ".html", u.id);
    assert.ok(fs.existsSync(path.join(web, u.datei)), u.datei);
  }
  const ctrl = lf10b.unterthemen.find((u) => u.id === "lf10b-kontrolle");
  assert.equal(ctrl.typ, "lernzielkontrolle");
  const werk = lf10b.unterthemen.find((u) => u.id === "lf10b-werkstatt");
  assert.equal(werk.typ, "lektion");
  assert.equal(werk.fortschritt, "isoliert");
  assert.equal(k.LEKTION_ART(werk), "Lerninhalt");
  for (const id of ALLE_LEKTIONEN) assert.equal(k.LEKTION_ART(lf10b.unterthemen.find((u) => u.id === id)), "Mit Übung", id);
});

test("Seiten: Lektionen laden Daten und Ablauf, Werkstatt ohne Übung, Kontrolle mit zentralem Thema", () => {
  for (const id of NEU) {
    const html = fs.readFileSync(path.join(web, "module", id + ".html"), "utf8");
    assert.match(html, new RegExp('data-page="' + id + '"'));
    assert.match(html, /id="questions"/);
    for (const el of ["start", "theorie", "case", "exercise", "finish", "bar", "pct", "check", "reset", "reset-all", "result", "result-titel", "feedback", "done", "speicher-hinweis", "main"]) {
      assert.match(html, new RegExp('id="' + el + '"'), id + " #" + el);
    }
    assert.ok(html.indexOf("../js/lf10b-lektionen.js") < html.indexOf("../js/lf10b-lektion.js"), id);
    assert.match(html, /\.\.\/css\/styles\.css/);
  }
  const werk = fs.readFileSync(path.join(web, "module", "lf10b-werkstatt.html"), "utf8");
  assert.doesNotMatch(werk, /id="questions"/);
  for (const el of ["w-freigabe", "w-dateisystem", "w-rechte-ergebnis", "w-verfahren", "w-ausfall", "w-kette", "w-kette-hinweis", "w-art", "w-wert", "w-warn", "w-krit", "w-abnahme", "w-schwelle-ergebnis"]) {
    assert.match(werk, new RegExp('id="' + el + '"'), "werkstatt #" + el);
  }
  const ctrl = fs.readFileSync(path.join(web, "module", "lf10b-kontrolle.html"), "utf8");
  assert.match(ctrl, /\.\.\/css\/styles\.css/);
  for (const el of ["lernziel-form", "lernziel-fragen", "lernziel-abgeben", "lernziel-status", "speicher-hinweis", "lernziel-reset", "reset-dialog", "reset-form", "reset-passwort", "reset-hinweis", "reset-abbrechen"]) {
    assert.match(ctrl, new RegExp('id="' + el + '"'), "kontrolle #" + el);
  }
});

test("Lektionsseite läuft im DOM-Ersatz und speichert Options-IDs", () => {
  const elemente = {};
  function knoten(id) {
    return elemente[id] || (elemente[id] = { id, hidden: false, textContent: "", style: {}, children: [], listeners: {},
      appendChild(c) { this.children.push(c); return c; }, append(...c) { this.children.push(...c); },
      addEventListener(t, f) { this.listeners[t] = f; }, setAttribute() {}, removeAttribute() {}, focus() {}, className: "" });
  }
  const radios = [];
  const document = {
    body: { getAttribute: (n) => (n === "data-page" ? "lf10b-ueberwachung" : null) },
    getElementById: knoten,
    querySelectorAll: () => [],
    createElement(tag) {
      const k = knoten(tag + "-" + Math.random());
      if (tag === "input") radios.push(k);
      return k;
    }
  };
  const store = {};
  const ctx = { document, localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = String(v); } },
    history: { pushState() {}, replaceState() {} }, addEventListener() {}, scrollTo() {}, confirm: () => true, LF10B_ZUFALL: () => 0.42 };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(web, "js", "lf10b-lektionen.js"), "utf8"), ctx);
  vm.runInNewContext(fs.readFileSync(path.join(web, "js", "lf10b-lektion.js"), "utf8"), ctx);
  assert.equal(radios.length, 12);
  const l = LEKTIONEN["lf10b-ueberwachung"];
  for (const r of radios) {
    assert.ok(l.fragen.find((f) => f.id === r.name).optionen.some((o) => o.id === r.value), "Radiowert ist Options-ID");
    if (r.value === l.fragen.find((f) => f.id === r.name).richtig) { r.checked = true; r.listeners.change(); }
  }
  elemente.check.listeners.click();
  const s = JSON.parse(store[l.key]);
  assert.deepEqual(s.answers, richtigeAntworten(l));
  assert.equal(s.checked, true);
  assert.equal(elemente["result-titel"].textContent, "Alle Antworten richtig");
});
