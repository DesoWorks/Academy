"use strict";

/* Derselbe Text für Shell-Vorschau, lokale Ausgabe und Mailentwurf im Hauptprozess.
   Der vorhandene Protokoll-Tag im Modulrahmen erzeugt weder UI noch Nachrichten. */
(function (root) {
  if (root && (root !== root.top || root.location.origin !== "academy://app")) return;

  function baueBericht(teile) {
    var quelle = teile || {};
    var erlaubt = ["academy", "modul", "modulVersion", "seite", "beschreibung"];
    Object.keys(quelle).forEach(function (key) {
      if (!erlaubt.includes(key)) throw new Error("Unerwartetes Feld");
    });
    function zeile(name, wert) {
      var text = String(wert == null ? "" : wert).replace(/[\r\n]+/g, " ").trim();
      if (!text) text = "nicht erkannt";
      if (text.length > 180) text = text.slice(0, 180);
      return name + ": " + text;
    }
    var beschreibung = String(quelle.beschreibung == null ? "" : quelle.beschreibung).replace(/\r/g, "").trim();
    if (beschreibung.length > 2000) beschreibung = beschreibung.slice(0, 2000);
    if (!beschreibung) beschreibung = "(keine Beschreibung)";
    return [
      "Academy-Fehlerbericht",
      zeile("Academy-Version", quelle.academy),
      zeile("Modul", quelle.modul),
      zeile("Modulversion", quelle.modulVersion),
      zeile("Seite", quelle.seite),
      "Beschreibung:",
      beschreibung,
      "",
      "Hinweis: keine Zugangsdaten, keine Lernantworten, keine personenbezogenen Daten. Nichts wurde automatisch gesendet."
    ].join("\n");
  }

  var bericht = Object.freeze({
    baueBericht: baueBericht,
    empfaenger: "bug@desoworks.dev",
    betreff: "Academy-Fehlerbericht"
  });
  if (typeof module !== "undefined" && module.exports) module.exports = bericht;
  else if (root) root.ACADEMY_FEHLERBERICHT = bericht;
})(typeof window !== "undefined" ? window : null);
