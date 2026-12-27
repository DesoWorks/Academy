"use strict";

/* Geschlossene Live-Grenze.
   Dauerhaft kostenlos, lokal und Open Source, einschließlich der DesoWorks-Module.
   Die Lizenz ist nicht gewählt. Die Festlegung ist keine heutige Eligibility.
   Externe Module nutzen denselben Vertrag. Kein SDK und keine Distributionsplattform.
   Kein Codex-Client, kein Gerätecode, kein Netz, keine Waitlist aus diesem Modul. */

const IDENTITAET = Object.freeze({
  name: "DesoWorks Academy",
  appId: "dev.desoworks.academy"
});

const PRODUKT = Object.freeze({
  zugang: "kostenlos",
  betrieb: "lokal",
  vertrieb: "open-source",
  lizenz: "offen",
  monetarisierung: "keine",
  module: "eigener-vertrag",
  plattform: "keine"
});

const OFFEN = Object.freeze([
  "lizenz",
  "veroeffentlichung",
  "eligibility-nachweis",
  "eigene-client-registrierung",
  "commander-freigabe"
]);

const LIVE = Object.freeze({
  erlaubt: false,
  code: "nicht-angeschlossen",
  verfahren: "siwc-loopback",
  angeschlossen: false
});

function status() {
  return {
    erlaubt: false,
    code: LIVE.code,
    einordnung: "offen",
    identitaet: IDENTITAET.name,
    appId: IDENTITAET.appId,
    verfahren: LIVE.verfahren,
    angeschlossen: false,
    produkt: PRODUKT,
    offen: OFFEN
  };
}

function voraussetzungen() {
  return {
    liveErlaubt: false,
    produkt: PRODUKT,
    verfahren: "siwc-loopback",
    identitaet: IDENTITAET.name,
    ausgeschlossen: ["codex-client", "codex-device", "waitlist", "remote-hosting", "plan-entgelt"],
    offen: OFFEN
  };
}

function verbindungStarten() {
  return {
    ok: false,
    code: "nicht-zulaessig",
    message: "Die Live-Anmeldung bleibt geschlossen, bis Eligibility und Freigabe vorliegen."
  };
}

function oeffnen() {
  return verbindungStarten();
}

module.exports = {
  IDENTITAET,
  PRODUKT,
  LIVE,
  status,
  voraussetzungen,
  verbindungStarten,
  oeffnen
};
