"use strict";

/* Kontrollierte Entwicklungsumgebung.
   Die Produktanmeldung bleibt geschlossen. Dieses Tor öffnet kein Netz. */

function liveTor(env, packaged) {
  if (env && env.ACADEMY_ATHENA_LIVE === "0") {
    return { erlaubt: false, code: "flag-gesperrt", netz: false, automatisch: false };
  }
  // Paketierter DEV-Kandidat: der Nutzer startet die offizielle Anmeldung selbst.
  // Kein automatischer Abruf und kein Netz aus diesem Tor.
  if (packaged === true) {
    return { erlaubt: true, code: "dev-paket", netz: false, automatisch: false };
  }
  if (packaged !== false) {
    return { erlaubt: false, code: "umgebung-unbekannt", netz: false, automatisch: false };
  }
  if (!env || env.ACADEMY_ATHENA_LIVE !== "1") {
    return { erlaubt: false, code: "flag-fehlt", netz: false, automatisch: false };
  }
  return { erlaubt: true, code: "dev-live", netz: false, automatisch: false };
}

module.exports = { liveTor };
