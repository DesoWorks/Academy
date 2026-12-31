"use strict";

/* Hinweis vor der Verarbeitung echter Kontodaten.
   Quelle: developers.openai.com/siwc/token-sharing-open-source/sign-in, gelesen 27.12.2026. */

const crypto = require("node:crypto");

const TEXT = [
  "DesoWorks Academy nutzt Continue with ChatGPT für die Anmeldung und für den Lernassistenten.",
  "Das sind die E-Mail-Adresse und der Betreff aus dem geprüften ID-Token, der Aussteller https://auth.openai.com, die von OpenAI ausgegebene Client-ID und eine zufällige Host-Kennung ohne Personenbezug.",
  "Die Academy speichert Zugriffstoken, Erneuerungstoken und ID-Token lokal verschlüsselt für den aktuellen Windows-Benutzer. Sie werden nicht protokolliert. Das Zugriffstoken dient zur Authentifizierung bei OpenAI, nicht als Chatinhalt.",
  "Beim Senden ruft die Academy die Modellliste von OpenAI ab. An https://api.openai.com/v1/responses gehen über deinen ChatGPT-Plan das gewählte Modell, gegebenenfalls die Reasoning-Stufe und die Eingabe mit store false. „Verbindung testen“ sendet nur „Antworte nur mit OK.“ als Eingabe.",
  "Der Lernassistent sendet deine Lernfrage, eine feste Tutor-Anweisung, bis zu zwölf vorherige Nachrichten des aktuellen Chats (je bis zu 400 Zeichen) und, soweit vorhanden, den nötigen Lernkontext: Modul, Seite, Lernmodus, Lernfeld, Lektion und Lernziel. Nur wenn du außerhalb einer Lernzielkontrolle eine Frage sendest, können über dein verknüpftes ChatGPT-Konto auch die aktuelle Abschnittsüberschrift, ein Auszug aus dem Lektionsinhalt (bis zu 400 Zeichen), bis zu zwei Beispiele (je 160 Zeichen) und beim Üben ein Hinweis (bis zu 240 Zeichen) an OpenAI gehen. Der Seitenwechsel allein sendet nichts an OpenAI. Während der Lernzielkontrolle ist der Lernassistent gesperrt. Die Academy fügt keine Zugangsdaten, Fortschrittswerte, Prüfungsfragen, Lösungsschlüssel, Musterlösungen oder Antworten aus Lernzielkontrollen ein. Gib selbst keine vertraulichen Daten ein. „Neuer Chat“ leert die lokale Sitzungserinnerung.",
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
