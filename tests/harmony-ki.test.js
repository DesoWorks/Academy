"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ki = require("../src/core/ki.js");
const seite = require("../modules/it-systemintegration/web/js/ki-seite.js");

function doc(page, extra) {
  const nodes = Object.assign({
    uebung: { hidden: true },
    "lab-regler": { value: "24" }
  }, extra || {});
  return {
    body: { getAttribute: (name) => (name === "data-page" ? page : "") },
    getElementById: (id) => nodes[id] || null
  };
}

test("LF3-Subnetting liefert einen gültigen Lernkontext ohne Antworten", () => {
  const roh = seite.kontextAusSeite(doc("subnetting"));
  const sitzung = ki.neueSitzung();
  const gesetzt = ki.setzen(sitzung, roh, { seitenId: "subnetting", modus: "lernen" });
  assert.equal(gesetzt.ok, true);
  assert.equal(sitzung.kontext.lektion, "lf3-subnetting");
  assert.equal(sitzung.kontext.modus, "lernen");
  assert.equal("laborZustand" in sitzung.kontext, false);
  assert.equal(JSON.stringify(sitzung.kontext).includes("192.168.1.127"), false);
});

test("Subnetting-Labor liefert nur das Präfix", () => {
  const roh = seite.kontextAusSeite(doc("ipv4-rechner", { "lab-regler": { value: "27" } }));
  const sitzung = ki.neueSitzung();
  const gesetzt = ki.setzen(sitzung, roh, { seitenId: "ipv4-rechner", modus: "ueben" });
  assert.equal(gesetzt.ok, true);
  assert.deepEqual(sitzung.kontext.laborZustand, { praefix: 27 });
  assert.equal(sitzung.kontext.laborTyp, "ipv4-explorer");
});

test("Fremde Felder, falsche Version und Prüfungsmodus sperren die Anfrage", async () => {
  const sitzung = ki.neueSitzung();
  assert.equal(ki.setzen(sitzung, { version: "v2", modul: "x", seitenId: "subnetting", modus: "lernen" }, { seitenId: "subnetting", modus: "lernen" }).code, "version");
  const roh = seite.kontextAusSeite(doc("subnetting"));
  roh.token = "geheim";
  assert.equal(ki.setzen(sitzung, roh, { seitenId: "subnetting", modus: "lernen" }).code, "fremdes-feld");
  assert.equal(sitzung.kontext, null);
  const pruefung = ki.setzen(ki.neueSitzung(), {
    version: "v1", modul: "it-systemintegration", seitenId: "lf3-lernziel", modus: "pruefung"
  }, { seitenId: "lf3-lernziel", modus: "lernen" });
  assert.equal(pruefung.verworfen, true);
  const anbieter = ki.simulierterAnbieter(true);
  const antwort = await ki.anfrage(pruefung && { kontext: null }, anbieter, "Hilfe");
  assert.equal(antwort.code, "kein-kontext");
});

test("Ohne Anbieter bleibt der Button unsichtbar und die Anfrage scheitert benannt", async () => {
  const roh = seite.kontextAusSeite(doc("subnetting"));
  const sitzung = ki.neueSitzung();
  ki.setzen(sitzung, roh, { seitenId: "subnetting", modus: "lernen" });
  assert.equal(ki.buttonSichtbar(ki.standardAnbieter(), "lernen"), false);
  assert.equal(ki.buttonSichtbar(ki.simulierterAnbieter(true), "lernen"), false);
  assert.equal(ki.buttonSichtbar(ki.simulierterAnbieter(false), "lernen"), false);
  const fehlt = await ki.anfrage(sitzung, null, "Hilfe");
  assert.equal(fehlt.code, "kein-anbieter");
  const testAntwort = await ki.anfrage(sitzung, ki.simulierterAnbieter(true), "Hilfe");
  assert.equal(testAntwort.test, true);
  assert.match(testAntwort.text, /kein echter KI-Dienst/);
  assert.equal(ki.simulierterAnbieter(false), null);
});

test("Seitenwechsel verwirft den vorherigen Kontext", () => {
  const sitzung = ki.neueSitzung();
  ki.setzen(sitzung, seite.kontextAusSeite(doc("subnetting")), { seitenId: "subnetting", modus: "lernen" });
  ki.setzen(sitzung, seite.kontextAusSeite(doc("ipv4-rechner")), { seitenId: "ipv4-rechner", modus: "ueben" });
  assert.equal(sitzung.kontext.seitenId, "ipv4-rechner");
  assert.equal(JSON.stringify(sitzung.kontext).includes("lf3-subnetting"), false);
});

