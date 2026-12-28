"use strict";

const path = require("node:path");
const os = require("node:os");
const { erstelleKern } = require("./kern");
const { erstelleTestadapter } = require("./anbieter");
const { liveTor } = require("./tor");
const { hinweis } = require("./datenschutz");
const { erstelleSpeicher } = require("./speicher");
const { erstelleTransport } = require("./transport");
const live = require("./live");
const { liste } = require("./modelle");

// Fester Vorschaukontext. Der Renderer bestimmt weder Modul noch Rechte der Kontrolle.
const KONTROLLE_KONTEXT = {
  version: "v2",
  modul: "academy.shell",
  seitenId: "kontrolle-vorschau",
  modus: "lernen",
  lernziel: "Testadapter",
  fachrahmen: { ziele: ["testadapter"] }
};
const KONTROLLE_BEOBACHTET = { modulId: "academy.shell", seitenId: "kontrolle-vorschau", modus: "lernen" };

// Zweite Linie hinter fragen.ohneSchluessel: nur Anzeigefelder verlassen den Hauptprozess.
function anzeigeSatz(liste) {
  if (!Array.isArray(liste)) return [];
  return liste.map((frage) => ({
    id: String(frage.id),
    text: String(frage.text),
    optionen: (Array.isArray(frage.optionen) ? frage.optionen : []).map((option) => ({
      id: String(option.id),
      text: String(option.text)
    }))
  }));
}

function antwortenSauber(roh) {
  const sauber = {};
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return sauber;
  for (const [frage, wahl] of Object.entries(roh)) {
    if (!/^[a-z0-9-]{1,40}$/.test(frage) || typeof wahl !== "string" || !/^[a-z0-9-]{1,40}$/.test(wahl)) continue;
    sauber[frage] = wahl;
  }
  return sauber;
}

