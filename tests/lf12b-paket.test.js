"use strict";

/* LF12b-Paket: sieben weitere Lektionen, Projektwerkstatt ohne Server, getrennte Lernzielkontrolle. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const crypto = require("node:crypto");

const modul = path.join(__dirname, "../modules/it-systemintegration");
const web = path.join(modul, "web");
const L = require("../modules/it-systemintegration/web/js/lf12b-lektionen.js");
const W = require("../modules/it-systemintegration/web/js/lf12b-projektwerkstatt.js");
const K = require("../modules/it-systemintegration/web/js/lf12b-kontrolle.js");

const NEU = ["lf12b-anforderungen", "lf12b-varianten", "lf12b-kalkulation", "lf12b-zeitplan", "lf12b-aenderung", "lf12b-test", "lf12b-uebergabe"];
const ALLE_LEKTIONEN = ["lf12b-reihenfolge"].concat(NEU);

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

test("LF12b: sieben neue Lektionen mit Theorie, Praxis, Übung und Merksatz", () => {
  assert.deepEqual(Object.keys(L.LEKTIONEN), NEU);
  for (const id of NEU) {
    const l = L.LEKTIONEN[id];
    assert.equal(l.key, "it-ausbildung." + id + ".v1", id);
    assert.ok(l.titel && Array.isArray(l.merke) && l.merke.length > 0, id);
    assert.ok(Array.isArray(l.ziele) && l.ziele.length > 0, id + " ziele");
    assert.ok(Array.isArray(l.theorie) && JSON.stringify(l.theorie).length > 400, id + " theorie");
    assert.ok(l.praxis && l.praxis.tabellen.length > 0 && JSON.stringify(l.praxis).length > 300, id + " praxis");
    assert.equal(l.fragen.length, 4, id);
    for (const q of l.fragen) {
      const ids = q.optionen.map((o) => o.id);
      assert.equal(new Set(ids).size, ids.length, id + " " + q.id + " Options-IDs eindeutig");
      assert.ok(ids.includes(q.richtig), id + " " + q.id + " richtig ist eine Option");
    }
  }
});

test("LF12b: Lektionen werten über Options-IDs aus, Beschriftungen zählen nicht", () => {
  for (const id of NEU) {
    const richtig = richtigeAntworten(id);
    assert.equal(L.alleRichtig(id, richtig), true, id);
    assert.equal(L.abgeschlossen(id, { answers: richtig, checked: true, finish: true }), true, id);
    assert.equal(L.abgeschlossen(id, { answers: richtig, checked: false, finish: true }), false, id + " ohne Prüfung");
    assert.equal(L.abgeschlossen(id, { answers: richtig, checked: true, finish: false }), false, id + " ohne Abschluss");
    const beschriftung = {};
    L.LEKTIONEN[id].fragen.forEach((q) => { beschriftung[q.id] = q.optionen.find((o) => o.id === q.richtig).text; });
    assert.equal(L.alleRichtig(id, beschriftung), false, id + " Beschriftung statt ID");
    const n = L.normalize(id, { answers: { ...beschriftung, q1: richtig.q1 }, checked: true, finish: true, step: "unbekannt" });
    assert.deepEqual(Object.keys(n.answers), ["q1"], id + " normalize verwirft Unbekanntes");
    assert.equal(n.step, "start");
  }
  assert.throws(() => L.lektion("lf12b-gibtsnicht"), /Unbekannte Lektion/);
});

test("LF12b: Lektionszahlen stimmen mit der Werkstatt überein", () => {
  const k = W.kalkulation(W.BEISPIELE.kalkulation);
  assert.equal(k.brutto, 3966.27);
  assert.match(JSON.stringify(L.LEKTIONEN["lf12b-kalkulation"].praxis), /3 966,27 €/);
  const n = W.nutzwert(W.BEISPIELE.nutzwert);
  assert.match(JSON.stringify(L.LEKTIONEN["lf12b-varianten"].praxis), /7,55/);
  assert.equal(n.ergebnisse[0].nutzwert, 7.55);
  const p = W.netzplan(W.BEISPIELE.netzplan);
  assert.equal(p.dauer, 14);
  assert.match(L.LEKTIONEN["lf12b-zeitplan"].praxis.hinweis, /14 Arbeitstage/);
  const abnahme = JSON.stringify(L.LEKTIONEN["lf12b-uebergabe"].praxis);
  assert.match(abnahme, /M4/);
  assert.doesNotMatch(abnahme, /Tests T1 bis T4/);
  const tests = JSON.stringify(L.LEKTIONEN["lf12b-test"].praxis);
  assert.match(tests, /Erfolgsmeldung bis 06:00 Uhr/);
  assert.match(tests, /S1/);
  const q2 = L.LEKTIONEN["lf12b-test"].fragen.find((q) => q.id === "q2");
  assert.match(q2.text, /T3b/);
  assert.doesNotMatch(q2.text, /\bT3\b/);
  assert.equal(q2.richtig, "nicht");
  assert.match(L.LEKTIONEN["lf12b-uebergabe"].praxis.einleitung, /Nachtest von T3b/);
  const basis = { q1: "anforderungen", q2: "nicht", q3: "vollstaendig", q4: "gemeinsam" };
  assert.equal(L.abgeschlossen("lf12b-test", { checked: true, finish: true, answers: basis }), true);
  assert.equal(Object.values(L.pruefeAntworten("lf12b-test", basis)).filter(Boolean).length, 4);
  const zeitFalsch = { q1: "anforderungen", q2: "bestanden", q3: "vollstaendig", q4: "gemeinsam" };
  assert.equal(L.abgeschlossen("lf12b-test", { checked: true, finish: true, answers: zeitFalsch }), false);
  assert.equal(Object.values(L.pruefeAntworten("lf12b-test", zeitFalsch)).filter(Boolean).length, 3);
});

test("LF12b: Lektionsseiten laden ihre Lektion lokal, ohne Netz und ohne KMK-Text", () => {
  for (const id of NEU) {
    const html = lesen("module", id + ".html");
    assert.match(html, new RegExp('data-page="' + id + '"'), id);
    assert.match(html, /\.\.\/js\/lf12b-lektionen\.js/, id);
    assert.match(html, /id="questions"/, id);
    assert.match(html, new RegExp("<h1>" + L.LEKTIONEN[id].titel + "</h1>"), id + " Titel");
    assert.doesNotMatch(html, /https?:\/\//, id);
    assert.doesNotMatch(html, /KMK|Rahmenlehrplan/, id);
    assert.doesNotMatch(html, /11b/i, id + " LF11b-Rest");
  }
  const quelle = lesen("js", "lf12b-lektionen.js");
  assert.doesNotMatch(quelle, /fetch\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|import\(/);
  assert.doesNotMatch(quelle, /passwor[td]\s*[:=]|kennwort\s*[:=]|token\s*[:=]/i);
  assert.doesNotMatch(quelle, /KMK|Rahmenlehrplan/);
  assert.match(quelle, /input\.value = option\.id/);
  assert.match(quelle, /:checked/);
});

test("LF12b-Projektwerkstatt: Kalkulation nach der Lernregel", () => {
  const k = W.kalkulation(W.BEISPIELE.kalkulation);
  assert.equal(k.material, 1980); assert.equal(k.arbeit, 1050); assert.equal(k.zwischensumme, 3030);
  assert.equal(k.zuschlag, 303); assert.equal(k.netto, 3333); assert.equal(k.steuer, 633.27); assert.equal(k.brutto, 3966.27);
  const z = W.kalkulation({ material: [{ menge: "1", preis: "1 000,50" }], stunden: "2,5", satz: "80", zuschlag: "0", ust: "19" });
  assert.equal(z.zwischensumme, 1200.5); assert.equal(z.brutto, 1428.6);
  assert.equal(W.euro(1234567.5), "1 234 567,50 €");
});

test("LF12b-Projektwerkstatt: Nutzwertanalyse mit Muss-Ausschluss und Gleichstand", () => {
  const n = W.nutzwert(W.BEISPIELE.nutzwert);
  assert.deepEqual(n.ergebnisse.map((e) => e.nutzwert), [7.55, 6.2, 7.2]);
  assert.equal(n.ergebnisse[2].zulaessig, false);
  assert.equal(n.empfehlung, "NAS-Gerät");
  const g = W.nutzwert({ gewichte: [50, 50], varianten: [{ name: "A", punkte: [6, 8] }, { name: "B", punkte: [8, 6] }] });
  assert.equal(g.gleichstand, true); assert.equal(g.empfehlung, null);
  const keine = W.nutzwert({ gewichte: [100], varianten: [{ name: "A", muss: false, punkte: [9] }, { name: "B", muss: false, punkte: [3] }] });
  assert.equal(keine.empfehlung, null);
  assert.match(keine.weg.at(-1), /Keine Variante/);
});

test("LF12b-Projektwerkstatt: Netzplan mit Puffer und kritischem Pfad", () => {
  const p = W.netzplan(W.BEISPIELE.netzplan);
  assert.equal(p.dauer, 14);
  assert.deepEqual(p.kritisch, ["A", "B", "C", "D", "E", "G", "H", "I"]);
  const f = p.vorgaenge.find((v) => v.id === "F");
  assert.equal(f.fa, 6); assert.equal(f.puffer, 5);
  assert.equal(p.vorgaenge.find((v) => v.id === "I").fa, 13);
  const parallel = W.netzplan({ vorgaenge: [{ id: "A", dauer: 2, vor: [] }, { id: "B", dauer: 3, vor: [] }, { id: "C", dauer: 1, vor: ["A", "B"] }] });
  assert.equal(parallel.dauer, 4); assert.deepEqual(parallel.kritisch, ["B", "C"]);
  assert.deepEqual(parallel.pfade, [["B", "C"]]);
  assert.deepEqual(W.leseVorgaenge("I;1;H,F").map((v) => v.vor), [["H", "F"]]);
  const vertauscht = W.netzplan({ vorgaenge: W.leseVorgaenge("B;1;A\nA;2;") });
  assert.deepEqual(vertauscht.pfade, [["A", "B"]]);
  assert.match(vertauscht.weg.at(-1), /A → B/);
  assert.doesNotMatch(vertauscht.weg.at(-1), /B, A/);
  const zweige = W.netzplan({ vorgaenge: W.leseVorgaenge("A;1;\nB;2;A\nC;2;A\nD;1;B,C") });
  assert.equal(zweige.dauer, 4);
  assert.deepEqual(zweige.pfade, [["A", "B", "D"], ["A", "C", "D"]]);
  assert.match(zweige.weg.at(-1), /kritische Pfade/);
  assert.doesNotMatch(zweige.weg.at(-1), /A, B, C, D/);
});

test("LF12b-Projektwerkstatt rundet Cent kaufmännisch und weist Zusatzfelder ab", () => {
  const klein = W.kalkulation({ material: [{ menge: "1", preis: "1,50" }], stunden: "0", satz: "0", zuschlag: "0", ust: "19" });
  assert.equal(klein.steuer, 0.29);
  assert.equal(klein.brutto, 1.79);
  const halb = W.kalkulation({ material: [{ menge: "1", preis: "3,50" }], stunden: "0", satz: "0", zuschlag: "0", ust: "19" });
  assert.equal(halb.steuer, 0.67);
  assert.throws(() => W.leseVorgaenge("C;1;B;A"), /Felder/);
  assert.throws(() => W.leseMaterial("1;1,50;extra"), /Felder/);
});

test("LF12b-Projektwerkstatt weist ungültige Eingaben ab und verändert die Beispiele nicht", () => {
  const vorher = JSON.stringify(W.BEISPIELE);
  assert.throws(() => W.kalkulation({ material: [{ menge: "x", preis: "1" }], stunden: 1, satz: 1, zuschlag: 1, ust: 19 }), /Ungültige Eingabe/);
  assert.throws(() => W.kalkulation({ material: [], stunden: "-1", satz: 1, zuschlag: 1, ust: 19 }), /Ungültige Eingabe/);
  assert.throws(() => W.kalkulation({ material: [], stunden: 1, satz: 1, zuschlag: 101, ust: 19 }), /Ungültige Eingabe/);
  assert.throws(() => W.nutzwert({ gewichte: [40, 50], varianten: [{ name: "A", punkte: [1, 1] }, { name: "B", punkte: [1, 1] }] }), /statt 100/);
  assert.throws(() => W.nutzwert({ gewichte: [100], varianten: [{ name: "A", punkte: [11] }, { name: "B", punkte: [1] }] }), /zwischen 1 und 10/);
  assert.throws(() => W.nutzwert({ gewichte: [100], varianten: [{ name: "A", punkte: [5] }] }), /mindestens zwei/);
  assert.throws(() => W.netzplan({ vorgaenge: [{ id: "A", dauer: 1, vor: ["B"] }, { id: "B", dauer: 1, vor: ["A"] }] }), /Kreis/);
  assert.throws(() => W.netzplan({ vorgaenge: [{ id: "A", dauer: 1, vor: ["X"] }] }), /fehlt/);
  assert.throws(() => W.netzplan({ vorgaenge: [{ id: "A", dauer: 1 }, { id: "A", dauer: 2 }] }), /doppelt/);
  assert.throws(() => W.leseVarianten("A;vielleicht;5"), /ja oder nein/);
  assert.equal(JSON.stringify(W.BEISPIELE), vorher);
  assert.ok(Object.isFrozen(W.BEISPIELE.netzplan.vorgaenge));
});

test("LF12b-Projektwerkstatt läuft ohne Server, Speicher und Netz", () => {
  const quelle = lesen("js", "lf12b-projektwerkstatt.js");
  assert.doesNotMatch(quelle, /fetch\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|import\(|localStorage|sessionStorage|indexedDB/);
  const html = lesen("module", "lf12b-projektwerkstatt.html");
  assert.match(html, /data-page="lf12b-projektwerkstatt"/);
  assert.match(html, /\.\.\/js\/lf12b-projektwerkstatt\.js/);
  for (const id of ["ka-form", "ka-material", "ka-stunden", "ka-satz", "ka-zuschlag", "ka-ust", "ka-ergebnis", "nw-form", "nw-gewichte", "nw-varianten", "nw-ergebnis", "np-form", "np-vorgaenge", "np-ergebnis", "ws-beispiel", "ws-leeren"]) {
    assert.match(html, new RegExp('id="' + id + '"'), id);
  }
  assert.doesNotMatch(html, /https?:\/\//);
  assert.doesNotMatch(html, /<form[^>]*action=/);
});

test("LF12b-Lernzielkontrolle: 24 Fragen, drei je Lektion, getrennt von den Lektionsübungen", () => {
  assert.equal(K.FRAGEN.length, 24);
  const je = {};
  K.FRAGEN.forEach((q) => { je[q.quelle] = (je[q.quelle] || 0) + 1; });
  assert.deepEqual(Object.keys(je).sort(), ALLE_LEKTIONEN.slice().sort());
  Object.values(je).forEach((n) => assert.equal(n, 3));
  assert.equal(new Set(K.FRAGEN.map((q) => q.id)).size, 24);
  for (const q of K.FRAGEN) {
    const ids = q.optionen.map((o) => o.id);
    assert.equal(new Set(ids).size, ids.length, q.id);
    assert.ok(ids.includes(q.richtig), q.id);
    assert.ok(q.hinweis && q.hinweis.length > 10, q.id + " hinweis");
  }
  const lektionsfragen = new Set();
  Object.values(L.LEKTIONEN).forEach((l) => l.fragen.forEach((q) => lektionsfragen.add(q.text)));
  const reihenfolge = lesen("js", "lf12b-reihenfolge.js");
  for (const q of K.FRAGEN) {
    assert.equal(lektionsfragen.has(q.text), false, q.id + " wiederholt eine Lektionsfrage");
    assert.equal(reihenfolge.includes(q.text), false, q.id + " wiederholt eine Frage aus lf12b-reihenfolge");
  }
  assert.ok(Object.isFrozen(K.FRAGEN));
});

test("LF12b-Lernzielkontrolle speichert je Frage-ID die Options-ID, nicht Position oder Beschriftung", () => {
  const richtig = {};
  K.FRAGEN.forEach((q) => { richtig[q.id] = q.richtig; });
  assert.equal(K.evaluate(richtig).allCorrect, true);
  assert.equal(K.evaluate({ ...richtig, k10: "n2618" }).correct, 23);
  assert.equal(K.evaluate({}).empty, 24);
  const position = {}, beschriftung = {};
  K.FRAGEN.forEach((q, i) => { position[i] = "a"; position[q.id] = "a"; beschriftung[q.id] = q.optionen.find((o) => o.id === q.richtig).text; });
  assert.deepEqual(K.normalize({ answers: position, finish: true }).answers, {});
  assert.deepEqual(K.normalize({ answers: beschriftung, finish: true }).answers, {});
  assert.equal(K.normalize({ answers: richtig, finish: "ja" }).finish, false);
  const order = K.mischen(3, () => 0.99);
  assert.deepEqual(order.slice().sort(), [0, 1, 2]);
  const quelle = lesen("js", "lf12b-kontrolle.js");
  assert.match(quelle, /input\.value = option\.id/);
  assert.match(quelle, /input\.name = q\.id/);
  assert.match(quelle, /:checked/);
  assert.doesNotMatch(quelle, /fetch\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|import\(/);
  assert.doesNotMatch(quelle, /KMK|Rahmenlehrplan/);
  const hashLf9 = /var HASH = "([0-9a-f]{64})"/.exec(lesen("js", "lf9-kontrolle.js"))[1];
  assert.equal(/var HASH = "([0-9a-f]{64})"/.exec(quelle)[1], hashLf9, "gemeinsamer Hash, kein eigenes Passwort");
  const html = lesen("module", "lf12b-kontrolle.html");
  assert.match(html, /data-page="lf12b-kontrolle"/);
  assert.match(html, /data-lernfeld="lf12b"/);
  assert.match(html, /\.\.\/js\/lf12b-kontrolle\.js/);
  assert.doesNotMatch(html, /11b/i);
  for (const id of ["lernziel-form", "lernziel-fragen", "lernziel-abgeben", "lernziel-status", "lernziel-reset", "reset-dialog", "reset-form", "reset-passwort"]) assert.match(html, new RegExp('id="' + id + '"'), id);
  assert.doesNotMatch(html, /https?:\/\//);
});

test("LF12b-Katalog: acht Lektionen und Kontrolle, Feld bleibt im Aufbau, Werkstatt im Werkzeugkatalog", () => {
  const s = katalog();
  const lf12b = s.MODULE_DATEN.flatMap((j) => j.module).find((m) => m.id === "lf12b");
  assert.equal(lf12b.status, "verfuegbar");
  assert.equal(lf12b.abdeckung, "inhaltlich");
  assert.deepEqual(lf12b.unterthemen.map((u) => u.id), ALLE_LEKTIONEN.concat(["lf12b-kontrolle"]));
  for (const u of lf12b.unterthemen) {
    assert.equal(u.datei, "module/" + u.page + ".html", u.id);
    assert.ok(fs.existsSync(path.join(web, u.datei)), u.datei);
    assert.equal(u.status, "verfuegbar", u.id);
  }
  lf12b.unterthemen.filter((u) => u.typ === "lektion").forEach((u) => assert.equal(s.LEKTION_ART(u), "Mit Übung", u.id));
  assert.equal(lf12b.unterthemen.at(-1).typ, "lernzielkontrolle");
  const lf11b = s.MODULE_DATEN.flatMap((j) => j.module).find((m) => m.id === "lf11b");
  assert.equal(lf11b.unterthemen.length, 13, "LF11b bleibt vollständig im Katalog");
  assert.equal(lf11b.unterthemen[0].id, "lf11b-stoerung");
  assert.equal(lf11b.unterthemen.at(-1).id, "lf11b-kontrolle");
  const werkzeug = s.WERKSTATT_LISTE().find((w) => w.id === "lf12b-projektwerkstatt");
  assert.ok(werkzeug);
  assert.equal(werkzeug.oeffenbar, true);
  assert.equal(werkzeug.datei, "module/lf12b-projektwerkstatt.html");
  const betrieb = s.WERKSTATT_LISTE().find((w) => w.id === "lf11b-betriebswerkstatt");
  assert.ok(betrieb, "LF11b-Werkstatt bleibt im Werkzeugkatalog");
  assert.equal(betrieb.datei, "module/lf11b-betriebswerkstatt.html");
  assert.match(lesen("js", "bereich-seite.js"), /"lf12b-projektwerkstatt":/);
  const course = JSON.parse(fs.readFileSync(path.join(modul, "content", "course.json"), "utf8"));
  const kursText = JSON.stringify(course);
  for (const id of ["lf12b-anforderungen", "lf12b-varianten", "lf12b-kalkulation", "lf12b-zeitplan", "lf12b-aenderung", "lf12b-test", "lf12b-uebergabe", "lf12b-kontrolle", "lf12b-projektwerkstatt"]) {
    assert.match(kursText, new RegExp(id), id + " im Kurs");
  }
});

test("LF12b-Fortschrittsschlüssel und Abschlussregeln für Lektionen und Kontrolle", () => {
  const { LF, store } = fortschritt();
  for (const id of NEU) {
    const key = L.LEKTIONEN[id].key;
    assert.ok(LF.bekannteSchluessel[key], key);
    const richtig = richtigeAntworten(id);
    store[key] = JSON.stringify({ answers: richtig, checked: true, finish: true });
    assert.equal(LF.abgeschlossen(id), true, id);
    store[key] = JSON.stringify({ answers: richtig, checked: false, finish: true });
    assert.equal(LF.abgeschlossen(id), false, id + " ohne Prüfung");
    store[key] = JSON.stringify({ answers: { ...richtig, q4: "falsch" }, checked: true, finish: true });
    assert.equal(LF.abgeschlossen(id), false, id + " eine falsche Antwort");
  }
  assert.ok(LF.bekannteSchluessel[K.KEY]);
  const richtig = {};
  K.FRAGEN.forEach((q) => { richtig[q.id] = q.richtig; });
  store[K.KEY] = JSON.stringify({ answers: richtig, finish: true });
  assert.equal(LF.abgeschlossen("lf12b-kontrolle"), true);
  store[K.KEY] = JSON.stringify({ answers: richtig, finish: false });
  assert.equal(LF.abgeschlossen("lf12b-kontrolle"), false, "nicht abgegeben");
  store[K.KEY] = JSON.stringify({ answers: { ...richtig, k24: "bezahlt" }, finish: true });
  assert.equal(LF.abgeschlossen("lf12b-kontrolle"), false, "eine falsche Antwort");
});

test("LF12b-Nutzlastindex enthält alle LF12b-Webdateien mit echter Größe und SHA-256, sizeBytes stimmt", () => {
  const index = JSON.parse(fs.readFileSync(path.join(modul, "content", "payload-index.json"), "utf8"));
  const eintraege = new Map(index.files.map((f) => [f.path, f]));
  const pfade = index.files.map((f) => f.path);
  assert.deepEqual(pfade, pfade.slice().sort(), "Index nach Pfad sortiert");
  const dateien = fs.readdirSync(path.join(web, "js")).filter((n) => n.startsWith("lf12b-")).map((n) => "web/js/" + n)
    .concat(fs.readdirSync(path.join(web, "module")).filter((n) => n.startsWith("lf12b-")).map((n) => "web/module/" + n))
    .concat(["web/js/module-daten.js", "web/js/fortschritt.js", "web/js/bereich-seite.js"]);
  /* 4 Skripte, 10 Seiten, 3 Registrierungsdateien. */
  assert.equal(dateien.length, 17);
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
