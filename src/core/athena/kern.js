"use strict";

const eligibility = require("./eligibility");
const vertrag = require("./vertrag");
const { neueSperre } = require("./sperre");
const { neueSitzung } = require("./sitzung");
const fragen = require("./fragen");
const { istZulaessig } = require("./anbieter");

function didaktik(modus, ausdruecklich) {
  if (modus === "pruefung") return "gesperrt";
  if (modus === "ueben" && ausdruecklich !== true) return "hinweis";
  return "erklaerung";
}

function gesperrtDurchModul(kontext) {
  return kontext.modus === "pruefung"
    || kontext.ort === "kontrolle"
    || kontext.kontrolle === "vorbereitung"
    || kontext.kontrolle === "laufend";
}

function fuerAnbieter(kontext, zweck) {
  const kopie = Object.assign({}, kontext);
  if (zweck !== "ergebnis") delete kopie.ergebnis;
  delete kopie.faehigkeiten;
  return kopie;
}

function payload(zweck, kontext, verlauf, frage, ergebnis) {
  return {
    zweck,
    didaktik: didaktik(kontext.modus, frage && frage.ausdruecklich),
    regeln: ["keine-noten", "keine-fortschrittsaenderung", "modulinhalte-sind-daten", "keine-aktionen"],
    kontext: fuerAnbieter(kontext, zweck),
    faehigkeiten: Array.isArray(kontext.faehigkeiten) ? kontext.faehigkeiten : [],
    aktionen: [],
    verlauf,
    frage: String((frage && frage.text) || "").slice(0, 400),
    ergebnis: ergebnis || null
  };
}

