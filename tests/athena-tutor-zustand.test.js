"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { oeffneTutor, erstelleTutorZustand, tasteSendet, liesFensterstand } = require("../src/renderer/athena-tutor");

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
  const fragen = knopf(f.element, "Senden");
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

/* DEV.20: Chatfenster-Verhalten. */

// Neue Ansicht im selben Fenster: neues Dokument, aber derselbe defaultView mit window.name.
function ansichtImSelbenFenster(view) {
  const doc = dokument();
  doc.defaultView = view;
  return doc;
}

test("DEV.20: Enter sendet, Shift+Enter und Komposition senden nicht", () => {
  assert.equal(tasteSendet({ key: "Enter" }), true);
  assert.equal(tasteSendet({ key: "Enter", shiftKey: true }), false);
  assert.equal(tasteSendet({ key: "Enter", ctrlKey: true }), false);
  assert.equal(tasteSendet({ key: "Enter", isComposing: true }), false);
  assert.equal(tasteSendet({ key: "Enter", keyCode: 229 }), false);
  assert.equal(tasteSendet({ key: "a" }), false);
  assert.equal(tasteSendet(null), false);
});

test("DEV.20: Senden-Knopf schickt die Eingabe und leert sie", async () => {
  const texte = [];
  const f = oeffneTutor(dokument(), { modus: "test", texte, fragen: async (t) => ({ ok: true, test: true, text: "Antwort " + t }) });
  const eingabe = finde(f.element, "academy-tutor-eingabe");
  eingabe.value = "Was ist ein Subnetz?";
  knopf(f.element, "Senden").onclick();
  await new Promise((r) => setImmediate(r));
  assert.equal(eingabe.value, "");
  assert.deepEqual(texte.map((t) => t.rolle), ["lernende", "tutor"]);
  assert.equal(texte[0].text, "Was ist ein Subnetz?");
});

test("DEV.20: Startposition rechts unten, im Viewport und frei von Back-to-top", () => {
  const f = oeffneTutor(dokument(), { modus: "test", texte: [] });
  const s = f.fensterstand();
  assert.ok(s.left + s.width <= 1280, "rechts im Viewport");
  assert.ok(s.left > 640, "rechte Hälfte");
  assert.ok(s.top + s.height <= 800 - 80, "Freizone für Back-to-top unten rechts");
  assert.equal(s.zustand, "offen");
});

test("DEV.20: Position, Größe und Zustand überleben den Seitenwechsel", () => {
  const view = { innerWidth: 1280, innerHeight: 800 };
  const erste = oeffneTutor(ansichtImSelbenFenster(view), { modus: "test", texte: [] });
  erste.bewegen(300, 120);
  erste.groesse(420, 360);
  const zweite = oeffneTutor(ansichtImSelbenFenster(view), { modus: "test", texte: [] });
  assert.deepEqual(zweite.fensterstand(), { left: 300, top: 120, width: 420, height: 360, zustand: "offen" });

  zweite.minimieren();
  const dritte = oeffneTutor(ansichtImSelbenFenster(view), { modus: "test", texte: [] });
  assert.equal(dritte.element["aria-expanded"], "false", "minimiert bleibt minimiert");
  assert.equal(dritte.fensterstand().zustand, "minimiert");

  dritte.schliessen();
  const doc = ansichtImSelbenFenster(view);
  const vierte = oeffneTutor(doc, { modus: "test", texte: [] });
  assert.equal(vierte.offen, false, "geschlossen bleibt geschlossen");
  assert.equal(doc.getElementById("academy-tutor"), null, "Navigation öffnet nicht neu");
  assert.notEqual(doc.getElementById("academy-tutor-ruf"), null, "Wiederaufruf bleibt erreichbar");

  const bewusst = oeffneTutor(doc, { modus: "test", texte: [], oeffnen: true });
  assert.equal(bewusst.offen, true);
  assert.equal(bewusst.fensterstand().left, 300, "bewusstes Öffnen behält die Position");
  assert.equal(liesFensterstand(view).zustand, "offen");
});

