"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { oeffneTutor, erstelleTutorZustand } = require("../src/renderer/athena-tutor");

function dokument() {
  const knoten = new Map();
  function element(name) {
    const kinder = [];
    let eigener = "";
    const el = {
      nodeName: name, id: "", className: "", type: "", hidden: false, disabled: false, value: "",
      style: {}, children: kinder,
      setAttribute(key, value) { el[key] = value; },
      getAttribute(key) { return el[key]; },
      appendChild(child) { kinder.push(child); return child; },
      remove() { knoten.delete(el.id); }
    };
    Object.defineProperty(el, "textContent", {
      get() { return kinder.length ? kinder.map((k) => k.textContent).join("") : eigener; },
      set(wert) { eigener = String(wert); kinder.length = 0; }
    });
    return el;
  }
  return {
    defaultView: { innerWidth: 1280, innerHeight: 800 },
    getElementById(id) { return knoten.get(id) || null; },
    createElement: element,
    body: { appendChild(el) { if (el.id) knoten.set(el.id, el); return el; } },
    addEventListener() {}, removeEventListener() {}
  };
}

function finde(el, klasse) {
  if (el.className === klasse) return el;
  for (const kind of el.children || []) {
    const treffer = finde(kind, klasse);
    if (treffer) return treffer;
  }
  return null;
}

function knopf(el, label) {
  if (el.nodeName === "button" && el.textContent === label) return el;
  for (const kind of el.children || []) {
    const treffer = knopf(kind, label);
    if (treffer) return treffer;
  }
  return null;
}

function offen() {
  let freigeben;
  const versprechen = new Promise((r) => { freigeben = r; });
  return { versprechen, freigeben };
}

test("Zustandslogik trennt Laden und Fehler und verwirft späte Antworten", () => {
  const z = erstelleTutorZustand();
  assert.deepEqual(z.lesen(), { laedt: false, fehler: null, lauf: 0 });
  const a = z.starten();
  assert.equal(a.ok, true);
  assert.equal(z.lesen().laedt, true);
  assert.equal(z.starten().code, "laeuft");
  assert.equal(z.fehlschlag(a.lauf, "anbieter").ok, true);
  assert.deepEqual(z.lesen(), { laedt: false, fehler: "anbieter", lauf: 0 });
  const b = z.starten();
  assert.equal(z.lesen().fehler, null, "neuer Lauf löscht den alten Fehler");
  assert.equal(z.abbrechen().ok, true);
  assert.equal(z.lesen().laedt, false);
  assert.equal(z.lesen().fehler, null, "Abbrechen ist kein Fehler");
  assert.equal(z.erfolg(b.lauf).code, "verworfen");
  assert.equal(z.abbrechen().code, "nichts-offen");
  const c = z.starten();
  z.zuruecksetzen();
  assert.equal(z.gueltig(c.lauf), false);
});

test("Abbrechen verwirft die laufende Antwort, der Chat bleibt ohne Scheinantwort", async () => {
  const doc = dokument();
  const texte = [];
  const warte = offen();
  const f = oeffneTutor(doc, { modus: "test", texte, fragen: () => warte.versprechen });
  const laden = finde(f.element, "academy-tutor-laden");
  const abbrechen = knopf(f.element, "Abbrechen");
  const fragen = knopf(f.element, "Fragen");
  assert.equal(laden.hidden, true);
  assert.equal(abbrechen.disabled, true);
  const lauf = f.fragen("Was ist DHCP?");
  assert.equal(f.zustand().laedt, true);
  assert.equal(laden.hidden, false);
  assert.equal(fragen.disabled, true);
  assert.equal(abbrechen.disabled, false);
  assert.equal(f.element["aria-busy"], "true");
  assert.equal(f.abbrechen().ok, true);
  assert.equal(laden.hidden, true);
  warte.freigeben({ ok: true, test: true, text: "zu spät" });
  assert.equal((await lauf).code, "verworfen");
  assert.equal(texte.length, 1);
  assert.equal(JSON.stringify(texte).includes("zu spät"), false);
  assert.equal(f.zustand().fehler, null);
});

