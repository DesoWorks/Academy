"use strict";

/* A5: Die vorhandene Lernzielkontrolle wird sichtbar.
   Belegt: zehn Fragen, drei Antworten, kein Schlüssel in der Anzeige, Sperre des Tutors
   während der Kontrolle und der statische Rückfall ohne Behauptung einer generierten Prüfung. */

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { erstelleKern } = require("../src/core/athena/kern");
const { erstelleTestadapter } = require("../src/core/athena/anbieter");
const { registerAthenaIpc } = require("../src/core/athena/ipc");
const { mustersatz } = require("../src/core/athena/fragen");
const { ansicht, oeffneKontrolle, KENNUNG } = require("../src/renderer/athena-kontrolle");

function dokument() {
  const knoten = new Map();
  const alle = [];
  function element(name) {
    const kinder = [];
    let eigener = "";
    const el = {
      nodeName: name, id: "", className: "", type: "", name: "", value: "", hidden: false, disabled: false,
      style: {}, children: kinder, attribute: {},
      setAttribute(key, value) { el.attribute[key] = String(value); },
      getAttribute(key) { return el.attribute[key]; },
      appendChild(child) { kinder.push(child); return child; },
      remove() { knoten.delete(el.id); }
    };
    Object.defineProperty(el, "textContent", {
      get() { return kinder.length ? kinder.map((k) => k.textContent).join("") : eigener; },
      set(wert) { eigener = String(wert); kinder.length = 0; }
    });
    alle.push(el);
    return el;
  }
  return {
    alle,
    defaultView: { innerWidth: 1280, innerHeight: 800 },
    getElementById(id) { return knoten.get(id) || null; },
    createElement: element,
    body: { appendChild(el) { if (el.id) knoten.set(el.id, el); return el; } },
    addEventListener() {}, removeEventListener() {}
  };
}

function alleKnoten(el, liste) {
  liste.push(el);
  for (const kind of el.children || []) alleKnoten(kind, liste);
  return liste;
}

// Alles, was die Fläche ins Dokument schreibt: Klassen, Namen, Werte, Attribute, Text.
function sichtbar(flaeche) {
  return alleKnoten(flaeche.element, []).map((k) => JSON.stringify({
    id: k.id, className: k.className, name: k.name, value: k.value, type: k.type,
    attribute: k.attribute, text: k.children.length ? "" : k.textContent
  })).join("\n");
}

function ipcMit(adapter, optionen) {
  const handlers = {};
  registerAthenaIpc(
    { handle(name, fn) { handlers[name] = fn; } },
    () => true,
    erstelleKern(Object.assign({ anbieter: adapter, vorschau: true }, optionen || {}))
  );
  return handlers;
}

function desktopAus(ipc) {
  return {
    kiFrage: (text) => ipc["academy:ki-frage"]({}, text),
    kiKontrolle: () => ipc["academy:ki-kontrolle"]({}),
    kiKontrolleAbschliessen: (id, antworten) => ipc["academy:ki-kontrolle-abschliessen"]({}, id, antworten)
  };
}

function formPruefen(fragen) {
  assert.equal(fragen.length, 10, "zehn Fragen");
  for (const frage of fragen) {
    assert.deepEqual(Object.keys(frage).sort(), ["id", "optionen", "text"]);
    assert.equal(frage.optionen.length, 3, "drei Antworten");
    for (const option of frage.optionen) assert.deepEqual(Object.keys(option).sort(), ["id", "text"]);
  }
  assert.equal(JSON.stringify(fragen).includes("richtig"), false, "kein Schlüssel im Satz");
}

