"use strict";

/* LF11b-Paket: elf weitere Lektionen, Betriebswerkstatt ohne Server, getrennte Lernzielkontrolle. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const crypto = require("node:crypto");

const modul = path.join(__dirname, "../modules/it-systemintegration");
const web = path.join(modul, "web");
const L = require("../modules/it-systemintegration/web/js/lf11b-lektionen.js");
const W = require("../modules/it-systemintegration/web/js/lf11b-betriebswerkstatt.js");
const K = require("../modules/it-systemintegration/web/js/lf11b-kontrolle.js");

const NEU = ["lf11b-ueberwachung", "lf11b-protokolle", "lf11b-schutzziele", "lf11b-risiko", "lf11b-zugriff", "lf11b-sicherung", "lf11b-verfuegbarkeit",
  "lf11b-netzsicherheit", "lf11b-patch", "lf11b-notfall", "lf11b-dokumentation"];
const ALLE_LEKTIONEN = ["lf11b-stoerung"].concat(NEU);

function richtigeAntworten(id) {
  const a = {};
  L.LEKTIONEN[id].fragen.forEach((q) => { a[q.id] = q.richtig; });
  return a;
}
function lesen(...teile) { return fs.readFileSync(path.join(web, ...teile), "utf8"); }
function fortschritt() {
  const store = {};
  const ctx = { localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } }, setTimeout, dispatchEvent() {} };
  ctx.window = ctx;
  vm.runInNewContext(lesen("js", "fortschritt.js"), ctx);
  return { LF: ctx.LERNFORTSCHRITT, store };
}
function katalog() {
  const sandbox = {};
  new Function("window", lesen("js", "module-daten.js"))(sandbox);
  return sandbox;
}

test("Elf neue Lektionen mit Theorie, Praxis, Übung und Merksatz", () => {
  assert.deepEqual(Object.keys(L.LEKTIONEN), NEU);
  for (const id of NEU) {
    const l = L.LEKTIONEN[id];
    assert.equal(l.key, "it-ausbildung." + id + ".v1", id);
    assert.ok(l.titel && l.merke, id);
    assert.ok(Array.isArray(l.ziele) && l.ziele.length > 0, id + " ziele");
    assert.ok(l.theorie && JSON.stringify(l.theorie).length > 200, id + " theorie");
    assert.ok(l.praxis && JSON.stringify(l.praxis).length > 100, id + " praxis");
    assert.equal(l.fragen.length, 4, id);
    for (const q of l.fragen) {
      const ids = q.optionen.map((o) => o.id);
      assert.equal(new Set(ids).size, ids.length, id + " " + q.id + " Options-IDs eindeutig");
      assert.ok(ids.includes(q.richtig), id + " " + q.id + " richtig ist eine Option");
    }
  }
});

test("Lektionen werten über Options-IDs aus, Beschriftungen zählen nicht", () => {
  for (const id of NEU) {
    const richtig = richtigeAntworten(id);
    assert.equal(L.alleRichtig(id, richtig), true, id);
    assert.equal(L.abgeschlossen(id, { answers: richtig, checked: true, finish: true }), true, id);
    assert.equal(L.abgeschlossen(id, { answers: richtig, checked: false, finish: true }), false, id + " ohne Prüfung");
    assert.equal(L.abgeschlossen(id, { answers: richtig, checked: true, finish: false }), false, id + " ohne Abschluss");
    const beschriftung = {};
    L.LEKTIONEN[id].fragen.forEach((q) => { beschriftung[q.id] = q.optionen.find((o) => o.id === q.richtig).text; });
    assert.equal(L.alleRichtig(id, beschriftung), false, id + " Beschriftung statt ID");
    const n = L.normalize(id, { answers: { ...beschriftung, q1: richtig.q1 }, checked: true, finish: true });
    assert.deepEqual(Object.keys(n.answers), ["q1"], id + " normalize verwirft Unbekanntes");
  }
});

test("Lektionsseiten laden ihre Lektion lokal, ohne Netz und ohne KMK-Text", () => {
  for (const id of NEU) {
    const html = lesen("module", id + ".html");
    assert.match(html, new RegExp('data-page="' + id + '"'), id);
    assert.match(html, /\.\.\/js\/lf11b-lektionen\.js/, id);
    assert.match(html, /id="questions"/, id);
    assert.doesNotMatch(html, /https?:\/\//, id);
    assert.doesNotMatch(html, /KMK|Rahmenlehrplan/, id);
  }
  const quelle = lesen("js", "lf11b-lektionen.js");
  assert.doesNotMatch(quelle, /fetch\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|import\(/);
  assert.doesNotMatch(quelle, /passwor[td]\s*[:=]|kennwort\s*[:=]|token\s*[:=]/i);
  assert.match(quelle, /input\.value = option\.id/);
  assert.match(quelle, /:checked/);
});

test("Betriebswerkstatt rechnet wie die Lektionen", () => {
  const b = W.BEISPIELE;
  assert.equal(W.schwellwert(b.schwellwert).zustand, "warnung");
  assert.equal(W.schwellwert({ wert: "5", warn: "2", krit: "5", richtung: "hoch" }).zustand, "kritisch", "Grenze erreicht zählt zur schlechteren Stufe");
  assert.equal(W.schwellwert({ wert: "1,5", warn: "2", krit: "5", richtung: "hoch" }).zustand, "ok");
  const r = W.risiko(b.risiko);
  assert.equal(r.produkt, 6); assert.equal(r.stufe, "hoch");
  assert.equal(W.risiko({ wahrscheinlichkeit: 2, schaden: 2 }).stufe, "mittel");
  assert.equal(W.risiko({ wahrscheinlichkeit: 1, schaden: 2 }).stufe, "gering");
  const v = W.verfuegbarkeit(b.verfuegbarkeit);
  assert.equal(v.gesamtMinuten, 43200); assert.equal(v.erlaubtMinuten, 43.2); assert.equal(v.eingehalten, false);
  assert.equal(W.verfuegbarkeit({ soll: "99,5", tage: 30 }).erlaubtMinuten, 216);
  assert.equal(W.kombination(b.kombination).prozent, 99.4005);
  assert.equal(W.kombination({ art: "parallel", werte: ["99,5", "99,5"] }).prozent, 99.9975);
  const ketteMitRedundanz = W.kombination({ art: "reihe", werte: ["99,9", "99,9975"] });
  assert.ok(ketteMitRedundanz.weg.includes("0,999 × 0,999975 = 0,998975025"), "zweiter Faktor nicht auf 1 gekürzt");
  assert.ok(ketteMitRedundanz.genau < 99.9, "vor dem Runden verglichen");
  assert.ok(ketteMitRedundanz.weg.some((z) => /höchstens so hoch wie die geringste Einzelverfügbarkeit/.test(z)), "Reihe: Obergrenze genannt");
  assert.ok(W.kombination({ art: "parallel", werte: ["99,5", "99,5"] }).weg.some((z) => /unabhängig/.test(z)), "Parallel: Unabhängigkeit genannt");
  const s = W.sicherung(b.sicherung);
  assert.equal(s.letzteSicherung, "Mi"); assert.equal(s.kette.length, 4); assert.equal(s.verlustStunden, 12);
  assert.deepEqual(W.sicherung({ ...b.sicherung, art: "differenziell" }).kette.map((k) => k.text), ["So voll", "Mi differenziell"]);
  assert.equal(W.sicherung({ art: "inkrementell", ausfallTag: 0, ausfallStunde: 9, sicherungStunde: 22 }).verlustStunden, 11, "Wochenwechsel");
});

test("Betriebswerkstatt weist ungültige Eingaben ab und verändert die Beispiele nicht", () => {
  const vorher = JSON.stringify(W.BEISPIELE);
  assert.throws(() => W.schwellwert({ wert: "abc", warn: "2", krit: "5", richtung: "hoch" }), /Ungültige Eingabe/);
  assert.throws(() => W.risiko({ wahrscheinlichkeit: 4, schaden: 1 }), /Ungültige Eingabe/);
  assert.throws(() => W.verfuegbarkeit({ soll: "101", tage: 30 }), /Ungültige Eingabe/);
  assert.throws(() => W.sicherung({ art: "inkrementell", ausfallTag: 9, ausfallStunde: 9, sicherungStunde: 22 }), /Ungültige Eingabe/);
  assert.equal(JSON.stringify(W.BEISPIELE), vorher);
});

test("Betriebswerkstatt läuft ohne Server, Speicher und Netz", () => {
  const quelle = lesen("js", "lf11b-betriebswerkstatt.js");
  assert.doesNotMatch(quelle, /fetch\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|import\(|localStorage|sessionStorage|indexedDB/);
  const html = lesen("module", "lf11b-betriebswerkstatt.html");
  assert.match(html, /data-page="lf11b-betriebswerkstatt"/);
  assert.match(html, /\.\.\/js\/lf11b-betriebswerkstatt\.js/);
  assert.doesNotMatch(html, /https?:\/\//);
  assert.doesNotMatch(html, /<form[^>]*action=/);
});

test("Lernzielkontrolle: 36 Fragen, drei je Lektion, getrennt von den Lektionsübungen", () => {
  assert.equal(K.FRAGEN.length, 36);
  const je = {};
  K.FRAGEN.forEach((q) => { je[q.quelle] = (je[q.quelle] || 0) + 1; });
  assert.deepEqual(Object.keys(je).sort(), ALLE_LEKTIONEN.slice().sort());
  Object.values(je).forEach((n) => assert.equal(n, 3));
  assert.equal(new Set(K.FRAGEN.map((q) => q.id)).size, 36);
  for (const q of K.FRAGEN) {
    const ids = q.optionen.map((o) => o.id);
    assert.equal(new Set(ids).size, ids.length, q.id);
    assert.ok(ids.includes(q.richtig), q.id);
  }
  const lektionsfragen = new Set();
  Object.values(L.LEKTIONEN).forEach((l) => l.fragen.forEach((q) => lektionsfragen.add(q.text)));
  require("../modules/it-systemintegration/web/js/lf11b-stoerung.js").FRAGEN?.forEach((q) => lektionsfragen.add(q.text));
  for (const q of K.FRAGEN) assert.equal(lektionsfragen.has(q.text), false, q.id + " wiederholt eine Lektionsfrage");
  assert.ok(Object.isFrozen(K.FRAGEN));
});

test("Lernzielkontrolle speichert je Frage-ID die Options-ID, nicht Position oder Beschriftung", () => {
  const richtig = {};
  K.FRAGEN.forEach((q) => { richtig[q.id] = q.richtig; });
  assert.equal(K.evaluate(richtig).allCorrect, true);
  assert.equal(K.evaluate({ ...richtig, k05: "antwortzeit" }).correct, 35);
  assert.equal(K.evaluate({}).empty, 36);
  const position = {}, beschriftung = {};
  K.FRAGEN.forEach((q, i) => { position[i] = "a"; position[q.id] = "a"; beschriftung[q.id] = q.optionen.find((o) => o.id === q.richtig).text; });
  assert.deepEqual(K.normalize({ answers: position, finish: true }).answers, {});
  assert.deepEqual(K.normalize({ answers: beschriftung, finish: true }).answers, {});
  assert.equal(K.normalize({ answers: richtig, finish: "ja" }).finish, false);
  const quelle = lesen("js", "lf11b-kontrolle.js");
  assert.match(quelle, /input\.value = option\.id/);
  assert.match(quelle, /input\.name = q\.id/);
  assert.match(quelle, /:checked/);
  assert.doesNotMatch(quelle, /fetch\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|import\(/);
  const hashLf9 = /var HASH = "([0-9a-f]{64})"/.exec(lesen("js", "lf9-kontrolle.js"))[1];
  assert.equal(/var HASH = "([0-9a-f]{64})"/.exec(quelle)[1], hashLf9, "gemeinsamer Hash, kein eigenes Passwort");
  const html = lesen("module", "lf11b-kontrolle.html");
  assert.match(html, /data-page="lf11b-kontrolle"/);
  for (const id of ["lernziel-form", "lernziel-fragen", "lernziel-abgeben", "lernziel-status", "lernziel-reset", "reset-dialog", "reset-form", "reset-passwort"]) assert.match(html, new RegExp('id="' + id + '"'), id);
  assert.doesNotMatch(html, /https?:\/\//);
});

test("Katalog: LF11b hat zwölf Lektionen und Kontrolle, bleibt im Aufbau, Werkstatt im Werkzeugkatalog", () => {
  const s = katalog();
  const lf11b = s.MODULE_DATEN.flatMap((j) => j.module).find((m) => m.id === "lf11b");
  assert.equal(lf11b.status, "verfuegbar");
  assert.equal(lf11b.abdeckung, "inhaltlich");
  assert.deepEqual(lf11b.unterthemen.map((u) => u.id), ALLE_LEKTIONEN.concat(["lf11b-kontrolle"]));
  for (const u of lf11b.unterthemen) {
    assert.equal(u.datei, "module/" + u.page + ".html", u.id);
    assert.ok(fs.existsSync(path.join(web, u.datei)), u.datei);
    assert.equal(u.status, "verfuegbar", u.id);
  }
  lf11b.unterthemen.filter((u) => u.typ === "lektion").forEach((u) => assert.equal(s.LEKTION_ART(u), "Mit Übung", u.id));
  assert.equal(lf11b.unterthemen.at(-1).typ, "lernzielkontrolle");
  const werkzeug = s.WERKSTATT_LISTE().find((w) => w.id === "lf11b-betriebswerkstatt");
  assert.ok(werkzeug);
  assert.equal(werkzeug.oeffenbar, true);
  assert.equal(werkzeug.datei, "module/lf11b-betriebswerkstatt.html");
  assert.match(lesen("js", "bereich-seite.js"), /"lf11b-betriebswerkstatt":/);
});

test("Fortschrittsschlüssel und Abschlussregeln für Lektionen und Kontrolle", () => {
  const { LF, store } = fortschritt();
  for (const id of NEU) {
    const key = L.LEKTIONEN[id].key;
    assert.ok(LF.bekannteSchluessel[key], key);
    const richtig = richtigeAntworten(id);
    store[key] = JSON.stringify({ answers: richtig, checked: true, finish: true });
    assert.equal(LF.abgeschlossen(id), true, id);
    store[key] = JSON.stringify({ answers: { ...richtig, q4: "falsch" }, checked: true, finish: true });
    assert.equal(LF.abgeschlossen(id), false, id + " eine falsche Antwort");
  }
  assert.ok(LF.bekannteSchluessel[K.KEY]);
  const richtig = {};
  K.FRAGEN.forEach((q) => { richtig[q.id] = q.richtig; });
  store[K.KEY] = JSON.stringify({ fassung: 2, answers: richtig, finish: true });
  assert.equal(LF.abgeschlossen("lf11b-kontrolle"), true);
  store[K.KEY] = JSON.stringify({ fassung: 2, answers: richtig, finish: false });
  assert.equal(LF.abgeschlossen("lf11b-kontrolle"), false, "nicht abgegeben");
  store[K.KEY] = JSON.stringify({ fassung: 2, answers: { ...richtig, k24: "frei" }, finish: true });
  assert.equal(LF.abgeschlossen("lf11b-kontrolle"), false, "eine falsche Antwort");
  store[K.KEY] = JSON.stringify({ fassung: 2, answers: { ...richtig, k36: "verschweigen" }, finish: true });
  assert.equal(LF.abgeschlossen("lf11b-kontrolle"), false, "Fassung 2: falsche Antwort in k25 bis k36");
});

/* Fassungsschlüssel: Altstände ohne state.fassung bleiben Fassung 1 mit 24 Fragen. */
function altRichtig() {
  const a = {};
  K.FRAGEN.slice(0, 24).forEach((q) => { a[q.id] = q.richtig; });
  return a;
}

