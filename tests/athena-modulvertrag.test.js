"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { erstelleKern } = require("../src/core/athena/kern");
const { erstelleTestadapter } = require("../src/core/athena/anbieter");
const { nimmAngebot } = require("../src/renderer/modulvertrag");

function fenster(modulId) {
  const contentWindow = { id: modulId };
  return {
    rahmen: { modulId, contentWindow },
    ereignis(vertrag, extra) {
      return Object.assign({
        origin: "academy://" + modulId,
        source: contentWindow,
        data: { typ: "academy-modulvertrag", vertrag }
      }, extra || {});
    }
  };
}

function vertrag(modulId) {
  return {
    version: "v2",
    modul: modulId,
    seitenId: "abschnitt-1",
    modus: "lernen",
    lernziel: "Einen Begriff erklären"
  };
}

test("Ein fremdes Modul braucht keine DesoWorks-Kennung", async () => {
  const adapter = erstelleTestadapter();
  const kern = erstelleKern({ anbieter: adapter });
  const modulId = "schule.beispiel";
  const quelle = fenster(modulId);
  const angenommen = nimmAngebot(quelle.ereignis(vertrag(modulId)), quelle.rahmen);
  assert.equal(angenommen.ok, true);
  const gespeichert = kern.angebot(angenommen.anfrage);
  assert.equal(gespeichert.ok, true);
  assert.equal(gespeichert.modul, modulId);
  assert.equal(kern.gehaltenerKontext().modul, modulId);
  assert.equal(adapter.aufrufe(), 0);
  assert.equal(kern.status().liveErlaubt, false);
  assert.equal(kern.status().produkt.vertrieb, "open-source");
  assert.equal(kern.status().produkt.plattform, "keine");
  assert.equal(kern.status().produkt.lizenz, "zugeordnet");
});

test("Ein zweites Modul ersetzt den Kontext und hebt die Sperre nicht auf", async () => {
  const kern = erstelleKern({ anbieter: erstelleTestadapter() });
  const nord = fenster("bildung.nord");
  const erstes = nimmAngebot(nord.ereignis(vertrag("bildung.nord")), nord.rahmen);
  assert.equal(kern.angebot(erstes.anfrage).ok, true);
  const vorbereitet = await kern.vorbereiten({
    kontext: Object.assign(vertrag("bildung.nord"), { fachrahmen: { ziele: ["ziel-1"] } }),
    beobachtet: { modulId: "bildung.nord", seitenId: "abschnitt-1", modus: "lernen" },
    rechte: { tutorContext: true, kontrolleVorbereitung: true }
  });
  assert.equal(vorbereitet.ok, true);
  const sued = fenster("verein.sued");
  const zweites = nimmAngebot(sued.ereignis(vertrag("verein.sued")), sued.rahmen);
  const wechsel = kern.angebot(zweites.anfrage);
  assert.equal(wechsel.gesperrt, true);
  assert.equal(kern.gehaltenerKontext().modul, "verein.sued");
  const tutor = await kern.tutor({
    kontext: vertrag("verein.sued"),
    beobachtet: { modulId: "verein.sued", seitenId: "abschnitt-1", modus: "lernen" },
    rechte: { tutorContext: true, kontrolleVorbereitung: true },
    frage: { text: "Hilf mir." }
  });
  assert.equal(tutor.code, "gesperrt");
});

test("Falsche Herkunft, falsche Kennung und selbst vergebene Rechte bleiben draußen", () => {
  const modulId = "schule.beispiel";
  const quelle = fenster(modulId);
  assert.equal(nimmAngebot(quelle.ereignis(vertrag(modulId), { origin: "https://fremd.example" }), quelle.rahmen).code, "herkunft");
  assert.equal(nimmAngebot(quelle.ereignis(vertrag("desoworks.fremd")), quelle.rahmen).code, "modul");
  assert.equal(nimmAngebot(quelle.ereignis(Object.assign(vertrag(modulId), { version: "v1" })), quelle.rahmen).code, "version");
  const mitRecht = quelle.ereignis(vertrag(modulId));
  mitRecht.data.rechte = { kontrolleVorbereitung: true };
  assert.equal(nimmAngebot(mitRecht, quelle.rahmen).code, "recht");
  const aktion = quelle.ereignis(Object.assign(vertrag(modulId), { aktionen: ["schreiben"] }));
  assert.equal(nimmAngebot(aktion, quelle.rahmen).code, "aktion");
  assert.equal(nimmAngebot({ origin: "academy://" + modulId, source: quelle.rahmen.contentWindow, data: "classroom:d1" }, quelle.rahmen).still, true);
});

test("Die Annahme erzwingt das Tutorrecht und reicht keine Aktion weiter", () => {
  const kern = erstelleKern({ anbieter: erstelleTestadapter() });
  const modulId = "schule.beispiel";
  const quelle = fenster(modulId);
  const anfrage = nimmAngebot(quelle.ereignis(vertrag(modulId)), quelle.rahmen).anfrage;
  anfrage.rechte = { tutorContext: true, kontrolleVorbereitung: true };
  assert.equal(kern.angebot(anfrage).ok, true);
  const falsch = kern.angebot({
    kontext: Object.assign(vertrag(modulId), { aktionen: ["schreiben"] }),
    beobachtet: { modulId, seitenId: "abschnitt-1", modus: "lernen" },
    rechte: { kontrolleVorbereitung: true }
  });
  assert.equal(falsch.code, "aktion");
  assert.equal(kern.angebotVergessen().gehalten, false);
  assert.equal(kern.gehaltenerKontext(), null);
});

test("Der neue Vertragsweg enthält keinen Codex-Client und kein SDK", () => {
  const dateien = ["modulvertrag.js"].map((name) => fs.readFileSync(path.join(__dirname, "..", "src", "renderer", name), "utf8"));
  dateien.push(fs.readFileSync(path.join(__dirname, "..", "src", "core", "athena", "ipc.js"), "utf8"));
  const text = dateien.join("\n");
  assert.equal(text.includes("app_EMoamEEZ73f0CkXaXp7hrann"), false);
  assert.equal(text.includes("codex/device"), false);
  assert.equal(text.includes("sdk"), false);
  assert.equal(text.includes("desoworks.fachinformatiker-systemintegration"), false);
});