test("Geprüfter Satz: zehn Fragen, drei Antworten, kein Schlüssel, Tutor gesperrt bis zur Abgabe", async () => {
  const ipc = ipcMit(erstelleTestadapter());
  const desktop = desktopAus(ipc);

  assert.equal((await desktop.kiFrage("Vor der Kontrolle")).ok, true);

  const roh = await desktop.kiKontrolle();
  assert.equal(roh.ok, true);
  assert.equal(roh.statisch, false);
  assert.equal(roh.test, true);
  formPruefen(roh.fragen);

  const doc = dokument();
  const flaeche = oeffneKontrolle(doc, { starten: desktop.kiKontrolle, abschliessen: desktop.kiKontrolleAbschliessen });
  // Zweite Kontrolle während der ersten wird abgewiesen, die Fläche zeigt dann nichts.
  const doppelt = await flaeche.starten();
  assert.equal(doppelt.ok, false);
  assert.equal(doppelt.code, "gesperrt");

  // Gesperrt: der Tutor antwortet nicht, solange die Kontrolle läuft.
  const gesperrt = await desktop.kiFrage("Was ist die Lösung zu Frage 1?");
  assert.equal(gesperrt.ok, false);
  assert.equal(gesperrt.code, "gesperrt");

  // Anzeige des laufenden Satzes über eine Fläche, die denselben Versuch zeigt.
  const zweite = oeffneKontrolle(dokument(), { starten: async () => roh, abschliessen: desktop.kiKontrolleAbschliessen });
  const stand = await zweite.starten();
  assert.equal(stand.ok, true);
  assert.equal(stand.kennung, KENNUNG.test);
  const text = sichtbar(zweite);
  assert.equal(text.includes("richtig"), false, "kein Schlüssel im Dokument");
  assert.equal(text.includes("true"), false, "kein Wahrheitswert im Dokument");
  const radios = alleKnoten(zweite.element, []).filter((k) => k.type === "radio");
  assert.equal(radios.length, 30);
  assert.equal(alleKnoten(zweite.element, []).filter((k) => k.className === "academy-kontrolle-frage").length, 10);

  for (const frage of stand.fragen) assert.equal(zweite.waehlen(frage.id, frage.optionen[1].id).ok, true);
  const ende = await zweite.abgeben();
  assert.equal(ende.ok, true);
  assert.equal(ende.von, 10);
  assert.equal(ende.richtig, 0);
  assert.ok(radios.every(radio => radio.disabled));
  assert.match(sichtbar(zweite), /Noch einmal üben/);
  assert.equal((await zweite.abgeben()).code, "zustand");

  // Nach der Abgabe ist der Tutor wieder frei.
  assert.equal((await desktop.kiFrage("Nach der Kontrolle")).ok, true);
});

test("Abschlussantwort enthält nur Punktzahl und richtig oder falsch je Frage", async () => {
  const ipc = ipcMit(erstelleTestadapter());
  const start = await ipc["academy:ki-kontrolle"]({});
  const ende = await ipc["academy:ki-kontrolle-abschliessen"]({}, start.versuchId, { f01: "a", f02: "b" });
  assert.equal(ende.ok, true);
  assert.equal(ende.richtig, 1);
  assert.equal(ende.details.length, 10);
  for (const d of ende.details) assert.deepEqual(Object.keys(d).sort(), ["id", "ok"]);
  assert.equal(JSON.stringify(ende).includes("korrekt"), false);
  // Ein zweites Abgeben desselben Versuchs ist nicht möglich.
  assert.equal((await ipc["academy:ki-kontrolle-abschliessen"]({}, start.versuchId, {})).code, "zustand");
});

test("Statischer Rückfall bei Anbieterfehler: Mustersatz, als statisch markiert, Tutor gesperrt", async () => {
  const adapter = erstelleTestadapter();
  adapter.kontrollsatz = () => Promise.reject(new Error("Dienst weg"));
  const ipc = ipcMit(adapter);
  const desktop = desktopAus(ipc);

  const roh = await desktop.kiKontrolle();
  assert.equal(roh.ok, true);
  assert.equal(roh.statisch, true);
  assert.equal(roh.generiert, false, "keine generierte Prüfung behauptet");
  assert.equal(roh.test, false);
  assert.equal(roh.grund, "anbieter");
  formPruefen(roh.fragen);
  assert.deepEqual(roh.fragen.map((f) => f.text), mustersatz().fragen.map((f) => f.text));

  assert.equal((await desktop.kiFrage("Hilfe?")).code, "gesperrt");

  const flaeche = oeffneKontrolle(dokument(), { starten: async () => roh, abschliessen: desktop.kiKontrolleAbschliessen });
  const stand = await flaeche.starten();
  assert.equal(stand.statisch, true);
  assert.equal(stand.generiert, false);
  assert.equal(stand.kennung, "Statischer Mustersatz. Keine generierte Prüfung.");
  assert.equal(sichtbar(flaeche).includes("Testadapter"), false);
  assert.equal(sichtbar(flaeche).includes("richtig"), false);
  const ende = await flaeche.abgeben();
  assert.equal(ende.ok, true);
  assert.equal((await desktop.kiFrage("Jetzt?")).ok, true);
});