test("Kontrolle Fassung: alter bestandener 24er-Stand bleibt bestanden und gesperrt", () => {
  const alt = { answers: altRichtig(), finish: true };
  const n = K.normalize(alt);
  assert.equal(n.fassung, 1);
  assert.equal(n.finish, true, "bleibt gesperrt");
  assert.equal(K.fragenFuer(n.fassung).length, 24);
  const ev = K.evaluate(n.answers, n.fassung);
  assert.equal(ev.allCorrect, true); assert.equal(ev.anzahl, 24); assert.equal(ev.empty, 0);
  assert.equal(K.evaluate(n.answers).allCorrect, false, "unter Fassung 2 wäre er durchgefallen, darum kein Wechsel");
  const { LF, store } = fortschritt();
  store[K.KEY] = JSON.stringify(alt);
  assert.equal(LF.abgeschlossen("lf11b-kontrolle"), true, "Fortschritt: alter Erfolg bleibt Erfolg");
  store[K.KEY] = JSON.stringify({ ...alt, fassung: 1 });
  assert.equal(LF.abgeschlossen("lf11b-kontrolle"), true, "ausdrückliche Fassung 1 wie Altstand");
});

test("Kontrolle Fassung: alter Fehlversuch bleibt gesperrt und nicht bestanden, ohne Neubewertung", () => {
  const alt = { answers: { ...altRichtig(), k05: "antwortzeit" }, finish: true };
  const n = K.normalize(alt);
  assert.equal(n.fassung, 1); assert.equal(n.finish, true);
  assert.equal(n.answers.k05, "antwortzeit", "alte Antwort unverändert");
  const ev = K.evaluate(n.answers, n.fassung);
  assert.equal(ev.correct, 23); assert.equal(ev.allCorrect, false); assert.equal(ev.anzahl, 24);
  const { LF, store } = fortschritt();
  store[K.KEY] = JSON.stringify(alt);
  assert.equal(LF.abgeschlossen("lf11b-kontrolle"), false);
});

