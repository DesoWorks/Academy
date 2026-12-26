/* Zentrale Versionsangabe: nur bei einem bewusst veröffentlichten Stand ändern. */
(function (global) {
  "use strict";
  /* Dieselbe Zahl wie academy-module.json. Keine alte Browser-Alpha. */
  global.APP_VERSION = "1.0.14";

  function anzeigen() {
    document.querySelectorAll("[data-version]").forEach(function (element) {
      element.textContent = global.APP_VERSION;
    });
    var desktop = false;
    try {
      desktop = (global.location && global.location.protocol === "academy:") || !!global.academyDesktop;
    } catch (e) { desktop = false; }
    if (!desktop || !document.body || !document.createTreeWalker) return;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue && node.nodeValue.indexOf("Läuft lokal in deinem Browser") !== -1) {
        node.nodeValue = node.nodeValue.replace("Läuft lokal in deinem Browser.", "Läuft in der Desktop-Anwendung.");
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", anzeigen);
  } else {
    anzeigen();
  }
})(typeof window !== "undefined" ? window : globalThis);
