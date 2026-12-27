"use strict";

/* Hinweis vor der Verarbeitung echter Kontodaten.
   Quelle: developers.openai.com/siwc/token-sharing-open-source/sign-in, gelesen 27.12.2026. */

const crypto = require("node:crypto");

const TEXT = [
  "DesoWorks Academy verarbeitet bei Continue with ChatGPT nur die Daten dieses Anmeldewegs.",
  "Das sind die E-Mail-Adresse und der Betreff aus dem geprüften ID-Token, der Aussteller https://auth.openai.com, die von OpenAI ausgegebene Client-ID und eine zufällige Host-Kennung ohne Personenbezug.",
  "Zugriffstoken, Erneuerungstoken und ID-Token bleiben lokal, verschlüsselt und nur für den aktuellen Windows-Benutzer lesbar. Sie werden nicht protokolliert und nicht an StarNet oder einen Codex-Zugang gegeben.",
  "Eine anschließende Lernfrage geht an https://api.openai.com/v1/responses, mit dem Zugriffstoken des eigenen ChatGPT-Plans, store false und ohne Zugriff auf vorhandene ChatGPT-Gespräche.",
  "DesoWorks berechnet für diese Plan-Nutzung nichts. Eine Ablehnung wird nicht umgangen. Abmeldung löscht die Token lokal und versucht den Widerruf beim Aussteller."
].join(" ");

const FELDER = Object.freeze([
  "email",
  "subject",
  "issuer",
  "client_id",
  "ext_agent_host_id",
  "access_token",
  "refresh_token",
  "id_token",
  "scopes"
]);

function fassung() {
  return crypto.createHash("sha256").update(TEXT, "utf8").digest("hex");
}

function hinweis() {
  return { version: fassung(), text: TEXT, felder: FELDER.slice() };
}

function angenommen(eintrag, version) {
  return Boolean(eintrag && eintrag.version === version && typeof eintrag.am === "string" && eintrag.am.length > 0);
}

module.exports = { TEXT, FELDER, fassung, hinweis, angenommen };
