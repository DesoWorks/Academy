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

function formatWhen(value) {
  if (value == null || String(value).trim() === "") return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Zeitpunkt nicht lesbar";
  return date.toLocaleString("de-DE");
}

function formatBytes(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) return "";
  const units = ["Bytes", "KB", "MB", "GB"];
  let size = amount;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  const shown = unit === 0
    ? String(Math.round(size))
    : size.toLocaleString("de-DE", { maximumFractionDigits: 1 });
  return shown + " " + units[unit];
}

function moduleControls(state) {
  const modules = Array.isArray(state && state.moduleUpdates) ? state.moduleUpdates : [];
  const available = modules.filter((item) => item && item.action === "available" && typeof item.id === "string" && item.id);
  const availableIds = available.map((item) => item.id).filter((id, index, list) => list.indexOf(id) === index);
  const rejected = modules.filter((item) => item && item.action === "rejected");
  const prepared = state && state.preparedModule;
  const hashOk = Boolean(prepared && typeof prepared.expectedSha256 === "string" && /^[a-f0-9]{64}$/.test(prepared.expectedSha256));
  const installReady = Boolean(
    prepared && prepared.kind === "module" && typeof prepared.id === "string" && prepared.id && hashOk && prepared.zipPath
  );
  const downloadId = available.length === 1 && availableIds.length === 1 ? availableIds[0] : "";
  let summary = "Kein Modulupdate gemeldet.";
  if (available.length === 1) {
    const entry = available[0];
    summary = "Modulupdate für " + entry.id + ": " + (entry.installed || "?") + " → " + (entry.available || "?") + ".";
  } else if (available.length > 1 || availableIds.length > 1) {
    summary = "Mehrere Modulupdates sind gemeldet. Herunterladen bleibt aus, bis genau ein Paket zugeordnet werden kann.";
  } else if (rejected.length) {
    summary = rejected[0].message || "Ein Modulupdate wurde abgelehnt. Es wird nichts heruntergeladen.";
  } else if (state && typeof state.moduleMessage === "string" && state.moduleMessage.trim()) {
    summary = state.moduleMessage.trim();
  }
  if (installReady && summary.indexOf(prepared.id) === -1) {
    summary += " Geprüftes Paket für " + prepared.id + " liegt bereit.";
  }
  return {
    download: downloadId !== "",
    downloadId,
    install: installReady,
    installId: installReady ? prepared.id : "",
    summary,
    downloadReason: downloadId !== "" ? "" : (available.length > 1
      ? "Mehrere Modulupdates. Kein eindeutiges Paket."
      : "Kein herunterladbares Modulupdate."),
    installReason: installReady ? "" : "Kein vollständig geprüftes Modulpaket."
  };
}

const api = { PHASES, describeUpdate, formatWhen, formatBytes, moduleControls };
if (typeof module === "object" && module.exports) module.exports = api;
if (typeof globalThis !== "undefined") globalThis.AcademyUpdateState = api;
