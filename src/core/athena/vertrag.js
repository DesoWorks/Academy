"use strict";

const VERSION = "v2";
const MODI = ["lernen", "ueben", "pruefung"];
const DIDAKTIK = ["hinweis", "rueckfrage", "erklaerung"];
const ORTE = ["theorie", "werkstatt", "kontrolle"];
const KONTROLLE = ["keine", "vorbereitung", "laufend", "abgeschlossen"];
const FREMDE = ["system", "anweisung", "prompt", "url", "token", "rechte", "rahmenId", "praefix", "basis"];
const FELDER = [
  "version", "modul", "seitenId", "modus", "jahr", "lernfeld", "lektion", "lernziel",
  "inhalt", "begriffe", "didaktik", "zielIds", "ausschnitt", "werkstatt", "aufgabe",
  "abschnitt", "beispiele", "uebungshinweis",
  "fortschritt", "ort", "kontrolle", "ergebnis", "fachrahmen", "faehigkeiten", "aktionen"
];
const ID = /^[a-z0-9][a-z0-9.-]{0,79}$/;
const NAME = /^[a-z][a-z0-9-]{0,31}$/;

function text(wert, max) {
  if (typeof wert !== "string") return null;
  const sauber = wert.replace(/[\u0000-\u001f\u007f]/g, " ").trim();
  if (!sauber || sauber.length > max) return null;
  return sauber;
}

function fehler(code) {
  return { ok: false, code };
}

function werkstatt(roh) {
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return fehler("werkstatt");
  const typ = text(roh.typ, 40);
  if (!typ || !NAME.test(typ)) return fehler("werkstatt");
  if (!Array.isArray(roh.felder) || roh.felder.length > 8) return fehler("werkstatt");
  const felder = [];
  for (const feld of roh.felder) {
    if (!feld || typeof feld !== "object" || Array.isArray(feld)) return fehler("werkstatt");
    const schluessel = Object.keys(feld);
    if (schluessel.some((name) => !["name", "typ", "wert", "min", "max"].includes(name))) return fehler("werkstatt");
    const feldName = text(feld.name, 32);
    if (!feldName || !NAME.test(feldName)) return fehler("werkstatt");
    if (feld.typ !== "zahl" && feld.typ !== "text" && feld.typ !== "bool") return fehler("werkstatt");
    let wert = feld.wert;
    if (feld.typ === "zahl") {
      if (!Number.isInteger(wert)) return fehler("werkstatt");
      const min = Number.isInteger(feld.min) ? feld.min : -1000000;
      const max = Number.isInteger(feld.max) ? feld.max : 1000000;
      if (wert < min || wert > max) return fehler("werkstatt");
    } else if (feld.typ === "text") {
      wert = text(wert, 80);
      if (!wert) return fehler("werkstatt");
    } else if (typeof wert !== "boolean") {
      return fehler("werkstatt");
    }
    felder.push({ name: feldName, typ: feld.typ, wert });
  }
  return { ok: true, wert: { typ, felder } };
}

function ergebnis(roh) {
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return fehler("ergebnis");
  if (Object.keys(roh).some((name) => !["richtig", "von"].includes(name))) return fehler("ergebnis");
  if (!Number.isInteger(roh.richtig) || roh.richtig < 0 || roh.richtig > 10 || roh.von !== 10) {
    return fehler("ergebnis");
  }
  return { ok: true, wert: { richtig: roh.richtig, von: 10 } };
}

