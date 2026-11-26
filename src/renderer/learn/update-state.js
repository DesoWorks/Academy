"use strict";

/* Abbildung der echten Dienstphasen. Kein erfundener Prozentwert.
   „Bereit“ behauptet nicht, dass jede Sicherheitsprüfung bestanden ist. */

const PHASES = Object.freeze({
  idle: {
    title: "Noch nicht geprüft",
    detail: "Es liegt kein Prüfergebnis vor.",
    actions: ["check"]
  },
  checking: {
    title: "Prüfung läuft",
    detail: "Die Quelle wird gelesen. Es wird nichts installiert.",
    indeterminate: true,
    actions: []
  },
  current: {
    title: "Aktuell",
    detail: "Kein neueres Core-Update gemeldet.",
    actions: ["check"]
  },
  available: {
    title: "Update verfügbar",
    detail: "Ein neueres Paket ist gemeldet. Es ist noch nicht heruntergeladen.",
    actions: ["check", "download"]
  },
  downloading: {
    title: "Download läuft",
    detail: "Der Download ist nicht die Installation.",
    progress: true,
    actions: ["abort"]
  },
  aborted: {
    title: "Download abgebrochen",
    detail: "Es wurde nichts installiert.",
    actions: ["check", "download"]
  },
  interrupted: {
    title: "Download unterbrochen",
    detail: "Ein früherer Download wurde nicht abgeschlossen. Es wurde nichts installiert.",
    actions: ["check", "download"]
  },
  verifying: {
    title: "Integritätsprüfung",
    detail: "Die Prüfsumme wird gelesen. Das ist keine Freigabe der Herausgebersignatur.",
    indeterminate: true,
    actions: []
  },
  ready: {
    title: "Bereit zur Installation",
    detail: "Der Dienst hat das heruntergeladene Paket als bereit gemeldet. Das heißt nicht, dass jede Sicherheitsprüfung bestanden ist.",
    actions: ["install"]
  },
  installing: {
    title: "Installation läuft",
    detail: "Die Anwendung wird ersetzt und dafür beendet.",
    indeterminate: true,
    actions: []
  },
  failed: {
    title: "Fehler",
    detail: "Die Meldung des Dienstes gilt. Nächster Schritt: erneut prüfen.",
    actions: ["check"]
  },
  blocked: {
    title: "Nicht möglich",
    detail: "Der Dienst hat den Vorgang blockiert. Nichts wurde installiert.",
    actions: ["check"]
  },
  rejected: {
    title: "Abgelehnt",
    detail: "Die Metadaten wurden abgelehnt. Nichts wurde installiert.",
    actions: ["check"]
  }
});

function describeUpdate(state) {
  const phase = state && PHASES[state.phase] ? state.phase : "idle";
  const known = PHASES[phase];
  const received = Number(state && state.received);
  const total = Number(state && state.total);
  const hasBytes = Number.isFinite(received) && received >= 0 && Number.isFinite(total) && total > 0;
  return {
    phase,
    title: known.title,
    detail: (state && state.message) || known.detail,
    actions: known.actions.slice(),
    indeterminate: known.indeterminate === true || (known.progress === true && !hasBytes),
    received: hasBytes ? received : null,
    total: hasBytes ? total : null,
    claimsAllChecks: false
  };
}

const api = { PHASES, describeUpdate };
if (typeof module === "object" && module.exports) module.exports = api;
if (typeof globalThis !== "undefined") globalThis.AcademyUpdateState = api;