test("Fehler erscheint getrennt vom Laden und nicht als Tutorantwort", async () => {
  const doc = dokument();
  const texte = [];
  const f = oeffneTutor(doc, { modus: "test", texte, fragen: async () => ({ ok: false, code: "nicht-zulaessig" }) });
  const ergebnis = await f.fragen("Hallo");
  assert.equal(ergebnis.code, "nicht-zulaessig");
  const fehler = finde(f.element, "academy-tutor-fehler");
  const laden = finde(f.element, "academy-tutor-laden");
  assert.equal(fehler.hidden, false);
  assert.equal(laden.hidden, true);
  assert.equal(fehler.role, "alert");
  assert.equal(laden.role, "status");
  assert.equal(texte.filter((t) => t.rolle === "tutor").length, 0);
  const geworfen = oeffneTutor(doc, { modus: "test", texte: [], fragen: async () => { throw new Error("IPC weg"); } });
  assert.equal((await geworfen.fragen("x")).code, "anbieter");
  assert.equal(geworfen.zustand().laedt, false);
  const echtImTest = oeffneTutor(doc, { modus: "test", texte: [], fragen: async () => ({ ok: true, text: "ohne Testkennung" }) });
  assert.equal((await echtImTest.fragen("x")).code, "unbrauchbar");
});

test("Neuer Chat bricht ab, leert Fehler und Verlauf im Speicher", async () => {
  const doc = dokument();
  const texte = [];
  const warte = offen();
  let geleert = 0;
  const f = oeffneTutor(doc, {
    modus: "test", texte,
    fragen: () => warte.versprechen,
    neuerChat: async () => { geleert += 1; return { ok: true }; }
  });
  const lauf = f.fragen("Frage");
  await f.neuerChat();
  assert.equal(geleert, 1);
  assert.equal(texte.length, 0);
  assert.deepEqual(f.zustand(), { laedt: false, fehler: null, lauf: 0 });
  warte.freigeben({ ok: true, test: true, text: "alt" });
  assert.equal((await lauf).code, "verworfen");
  assert.equal(texte.length, 0);
});

test("Während des Chatwechsels lässt sich keine neue Frage in den alten Verlauf schreiben", async () => {
  const wechsel = offen();
  const f = oeffneTutor(dokument(), { modus: "test", neuerChat: () => wechsel.versprechen,
    fragen: async () => ({ ok: true, test: true, text: "neu" }) });
  const start = f.neuerChat();
  assert.equal((await f.fragen("zu früh")).code, "laeuft");
  wechsel.freigeben({ ok: true });
  assert.equal((await start).ok, true);
  assert.equal((await f.fragen("danach")).ok, true);
});

test("Bewegen, Skalieren und Minimieren bleiben im Fenster begrenzt", () => {
  const f = oeffneTutor(dokument(), { modus: "test", texte: [] });
  assert.deepEqual(f.bewegen(5000, -10), { left: "920px", top: "0px" });
  assert.deepEqual(f.groesse(9999, 10), { width: "1264px", height: "240px" });
  assert.equal(f.minimieren().minimiert, true);
  assert.equal(f.element["aria-expanded"], "false");
  assert.equal(f.wiederherstellen().minimiert, false);
});

test("Die Tutorfläche schreibt kein Gespräch auf Platte und kennt keine Live-Anmeldung", () => {
  const quelle = fs.readFileSync(path.join(__dirname, "..", "src", "renderer", "athena-tutor.js"), "utf8");
  for (const verboten of ["require(", "localStorage", "sessionStorage", "indexedDB", "writeFile", "kiLiveStart", "kiLiveAnnehmen"]) {
    assert.equal(quelle.includes(verboten), false, verboten);
  }
});
