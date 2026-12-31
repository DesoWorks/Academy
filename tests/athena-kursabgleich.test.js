"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { EventEmitter } = require("node:events");
const { registerIpc } = require("../src/ipc");
const { readPackage, sanitizeCourse } = require("../src/modules/manager");
const { catalog, pages, sections, generate } = require("../scripts/sync-it-course");
const root = path.join(__dirname, "..", "modules", "it-systemintegration");
const original = require("../modules/it-systemintegration/content/course.json");
const course = sanitizeCourse(original);
const fields = course.sections.slice(0, 3).flatMap(year => year.lessons);

test("Kurs, Webkatalog, Paket und tatsächlich gelesene Seiten bleiben deckungsgleich", () => {
  const pack = readPackage(root);
  assert.deepEqual(original, JSON.parse(JSON.stringify(generate(original))));
  assert.deepEqual(course.sections.slice(0, 3).map(y => y.lessons.map(l => l.id)), [
    ["lf1", "lf2", "lf3", "lf4", "lf5"], ["lf6", "lf7", "lf8", "lf9"], ["lf10b", "lf11b", "lf12b"]
  ]);
  const files = course.sections.flatMap(y => y.lessons.flatMap(l => l.blocks.map(b => b.page))).sort();
  assert.deepEqual(files, pages());
  assert.deepEqual(files, Object.keys(pack.payload.files).filter(p => p.endsWith(".html")).map(p => p.slice(4)).sort());
  for (const field of fields) {
    assert.equal(field.assessmentStatus, field.blocks.some(b => b.type === "lernzielkontrolle") ? "vorhanden" : "offen");
    for (const b of field.blocks) {
      assert.equal(b.type, /-(lernziel|kontrolle)\.html$/.test(b.page) ? "lernzielkontrolle" : "lerninhalt");
      if (field.coverage === "in-vorbereitung") assert.equal(b.available, false);
    }
  }
});

test("Jede Kursseite hat einen eigenen Fortschrittsschlüssel oder ist explizit isoliert", () => {
  let key;
  let raw = "{}";
  const window = { localStorage: { getItem(k) { key = k; return raw; } } };
  require("node:vm").runInNewContext(fs.readFileSync(path.join(root, "web/js/fortschritt.js"), "utf8"), { window });
  const stand = window.LERNFORTSCHRITT;
  const gesehen = new Set();
  const themen = catalog().MODULE_DATEN.flatMap(j => j.module.flatMap(f => f.unterthemen));
  for (const block of fields.flatMap(f => f.blocks)) {
    const thema = themen.find(t => t.id === block.id);
    assert.equal(thema.datei, block.page);
    key = null;
    raw = "{}";
    const isoliert = thema.fortschritt === "isoliert";
    assert.equal(stand.begonnen(block.id), !isoliert, block.id);
    assert.equal(stand.abgeschlossen(block.id), false, block.id);
    if (isoliert) { assert.equal(key, null); continue; }
    assert.equal(stand.bekannteSchluessel[key], true, block.id);
    assert.equal(gesehen.has(key), false, key);
    gesehen.add(key);
    raw = "{";
    assert.equal(stand.begonnen(block.id), false, block.id);
    assert.equal(stand.abgeschlossen(block.id), false, block.id);
  }
});

test("Fehlende Felder bleiben offen; fehlende, doppelte und nicht zugeordnete Seiten brechen ab", () => {
  const data = catalog();
  const missing = data.MODULE_DATEN[2].module.pop();
  const files = pages().filter(p => !missing.unterthemen.some(t => t.datei === p));
  const empty = sections(data, files)[2].lessons[2];
  assert.equal(empty.coverage, "offen");
  assert.equal(empty.assessmentStatus, "offen");
  assert.equal(empty.blocks.length, 0);
  assert.throws(() => sections(data, pages()), /ohne Katalogeintrag/);
  assert.throws(() => sections(catalog(), files), /Zuordnung/);
  data.MODULE_TOOLS.push(data.MODULE_TOOLS[0]);
  assert.throws(() => sections(data, files), /doppelte/);
});

