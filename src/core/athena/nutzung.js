"use strict";

// Nur Messwerte einer einzelnen Responses-Antwort, keine Schätzung des Plankontingents.
function nutzungAusAntwort(antwort, mitReasoning = false) {
  const ergebnis = {};
  const model = antwort?.model;
  if (typeof model === "string" && /^[a-z0-9][a-z0-9.-]{0,79}$/.test(model.trim())) ergebnis.model = model.trim();

  const usage = antwort?.usage;
  const zaehler = {};
  for (const feld of ["input_tokens", "output_tokens", "total_tokens"]) {
    const wert = usage?.[feld];
    if (Number.isSafeInteger(wert) && wert >= 0) zaehler[feld] = wert;
  }
  const reasoning = usage?.output_tokens_details?.reasoning_tokens;
  if (mitReasoning && Number.isSafeInteger(reasoning) && reasoning >= 0) zaehler.reasoning_tokens = reasoning;
  if (Object.keys(zaehler).length) ergebnis.usage = zaehler;
  return ergebnis;
}

function messwerte(antwort) {
  const { model, usage } = nutzungAusAntwort(antwort, true);
  return { modell: model || "", nutzung: usage ? { quelle: "antwort", plan: false, ...usage } : null };
}

module.exports = { nutzungAusAntwort, messwerte };
