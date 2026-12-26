"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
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

test("KI-Kern wird eingehängt, die Shell zeigt den Button nicht", () => {
  const protocol = fs.readFileSync(path.join(__dirname, "..", "src", "protocol.js"), "utf8");
  const host = protocol.slice(protocol.indexOf("function injectHost"), protocol.indexOf("function injectWorkshopHost"));
  assert.equal(host.includes("ki-kern.js"), false);
  assert.match(protocol, /ki-kern\.js/);
  const shell = fs.readFileSync(path.join(__dirname, "..", "src", "renderer", "shell.js"), "utf8");
  assert.match(shell, /entry\.id !== "ki"/);
  const subnet = fs.readFileSync(path.join(__dirname, "..", "modules", "it-systemintegration", "web", "module", "subnetting.html"), "utf8");
  const labor = fs.readFileSync(path.join(__dirname, "..", "modules", "it-systemintegration", "web", "module", "ipv4-rechner.html"), "utf8");
  assert.match(subnet, /ki-seite\.js/);
  assert.match(labor, /ki-seite\.js/);
});
