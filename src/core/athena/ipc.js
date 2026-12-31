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
const { liste, waehlen } = require("./modelle");
const { tutorFehler } = require("./fehler");
const { warteAufRotation } = require("./zugriff");

// Fester Vorschaukontext. Der Renderer bestimmt weder Modul noch Rechte der Kontrolle.
const KONTROLLE_KONTEXT = {
  version: "v2",
  modul: "academy.shell",
  seitenId: "kontrolle-vorschau",
  modus: "lernen",
  lernziel: "Testadapter",
  fachrahmen: { ziele: ["testadapter"] }
};
function bindung(kontext) {
  return { modulId: kontext.modul, seitenId: kontext.seitenId, modus: kontext.modus };
}

function pruefungAusRahmen(url) {
  try {
    const ort = new URL(url);
    if (ort.protocol !== "academy:" || ort.hostname === "app") return null;
    const name = decodeURIComponent(ort.pathname).split("/").at(-1).replace(/\.html?$/i, "").toLowerCase();
    // „lf7-pruefung“ ist eine Lektion über Funktionstests, keine Lernzielkontrolle.
    if (!/(?:^|-)(?:kontrolle|lernzielkontrolle|lernziel)$/.test(name) && name !== "pruefung") return null;
    return { version: "v2", modul: ort.hostname, seitenId: name, modus: "pruefung", ort: "kontrolle",
      lernziel: "Lernzielkontrolle", fachrahmen: { ziele: [name.slice(0, 40)] } };
  } catch { return null; }
}

