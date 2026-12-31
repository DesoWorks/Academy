"use strict";

/* A4: Modulwechsel ohne Verlust des laufenden Tutor-Gesprächs.
   Jede Shell-Ansicht ist ein eigenes Dokument. Der Test stellt den Wechsel ohne Electron nach:
   neues Dokument, leeres Renderer-Array, Verlauf aus dem Speicher des Hauptprozesses. */

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { erstelleKern } = require("../src/core/athena/kern");
const { erstelleTestadapter } = require("../src/core/athena/anbieter");
const { registerAthenaIpc } = require("../src/core/athena/ipc");
const { oeffneTutor, uebernimmVerlauf } = require("../src/renderer/athena-tutor");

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

function zeilen(f) {
  return finde(f.element, "academy-tutor-log").children.map((z) => z.textContent);
}

function vorschauIpc() {
  const handlers = {};
  registerAthenaIpc(
    { handle(name, fn) { handlers[name] = fn; } },
    () => true,
    erstelleKern({ anbieter: erstelleTestadapter(), vorschau: true })
  );
  return handlers;
}

// Fängt jeden Schreibweg auf die Platte ab, solange der Ablauf läuft.
function ohnePlatte() {
  const namen = ["writeFile", "writeFileSync", "appendFile", "appendFileSync", "createWriteStream", "mkdir", "mkdirSync"];
  const original = {};
  const original2 = {};
  const aufrufe = [];
  for (const name of namen) {
    original[name] = fs[name];
    fs[name] = function () { aufrufe.push(name); throw new Error("Plattenzugriff: " + name); };
    if (fs.promises[name]) {
      original2[name] = fs.promises[name];
      fs.promises[name] = async function () { aufrufe.push("promises." + name); throw new Error("Plattenzugriff"); };
    }
  }
  return {
    aufrufe,
    zurueck() {
      for (const name of namen) fs[name] = original[name];
      for (const name of Object.keys(original2)) fs.promises[name] = original2[name];
    }
  };
}

test("Das Gespräch überlebt den Ansichtswechsel und landet nicht auf der Platte", async () => {
  const platte = ohnePlatte();
  try {
    const ipc = vorschauIpc();
    const desktop = {
      kiFrage: (text) => ipc["academy:ki-frage"]({}, text),
      kiNeuerChat: () => ipc["academy:ki-neuer-chat"]({}),
      kiVerlauf: () => ipc["academy:ki-verlauf"]({})
    };

    // Erste Ansicht: Startseite.
    const startTexte = [];
    const start = oeffneTutor(dokument(), { modus: "test", texte: startTexte, fragen: desktop.kiFrage, neuerChat: desktop.kiNeuerChat });
    assert.equal((await start.fragen("Was ist DHCP?")).ok, true);
    assert.equal((await start.fragen("Und DNS?")).ok, true);
    assert.equal(startTexte.length, 4);
    const vorher = zeilen(start);

    // Wechsel: neues Dokument, das Renderer-Array beginnt leer wie nach einem Seitenaufbau.
    const neueTexte = [];
    const geholt = uebernimmVerlauf(neueTexte, await desktop.kiVerlauf());
    assert.equal(geholt.ok, true);
    assert.equal(geholt.anzahl, 4);
    const modul = oeffneTutor(dokument(), { modus: "test", texte: neueTexte, fragen: desktop.kiFrage, neuerChat: desktop.kiNeuerChat });
    assert.deepEqual(zeilen(modul), vorher);
    assert.deepEqual(neueTexte.map((t) => t.rolle), ["lernende", "tutor", "lernende", "tutor"]);
    assert.equal(neueTexte[0].text, "Was ist DHCP?");

    // Weiterfragen nach dem Wechsel setzt dasselbe Gespräch fort.
    assert.equal((await modul.fragen("Und ARP?")).ok, true);
    const zurueck = [];
    uebernimmVerlauf(zurueck, await desktop.kiVerlauf());
    assert.equal(zurueck.length, 6);

    // Neuer Chat bleibt die einzige bewusste Löschung.
    await modul.neuerChat();
    const leer = [];
    assert.equal(uebernimmVerlauf(leer, await desktop.kiVerlauf()).anzahl, 0);
  } finally {
    platte.zurueck();
  }
  assert.deepEqual(platte.aufrufe, [], "kein Schreibzugriff während des Ablaufs");
});

