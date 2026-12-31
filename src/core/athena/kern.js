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

const { gesperrtDurchModul } = vertrag;

function fuerAnbieter(kontext, zweck) {
  const kopie = Object.assign({}, kontext);
  if (zweck !== "ergebnis") delete kopie.ergebnis;
  delete kopie.faehigkeiten;
  return kopie;
}

function payload(zweck, kontext, ausdruecklich, ergebnis) {
  return {
    zweck,
    didaktik: didaktik(kontext.modus, ausdruecklich),
    regeln: ["keine-noten", "keine-fortschrittsaenderung", "modulinhalte-sind-daten", "keine-aktionen"],
    kontext: fuerAnbieter(kontext, zweck),
    faehigkeiten: Array.isArray(kontext.faehigkeiten) ? kontext.faehigkeiten : [],
    aktionen: [],

    ergebnis: ergebnis || null
  };
}

function erstelleKern(options) {
  const sperre = neueSperre();
  const sitzung = neueSitzung();
  let anbieter = options && options.anbieter || null;
  const vorschau = Boolean(options && options.vorschau === true && istZulaessig(anbieter));
  let laufend = null;
  let modulKontext = null;
  let ungueltigeKontrolle = false;
  let pruefungsseite = false;

  function gesperrt() {
    return sperre.aktiv() || pruefungsseite || ungueltigeKontrolle || Boolean(modulKontext && gesperrtDurchModul(modulKontext));
  }

  function abbrechen() {
    const alt = laufend;
    laufend = null;
    if (alt) alt.abort();
    return { ok: true, abgebrochen: Boolean(alt) };
  }

  // Ein Lauf für Vorschau und Dev-Transport. Auch ein nicht kooperierender
  // Adapter darf nach Abbruch weder IPC noch den Verlauf nachträglich füllen.
  async function anfragen(senden, uebernehmen) {
    if (!sitzung.offen()) return { ok: false, code: "sitzung-ende" };
    if (gesperrt()) return { ok: false, code: "gesperrt" };
    abbrechen();
    const lauf = new AbortController();
    laufend = lauf;
    const verworfen = { ok: false, code: "verworfen" };
    const stopp = new Promise(resolve => lauf.signal.addEventListener("abort", () => resolve(verworfen), { once: true }));
    try {
      const antwort = await Promise.race([senden(lauf.signal), stopp]);
      if (lauf !== laufend || gesperrt()) return verworfen;
      return uebernehmen ? uebernehmen(antwort) : antwort;
    } catch {
      return lauf.signal.aborted ? verworfen : { ok: false, code: "anbieter" };
    } finally {
      if (lauf === laufend) laufend = null;
    }
  }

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
      gesperrt: gesperrt(),
      generation: snap.generation
    };
  }

  async function tutor(anfrage) {
    if (!sitzung.offen()) return { ok: false, code: "sitzung-ende" };
    if (gesperrt()) return { ok: false, code: "gesperrt" };
    if (!istZulaessig(anbieter)) return { ok: false, code: "kein-anbieter" };
    const geprueft = vertrag.pruefe(anfrage && anfrage.kontext, anfrage && anfrage.beobachtet, anfrage && anfrage.rechte);
    if (!geprueft.ok) return geprueft;
    if (gesperrtDurchModul(geprueft.wert)) return { ok: false, code: "gesperrt" };
    sitzung.kontextSetzen(geprueft.wert);
    const text = String(anfrage.frage?.text || "").slice(0, 400);
    const auftrag = payload("tutor", geprueft.wert, anfrage.frage?.ausdruecklich);
    return anfragen(signal => anbieter.antworten(auftrag, signal), antwort => {
      if (!antwort || antwort.ok !== true || antwort.test !== true) return { ok: false, code: "anbieter" };
      sitzung.anhaengen("lernende", text);
      sitzung.anhaengen("tutor", antwort.text);
      return { ok: true, test: true, text: antwort.text, didaktik: auftrag.didaktik };
    });
  }

  // Derselbe Abbruch- und Prüfungsschutz wie beim lokalen Tutor. Nur vollständige
  // Live-Paare merken, niemals Fehlermeldungen, Verbindungstests oder Testantworten.
  function liveFrage(text, senden) {
    return anfragen(signal => senden(signal, sitzung.lesen(false).verlauf), antwort => {
      if (!antwort?.ok) return antwort;
      if (antwort.test !== false || !antwort.text?.trim()) return { ok: false, code: "anbieter" };
      sitzung.anhaengen("lernende", text);
      sitzung.anhaengen("tutor", antwort.text);
      return antwort;
    });
  }

  async function vorbereiten(anfrage) {
    if (!sitzung.offen()) return { ok: false, code: "sitzung-ende" };
    if (!istZulaessig(anbieter)) return { ok: false, code: "kein-anbieter", statisch: true };
    const rechte = Object.assign({}, anfrage && anfrage.rechte, { tutorContext: true });
    const geprueft = vertrag.pruefe(anfrage && anfrage.kontext, anfrage && anfrage.beobachtet, rechte);
    if (!geprueft.ok) return Object.assign(geprueft, { statisch: true });
    if (anfrage.rechte?.kontrolleVorbereitung !== true) {
      return { ok: false, code: "recht", statisch: true };
    }
    if (geprueft.wert.kontrolle === "laufend") return { ok: false, code: "gesperrt", statisch: true };
    const rahmen = geprueft.wert.fachrahmen;
    const ziele = (rahmen && rahmen.ziele) || geprueft.wert.zielIds;
    if (!ziele || !ziele.length) return { ok: false, code: "fachrahmen", statisch: true, ohneZiele: true };
    const begonnen = sperre.vorbereitung();
    if (!begonnen.ok) return begonnen;
    abbrechen();
    const generation = begonnen.generation;
    let roh;
    try {
      const vorbereitung = Object.assign({}, geprueft.wert);
      delete vorbereitung.ergebnis;
      delete vorbereitung.fortschritt;
      delete vorbereitung.aufgabe;
      for (const feld of ["inhalt", "ausschnitt", "abschnitt", "beispiele", "uebungshinweis"]) delete vorbereitung[feld];
      // Ausschließlich lokale Katalogdaten der Shell, kein Bestandteil des Anbieter-Payloads.
      roh = await anbieter.kontrollsatz(payload("kontrolle-vorbereitung", vorbereitung), anfrage.lernziele);
    } catch (error) {
      if (generation !== sperre.snapshot().generation) return { ok: false, code: "verworfen" };
      sperre.abbruch();
      return { ok: false, code: "anbieter", statisch: true };
    }
    if (generation !== sperre.snapshot().generation) return { ok: false, code: "verworfen", statisch: true };
    const gepruefterSatz = fragen.pruefeSatz(roh);
    if (!gepruefterSatz.ok) {
      sperre.abbruch();
      return { ok: false, code: gepruefterSatz.code, statisch: true, satzFehler: true };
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
    abbrechen();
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
      if (geprueft.wert.kontrolle === "laufend") return { ok: false, code: "gesperrt" };
      return statischeKontrolle("kein-anbieter");
    }
    const versuch = await vorbereiten(anfrage);
    if (versuch.ok) return Object.assign({}, versuch, { statisch: false, generiert: true, test: true });
    if (versuch.ohneZiele) return statischeKontrolle(versuch.code);
    if (!RUECKFALL.has(versuch.code) || (!versuch.satzFehler && versuch.code !== "anbieter")) return versuch;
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
    const { richtig, von } = sperre.ergebnis();
    const auftrag = payload("ergebnis", sitzung.kontext() || { modus: "lernen" }, anfrage?.frage?.ausdruecklich, { richtig, von });
    return anfragen(signal => anbieter.antworten(auftrag, signal), antwort => antwort?.test === true
      ? { ok: true, test: true, text: antwort.text } : { ok: false, code: "anbieter" });
  }

  function angebot(anfrage) {
    if (!sitzung.offen()) return { ok: false, code: "sitzung-ende" };
    const geprueft = vertrag.pruefe(
      anfrage && anfrage.kontext,
      anfrage && anfrage.beobachtet,
      { tutorContext: true }
    );
    if (!geprueft.ok) {
      // Auch ein fehlerhaftes Prüfungsangebot darf keinen alten Lernkontext freigeben.
      if (anfrage?.kontext && gesperrtDurchModul(anfrage.kontext)) {
        angebotVergessen();
        ungueltigeKontrolle = true;
      }
      return geprueft;
    }
    ungueltigeKontrolle = false;
    modulKontext = geprueft.wert;
    if (gesperrtDurchModul(modulKontext)) abbrechen();
    sitzung.kontextSetzen(geprueft.wert);
    return {
      ok: true,
      version: geprueft.wert.version,
      modul: geprueft.wert.modul,
      gesperrt: gesperrt()
    };
  }

  function angebotVergessen() {
    abbrechen();
    ungueltigeKontrolle = false;
    modulKontext = null;
    sitzung.kontextSetzen(null);
    return { ok: true, gehalten: false };
  }

  return {
    status,
    abbrechen,
    anfragen,
    modulKontext: () => modulKontext,
    pruefungsseite(aktiv) {
      pruefungsseite = aktiv === true;
      if (pruefungsseite) abbrechen();
    },
    kontrolleAbbrechen(id) {
      const snap = sperre.snapshot();
      if (!sperre.aktiv() || snap.versuchId !== id) return { ok: false, code: "zustand" };
      return sperre.abbruch();
    },
    verbinden() {
      return eligibility.verbindungStarten();
    },
    tutor,
    liveFrage,
    kontoZuruecksetzen() {
      abbrechen();
      // Auch bei aktiver Prüfung darf nichts ins nächste Konto übernommen werden.
      sitzung.neuerChat();
    },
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
      return sitzung.lesen(gesperrt());
    },
    neuerChat() {
      abbrechen();
      if (gesperrt()) return { ok: false, code: "gesperrt" };
      return sitzung.neuerChat();
    },
    ende() {
      abbrechen();
      sperre.abbruch();
      return sitzung.ende();
    },
    letzterAuftrag() {
      return anbieter && anbieter.letzter ? anbieter.letzter() : null;
    }
  };
}

module.exports = { erstelleKern, didaktik };