test("Kontrolle Fassung: offener Altstand bleibt Fassung 1, leerer Stand wird Fassung 2", () => {
  const offen = K.normalize({ answers: { k01: "beeintraechtigung", k30: "nichtfertig" }, finish: false });
  assert.equal(offen.fassung, 1, "Altstand mit Antworten bleibt beim 24er-Schlüssel");
  assert.equal(offen.finish, false);
  assert.deepEqual(offen.answers, { k01: "beeintraechtigung" }, "Fassung 1 kennt k25 bis k36 nicht");
  assert.equal(K.evaluate(offen.answers, offen.fassung).empty, 23);
  assert.equal(K.normalize({ answers: {}, finish: false }).fassung, 2, "leerer Altstand ohne Antworten ist ein neuer Versuch");
  assert.equal(K.normalize(null).fassung, 2);
  assert.equal(K.normalize().fassung, 2, "Zurücksetzen mit Passwort führt zu Fassung 2");
  const { LF, store } = fortschritt();
  store[K.KEY] = JSON.stringify({ answers: altRichtig(), finish: false });
  assert.equal(LF.abgeschlossen("lf11b-kontrolle"), false, "offen ist nicht abgeschlossen");
});

test("Kontrolle Fassung: neue Abgabe nutzt Fassung 2 mit 36 Fragen", () => {
  const richtig = {};
  K.FRAGEN.forEach((q) => { richtig[q.id] = q.richtig; });
  const neu = K.normalize({ fassung: 2, answers: richtig, finish: true });
  assert.equal(neu.fassung, 2); assert.equal(K.FASSUNG, 2);
  assert.equal(K.evaluate(neu.answers, neu.fassung).anzahl, 36);
  assert.equal(K.evaluate(neu.answers, neu.fassung).allCorrect, true);
  const nur24 = K.normalize({ fassung: 2, answers: altRichtig(), finish: true });
  assert.equal(K.evaluate(nur24.answers, nur24.fassung).allCorrect, false, "24 Antworten reichen in Fassung 2 nicht");
  const { LF, store } = fortschritt();
  store[K.KEY] = JSON.stringify({ fassung: 2, answers: altRichtig(), finish: true });
  assert.equal(LF.abgeschlossen("lf11b-kontrolle"), false, "Fortschritt: Fassung 2 verlangt 36");
  store[K.KEY] = JSON.stringify({ fassung: 2, answers: richtig, finish: true });
  assert.equal(LF.abgeschlossen("lf11b-kontrolle"), true);
  const quelle = lesen("js", "lf11b-kontrolle.js");
  assert.match(quelle, /state = normalize\(\); save\(\)/, "Zurücksetzen speichert einen neuen Stand");
});

