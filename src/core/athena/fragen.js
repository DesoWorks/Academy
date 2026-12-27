"use strict";

const FELDER = ["id", "text", "optionen"];
const OPTION = ["id", "text", "richtig"];

function text(wert, max) {
  if (typeof wert !== "string") return null;
  const sauber = wert.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  if (!sauber || sauber.length > max) return null;
  return sauber;
}

function normal(wert) {
  return wert.toLocaleLowerCase("de-DE");
}

function fehler(code) {
  return { ok: false, code };
}

function pruefeSatz(roh) {
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return fehler("ungueltig");
  if (Object.keys(roh).some((name) => name !== "fragen")) return fehler("fremdes-feld");
  if (!Array.isArray(roh.fragen) || roh.fragen.length !== 10) return fehler("anzahl");
  const ids = new Set();
  const texte = new Set();
  const fragen = [];
  for (const frage of roh.fragen) {
    if (!frage || typeof frage !== "object" || Array.isArray(frage)) return fehler("frage");
    if (Object.keys(frage).some((name) => !FELDER.includes(name))) return fehler("fremdes-feld");
    const id = text(frage.id, 40);
    const fragetext = text(frage.text, 240);
    if (!id || !fragetext || !/^[a-z0-9-]{1,40}$/.test(id)) return fehler("frage");
    if (ids.has(id) || texte.has(normal(fragetext))) return fehler("doppelt");
    ids.add(id);
    texte.add(normal(fragetext));
    if (!Array.isArray(frage.optionen) || frage.optionen.length !== 3) return fehler("optionen");
    const optionen = [];
    const optionIds = new Set();
    let richtig = 0;
    for (const option of frage.optionen) {
      if (!option || typeof option !== "object" || Array.isArray(option)) return fehler("optionen");
      if (Object.keys(option).some((name) => !OPTION.includes(name))) return fehler("fremdes-feld");
      const optionId = text(option.id, 40);
      const optionText = text(option.text, 160);
      if (!optionId || !optionText || !/^[a-z0-9-]{1,40}$/.test(optionId)) return fehler("optionen");
      if (optionIds.has(optionId) || typeof option.richtig !== "boolean") return fehler("optionen");
      optionIds.add(optionId);
      if (option.richtig) richtig += 1;
      optionen.push({ id: optionId, text: optionText, richtig: option.richtig });
    }
    if (richtig !== 1) return fehler("schluessel");
    if (new Set(optionen.map((option) => normal(option.text))).size !== 3) return fehler("optionen");
    fragen.push({ id, text: fragetext, optionen });
  }
  return { ok: true, satz: { fragen } };
}

function ohneSchluessel(satz) {
  return satz.fragen.map((frage) => ({
    id: frage.id,
    text: frage.text,
    optionen: frage.optionen.map((option) => ({ id: option.id, text: option.text }))
  }));
}

function bewerte(satz, antworten) {
  const wahl = antworten && typeof antworten === "object" && !Array.isArray(antworten) ? antworten : {};
  let richtig = 0;
  const details = satz.fragen.map((frage) => {
    const korrekt = frage.optionen.find((option) => option.richtig).id;
    const gewaehlt = typeof wahl[frage.id] === "string" ? wahl[frage.id] : null;
    const ok = gewaehlt === korrekt;
    if (ok) richtig += 1;
    return { id: frage.id, gewaehlt, korrekt, ok };
  });
  return { richtig, von: 10, details };
}

function mustersatz() {
  const fragen = [];
  for (let i = 1; i <= 10; i += 1) {
    const n = String(i).padStart(2, "0");
    fragen.push({
      id: "f" + n,
      text: "Prüffrage " + n + " zum freigegebenen Thema.",
      optionen: [
        { id: "a", text: "Antwort A" + n, richtig: true },
        { id: "b", text: "Antwort B" + n, richtig: false },
        { id: "c", text: "Antwort C" + n, richtig: false }
      ]
    });
  }
  return { fragen };
}

module.exports = { pruefeSatz, ohneSchluessel, bewerte, mustersatz };
