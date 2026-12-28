"use strict";

// Nur Messwerte einer einzelnen Responses-Antwort, keine Schätzung des Plankontingents.
function nutzungAusAntwort(antwort) {
  const ergebnis = {};
  const model = antwort?.model;
  if (typeof model === "string" && model.trim()) ergebnis.model = model.trim();

  const usage = antwort?.usage;
  const zaehler = {};
  for (const feld of ["input_tokens", "output_tokens", "total_tokens"]) {
    const wert = usage?.[feld];
    if (Number.isSafeInteger(wert) && wert >= 0) zaehler[feld] = wert;
  }
  if (Object.keys(zaehler).length) ergebnis.usage = zaehler;
  return ergebnis;
}

module.exports = { nutzungAusAntwort };