function fachrahmen(roh) {
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return fehler("fachrahmen");
  const schluessel = Object.keys(roh);
  if (!schluessel.length || schluessel.some((name) => !["ziele", "quellen", "hinweis"].includes(name))) {
    return fehler("fachrahmen");
  }
  const wert = {};
  if (Object.hasOwn(roh, "ziele")) {
    if (!Array.isArray(roh.ziele) || !roh.ziele.length || roh.ziele.length > 8) return fehler("fachrahmen");
    wert.ziele = roh.ziele.map((eintrag) => text(eintrag, 40));
    if (wert.ziele.some((eintrag) => !eintrag || !ID.test(eintrag))) return fehler("fachrahmen");
  }
  if (Object.hasOwn(roh, "quellen")) {
    if (!Array.isArray(roh.quellen) || !roh.quellen.length || roh.quellen.length > 4) return fehler("fachrahmen");
    wert.quellen = roh.quellen.map((eintrag) => text(eintrag, 80));
    if (wert.quellen.some((eintrag) => !eintrag)) return fehler("fachrahmen");
  }
  if (Object.hasOwn(roh, "hinweis")) {
    const hinweis = text(roh.hinweis, 160);
    if (!hinweis) return fehler("fachrahmen");
    wert.hinweis = hinweis;
  }
  return { ok: true, wert };
}

function faehigkeiten(roh) {
  if (!Array.isArray(roh) || roh.length > 4) return fehler("faehigkeit");
  const liste = [];
  for (const eintrag of roh) {
    if (!eintrag || typeof eintrag !== "object" || Array.isArray(eintrag)) return fehler("faehigkeit");
    if (Object.keys(eintrag).some((name) => !["id", "version", "recht", "verfuegbar"].includes(name))) {
      return fehler("faehigkeit");
    }
    const id = text(eintrag.id, 32);
    if (!id || !NAME.test(id) || eintrag.version !== "1" || eintrag.recht !== "lesen") return fehler("faehigkeit");
    if (eintrag.verfuegbar !== true && eintrag.verfuegbar !== false) return fehler("faehigkeit");
    liste.push({ id, version: "1", recht: "lesen", verfuegbar: eintrag.verfuegbar });
  }
  return { ok: true, wert: liste };
}

