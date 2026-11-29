"use strict";
/* Dauerhafter Lernstand von Lernfeld 1.
   Der Speicher bekommt den Storage und die gemeinsame Zustandsmaschine hineingereicht, damit er ohne Oberfläche testbar ist.
   Im Modul ist der Storage localStorage des eigenen Herkunftsbereichs academy://<modul-id>.
   Der Schlüssel trägt zusätzlich die Modul-ID, damit er sich nie mit dem Altmodul überschneidet. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.LF01Speicher = factory();
})(typeof self !== "undefined" ? self : this, function () {
  var MODUL_ID = "desoworks.fachinformatiker-systemintegration";
  var SCHLUESSEL = "academy." + MODUL_ID + ".lf01";

  function leereErweiterung() {
    return { position: "e1", arbeitsform: "allein", hilfe: {}, texte: {}, geprueft: {} };
  }

  function istObjekt(wert) {
    return !!wert && typeof wert === "object" && !Array.isArray(wert);
  }

  function erzeuge(storage, learn) {
    function lese() {
      var roh = null;
      try { roh = storage.getItem(SCHLUESSEL); } catch (fehler) { roh = null; }
      var dokument = learn.readDocument(roh);
      var erweiterung = leereErweiterung();
      if (roh) {
        try {
          var geparst = JSON.parse(roh);
          var e = geparst && geparst.lf01;
          if (istObjekt(e)) {
            if (typeof e.position === "string") erweiterung.position = e.position;
            if (e.arbeitsform === "team" || e.arbeitsform === "allein") erweiterung.arbeitsform = e.arbeitsform;
            if (istObjekt(e.hilfe)) erweiterung.hilfe = e.hilfe;
            if (istObjekt(e.texte)) erweiterung.texte = e.texte;
            if (istObjekt(e.geprueft)) erweiterung.geprueft = e.geprueft;
          }
        } catch (fehler) { /* beschädigter Stand: leere Erweiterung */ }
      }
      dokument.lf01 = erweiterung;
      return dokument;
    }

    function speichere(dokument) {
      var vorhanden = null;
      try { vorhanden = storage.getItem(SCHLUESSEL); } catch (fehler) { vorhanden = null; }
      if (!learn.acceptWrite(vorhanden, dokument)) return false;
      try {
        storage.setItem(SCHLUESSEL, JSON.stringify({
          schema: dokument.schema,
          tasks: dokument.tasks || {},
          closed: dokument.closed || {},
          lf01: dokument.lf01 || leereErweiterung()
        }));
        return true;
      } catch (fehler) {
        return false;
      }
    }

    /* Setzt nur den Stand dieses Moduls zurück. Fremde Schlüssel bleiben unberührt. */
    function setzeZurueck() {
      try { storage.removeItem(SCHLUESSEL); } catch (fehler) { return false; }
      return true;
    }

    return { lese: lese, speichere: speichere, setzeZurueck: setzeZurueck, schluessel: SCHLUESSEL };
  }

  return { MODUL_ID: MODUL_ID, SCHLUESSEL: SCHLUESSEL, erzeuge: erzeuge, leereErweiterung: leereErweiterung };
});