test("Ungültige oder abgewiesene Verlaufsantworten verwerfen nichts", () => {
  const texte = [{ rolle: "lernende", text: "bleibt" }];
  assert.equal(uebernimmVerlauf(texte, { ok: false, code: "gesperrt", erhalten: true }).ok, false);
  assert.equal(uebernimmVerlauf(texte, { ok: false, code: "forbidden" }).ok, false);
  assert.equal(uebernimmVerlauf(texte, null).ok, false);
  assert.equal(uebernimmVerlauf(texte, { ok: true }).ok, false);
  assert.deepEqual(texte, [{ rolle: "lernende", text: "bleibt" }]);
  assert.equal(uebernimmVerlauf(null, { ok: true, verlauf: [] }).code, "ziel");

  const gefiltert = [];
  uebernimmVerlauf(gefiltert, {
    ok: true,
    verlauf: [
      { rolle: "system", text: "fremd" },
      { rolle: "tutor", text: 42 },
      { rolle: "lernende", text: "x".repeat(900) },
      null
    ]
  });
  assert.equal(gefiltert.length, 1);
  assert.equal(gefiltert[0].text.length, 400);
});

test("Der Verlaufskanal bleibt ohne Vorschau und für fremde Rahmen geschlossen", async () => {
  const zu = {};
  registerAthenaIpc({ handle(name, fn) { zu[name] = fn; } }, () => true, erstelleKern({ anbieter: erstelleTestadapter() }));
  assert.equal((await zu["academy:ki-verlauf"]({})).code, "nicht-zulaessig");
  const fremd = {};
  registerAthenaIpc({ handle(name, fn) { fremd[name] = fn; } }, () => false);
  assert.equal((await fremd["academy:ki-verlauf"]({})).code, "forbidden");
});

test("Shell holt den Verlauf beim Aufbau, Preload bietet nur Lesen, die Tutorfläche bleibt ohne Speicher", () => {
  const wurzel = path.join(__dirname, "..", "src");
  const shell = fs.readFileSync(path.join(wurzel, "renderer", "shell.js"), "utf8");
  assert.equal(shell.includes("desktop.kiVerlauf()"), true);
  assert.equal(shell.includes("uebernimmVerlauf(texte, antwort)"), true);
  const preload = fs.readFileSync(path.join(wurzel, "preload.js"), "utf8");
  assert.equal(preload.includes('ipcRenderer.invoke("academy:ki-verlauf")'), true);
  const tutor = fs.readFileSync(path.join(wurzel, "renderer", "athena-tutor.js"), "utf8");
  for (const verboten of ["require(", "localStorage", "sessionStorage", "indexedDB", "writeFile", "storageSet"]) {
    assert.equal(tutor.includes(verboten), false, verboten);
  }
});

/* DEV.21: Tutorfenster-Feinschliff. Ohne Browser prüfbar über das Testdokument oben. */

function mitSvg(doc) {
  doc.createElementNS = (_ns, name) => doc.createElement(name);
  return doc;
}

function findeId(el, id) {
  if (el.id === id) return el;
  for (const kind of el.children || []) {
    const treffer = findeId(kind, id);
    if (treffer) return treffer;
  }
  return null;
}

function alleKlasse(el, klasse, treffer = []) {
  if (String(el.className || "").split(/\s+/).includes(klasse)) treffer.push(el);
  for (const kind of el.children || []) alleKlasse(kind, klasse, treffer);
  return treffer;
}

function taste(key, extra) {
  let verhindert = false;
  return { ev: Object.assign({ key, preventDefault() { verhindert = true; } }, extra || {}), verhindert: () => verhindert };
}

const warten = () => new Promise((r) => setImmediate(r));