function pruefe(roh, beobachtet, rechte) {
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return fehler("ungueltig");
  if (roh.version !== VERSION) return fehler("version");
  const schluessel = Object.keys(roh);
  if (schluessel.some((name) => name === "__proto__" || name === "constructor" || FREMDE.includes(name))) {
    return fehler("fremdes-feld");
  }
  if (schluessel.some((name) => !FELDER.includes(name))) return fehler("fremdes-feld");
  const modul = text(roh.modul, 80);
  const seitenId = text(roh.seitenId, 80);
  if (!modul || !seitenId || !ID.test(modul) || !ID.test(seitenId)) return fehler("pflicht");
  if (!MODI.includes(roh.modus)) return fehler("modus");
  if (!beobachtet || beobachtet.modulId !== modul || beobachtet.seitenId !== seitenId || beobachtet.modus !== roh.modus) {
    return fehler("bindung");
  }
  if (!rechte || rechte.tutorContext !== true) return fehler("recht");

  const kontext = { version: VERSION, modul, seitenId, modus: roh.modus };
  if (Object.hasOwn(roh, "jahr")) {
    if (!Number.isInteger(roh.jahr) || roh.jahr < 1 || roh.jahr > 4) return fehler("jahr");
    kontext.jahr = roh.jahr;
  }
  for (const feld of ["lernfeld", "lektion", "lernziel", "abschnitt"]) {
    if (!Object.hasOwn(roh, feld)) continue;
    const wert = text(roh[feld], 120);
    if (!wert) return fehler(feld);
    kontext[feld] = wert;
  }
  if (Object.hasOwn(roh, "beispiele")) {
    if (!Array.isArray(roh.beispiele) || roh.beispiele.length > 2) return fehler("beispiele");
    kontext.beispiele = Array.from(roh.beispiele, beispiel => text(beispiel, 160));
    if (kontext.beispiele.some(beispiel => !beispiel)) return fehler("beispiele");
  }
  if (Object.hasOwn(roh, "uebungshinweis")) {
    const hinweis = text(roh.uebungshinweis, 240);
    if (!hinweis) return fehler("uebungshinweis");
    kontext.uebungshinweis = hinweis;
  }
  if (Object.hasOwn(roh, "inhalt")) {
    const inhalt = text(roh.inhalt, 400);
    if (!inhalt) return fehler("inhalt");
    kontext.inhalt = inhalt;
  }
  if (Object.hasOwn(roh, "ausschnitt")) {
    const ausschnitt = text(roh.ausschnitt, 400);
    if (!ausschnitt) return fehler("ausschnitt");
    kontext.ausschnitt = ausschnitt;
  }
  if (Object.hasOwn(roh, "begriffe")) {
    if (!Array.isArray(roh.begriffe) || roh.begriffe.length > 8) return fehler("begriffe");
    kontext.begriffe = roh.begriffe.map((eintrag) => text(eintrag, 40));
    if (kontext.begriffe.some((eintrag) => !eintrag)) return fehler("begriffe");
  }
  if (Object.hasOwn(roh, "zielIds")) {
    if (!Array.isArray(roh.zielIds) || roh.zielIds.length > 8) return fehler("zielIds");
    kontext.zielIds = roh.zielIds.map((eintrag) => text(eintrag, 40));
    if (kontext.zielIds.some((eintrag) => !eintrag || !ID.test(eintrag))) return fehler("zielIds");
  }
  if (Object.hasOwn(roh, "didaktik")) {
    if (!DIDAKTIK.includes(roh.didaktik)) return fehler("didaktik");
    kontext.didaktik = roh.didaktik;
  }
  if (Object.hasOwn(roh, "werkstatt")) {
    const geprueft = werkstatt(roh.werkstatt);
    if (!geprueft.ok) return geprueft;
    kontext.werkstatt = geprueft.wert;
  }
  if (Object.hasOwn(roh, "aufgabe")) {
    const aufgabe = text(roh.aufgabe, 240);
    if (!aufgabe) return fehler("aufgabe");
    kontext.aufgabe = aufgabe;
  }
  if (Object.hasOwn(roh, "fortschritt")) {
    if (!Number.isInteger(roh.fortschritt) || roh.fortschritt < 0 || roh.fortschritt > 100) return fehler("fortschritt");
    kontext.fortschritt = roh.fortschritt;
  }
  if (Object.hasOwn(roh, "ort")) {
    if (!ORTE.includes(roh.ort)) return fehler("ort");
    if (roh.ort === "kontrolle" && roh.modus !== "pruefung") return fehler("widerspruch");
    kontext.ort = roh.ort;
  }
  if (Object.hasOwn(roh, "kontrolle")) {
    if (!KONTROLLE.includes(roh.kontrolle)) return fehler("kontrolle");
    if (roh.kontrolle === "abgeschlossen" && roh.modus === "pruefung") return fehler("widerspruch");
    kontext.kontrolle = roh.kontrolle;
  }
  if (Object.hasOwn(roh, "ergebnis")) {
    if (kontext.kontrolle !== "abgeschlossen") return fehler("ergebnis");
    const geprueft = ergebnis(roh.ergebnis);
    if (!geprueft.ok) return geprueft;
    kontext.ergebnis = geprueft.wert;
  }
  if (Object.hasOwn(roh, "fachrahmen")) {
    const geprueft = fachrahmen(roh.fachrahmen);
    if (!geprueft.ok) return geprueft;
    kontext.fachrahmen = geprueft.wert;
  }
  if (Object.hasOwn(roh, "faehigkeiten")) {
    const geprueft = faehigkeiten(roh.faehigkeiten);
    if (!geprueft.ok) return geprueft;
    kontext.faehigkeiten = geprueft.wert;
  }
  if (Object.hasOwn(roh, "aktionen")) {
    if (!Array.isArray(roh.aktionen) || roh.aktionen.length !== 0) return fehler("aktion");
  }
  return { ok: true, wert: kontext };
}

function gesperrtDurchModul(kontext) {
  return kontext.modus === "pruefung" || kontext.ort === "kontrolle"
    || kontext.kontrolle === "vorbereitung" || kontext.kontrolle === "laufend";
}

module.exports = { VERSION, FELDER, pruefe, gesperrtDurchModul };