function registerAthenaIpc(ipcMain, fromApp, kern, optionen) {
  const vorschauGewuenscht = process.env.ACADEMY_ATHENA_VORSCHAU === "1";
  const dienst = kern || erstelleKern(vorschauGewuenscht
    ? { anbieter: erstelleTestadapter(), vorschau: true }
    : undefined);
  const eingabe = optionen || {};
  const packaged = eingabe.packaged === false ? false : true;
  let speicher = eingabe.speicher || null;
  let laeuft = false;

  function guard(event) {
    if (fromApp(event)) return null;
    return { ok: false, code: "forbidden", message: "Diese Anfrage kommt nicht aus der Anwendung." };
  }

  function tor() {
    return liveTor(process.env, packaged);
  }

  function kontenSpeicher() {
    if (speicher) return speicher;
    const basis = process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming");
    speicher = erstelleSpeicher({
      wurzel: path.join(basis, "DesoWorks Academy", "athena-dev-live"),
      rechte: true
    });
    return speicher;
  }

  function transport() {
    return eingabe.transport || erstelleTransport();
  }

  async function browser(url) {
    if (!String(url || "").startsWith("https://auth.openai.com/api/accounts/authorize?")) {
      return { ok: false, code: "ziel-abgewiesen" };
    }
    if (typeof eingabe.oeffnen === "function") return eingabe.oeffnen(url);
    if (!eingabe.shell || typeof eingabe.shell.openExternal !== "function") {
      return { ok: false, code: "kein-oeffner" };
    }
    await eingabe.shell.openExternal(url);
    return { ok: true };
  }

  ipcMain.handle("academy:ki-status", (event) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    return Object.assign({}, dienst.status(), { liveDev: tor().erlaubt === true });
  });
  ipcMain.handle("academy:ki-verbinden", (event) => guard(event) || dienst.verbinden());
  ipcMain.handle("academy:ki-tutor", (event, anfrage) => {
    const abgewiesen = guard(event);
    return abgewiesen || dienst.tutor(anfrage);
  });
  ipcMain.handle("academy:ki-neuer-chat", (event) => guard(event) || dienst.neuerChat());
  // Nur lesend und nur im Speicher: die neue Ansicht holt den laufenden Verlauf zurück.
  ipcMain.handle("academy:ki-verlauf", (event) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    if (dienst.status().vorschau !== true) return { ok: false, code: "nicht-zulaessig" };
    return dienst.verlauf();
  });
  ipcMain.handle("academy:ki-angebot", (event, anfrage) => guard(event) || dienst.angebot(anfrage));
  ipcMain.handle("academy:ki-angebot-vergessen", (event) => guard(event) || dienst.angebotVergessen());
  // Lernzielkontrolle der Vorschau: geprüfter Satz ohne Schlüssel, sonst statischer Mustersatz.
  ipcMain.handle("academy:ki-kontrolle", async (event) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    if (dienst.status().vorschau !== true) return { ok: false, code: "nicht-zulaessig" };
    const start = await dienst.kontrolleStarten({
      kontext: Object.assign({}, KONTROLLE_KONTEXT, { fachrahmen: { ziele: KONTROLLE_KONTEXT.fachrahmen.ziele.slice() } }),
      beobachtet: Object.assign({}, KONTROLLE_BEOBACHTET),
      rechte: { tutorContext: true, kontrolleVorbereitung: true }
    });
    if (!start || start.ok !== true) {
      return { ok: false, code: (start && start.code) || "anbieter", statisch: true };
    }
    return {
      ok: true,
      versuchId: String(start.versuchId),
      statisch: start.statisch === true,
      generiert: start.statisch === true ? false : start.generiert === true,
      test: start.statisch === true ? false : start.test === true,
      grund: start.statisch === true ? String(start.grund || "anbieter") : "",
      fragen: anzeigeSatz(start.fragen)
    };
  });
  ipcMain.handle("academy:ki-kontrolle-abschliessen", (event, versuchId, antworten) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    if (dienst.status().vorschau !== true) return { ok: false, code: "nicht-zulaessig" };
    const ende = dienst.abschliessen(String(versuchId || ""), antwortenSauber(antworten));
    if (!ende || ende.ok !== true) return { ok: false, code: (ende && ende.code) || "zustand" };
    // Nur Punktzahl und je Frage richtig oder falsch. Die richtige Option verlässt den Kern nicht.
    return {
      ok: true,
      richtig: ende.ergebnis.richtig,
      von: ende.ergebnis.von,
      details: ende.ergebnis.details.map((d) => ({ id: d.id, ok: d.ok === true }))
    };
  });
  ipcMain.handle("academy:ki-frage", (event, text) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    if (dienst.status().vorschau !== true) return { ok: false, code: "nicht-zulaessig" };
    const frage = String(text || "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 400);
    if (!frage) return { ok: false, code: "leer" };
    return dienst.tutor({
      kontext: {
        version: "v2",
        modul: "academy.shell",
        seitenId: "tutor-vorschau",
        modus: "lernen",
        lernziel: "Testadapter"
      },
      beobachtet: { modulId: "academy.shell", seitenId: "tutor-vorschau", modus: "lernen" },
      rechte: { tutorContext: true },
      frage: { text: frage }
    });
  });
  ipcMain.handle("academy:ki-live-konten", async (event) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    const grenze = tor();
    if (!grenze.erlaubt) return { ok: false, code: grenze.code, konten: [], netz: false };
    const liste = await kontenSpeicher().konten();
    return { ok: true, konten: liste };
  });
  ipcMain.handle("academy:ki-live-hinweis", (event) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    const grenze = tor();
    if (!grenze.erlaubt) return { ok: false, code: grenze.code, netz: false };
    return Object.assign({ ok: true }, hinweis());
  });
  ipcMain.handle("academy:ki-live-annehmen", (event, version) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    const grenze = tor();
    if (!grenze.erlaubt) return { ok: false, code: grenze.code, netz: false };
    return kontenSpeicher().hinweisAnnehmen(String(version || ""));
  });
  ipcMain.handle("academy:ki-live-start", async (event) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    const grenze = tor();
    if (!grenze.erlaubt) return { ok: false, code: grenze.code, netz: false, geoeffnet: false };
    if (laeuft) return { ok: false, code: "versuch-laeuft", netz: false };
    laeuft = true;
    try {
      return await live.anmeldungStarten({
        env: process.env,
        packaged: false,
        speicher: kontenSpeicher(),
        transport: transport(),
        oeffnen: browser,
        lauscher: eingabe.lauscher
      });
    } finally {
      laeuft = false;
    }
  });
  ipcMain.handle("academy:ki-live-abmelden", async (event, ziel) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    const grenze = tor();
    if (!grenze.erlaubt) return { ok: false, code: grenze.code, netz: false };
    const konto = ziel || {};
    return live.abmelden(kontenSpeicher(), konto.clientId, konto.subject, transport(), process.env, false);
  });
  ipcMain.handle("academy:ki-live-entfernen", async (event, ziel) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    const grenze = tor();
    if (!grenze.erlaubt) return { ok: false, code: grenze.code, netz: false };
    const konto = ziel || {};
    return kontenSpeicher().entfernen(konto.clientId, konto.subject);
  });
  ipcMain.handle("academy:ki-live-tutor", async (event, ziel) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    const grenze = tor();
    if (!grenze.erlaubt) return { ok: false, code: grenze.code, netz: false, gesendet: false };
    const konto = ziel || {};
    const antwort = await live.tutorNachAnmeldung(
      kontenSpeicher(),
      konto.clientId,
      konto.subject,
      transport(),
      process.env,
      false
    );
    if (antwort && antwort.ok === true) {
      kontenSpeicher().nutzungMerken(antwort);
      return {
        ok: true,
        text: antwort.text,
        angefordert: antwort.angefordert,
        tatsaechlich: antwort.tatsaechlich,
        abweichung: antwort.abweichung === true,
        effort: antwort.effort || "",
        nutzung: antwort.nutzung,
        test: false,
        store: false
      };
    }
    return { ok: false, code: antwort && antwort.code || "anbieter", gesendet: antwort && antwort.gesendet === true };
  });
  ipcMain.handle("academy:ki-live-modelle", (event) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    const grenze = tor();
    if (!grenze.erlaubt) return { ok: false, code: grenze.code, modelle: [] };
    return { ok: true, modelle: liste(), gewaehlt: kontenSpeicher().einstellungLesen() };
  });
  ipcMain.handle("academy:ki-live-einstellung", (event, wahl) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    const grenze = tor();
    if (!grenze.erlaubt) return { ok: false, code: grenze.code };
    return kontenSpeicher().einstellungSetzen(wahl || {});
  });
  return dienst;
}

module.exports = { registerAthenaIpc };
