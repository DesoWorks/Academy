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