test("KI-Angebote erreichen über das Modulfenster die Sitzung und den freigegebenen Testanbieter", async () => {
  const kanal = new EventTarget();
  const fenster = vm.createContext({
    location: { hostname: "it-systemintegration" }, CustomEvent, setTimeout,
    addEventListener: kanal.addEventListener.bind(kanal),
    dispatchEvent: kanal.dispatchEvent.bind(kanal)
  });
  fenster.window = fenster;
  const laden = (datei) => vm.runInContext(fs.readFileSync(require.resolve(datei), "utf8"), fenster, { filename: datei });
  const regler = Object.assign(new EventTarget(), { value: "24" });
  const angebote = [];
  fenster.addEventListener("academy-ki-angebot", (event) => angebote.push(event.detail));

  // Wie im Modul: Seitenskript vor dem injizierten Kern, dann DOMContentLoaded.
  // Dieselbe Sitzung über den Seitenwechsel behalten, damit alte Daten auffallen.
  function navigieren(page) {
    const document = Object.assign(new EventTarget(), doc(page, {
      "lab-regler": page === "ipv4-rechner" ? regler : null
    }), { defaultView: fenster, readyState: "loading" });
    fenster.document = document;
    laden("../modules/it-systemintegration/web/js/ki-seite.js");
    if (!fenster.ACADEMY_KI) laden("../src/renderer/ki-kern.js");
    document.dispatchEvent(new Event("DOMContentLoaded"));
  }

  navigieren("subnetting");
  const { ACADEMY_KI: kern, ACADEMY_KI_SITZUNG: sitzung } = fenster;
  assert.equal(angebote.length, 1, "LF3-Angebot fehlt am Fenster");
  assert.equal(sitzung.kontext.lektion, "lf3-subnetting");
  assert.equal(kern.standardAnbieter(), null);
  assert.equal(kern.buttonSichtbar(kern.standardAnbieter(), sitzung.kontext.modus), false);
  assert.equal(kern.simulierterAnbieter(), null);
  assert.equal((await kern.anfrage(sitzung, kern.simulierterAnbieter(false), "Hilfe")).code, "kein-anbieter");
  const simulation = kern.simulierterAnbieter(true);
  assert.equal(kern.buttonSichtbar(simulation, sitzung.kontext.modus), false);
  const antwort = await kern.anfrage(sitzung, simulation, "Hilfe");
  assert.equal(antwort.test, true);
  assert.match(antwort.text, /Testantwort, kein echter KI-Dienst.*subnetting/);

  navigieren("ipv4-rechner");
  assert.equal(sitzung.kontext.lektion, "lf3-ipv4-rechner");
  assert.equal("lernziel" in sitzung.kontext, false);
  assert.equal(sitzung.kontext.laborZustand.praefix, 24);

  // Das Labor schreibt den Regler auch ohne input. Node hat keinen DOM-Baum:
  // Den hochgereichten Klick mit seinem ursprünglichen Ziel am Dokument zustellen.
  const tick = () => new Promise(resolve => setTimeout(resolve, 0));
  const plus = { closest: selector => selector.split(/,\s*/).includes("#lab-plus") ? plus : null };
  const klick = new Event("click", { bubbles: true });
  Object.defineProperty(klick, "target", { value: plus });
  regler.value = "25";
  fenster.document.dispatchEvent(klick);
  await tick();
  assert.equal(sitzung.kontext.laborZustand.praefix, 25, "Plus ohne input");

  regler.dispatchEvent(Object.assign(new Event("keydown"), { key: "PageDown" }));
  regler.value = "16";
  await tick();
  assert.equal(sitzung.kontext.laborZustand.praefix, 16, "PageDown ohne input");

  const vorInput = angebote.length;
  regler.value = "27";
  regler.dispatchEvent(new Event("input"));
  assert.equal(angebote.length, vorInput + 1);
  assert.equal(sitzung.kontext.laborZustand.praefix, 27);
  assert.match((await kern.anfrage(sitzung, simulation, "Hilfe")).text, /Testantwort.*ipv4-rechner/);

  // Ein verspätetes Angebot der vorigen Seite darf auch den Laborkontext nicht stehen lassen.
  fenster.dispatchEvent(new CustomEvent("academy-ki-angebot", { detail: { ...angebote[0], modus: "ueben" } }));
  assert.equal(sitzung.seitenId, null);
  assert.equal(sitzung.kontext, null);
  assert.equal((await kern.anfrage(sitzung, simulation, "Hilfe")).code, "kein-kontext");

  regler.dispatchEvent(new Event("input"));
  assert.equal(sitzung.seitenId, "ipv4-rechner");
  fenster.document.body = doc("lf3-lernziel").body;
  fenster.dispatchEvent(new CustomEvent("academy-ki-angebot", { detail: {
    version: "v1", modul: "it-systemintegration", seitenId: "lf3-lernziel", modus: "pruefung"
  } }));
  assert.equal(sitzung.seitenId, "lf3-lernziel");
  assert.equal(sitzung.kontext, null);
  assert.equal(kern.buttonSichtbar({ echt: true, fragen() {} }, "pruefung"), false);
  assert.equal((await kern.anfrage(sitzung, simulation, "Hilfe")).code, "kein-kontext");
});

test("KI-Kern wird eingehängt, die Shell zeigt den Button nicht", () => {
  const protocol = fs.readFileSync(path.join(__dirname, "..", "src", "protocol.js"), "utf8");
  const host = protocol.slice(protocol.indexOf("function injectHost"), protocol.indexOf("function injectWorkshopHost"));
  assert.equal(host.includes("ki-kern.js"), false);
  assert.match(protocol, /ki-kern\.js/);
  const shell = fs.readFileSync(path.join(__dirname, "..", "src", "renderer", "shell.js"), "utf8");
  assert.doesNotMatch(shell, /entry\.id !== "ki"/);
  assert.match(shell, /href: "\/ki\.html"/);
  const settings = fs.readFileSync(path.join(__dirname, "..", "src", "renderer", "settings.html"), "utf8");
  assert.match(settings, /href="\/ki\.html"/);
  const subnet = fs.readFileSync(path.join(__dirname, "..", "modules", "it-systemintegration", "web", "module", "subnetting.html"), "utf8");
  const labor = fs.readFileSync(path.join(__dirname, "..", "modules", "it-systemintegration", "web", "module", "ipv4-rechner.html"), "utf8");
  assert.match(subnet, /ki-seite\.js/);
  assert.match(labor, /ki-seite\.js/);
});