test("DEV.21: Enter in der Eingabe sendet, Shift+Enter bricht nur die Zeile um", async () => {
  const texte = [];
  const gesendet = [];
  const f = oeffneTutor(dokument(), { modus: "test", texte, fragen: async (t) => { gesendet.push(t); return { ok: true, test: true, text: "ok" }; } });
  const eingabe = finde(f.element, "academy-tutor-eingabe");

  eingabe.value = "Zeile eins";
  const shift = taste("Enter", { shiftKey: true });
  assert.equal(f.taste(shift.ev), false);
  assert.equal(shift.verhindert(), false, "Shift+Enter bleibt der normale Zeilenumbruch");
  assert.equal(eingabe.value, "Zeile eins");
  assert.equal(gesendet.length, 0);

  const enter = taste("Enter");
  assert.equal(f.taste(enter.ev), true);
  assert.equal(enter.verhindert(), true, "Enter fügt keinen Umbruch ein");
  await warten();
  assert.deepEqual(gesendet, ["Zeile eins"]);
  assert.equal(eingabe.value, "");

  // Leere Eingabe sendet nicht.
  eingabe.value = "   ";
  f.taste(taste("Enter").ev);
  await warten();
  assert.equal(gesendet.length, 1);
});

test("DEV.21: Lernzielkontrolle pausiert sofort, blendet den Verlauf aus und stellt ihn wieder her", async () => {
  const texte = [];
  let anfragen = 0;
  const f = oeffneTutor(dokument(), { modus: "test", texte, fragen: async () => { anfragen += 1; return { ok: true, test: true, text: "Antwort" }; } });
  await f.fragen("Vorher");
  const log = finde(f.element, "academy-tutor-log");
  const pause = finde(f.element, "academy-tutor-pause");
  const eingabe = finde(f.element, "academy-tutor-eingabe");
  const senden = finde(f.element, "academy-tutor-knopf academy-tutor-senden");
  assert.equal(log.hidden, false);
  assert.equal(pause.hidden, true);

  f.pausieren();
  assert.equal(f.pausiert(), true);
  assert.equal(log.hidden, true, "Verlauf nicht sichtbar");
  assert.equal(log["aria-hidden"], "true");
  assert.equal(pause.hidden, false, "verständlicher Hinweis sichtbar");
  assert.match(pause.textContent, /Lernzielkontrolle/);
  assert.equal(eingabe.disabled, true, "Eingabe sofort aus");
  assert.equal(senden.disabled, true, "Senden sofort aus");
  assert.equal(texte.length, 2, "Verlauf bleibt im Zustand");
  assert.equal(finde(f.element, "academy-tutor-fehler").hidden, true, "kein technischer Fehler");

  // Während der Pause verlässt keine Frage die Oberfläche.
  assert.equal((await f.fragen("Prüfungsfrage")).code, "gesperrt");
  assert.equal(anfragen, 1);
  assert.equal((await f.neuerChat()).code, "gesperrt", "Neuer Chat löscht während der Kontrolle nichts");
  assert.equal(texte.length, 2);

  // Zustandswechsel während der Pause wird beim Ende auf den vorherigen Stand zurückgesetzt.
  f.minimieren();
  f.fortsetzen();
  assert.equal(f.pausiert(), false);
  assert.equal(f.element["aria-expanded"], "true", "vorheriger Fensterzustand zurück");
  assert.equal(log.hidden, false);
  assert.equal(pause.hidden, true);
  assert.equal(eingabe.disabled, false);
  assert.equal(senden.disabled, false);
  assert.equal(log.children.length, 2, "Chat wieder sichtbar");
  assert.match(log.textContent, /Vorher/);
});

test("DEV.21: Ein minimiertes Fenster bleibt nach der Kontrolle minimiert", () => {
  const f = oeffneTutor(dokument(), { modus: "test", texte: [] });
  f.minimieren();
  f.pausieren();
  f.wiederherstellen();
  f.fortsetzen();
  assert.equal(f.element["aria-expanded"], "false");
  assert.equal(f.fensterstand().zustand, "minimiert");
});