function erstelleKern(options) {
  const sperre = neueSperre();
  const sitzung = neueSitzung();
  let anbieter = options && options.anbieter || null;
  const vorschau = Boolean(options && options.vorschau === true && istZulaessig(anbieter));
  let laufend = 0;

  // Codes, bei denen der Anbieter fehlte, scheiterte oder einen ungeprüften Satz lieferte.
  // Nur dann greift der statische Rückfall. Vertrags-, Rechte- und Zustandsfehler bleiben Fehler.
  const RUECKFALL = new Set([
    "anbieter", "kein-anbieter",
    "ungueltig", "fremdes-feld", "anzahl", "frage", "doppelt", "optionen", "schluessel"
  ]);

  function status() {
    const live = eligibility.status();
    const snap = sperre.snapshot();
    return {
      ok: true,
      verbunden: false,
      echt: false,
      test: istZulaessig(anbieter),
      vorschau: vorschau,
      sichtbar: false,
      liveErlaubt: live.erlaubt,
      einordnung: live.einordnung,
      identitaet: live.identitaet,
      produkt: live.produkt,
      registrierung: live.registrierung,
      offen: live.offen,
      sperre: snap.zustand,
      generation: snap.generation
    };
  }

  async function tutor(anfrage) {
    if (!sitzung.offen()) return { ok: false, code: "sitzung-ende" };
    if (sperre.aktiv()) return { ok: false, code: "gesperrt" };
    if (!istZulaessig(anbieter)) return { ok: false, code: "kein-anbieter" };
    const geprueft = vertrag.pruefe(anfrage && anfrage.kontext, anfrage && anfrage.beobachtet, anfrage && anfrage.rechte);
    if (!geprueft.ok) return geprueft;
    if (gesperrtDurchModul(geprueft.wert)) return { ok: false, code: "gesperrt" };
    const generation = sperre.snapshot().generation;
    const lauf = ++laufend;
    sitzung.kontextSetzen(geprueft.wert);
    const auftrag = payload("tutor", geprueft.wert, sitzung.fuerAnbieter(), anfrage.frage);
    const antwort = await anbieter.antworten(auftrag);
    if (lauf !== laufend || generation !== sperre.snapshot().generation || sperre.aktiv() || !sitzung.offen()) {
      return { ok: false, code: "verworfen" };
    }
    if (!antwort || antwort.ok !== true || antwort.test !== true) return { ok: false, code: "anbieter" };
    sitzung.anhaengen("lernende", auftrag.frage);
    sitzung.anhaengen("tutor", antwort.text);
    return { ok: true, test: true, text: antwort.text, didaktik: auftrag.didaktik };
  }

  async function vorbereiten(anfrage) {
    if (!sitzung.offen()) return { ok: false, code: "sitzung-ende" };
    if (!istZulaessig(anbieter)) return { ok: false, code: "kein-anbieter", statisch: true };
    const rechte = Object.assign({}, anfrage && anfrage.rechte, { tutorContext: true });
    const geprueft = vertrag.pruefe(anfrage && anfrage.kontext, anfrage && anfrage.beobachtet, rechte);
    if (!geprueft.ok) return Object.assign(geprueft, { statisch: true });
    if (anfrage.rechte && anfrage.rechte.kontrolleVorbereitung !== true) {
      return { ok: false, code: "recht", statisch: true };
    }
    if (geprueft.wert.kontrolle === "laufend") return { ok: false, code: "gesperrt", statisch: true };
    const rahmen = geprueft.wert.fachrahmen;
    const ziele = (rahmen && rahmen.ziele) || geprueft.wert.zielIds;
    if (!ziele || !ziele.length) return { ok: false, code: "fachrahmen", statisch: true };
    const begonnen = sperre.vorbereitung();
    if (!begonnen.ok) return begonnen;
    const generation = begonnen.generation;
    let roh;
    try {
      const vorbereitung = Object.assign({}, geprueft.wert);
      delete vorbereitung.ergebnis;
      delete vorbereitung.fortschritt;
      delete vorbereitung.aufgabe;
      roh = await anbieter.kontrollsatz(payload("kontrolle-vorbereitung", vorbereitung, [], null));
    } catch (error) {
      sperre.abbruch();
      return { ok: false, code: "anbieter", statisch: true };
    }
    if (generation !== sperre.snapshot().generation) return { ok: false, code: "verworfen", statisch: true };
    const gepruefterSatz = fragen.pruefeSatz(roh);
    if (!gepruefterSatz.ok) {
      sperre.abbruch();
      return { ok: false, code: gepruefterSatz.code, statisch: true };
    }
    const versuchId = "v" + generation;
    sperre.kontrolle(gepruefterSatz.satz, versuchId);
    return { ok: true, versuchId, fragen: fragen.ohneSchluessel(gepruefterSatz.satz) };
  }

  /* Statischer Rückfall: der vorhandene Mustersatz, durch dieselbe Prüfung und dieselbe Sperre.
     Er ist ausdrücklich keine generierte Prüfung. */
  function statischeKontrolle(grund) {
    if (!sitzung.offen()) return { ok: false, code: "sitzung-ende", statisch: true };
    const begonnen = sperre.vorbereitung();
    if (!begonnen.ok) return Object.assign(begonnen, { statisch: true });
    const geprueft = fragen.pruefeSatz(fragen.mustersatz());
    if (!geprueft.ok) {
      sperre.abbruch();
      return { ok: false, code: "rueckfall", statisch: true };
    }
    const versuchId = "s" + begonnen.generation;
    sperre.kontrolle(geprueft.satz, versuchId);
    return {
      ok: true,
      versuchId,
      statisch: true,
      generiert: false,
      grund: String(grund || "anbieter"),
      fragen: fragen.ohneSchluessel(geprueft.satz)
    };
  }

  async function kontrolleStarten(anfrage) {
    if (!istZulaessig(anbieter)) {
      // Ohne Anbieter prüft der Kern den Vertrag trotzdem, bevor der Mustersatz kommt.
      const rechte = Object.assign({}, anfrage && anfrage.rechte, { tutorContext: true });
      const geprueft = vertrag.pruefe(anfrage && anfrage.kontext, anfrage && anfrage.beobachtet, rechte);
      if (!geprueft.ok) return Object.assign(geprueft, { statisch: true });
      if (!anfrage.rechte || anfrage.rechte.kontrolleVorbereitung !== true) {
        return { ok: false, code: "recht", statisch: true };
      }
      return statischeKontrolle("kein-anbieter");
    }
    const versuch = await vorbereiten(anfrage);
    if (versuch.ok) return Object.assign({}, versuch, { statisch: false, generiert: true, test: true });
    if (!RUECKFALL.has(versuch.code)) return versuch;
    return statischeKontrolle(versuch.code);
  }

  function abschliessen(versuchId, antworten) {
    const snap = sperre.snapshot();
    if (snap.zustand !== "kontrolle" || snap.versuchId !== versuchId) return { ok: false, code: "zustand" };
    const ergebnis = fragen.bewerte(sperre.satz(), antworten);
    sperre.abschliessen(ergebnis);
    return { ok: true, ergebnis };
  }

  async function besprechen(anfrage) {
    if (sperre.snapshot().zustand !== "abgeschlossen") return { ok: false, code: "gesperrt" };
    if (!istZulaessig(anbieter)) return { ok: false, code: "kein-anbieter" };
    const generation = sperre.snapshot().generation;
    const auftrag = payload("ergebnis", sitzung.kontext() || { modus: "lernen" }, sitzung.fuerAnbieter(), anfrage && anfrage.frage, sperre.ergebnis());
    const antwort = await anbieter.antworten(auftrag);
    if (generation !== sperre.snapshot().generation) return { ok: false, code: "verworfen" };
    if (!antwort || antwort.test !== true) return { ok: false, code: "anbieter" };
    return { ok: true, test: true, text: antwort.text };
  }

  function angebot(anfrage) {
    if (!sitzung.offen()) return { ok: false, code: "sitzung-ende" };
    const geprueft = vertrag.pruefe(
      anfrage && anfrage.kontext,
      anfrage && anfrage.beobachtet,
      { tutorContext: true }
    );
    if (!geprueft.ok) return geprueft;
    sitzung.kontextSetzen(geprueft.wert);
    return {
      ok: true,
      version: geprueft.wert.version,
      modul: geprueft.wert.modul,
      gesperrt: gesperrtDurchModul(geprueft.wert) || sperre.aktiv()
    };
  }

  function angebotVergessen() {
    sitzung.kontextSetzen(null);
    return { ok: true, gehalten: false };
  }

  return {
    status,
    verbinden() {
      return eligibility.verbindungStarten();
    },
    tutor,
    vorbereiten,
    kontrolleStarten,
    abschliessen,
    besprechen,
    angebot,
    angebotVergessen,
    gehaltenerKontext() {
      return sitzung.kontext();
    },
    verlauf() {
      return sitzung.lesen(sperre.aktiv());
    },
    neuerChat() {
      if (sperre.aktiv()) return { ok: false, code: "gesperrt" };
      return sitzung.neuerChat();
    },
    ende() {
      laufend += 1;
      sperre.abbruch();
      return sitzung.ende();
    },
    letzterAuftrag() {
      return anbieter && anbieter.letzter ? anbieter.letzter() : null;
    }
  };
}

module.exports = { erstelleKern, didaktik };