test("Patch: vorläufige Schutzmaßnahme endet erst nach bestandener Kontrolle, Theorie und Kontrolle stimmen überein", () => {
  const patch = JSON.stringify(L.LEKTIONEN["lf11b-patch"]);
  assert.doesNotMatch(patch, /aufgehoben, wenn das Update da ist/);
  assert.match(patch, /erst, wenn es wirksam eingespielt ist und die Kontrolle von Version und Funktion bestanden hat/);
  assert.match(patch, /Schlägt die Funktionsprüfung fehl[^"]*Schutz wird erneut sichergestellt/);
  const k28 = K.frage("k28"), k30 = K.frage("k30");
  assert.match(k28.optionen.find((o) => o.id === k28.richtig).text, /bis das Update eingespielt ist und die Kontrolle bestanden hat/);
  assert.match(k28.hinweis, /erst aufgehoben, wenn das Update wirksam eingespielt ist und die Kontrolle/);
  assert.match(k28.hinweis, /verfügbar ist, reicht dafür nicht/);
  assert.match(k30.optionen.find((o) => o.id === k30.richtig).text, /Schutzmaßnahme wird erneut sichergestellt/);
  assert.match(k30.hinweis, /Schutz wird erneut sichergestellt/);
  assert.doesNotMatch(lesen("js", "lf11b-kontrolle.js"), /mit dem Update aufgehoben/);
});

test("Netzsicherheit: Regel 5 greift für Gäste nur bei Zugriffen auf die internen Segmente nicht", () => {
  const netz = L.LEKTIONEN["lf11b-netzsicherheit"];
  const text = JSON.stringify(netz);
  assert.doesNotMatch(text, /Regel 5 greift für sie nie|Regel 5 nie greift/);
  assert.match(text, /alle vier internen Segmente/);
  const q2 = netz.fragen.find((q) => q.id === "q2");
  assert.match(q2.optionen.find((o) => o.id === q2.richtig).text, /Für diese Zugriffe greift Regel 5 nicht/);
  const k26 = K.frage("k26");
  assert.equal(k26.richtig, "erste");
  assert.match(k26.hinweis, /erste passende Regel entscheidet/);
});

test("Nutzlastindex enthält alle LF11b-Webdateien mit echter Größe und SHA-256, sizeBytes stimmt", () => {
  const index = JSON.parse(fs.readFileSync(path.join(modul, "content", "payload-index.json"), "utf8"));
  const eintraege = new Map(index.files.map((f) => [f.path, f]));
  const dateien = fs.readdirSync(path.join(web, "js")).filter((n) => n.startsWith("lf11b-")).map((n) => "web/js/" + n)
    .concat(fs.readdirSync(path.join(web, "module")).filter((n) => n.startsWith("lf11b-")).map((n) => "web/module/" + n))
    .concat(["web/js/module-daten.js", "web/js/fortschritt.js", "web/js/bereich-seite.js"]);
  assert.ok(dateien.length >= 15);
  for (const rel of dateien) {
    const e = eintraege.get(rel);
    assert.ok(e, rel + " fehlt im Index");
    const bytes = fs.readFileSync(path.join(modul, rel));
    assert.equal(bytes.includes(13), false, rel + " enthält CR");
    assert.equal(e.size, bytes.length, rel);
    assert.equal(e.sha256, crypto.createHash("sha256").update(bytes).digest("hex"), rel);
  }
  const manifest = JSON.parse(fs.readFileSync(path.join(modul, "academy-module.json"), "utf8"));
  const summe = manifest.files.reduce((a, f) => a + fs.statSync(path.join(modul, f)).size, 0);
  assert.equal(manifest.sizeBytes, summe);
});
