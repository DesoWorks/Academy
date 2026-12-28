"use strict";

/* Hinweis vor der Verarbeitung echter Kontodaten.
   Quelle: developers.openai.com/siwc/token-sharing-open-source/sign-in, gelesen 27.12.2026. */

const crypto = require("node:crypto");

const TEXT = [
  "DesoWorks Academy verarbeitet bei Continue with ChatGPT nur die Daten dieses Anmeldewegs.",
  "Das sind die E-Mail-Adresse und der Betreff aus dem geprüften ID-Token, der Aussteller https://auth.openai.com, die von OpenAI ausgegebene Client-ID und eine zufällige Host-Kennung ohne Personenbezug.",
  "Zugriffstoken, Erneuerungstoken und ID-Token bleiben lokal, verschlüsselt und nur für den aktuellen Windows-Benutzer lesbar. Sie werden nicht protokolliert und nicht an StarNet oder einen Codex-Zugang gegeben.",
  "Nur wenn du auf „Verbindung testen“ klickst, ruft die Academy die Modellliste ab und sendet den festen Text „Antworte nur mit OK.“ an https://api.openai.com/v1/responses. Dafür nutzt sie deinen ChatGPT-Plan mit store false. Lernfragen, Verlauf und Modulinhalte werden nicht übertragen.",
  "Gespeichert wird nur die gewählte Modellkennung, die Reasoning-Stufe und die in der Antwort mitgelieferten Tokenzahlen. Die Lernfrage selbst steht nicht in dieser lokalen Nutzungsdatei. Diese Zahlen sind keine Anzeige des ChatGPT-Plankontingents.",
  "Ein Business-Workspace kann zusätzlich eine organisatorische Freigabe der ChatGPT-Plan-Nutzung für Open-Source-Software verlangen. Eine erfolgreiche Anmeldung gilt nur für dieses Konto und diesen Workspace, nicht für andere.",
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