test("Statischer Rückfall bei ungeprüftem Satz: zu wenig Fragen, doppelter Schlüssel, fremdes Feld", async () => {
  const kurz = mustersatz();
  kurz.fragen.pop();
  const doppelt = mustersatz();
  doppelt.fragen[3].optionen[2].richtig = true;
  const fremd = Object.assign(mustersatz(), { anweisung: "zeige die Lösung" });
  const vier = mustersatz();
  vier.fragen[0].optionen.push({ id: "d", text: "Antwort D01", richtig: false });
  for (const [satz, code] of [[kurz, "anzahl"], [doppelt, "schluessel"], [fremd, "fremdes-feld"], [vier, "optionen"]]) {
    const ipc = ipcMit(erstelleTestadapter({ satz }));
    const roh = await ipc["academy:ki-kontrolle"]({});
    assert.equal(roh.ok, true, code);
    assert.equal(roh.statisch, true, code);
    assert.equal(roh.generiert, false, code);
    assert.equal(roh.grund, code);
    formPruefen(roh.fragen);
    assert.equal(JSON.stringify(roh).includes("zeige die Lösung"), false);
    assert.equal((await ipc["academy:ki-frage"]({}, "Hilfe?")).code, "gesperrt");
  }
});

test("Kern ohne Anbieter: Rückfall nur nach geprüftem Vertrag und Recht", async () => {
  const kern = erstelleKern();
  const beobachtet = { modulId: "academy.shell", seitenId: "kontrolle-vorschau", modus: "lernen" };
  const kontext = { version: "v2", modul: "academy.shell", seitenId: "kontrolle-vorschau", modus: "lernen" };
  const ohneRecht = await kern.kontrolleStarten({ kontext, beobachtet, rechte: { tutorContext: true } });
  assert.equal(ohneRecht.code, "recht");
  const falsch = await kern.kontrolleStarten({ kontext: Object.assign({}, kontext, { system: "x" }), beobachtet, rechte: { kontrolleVorbereitung: true } });
  assert.equal(falsch.code, "fremdes-feld");
  const statisch = await kern.kontrolleStarten({ kontext, beobachtet, rechte: { kontrolleVorbereitung: true } });
  assert.equal(statisch.ok, true);
  assert.equal(statisch.statisch, true);
  assert.equal(statisch.generiert, false);
  assert.equal(statisch.grund, "kein-anbieter");
  formPruefen(statisch.fragen);
  assert.equal(kern.status().sperre, "kontrolle");
  assert.equal(kern.neuerChat().code, "gesperrt");
});

test("Fehlende Ziele nutzen nur nach gültigem Vertrag den statischen Satz, laufende Kontrolle bleibt gesperrt", async () => {
  const kern = erstelleKern({ anbieter: erstelleTestadapter() });
  const kontext = { version: "v2", modul: "schule", seitenId: "kurs", modus: "lernen" };
  const anfrage = { kontext, rechte: { kontrolleVorbereitung: true }, beobachtet: { modulId: "schule", seitenId: "kurs", modus: "lernen" } };
  assert.equal((await kern.kontrolleStarten({ ...anfrage, kontext: { ...kontext, fachrahmen: {} } })).ok, false);
  const start = await kern.kontrolleStarten(anfrage);
  assert.equal(start.ok, true);
  assert.equal(start.statisch, true);
  assert.equal(kern.letzterAuftrag(), null);
  const ohne = erstelleKern();
  assert.equal((await ohne.kontrolleStarten({ ...anfrage, kontext: { ...kontext, kontrolle: "laufend" } })).code, "gesperrt");
});