test("Hosted-Kontrolle: nur der aktive Rahmen, lokale Ziele statt Platzhalter, Auswertung und Prüfungssperre", async t => {
  const alt = process.env.ACADEMY_ATHENA_VORSCHAU;
  process.env.ACADEMY_ATHENA_VORSCHAU = "1";
  t.after(() => { if (alt === undefined) delete process.env.ACADEMY_ATHENA_VORSCHAU; else process.env.ACADEMY_ATHENA_VORSCHAU = alt; });
  const handlers = {};
  const frame = { url: "academy://schule/module/lf1-lernziel.html?ignorieren=1" };
  const senderFrame = { url: "academy://app/module.html", parent: null, frames: [frame] };
  const event = { senderFrame, sender: Object.assign(new EventEmitter(), { mainFrame: senderFrame }) };
  registerIpc({ ipcMain: { handle(k, f) { handlers[k] = f; }, on() {} }, storeRef: {}, modules: {
    open(id) { return { module: { id }, course, runtime: { kind: "hosted-web", entry: "index.html" } }; }
  } });
  const call = (name, ...args) => handlers["academy:" + name](event, ...args);
  assert.equal(call("modules-open", "schule").ok, true);
  assert.equal(call("ki-status").liveDev, false);
  assert.equal((await call("ki-kontrolle", "fremd")).ok, false);
  frame.url = "academy://schule/module/lf7-pruefung.html";
  assert.equal((await call("ki-kontrolle")).code, "bindung", "Keine beliebige Übung neben der Lektion");
  for (const field of fields) {
    const control = field.blocks.find(b => b.type === "lernzielkontrolle");
    if (!control) continue;
    frame.url = `academy://schule/${control.page}?ignorieren=1`;
    event.sender.emit("did-frame-navigate");
    const start = await call("ki-kontrolle");
    if (!control.available) { assert.equal(start.ok, false); continue; }
    assert.equal(start.lernziele, true);
    assert.equal(start.fragen.length, 10);
    assert.doesNotMatch(JSON.stringify(start), /ignorieren|"korrekt"|"richtig"/);
    assert.equal((await call("ki-frage", "Hilfe")).code, "gesperrt");
    const choices = {};
    for (const q of start.fragen) {
      assert.equal(q.optionen.length, 3);
      const reverse = q.text.startsWith("Welches Lernziel gehört zur Lektion");
      const target = field.blocks.find(b => b.objective && q.text.includes(`„${reverse ? b.text : b.objective}“`));
      assert.ok(target, q.text);
      choices[q.id] = q.optionen.find(o => o.text === (reverse ? target.objective : target.text)).id;
    }
    const end = call("ki-kontrolle-abschliessen", start.versuchId, choices);
    assert.equal(end.richtig, 10);
    assert.equal(end.details.every(d => d.ok), true);
    assert.equal((await call("ki-frage", "Hilfe")).code, "gesperrt");
  }
  frame.url = "academy://fremd/module/lf1-lernziel.html";
  assert.equal((await call("ki-kontrolle")).ok, false);
  frame.url = "academy://schule/module/nicht-katalogisiert-kontrolle.html";
  assert.equal((await call("ki-kontrolle")).ok, false);
  frame.url = "academy://schule/module/lf1-lernziel.html";
  senderFrame.frames.push({ url: frame.url });
  assert.equal((await call("ki-kontrolle")).code, "bindung");
  senderFrame.frames.pop();
  assert.equal(call("modules-open", "anderer-kurs").ok, true);
  assert.equal((await call("ki-kontrolle")).code, "bindung");
});

test("Nur lokale HTML-Pfade und explizite Verfügbarkeit, keine Schlüssel im Kurs", () => {
  const blocks = ["../extern.html", "https://example.org/a.html", "a.html?x=1", "module/ok.html"].map(page => ({
    page, objective: "<b>Lesen</b>", available: "true", answer: "nicht übernehmen"
  }));
  const result = sanitizeCourse({ sections: [{ lessons: [{ blocks }] }] }).sections[0].lessons[0].blocks;
  assert.deepEqual(result.map(b => b.page), [undefined, undefined, undefined, "module/ok.html"]);
  assert.equal(result[3].available, false);
  assert.equal(result[3].objective, "Lesen");
  assert.equal(result.some(b => Object.hasOwn(b, "answer")), false);
});

test("Fehlen eindeutige Lernziele, bleibt der Satz statisch gekennzeichnet", async () => {
  const { erstelleKern } = require("../src/core/athena/kern");
  const { erstelleTestadapter } = require("../src/core/athena/anbieter");
  const kern = erstelleKern({ anbieter: erstelleTestadapter({ dynamisch: true }), vorschau: true });
  const start = await kern.kontrolleStarten({
    kontext: { version: "v2", modul: "schule", seitenId: "kontrolle", modus: "pruefung", fachrahmen: { ziele: ["kontrolle"] } },
    beobachtet: { modulId: "schule", seitenId: "kontrolle", modus: "pruefung" },
    rechte: { tutorContext: true, kontrolleVorbereitung: true },
    lernziele: Array(6).fill({ titel: "A", ziel: "Doppelt" })
  });
  assert.equal(start.statisch, true);
  assert.equal(start.generiert, false);
  assert.doesNotMatch(JSON.stringify(kern.letzterAuftrag()), /Doppelt/);
});

test("Sichtbare Statushinweise behaupten weder Planung noch eine Anmeldung durch die Academy", () => {
  for (const page of ["about", "home", "ki"]) {
    const html = fs.readFileSync(path.join(__dirname, "..", "src", "renderer", page + ".html"), "utf8");
    assert.match(html, /offizielle Anmeldung/);
    assert.match(html, /meldet dich nicht an/);
    assert.doesNotMatch(html, /Testadapter/);
    assert.doesNotMatch(html, /KI-Lernassistent ist geplant|Kein Anbieter eingerichtet|Live-Zugang ist nicht allgemein freigegeben/);
  }
});
