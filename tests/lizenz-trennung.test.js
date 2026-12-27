"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const web = path.join(root, "modules", "it-systemintegration", "web");
const baseline = require("./fixtures/lizenz-trennung-baseline.json");

function read(rel) {
  return fs.readFileSync(path.join(web, rel), "utf8");
}

function mitGenehmigterBgaKorrektur(wert) {
  if (Array.isArray(wert)) return wert.map(mitGenehmigterBgaKorrektur);
  if (!wert || typeof wert !== "object") return wert;
  const kopie = {};
  for (const key of Object.keys(wert)) kopie[key] = mitGenehmigterBgaKorrektur(wert[key]);
  if (kopie.id === "bga" && kopie.foto && kopie.foto.urheber === "Janke") {
    kopie.foto = Object.assign({}, kopie.foto, {
      urheber: "Janke at English Wikipedia",
      unterschrift: kopie.foto.unterschrift.replace("Foto: Janke,", "Foto: Janke at English Wikipedia,")
    });
  }
  return kopie;
}

test("DHCP-Fragen sind wortgleich ausgelagert und die Auswertung bleibt", () => {
  const fragen = require(path.join(web, "js", "lf3-dhcp-fragen.js"));
  const api = require(path.join(web, "js", "lf3-dhcp.js"));
  assert.deepEqual(fragen, baseline.dhcp);
  assert.deepEqual(api.QUESTIONS, baseline.dhcp);
  assert.equal(read("js/lf3-dhcp.js").includes("Wozu dient DHCP in diesem Übungsfall?"), false);
  const ergebnis = api.evaluate({ q1: "automatisch", q2: "adresse", q3: "dora", q4: "ack" });
  assert.equal(ergebnis.allCorrect, true);
  assert.equal(ergebnis.correct, 4);
  const falsch = api.evaluate({ q1: "kabel", q2: "gateway", q3: "nur", q4: "zweck" });
  assert.equal(falsch.correct, 0);
  assert.equal(falsch.wrong, 4);
  const html = read("module/lf3-dhcp.html");
  const daten = html.indexOf("../js/lf3-dhcp-fragen.js");
  const code = html.indexOf("../js/lf3-dhcp.js");
  assert.equal(daten >= 0 && code > daten, true);
});

test("PC-Explorer-Lerndaten sind wortgleich, nur die genehmigte BGA-Namenskorrektur weicht ab", () => {
  const daten = require(path.join(web, "js", "pc-explorer-daten.js"));
  const erwartet = mitGenehmigterBgaKorrektur(baseline.pc);
  assert.deepEqual(daten, erwartet);
  const code = read("js/pc-explorer.js");
  assert.equal(code.includes("CAMM2 gibt es in zwei Ausführungen"), false);
  assert.equal(code.includes("function svgForm("), true);
  const html = read("module/pc-explorer.html");
  const datenTag = html.indexOf("../js/pc-explorer-daten.js");
  const codeTag = html.indexOf("../js/pc-explorer.js");
  assert.equal(datenTag >= 0 && codeTag > datenTag, true);
  assert.equal(daten.SOCKEL.find((x) => x.id === "pga").foto.urheber, "Liam McSherry");
  assert.equal(daten.SOCKEL.find((x) => x.id === "lga").foto.lizenz, "CC BY-SA 4.0");
  assert.equal(daten.SOCKEL.find((x) => x.id === "bga").foto.lizenz, "CC BY-SA 3.0");
  assert.equal(daten.SOCKEL.find((x) => x.id === "bga").foto.urheber, "Janke at English Wikipedia");
});
