"use strict";

/* Tutor-Modelle, die am 28.12.2026 auf developers.openai.com ausdrücklich beschrieben sind.
   Ein Konto-Modell außerhalb dieser Liste wird nicht angeboten und nicht still gewählt. */

const STANDARD = "gpt-6.2-sol";

const KATALOG = Object.freeze([
  {
    id: "gpt-6.2-sol",
    name: "GPT-6.2 Sol",
    rolle: "standard",
    reasoning: Object.freeze(["low", "medium", "high", "xhigh"]),
    standardEffort: "medium",
    quelle: "https://developers.openai.com/api/docs/models/gpt-6.2-sol"
  },
  {
    id: "gpt-6.3-astra",
    name: "GPT-6.3 Astra",
    rolle: "optional",
    reasoning: Object.freeze(["low", "medium", "high", "xhigh", "max"]),
    standardEffort: "medium",
    quelle: "https://developers.openai.com/api/docs/models/gpt-6.3-astra"
  },
  {
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    rolle: "effizient",
    reasoning: Object.freeze(["none", "low", "medium", "high", "xhigh", "max"]),
    standardEffort: "medium",
    quelle: "https://developers.openai.com/api/docs/models/gpt-6-luna"
  },
  {
    id: "chat-latest",
    name: "Chat Latest",
    rolle: "instant",
    reasoning: Object.freeze([]),
    standardEffort: "",
    quelle: "https://developers.openai.com/api/docs/models/chat-latest"
  }
]);

function bekannt(id) {
  return KATALOG.find((eintrag) => eintrag.id === id) || null;
}

function idsAusAntwort(body) {
  const liste = body && (body.models || body.data) || [];
  const ids = [];
  for (const eintrag of liste) {
    const id = eintrag && (eintrag.slug || eintrag.id);
    if (typeof id === "string" && id && !ids.includes(id)) ids.push(id);
  }
  return ids;
}

function waehlen(wahl, kontoIds) {
  const vorhanden = new Set(kontoIds || []);
  const dokumentiert = KATALOG.filter((eintrag) => vorhanden.has(eintrag.id));
  const verfuegbar = dokumentiert.map((eintrag) => eintrag.id);
  if (!dokumentiert.length) return { ok: false, code: "katalog-unbelegt", gesendet: false, verfuegbar };
  const gewuenscht = wahl && wahl.model ? String(wahl.model) : "";
  let modell = null;
  if (gewuenscht) {
    modell = dokumentiert.find((eintrag) => eintrag.id === gewuenscht) || null;
    if (!modell) return { ok: false, code: "modell-nicht-im-konto", gesendet: false, verfuegbar };
  } else {
    modell = dokumentiert.find((eintrag) => eintrag.id === STANDARD) || null;
    if (!modell) return { ok: false, code: "standard-nicht-im-konto", gesendet: false, verfuegbar };
  }
  const effort = wahl && wahl.effort ? String(wahl.effort) : (modell.standardEffort || "");
  if (!modell.reasoning.length) {
    if (wahl && wahl.effort) return { ok: false, code: "reasoning-nicht-unterstuetzt", gesendet: false, model: modell.id };
    return { ok: true, model: modell.id, effort: "", rolle: modell.rolle };
  }
  if (!modell.reasoning.includes(effort)) {
    return { ok: false, code: "effort-ungueltig", gesendet: false, model: modell.id, erlaubt: modell.reasoning.slice() };
  }
  return { ok: true, model: modell.id, effort, rolle: modell.rolle };
}

function liste() {
  return KATALOG.map((eintrag) => ({
    id: eintrag.id,
    name: eintrag.name,
    rolle: eintrag.rolle,
    reasoning: eintrag.reasoning.slice(),
    standardEffort: eintrag.standardEffort,
    quelle: eintrag.quelle
  }));
}

module.exports = { STANDARD, KATALOG, bekannt, idsAusAntwort, waehlen, liste };