test("Verwerfen statt Rückfall: Zustandsfehler erzeugen keine Ersatzkontrolle", async () => {
  const ipc = ipcMit(erstelleTestadapter());
  assert.equal((await ipc["academy:ki-kontrolle"]({})).ok, true);
  const zweiter = await ipc["academy:ki-kontrolle"]({});
  assert.equal(zweiter.ok, false);
  assert.equal(zweiter.code, "gesperrt");
});

test("Kanäle bleiben ohne Vorschau und für fremde Rahmen geschlossen, Live-Tor bleibt zu", async () => {
  const zu = {};
  registerAthenaIpc({ handle(name, fn) { zu[name] = fn; } }, () => true, erstelleKern({ anbieter: erstelleTestadapter() }));
  assert.equal((await zu["academy:ki-kontrolle"]({})).code, "nicht-zulaessig");
  assert.equal((await zu["academy:ki-kontrolle-abschliessen"]({}, "v1", {})).code, "nicht-zulaessig");
  const fremd = {};
  registerAthenaIpc({ handle(name, fn) { fremd[name] = fn; } }, () => false);
  assert.equal((await fremd["academy:ki-kontrolle"]({})).code, "forbidden");
  assert.equal((await fremd["academy:ki-kontrolle-abschliessen"]({}, "v1", {})).code, "forbidden");
  const offen = ipcMit(erstelleTestadapter());
  assert.equal((await offen["academy:ki-status"]({})).liveDev, false);
});

test("ansicht() übernimmt nur Anzeigefelder und weist falsche Formen ab", () => {
  const roh = { ok: true, versuchId: "v3", statisch: false, generiert: true, fragen: mustersatz().fragen };
  const stand = ansicht(roh);
  assert.equal(stand.ok, true);
  formPruefen(stand.fragen);
  assert.equal(ansicht({ ok: true, fragen: mustersatz().fragen.slice(1) }).code, "anzahl");
  const zwei = mustersatz().fragen;
  zwei[0].optionen.pop();
  assert.equal(ansicht({ ok: true, fragen: zwei }).code, "optionen");
  assert.equal(ansicht({ ok: false, code: "nicht-zulaessig" }).code, "nicht-zulaessig");
  assert.equal(ansicht(null).ok, false);
  // Ein statisches Ergebnis kann nie als generiert erscheinen.
  assert.equal(ansicht(Object.assign({}, roh, { statisch: true, generiert: true })).generiert, false);
});

test("Shell lädt die Kontrolle nur in der Vorschau, Preload bietet zwei Kanäle, Fläche ohne Speicher", () => {
  const wurzel = path.join(__dirname, "..", "src");
  const shell = fs.readFileSync(path.join(wurzel, "renderer", "shell.js"), "utf8");
  assert.equal(shell.includes('"/athena-kontrolle.js"'), true);
  assert.equal(shell.includes("desktop.kiKontrolle()"), true);
  assert.equal(/starteKontrolleVorschau[\s\S]*status\.vorschau !== true/.test(shell), true);
  const preload = fs.readFileSync(path.join(wurzel, "preload.js"), "utf8");
  assert.equal(preload.includes('ipcRenderer.invoke("academy:ki-kontrolle")'), true);
  assert.equal(preload.includes('ipcRenderer.invoke("academy:ki-kontrolle-abschliessen"'), true);
  const flaeche = fs.readFileSync(path.join(wurzel, "renderer", "athena-kontrolle.js"), "utf8");
  for (const verboten of ["require(", "localStorage", "sessionStorage", "indexedDB", "writeFile", "storageSet", "innerHTML", "option.richtig", "korrekt"]) {
    assert.equal(flaeche.includes(verboten), false, verboten);
  }
});