test("DEV.21: Pause beginnt bereits beim Aufbau und gilt für den Wiederaufruf", () => {
  const doc = dokument();
  const f = oeffneTutor(doc, { modus: "test", texte: [{ rolle: "lernende", text: "alt" }], pausiert: true });
  assert.equal(f.pausiert(), true);
  assert.equal(finde(f.element, "academy-tutor-log").hidden, true);
  f.schliessen();
  const ruf = doc.getElementById("academy-tutor-ruf");
  assert.equal(ruf.athenaPausiert(), true, "geschlossenes Fenster kennt die Pause");
  ruf.athenaPause(false);
  assert.equal(ruf.athenaPausiert(), false);
  // Ausdrücklicher Kernstatus hat Vorrang vor einer geerbten Pause.
  const g = oeffneTutor(doc, { modus: "test", texte: [] });
  g.pausieren();
  const h = oeffneTutor(doc, { modus: "test", texte: [], pausiert: false });
  assert.equal(h.pausiert(), false);
});

test("DEV.21: Sperrantwort des Kerns pausiert die Oberfläche ohne Fehlermeldung", async () => {
  const texte = [];
  const f = oeffneTutor(dokument(), { modus: "echt", texte, fragen: async () => ({ ok: false, code: "gesperrt" }) });
  const ergebnis = await f.fragen("Frage zur Kontrolle");
  assert.equal(ergebnis.code, "gesperrt");
  assert.equal(f.pausiert(), true);
  assert.equal(texte.length, 0, "unbeantwortete Frage steht nicht im Chat");
  assert.equal(finde(f.element, "academy-tutor-fehler").hidden, true);
  assert.equal(finde(f.element, "academy-tutor-pause").hidden, false);
});

test("DEV.21: Normale Zustände erscheinen als ruhiger Hinweis, nicht als wiederholter Fehler", async () => {
  for (const code of ["konto-inaktiv", "kein-anbieter", "nicht-erreichbar", "datenschutz-offen"]) {
    const f = oeffneTutor(dokument(), { modus: "echt", texte: [],
      fragen: code === "kein-anbieter" ? undefined : async () => ({ ok: false, code, meldung: "Technik (" + code + ")" }) });
    await f.fragen("x");
    await f.fragen("y");
    const fehler = finde(f.element, "academy-tutor-fehler");
    const hinweis = finde(f.element, "academy-tutor-meldung");
    assert.equal(fehler.hidden, true, code);
    assert.equal(hinweis.hidden, false, code);
    assert.doesNotMatch(hinweis.textContent, /Code:|Technik/, code);
    assert.equal(alleKlasse(f.element, "academy-tutor-meldung").length, 1, "genau eine Hinweiszeile");
  }
});