function pruefungsrahmen(sender) {
  return sender?.mainFrame?.frames?.map(frame => pruefungAusRahmen(frame.url)).find(Boolean);
}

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
  const eingabe = optionen || {};
  const vorschauGewuenscht = eingabe.vorschau === true || process.env.ACADEMY_ATHENA_VORSCHAU === "1";
  const dienst = kern || erstelleKern(vorschauGewuenscht
    ? { anbieter: erstelleTestadapter({ dynamisch: true }), vorschau: true }
    : undefined);
  const packaged = eingabe.packaged === true ? true : eingabe.packaged === false ? false : undefined;
  let speicher = eingabe.speicher || null;
  let laeuft = false;
  let aktiv = null;
  let angemeldet = false;
  let planErlaubt = false;
  let speichern = Promise.resolve();
  function kontoSetzen(ziel, anmeldung, plan) {
    if (!istAktiv(ziel) || !anmeldung) dienst.kontoZuruecksetzen();
    aktiv = ziel;
    angemeldet = anmeldung === true;
    planErlaubt = plan === true;
  }
  function echt() {
    return Boolean(aktiv && angemeldet && planErlaubt && tor().erlaubt && kontenSpeicher().hinweisGueltig());
  }
  function istAktiv(ziel) {
    return aktiv && ziel?.clientId === aktiv.clientId && ziel?.subject === aktiv.subject;
  }

  function kontoAktion(name, aktion) {
    ipcMain.handle("academy:ki-live-" + name, async (event, ziel) => {
      const abgewiesen = guard(event);
      if (abgewiesen) return abgewiesen;
      const grenze = tor();
      if (!grenze.erlaubt) return { ok: false, code: grenze.code, netz: false };
      if (laeuft) return { ok: false, code: "versuch-laeuft" };
      if (name !== "wechseln" && !istAktiv(ziel)) return { ok: false, code: "konto-inaktiv" };
      laeuft = true;
      dienst.abbrechen();
      try {
        const { clientId, subject } = ziel || {};
        if (![clientId, subject].every(w => typeof w === "string" && /^[^\s\x00-\x1f]{1,255}$/.test(w))) {
          return { ok: false, code: "konto-unbekannt" };
        }
        await warteAufRotation(kontenSpeicher(), clientId, subject);
        const satz = await kontenSpeicher().lesen(clientId, subject);
        if (!satz || satz.client_id !== clientId || satz.subject !== subject) return { ok: false, code: "konto-unbekannt" };
        const ergebnis = await aktion({ clientId, subject }, satz);
        if (ergebnis.ok) kontoSetzen(name === "entfernen" ? null : { clientId, subject }, ergebnis.angemeldet, ergebnis.plan);
        return ergebnis;
      } catch { return { ok: false, code: "konto-fehler" }; }
      finally { laeuft = false; }
    });
  }
  const beobachtet = new WeakSet();
  let versuch = "";

  function beobachten(sender) {
    if (!sender?.on || beobachtet.has(sender)) return;
    beobachtet.add(sender);
    function seitenwechsel() {
      dienst.angebotVergessen();
      dienst.kontrolleAbbrechen(versuch);
      versuch = "";
    }
    function verlassen() {
      seitenwechsel();
      dienst.pruefungsseite(false);
    }
    sender.on("destroyed", verlassen);
    sender.on("render-process-gone", verlassen);
    sender.on("did-start-navigation", (event, url, inPlace, main) => {
      if (event?.isSameDocument ?? inPlace) return;
      if (event?.isMainFrame ?? main) verlassen();
      else {
        seitenwechsel();
        if (pruefungAusRahmen(event?.url || url)) dienst.pruefungsseite(true);
      }
    });
    sender.on("did-frame-navigate", () => {
      dienst.pruefungsseite(Boolean(pruefungsrahmen(sender)));
    });
    dienst.pruefungsseite(Boolean(pruefungsrahmen(sender)));
  }

  function guard(event) {
    if (fromApp(event) && (!event?.sender || event.sender.mainFrame === event.senderFrame)) {
      beobachten(event?.sender);
      return null;
    }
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
    const status = dienst.status();
    const bereit = echt();
    const wahl = bereit ? waehlen(kontenSpeicher().einstellungLesen(), liste().map(m => m.id)) : null;
    return { ...status, liveDev: tor().erlaubt === true, echt: bereit, verbunden: angemeldet,
      vorschau: !aktiv && status.vorschau, test: !aktiv && status.test,
      ...(bereit ? { aktiv, model: wahl.model, effort: wahl.effort } : {}) };
  });
  ipcMain.handle("academy:ki-verbinden", (event) => guard(event) || dienst.verbinden());
  ipcMain.handle("academy:ki-tutor", (event, anfrage) => {
    const abgewiesen = guard(event);
    return abgewiesen || (aktiv ? { ok: false, code: "nicht-zulaessig" } : dienst.tutor(anfrage));
  });
  ipcMain.handle("academy:ki-neuer-chat", (event) => guard(event) || dienst.neuerChat());
  ipcMain.handle("academy:ki-abbrechen", (event) => guard(event) || dienst.abbrechen());
  // Nur lesend und nur im Speicher: die neue Ansicht holt den laufenden Verlauf zurück.
  ipcMain.handle("academy:ki-verlauf", (event) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    if (!echt() && (aktiv || !dienst.status().vorschau)) return { ok: false, code: "nicht-zulaessig" };
    return dienst.verlauf();
  });
  ipcMain.handle("academy:ki-angebot", (event, anfrage) => guard(event) || dienst.angebot(anfrage));
  ipcMain.handle("academy:ki-angebot-vergessen", (event) => guard(event) || dienst.angebotVergessen());
  // Lernzielkontrolle der Vorschau: geprüfter Satz ohne Schlüssel, sonst statischer Mustersatz.
  ipcMain.handle("academy:ki-kontrolle", async (event, kurs) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    if (dienst.status().vorschau !== true) return { ok: false, code: "nicht-zulaessig" };
    const rahmen = pruefungsrahmen(event.sender);
    let kontext = dienst.modulKontext() || rahmen || KONTROLLE_KONTEXT;
    if (kontext.kontrolle === "laufend") return { ok: false, code: "gesperrt" };
    const lernziele = eingabe.webZiele?.(event);
    if (lernziele === null || (lernziele && !rahmen)) return { ok: false, code: "bindung" };
    if (lernziele) kontext = rahmen;
    if (kurs != null) {
      // Nur der in der Shell geöffnete Kurs, niemals Fragen oder Antworten des Frames.
      const angebot = eingabe.kurs?.(event, kurs);
      if (!angebot) return { ok: false, code: "bindung" };
      kontext = angebot;
    }
    if (kontext.kontrolle === "laufend") return { ok: false, code: "gesperrt" };
    const start = await dienst.kontrolleStarten({
      kontext,
      lernziele,
      beobachtet: bindung(kontext),
      rechte: { tutorContext: true, kontrolleVorbereitung: true }
    });
    if (!start || start.ok !== true) {
      return { ok: false, code: (start && start.code) || "anbieter", statisch: true };
    }
    versuch = String(start.versuchId);
    return {
      ok: true,
      versuchId: versuch,
      lernziele: Boolean(lernziele && !start.statisch),
      statisch: start.statisch === true,
      generiert: start.statisch === true ? false : start.generiert === true,
      test: start.statisch === true ? false : start.test === true,
      grund: start.statisch === true ? String(start.grund || "anbieter") : "",
      fragen: anzeigeSatz(start.fragen)
    };
  });
  ipcMain.handle("academy:ki-kontrolle-abbrechen", (event, id) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    if (!dienst.status().vorschau) return { ok: false, code: "nicht-zulaessig" };
    const ende = dienst.kontrolleAbbrechen(id);
    if (ende.ok) versuch = "";
    return ende;
  });
  ipcMain.handle("academy:ki-kontrolle-abschliessen", (event, versuchId, antworten) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    if (dienst.status().vorschau !== true) return { ok: false, code: "nicht-zulaessig" };
    const ende = dienst.abschliessen(String(versuchId || ""), antwortenSauber(antworten));
    if (!ende || ende.ok !== true) return { ok: false, code: (ende && ende.code) || "zustand" };
    versuch = "";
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
    if (aktiv || dienst.status().vorschau !== true) return { ok: false, code: "nicht-zulaessig" };
    const frage = String(text || "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 400);
    if (!frage) return { ok: false, code: "leer" };
    const kontext = dienst.modulKontext() || { ...KONTROLLE_KONTEXT, seitenId: "tutor-vorschau" };
    return dienst.tutor({
      kontext,
      beobachtet: bindung(kontext),
      rechte: { tutorContext: true },
      frage: { text: frage }
    });
  });
  ipcMain.handle("academy:ki-live-konten", async (event) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    const grenze = tor();
    if (!grenze.erlaubt) return { ok: false, code: grenze.code, konten: [], netz: false };
    try {
      const konten = (await kontenSpeicher().konten()).map(k => ({
        client_id: k.client_id, subject: k.subject, email: k.email || "",
        plan: k.plan === true, angemeldet: k.angemeldet === true
      }));
      return { ok: true, konten, aktiv };
    } catch { return { ok: false, code: "konto-fehler", konten: [] }; }
  });
  ipcMain.handle("academy:ki-live-hinweis", (event) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    const grenze = tor();
    if (!grenze.erlaubt) return { ok: false, code: grenze.code, netz: false };
    return Object.assign({ ok: true, angenommen: kontenSpeicher().hinweisGueltig() }, hinweis());
  });
  ipcMain.handle("academy:ki-live-annehmen", (event, version) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    const grenze = tor();
    if (!grenze.erlaubt) return { ok: false, code: grenze.code, netz: false };
    if (version === "") dienst.kontoZuruecksetzen();
    return kontenSpeicher().hinweisAnnehmen(version);
  });
  ipcMain.handle("academy:ki-live-start", async (event, ziel) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    const grenze = tor();
    if (!grenze.erlaubt) return { ok: false, code: grenze.code, netz: false, geoeffnet: false };
    if (laeuft) return { ok: false, code: "versuch-laeuft", netz: false };
    if (ziel != null && !istAktiv(ziel)) return { ok: false, code: "konto-inaktiv", netz: false };
    laeuft = true;
    dienst.abbrechen();
    try {
      const ergebnis = await live.anmeldungStarten({
        ziel: ziel == null ? null : aktiv,
        env: process.env,
        packaged,
        speicher: kontenSpeicher(),
        transport: transport(),
        oeffnen: browser,
        lauscher: eingabe.lauscher
      });
      if (!ergebnis.ok) return { ok: false, code: ergebnis.code || "anmeldung-fehler" };
      const { clientId, subject, email, plan } = ergebnis;
      // Bei einem anderen Browserkonto bleibt das bisherige aktiv, bis der Nutzer wechselt.
      if (!aktiv || istAktiv(ergebnis)) kontoSetzen({ clientId, subject }, true, plan);
      return { ok: true, clientId, subject, email, plan, aktiv: istAktiv(ergebnis) };
    } catch {
      return { ok: false, code: "anmeldung-fehler" };
    } finally {
      laeuft = false;
    }
  });
  kontoAktion("wechseln", (ziel, satz) => ({
    ok: true, ...ziel, angemeldet: Boolean(satz.access_token), plan: satz.plan === true
  }));
  kontoAktion("abmelden", ({ clientId, subject }) =>
    live.abmelden(kontenSpeicher(), clientId, subject, transport(), process.env, packaged));
  kontoAktion("entfernen", ({ clientId, subject }, satz) => {
    if (satz.access_token || satz.refresh_token) return { ok: false, code: "erst-abmelden" };
    return kontenSpeicher().entfernen(clientId, subject);
  });
  ipcMain.handle("academy:ki-live-tutor", async (event, ziel) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    const grenze = tor();
    if (!grenze.erlaubt) return { ...tutorFehler(grenze), netz: false };
    if (laeuft || !istAktiv(ziel) || !angemeldet) return tutorFehler({ code: "konto-inaktiv" });
    if (!planErlaubt) return tutorFehler({ code: "berechtigung-fehlt" });
    const probe = ziel.verbindungstest === true;
    const frage = typeof ziel.frage === "string" ? ziel.frage.trim() : "";
    if (probe ? Object.hasOwn(ziel, "frage") : (!frage || ziel.frage.length > 400 || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(frage))) {
      return tutorFehler({ code: "frage-ungueltig" });
    }
    const lager = kontenSpeicher();
    if (!lager.hinweisGueltig()) return tutorFehler({ code: "datenschutz-offen" });
    if (pruefungsrahmen(event.sender)) return tutorFehler({ code: "gesperrt" });
    async function senden(signal, verlauf) {
      if (await lager.bereit === false) return { ok: false, code: "rechte-fehlgeschlagen" };
      const gesichert = await speichern;
      signal.throwIfAborted();
      if (gesichert?.ok === false && !probe) return gesichert;
      const wahl = waehlen(ziel.wahl ?? lager.einstellungLesen(), liste().map(m => m.id));
      if (!wahl.ok) return wahl;
      const lernauftrag = probe ? null : { frage, verlauf, kontext: dienst.modulKontext() || eingabe.webKontext?.(event) };
      const antwort = await live.tutorNachAnmeldung(lager, ziel.clientId, ziel.subject, transport(),
        process.env, packaged, { signal, wahl, lernauftrag });
      signal.throwIfAborted();
      if (!antwort?.ok) return antwort;
      const gemerkt = await Promise.resolve().then(() => lager.nutzungMerken(antwort)).catch(() => null);
      return { ...antwort, lokal: gemerkt?.ok === true };
    }
    const antwort = await (probe ? dienst.anfragen(senden) : dienst.liveFrage(frage, senden));
    if (antwort?.code === "anmelden-erneut" && istAktiv(ziel)) kontoSetzen(aktiv, false, false);
    return antwort?.ok ? antwort : tutorFehler(antwort);
  });
  ipcMain.handle("academy:ki-live-modelle", async (event) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    const grenze = tor();
    if (!grenze.erlaubt) return { ok: false, code: grenze.code, modelle: [] };
    if (await kontenSpeicher().bereit === false) return { ok: false, code: "rechte-fehlgeschlagen" };
    return { ok: true, modelle: liste(), gewaehlt: kontenSpeicher().einstellungLesen() };
  });
  ipcMain.handle("academy:ki-live-einstellung", (event, wahl) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    const grenze = tor();
    if (!grenze.erlaubt) return { ok: false, code: grenze.code };
    speichern = speichern.then(async () => {
      if (await kontenSpeicher().bereit === false) return { ok: false, code: "rechte-fehlgeschlagen" };
      return kontenSpeicher().einstellungSetzen(wahl || {});
    }).catch(() => ({ ok: false, code: "speichern-fehlgeschlagen" }));
    return speichern;
  });
  return dienst;
}

module.exports = { registerAthenaIpc };
