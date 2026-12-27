"use strict";

/* Kontrollierte Entwicklungsumgebung.
   Die Produktanmeldung bleibt geschlossen. Dieses Tor öffnet kein Netz. */

function liveTor(env, packaged) {
  if (packaged !== false) {
    return { erlaubt: false, code: "umgebung-unbekannt", netz: false, automatisch: false };
  }
  if (!env || env.ACADEMY_ATHENA_LIVE !== "1") {
    return { erlaubt: false, code: "flag-fehlt", netz: false, automatisch: false };
  }
  return { erlaubt: true, code: "dev-live", netz: false, automatisch: false };
}

module.exports = { liveTor };
