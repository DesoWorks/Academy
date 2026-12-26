/* Referenzanbindung: nur LF3-Subnetting und das IPv4-Labor.
   Liefert den Seitenausschnitt auf Anfrage. Keine Lernantworten, kein Netz. */
(function (global) {
  "use strict";

  function zahl(wert) {
    var n = Number(wert);
    return Number.isInteger(n) ? n : null;
  }

  function kontextAusSeite(doc) {
    if (!doc || !doc.body) return null;
    var seite = doc.body.getAttribute("data-page") || "";
    if (seite === "subnetting") {
      var uebung = doc.getElementById("uebung");
      return {
        version: "v1",
        modul: "it-systemintegration",
        seitenId: "subnetting",
        modus: uebung && uebung.hidden !== true ? "ueben" : "lernen",
        jahr: 1,
        lernfeld: "LF3",
        lektion: "lf3-subnetting",
        lernziel: "Ein /24-Netz in zwei /25-Netze teilen",
        inhalt: "Beispielnetz 192.168.1.0/24. Keine Lernantworten.",
        begriffe: ["Subnetting", "Präfixlänge", "Netzmaske"],
        didaktik: "hinweis"
      };
    }
    if (seite === "ipv4-rechner") {
      var regler = doc.getElementById("lab-regler");
      var praefix = regler ? zahl(regler.value) : 24;
      var kontext = {
        version: "v1",
        modul: "it-systemintegration",
        seitenId: "ipv4-rechner",
        modus: "ueben",
        jahr: 1,
        lernfeld: "LF3",
        lektion: "lf3-ipv4-rechner",
        laborTyp: "ipv4-explorer",
        inhalt: "IPv4-Explorer. Nur das Präfix, keine eingegebenen Adressen.",
        didaktik: "erklaerung"
      };
      if (praefix !== null && praefix >= 0 && praefix <= 32) kontext.laborZustand = { praefix: praefix };
      return kontext;
    }
    return null;
  }

  function anbieten(doc) {
    var kontext = kontextAusSeite(doc);
    // Der KI-Kern hört direkt am window des Moduls (document.defaultView).
    var fenster = doc && doc.defaultView;
    if (!kontext || !fenster || typeof fenster.dispatchEvent !== "function") return null;
    fenster.dispatchEvent(new fenster.CustomEvent("academy-ki-angebot", { detail: kontext }));
    return kontext;
  }

  var api = { kontextAusSeite: kontextAusSeite, anbieten: anbieten };
  global.ACADEMY_KI_SEITE = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;

  if (!global.document || !global.document.body) return;
  var doc = global.document;
  function senden() { anbieten(doc); }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", senden);
  else senden();
  // Das Labor setzt den Regler auch ohne input. Erst nach den Labor-Handlern auslesen.
  var klickZiele = "[data-weiter], .schritt-knopf, .ipt-tab, #lab-plus, #lab-minus, #lab-beispiel, #ip-table-body, .ip-pfx";
  doc.addEventListener("click", function (event) {
    var ziel = event.target && event.target.closest ? event.target.closest(klickZiele) : null;
    if (ziel) global.setTimeout(senden, 0);
  });
  var regler = doc.getElementById("lab-regler");
  if (regler) {
    regler.addEventListener("input", senden);
    regler.addEventListener("keydown", function (event) {
      if (["PageUp", "PageDown", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) {
        global.setTimeout(senden, 0);
      }
    });
  }
})(typeof window !== "undefined" ? window : globalThis);