test("DEV.20: Neuaufbau im selben Dokument reißt ein minimiertes Fenster nicht auf und behält den Entwurf", () => {
  const doc = dokument();
  const f = oeffneTutor(doc, { modus: "test", texte: [] });
  finde(f.element, "academy-tutor-eingabe").value = "halb getippt";
  f.minimieren();
  const neu = oeffneTutor(doc, { modus: "test", texte: [] });
  assert.equal(neu.element["aria-expanded"], "false");
  assert.equal(finde(neu.element, "academy-tutor-eingabe").value, "halb getippt");
});

test("DEV.20: Fremder Inhalt in window.name wird weder gelesen noch überschrieben", () => {
  const view = { innerWidth: 1280, innerHeight: 800, name: "fremd" };
  const f = oeffneTutor(ansichtImSelbenFenster(view), { modus: "test", texte: [] });
  f.bewegen(10, 10);
  assert.equal(view.name, "fremd");
  assert.equal(liesFensterstand({ name: "academy-tutor:v1:{kaputt" }), null);
});

test("DEV.20: Testkennzeichnung nur im Modus test, Modell und Verbindung nur wenn geliefert", () => {
  const test1 = oeffneTutor(dokument(), { modus: "test", texte: [] });
  assert.equal(test1.element.textContent.includes("Testadapter. Kein ChatGPT."), true);
  const echt = oeffneTutor(dokument(), { modus: "echt", texte: [] });
  assert.equal(echt.element.textContent.includes("Testadapter"), false);
  const status = finde(echt.element, "academy-tutor-status");
  assert.equal(status.hidden, true, "ohne Angabe nichts erfunden");
  echt.setzeStatus({ modell: "Modell A", verbindung: "verbunden" });
  assert.equal(status.hidden, false);
  assert.equal(status.textContent, "Modell A · verbunden");
  assert.equal(oeffneTutor(dokument(), { modus: "live" }).offen, false, "kein dritter Modus");
});

test("DEV.20: Fehler, Abbruch und Laden stehen als Text, Fehlercode bleibt sichtbar", async () => {
  const f = oeffneTutor(dokument(), { modus: "echt", texte: [],
    fragen: async () => ({ ok: false, code: "kontingent", meldung: "Kontingent laut Dienst erschöpft" }) });
  await f.fragen("x");
  const fehler = finde(f.element, "academy-tutor-fehler").textContent;
  assert.match(fehler, /Fehler:/);
  assert.match(fehler, /Code: kontingent/);
  assert.match(fehler, /Kontingent laut Dienst erschöpft/);

  const warte = offen();
  const g = oeffneTutor(dokument(), { modus: "echt", texte: [], fragen: () => warte.versprechen });
  const lauf = g.fragen("y");
  assert.equal(finde(g.element, "academy-tutor-laden").textContent, "Antwort wird geladen.");
  g.abbrechen();
  assert.match(finde(g.element, "academy-tutor-meldung").textContent, /abgebrochen/);
  warte.freigeben({ ok: true, text: "spät" });
  assert.equal((await lauf).code, "verworfen");
});

test("DEV.22: Statuszeile und Fehler zeigen keine Platzhalter", async () => {
  const echt = oeffneTutor(dokument(), { modus: "echt", texte: [], modell: "undefined", verbindung: "  " });
  const status = finde(echt.element, "academy-tutor-status");
  assert.equal(status.hidden, true, "undefined und Leerraum sind keine Angaben");
  echt.setzeStatus({ modell: "null", verbindung: "[object Object]" });
  assert.equal(status.hidden, true);
  echt.setzeStatus({ modell: "Modell B" });
  assert.equal(status.textContent, "Modell B", "fehlende Verbindung wird weggelassen, kein leeres Trennzeichen");

  const f = oeffneTutor(dokument(), { modus: "echt", texte: [],
    fragen: async () => ({ ok: false, code: { art: "x" }, meldung: "undefined" }) });
  await f.fragen("x");
  const fehler = finde(f.element, "academy-tutor-fehler").textContent;
  assert.match(fehler, /^Fehler: /);
  assert.equal(/undefined|null|\[object /.test(fehler), false, fehler);
  assert.equal(/Code: $|Code: \./.test(fehler), false, "kein leerer Code");
});