test("DEV.21: Antworten und Codeblöcke haben einen Kopierknopf", async () => {
  const doc = mitSvg(dokument());
  const kopiert = [];
  doc.defaultView.navigator = { clipboard: { writeText: async (t) => { kopiert.push(t); } } };
  const f = oeffneTutor(doc, { modus: "test", texte: [], fragen: async () => ({ ok: true, test: true, text: "Zeile 1\nZeile 2" }) });
  await f.fragen("Frage");
  const knoepfe = alleKlasse(f.element, "academy-tutor-kopieren");
  assert.equal(knoepfe.length, 1, "nur die Tutorantwort, nicht die eigene Frage");
  assert.equal(knoepfe[0]["aria-label"], "Antwort kopieren");
  assert.equal(await knoepfe[0].onclick(), true);
  assert.deepEqual(kopiert, ["Zeile 1\nZeile 2"]);
  assert.match(knoepfe[0].textContent, /Kopiert/);
  assert.equal(finde(f.element, "academy-tutor-text ist-klartext").textContent, "Zeile 1\nZeile 2", "Text mit Zeilenumbrüchen");

  // Darstellungshaken: rendereTutorMarkdown liefert einen DOM-Knoten mit Codeblock.
  const code = doc.createElement("code");
  code.textContent = "ping 10.0.0.1";
  const pre = doc.createElement("pre");
  pre.appendChild(code);
  const wurzel = doc.createElement("div");
  wurzel.nodeType = 1;
  wurzel.appendChild(pre);
  pre.parentNode = wurzel;
  wurzel.insertBefore = (neu, vor) => { const i = wurzel.children.indexOf(vor); wurzel.children.splice(i, 1, neu); return neu; };
  wurzel.querySelectorAll = () => [pre];
  globalThis.rendereTutorMarkdown = () => wurzel;
  try {
    const g = oeffneTutor(doc, { modus: "test", texte: [{ rolle: "tutor", text: "```\nping 10.0.0.1\n```" }] });
    const md = finde(g.element, "academy-tutor-text ist-markdown");
    assert.notEqual(md, null, "Rückgabe des Haken eingesetzt");
    // Ohne querySelectorAll am Testinhalt wird kein Codeknopf erzwungen; der Antwortknopf bleibt.
    assert.equal(alleKlasse(g.element, "academy-tutor-kopieren").length >= 1, true);

    // Eine Zeichenkette als Rückgabe wird nie als HTML eingesetzt.
    globalThis.rendereTutorMarkdown = () => "<img src=x onerror=alert(1)>";
    const h = oeffneTutor(doc, { modus: "test", texte: [{ rolle: "tutor", text: "**fett**" }] });
    assert.equal(finde(h.element, "academy-tutor-text ist-markdown"), null);
    assert.equal(finde(h.element, "academy-tutor-text ist-klartext").textContent, "**fett**");
  } finally {
    delete globalThis.rendereTutorMarkdown;
  }
});

test("DEV.21: Kopfzeile mit benannten Icon-Knöpfen, schwebende Eule als Wiederaufruf", () => {
  const doc = mitSvg(dokument());
  const f = oeffneTutor(doc, { modus: "echt", texte: [] });
  const namen = alleKlasse(f.element, "academy-tutor-fensterknopf").map((k) => k["aria-label"]);
  assert.deepEqual(namen, ["Neuer Chat", "Minimieren", "Schließen"]);
  for (const k of alleKlasse(f.element, "academy-tutor-fensterknopf")) {
    assert.equal(k.textContent, "", "keine Ersatzzeichen wie Neu, Minus oder ×");
  }
  f.minimieren();
  assert.equal(alleKlasse(f.element, "academy-tutor-fensterknopf")[1]["aria-label"], "Wiederherstellen");
  f.schliessen();
  const ruf = doc.getElementById("academy-tutor-ruf");
  assert.match(ruf.className, /\bathena-ruf\b/);
  assert.notEqual(findeId(ruf, "athena-eule"), null, "Inline-SVG der Eule mit fester id");
  assert.equal(ruf["aria-label"], "Lernassistent öffnen");
});

test("DEV.21: Prüfungssperre bleibt im Kern vor dem Senden, Oberfläche liest nur den Status", () => {
  const wurzel = path.join(__dirname, "..", "src");
  const kern = fs.readFileSync(path.join(wurzel, "core", "athena", "kern.js"), "utf8");
  assert.match(kern, /if \(gesperrt\(\)\) return \{ ok: false, code: "gesperrt" \};/);
  const shell = fs.readFileSync(path.join(wurzel, "renderer", "shell.js"), "utf8");
  assert.equal(shell.includes("pausiert: status?.gesperrt === true"), true);
  const modul = fs.readFileSync(path.join(wurzel, "renderer", "module.js"), "utf8");
  assert.equal(modul.includes("tutorPause(true)"), true);
  const tutor = fs.readFileSync(path.join(wurzel, "renderer", "athena-tutor.js"), "utf8");
  for (const verboten of ["innerHTML", "outerHTML", "insertAdjacentHTML", "eval(", "new Function"]) {
    assert.equal(tutor.includes(verboten), false, verboten);
  }
  // Der Darstellungshaken ist optional und wird nur aufgerufen, wenn TERMINUS ihn bereitstellt.
  assert.equal(tutor.includes('typeof fn !== "function"'), true);
});
