"use strict";

/* Providerunabhängige KI-Schnittstelle. Kein Netz, kein Token, kein echter Dienst.
   Der simulierte Anbieter existiert nur, wenn ein Test ihn ausdrücklich freigibt. */
(function (root) {
  var VERSION = "v1";
  var PFLICHT = ["modul", "seitenId", "modus"];
  var OPTIONAL = ["jahr", "lernfeld", "lektion", "lernziel", "inhalt", "begriffe", "laborTyp", "laborZustand", "didaktik"];
  var MODI = ["lernen", "ueben", "pruefung"];
  var DIDAKTIK = ["hinweis", "rueckfrage", "erklaerung"];
  var LABOR_FELDER = ["praefix", "basis"];
  var BASEN = [2, 8, 10, 16];

  function text(wert, max) {
    if (typeof wert !== "string") return null;
    var sauber = wert.replace(/[\r\n\u0000]/g, " ").trim();
    if (!sauber || sauber.length > max) return null;
    return sauber;
  }

  function pruefungsSeite(seitenId) {
    return /lernziel|kontrolle|pruefung/i.test(seitenId);
  }

  function pruefe(roh, beobachtet) {
    if (!roh || typeof roh !== "object" || Array.isArray(roh)) return fehler("ungueltig");
    if (roh.version !== VERSION) return fehler("version");
    var schluessel = Object.keys(roh);
    if (schluessel.indexOf("__proto__") !== -1 || schluessel.indexOf("constructor") !== -1) return fehler("fremdes-feld");
    for (var i = 0; i < schluessel.length; i += 1) {
      var name = schluessel[i];
      if (name !== "version" && PFLICHT.indexOf(name) === -1 && OPTIONAL.indexOf(name) === -1) return fehler("fremdes-feld");
    }
    for (var p = 0; p < PFLICHT.length; p += 1) {
      if (!Object.prototype.hasOwnProperty.call(roh, PFLICHT[p])) return fehler("pflicht");
    }
    var modul = text(roh.modul, 80);
    var seitenId = text(roh.seitenId, 80);
    if (!modul || !seitenId || !/^[a-z0-9][a-z0-9-]{0,79}$/.test(seitenId)) return fehler("pflicht");
    if (MODI.indexOf(roh.modus) === -1) return fehler("modus");
    if (!beobachtet || beobachtet.seitenId !== seitenId) return fehler("seite");
    var tatsaechlich = pruefungsSeite(seitenId) ? "pruefung" : beobachtet.modus;
    if (MODI.indexOf(tatsaechlich) === -1 || roh.modus !== tatsaechlich) return fehler("widerspruch");

    var kontext = { version: VERSION, modul: modul, seitenId: seitenId, modus: tatsaechlich };
    if (Object.prototype.hasOwnProperty.call(roh, "jahr")) {
      if (!Number.isInteger(roh.jahr) || roh.jahr < 1 || roh.jahr > 4) return fehler("jahr");
      kontext.jahr = roh.jahr;
    }
    var texte = ["lernfeld", "lektion", "lernziel"];
    for (var t = 0; t < texte.length; t += 1) {
      var feld = texte[t];
      if (!Object.prototype.hasOwnProperty.call(roh, feld)) continue;
      var wert = text(roh[feld], 120);
      if (!wert) return fehler(feld);
      kontext[feld] = wert;
    }
    if (Object.prototype.hasOwnProperty.call(roh, "inhalt")) {
      var inhalt = text(roh.inhalt, 400);
      if (!inhalt) return fehler("inhalt");
      kontext.inhalt = inhalt;
    }
    if (Object.prototype.hasOwnProperty.call(roh, "begriffe")) {
      if (!Array.isArray(roh.begriffe) || roh.begriffe.length > 8) return fehler("begriffe");
      var begriffe = [];
      for (var b = 0; b < roh.begriffe.length; b += 1) {
        var begriff = text(roh.begriffe[b], 40);
        if (!begriff) return fehler("begriffe");
        begriffe.push(begriff);
      }
      kontext.begriffe = begriffe;
    }
    if (Object.prototype.hasOwnProperty.call(roh, "didaktik")) {
      if (DIDAKTIK.indexOf(roh.didaktik) === -1) return fehler("didaktik");
      kontext.didaktik = roh.didaktik;
    }
    if (Object.prototype.hasOwnProperty.call(roh, "laborZustand") && !Object.prototype.hasOwnProperty.call(roh, "laborTyp")) {
      return fehler("labor");
    }
    if (Object.prototype.hasOwnProperty.call(roh, "laborTyp")) {
      var laborTyp = text(roh.laborTyp, 40);
      if (!laborTyp) return fehler("labor");
      kontext.laborTyp = laborTyp;
      if (Object.prototype.hasOwnProperty.call(roh, "laborZustand")) {
        var zustand = roh.laborZustand;
        if (!zustand || typeof zustand !== "object" || Array.isArray(zustand)) return fehler("labor");
        var zustandKeys = Object.keys(zustand);
        if (!zustandKeys.length) return fehler("labor");
        var sauber = {};
        for (var z = 0; z < zustandKeys.length; z += 1) {
          if (LABOR_FELDER.indexOf(zustandKeys[z]) === -1) return fehler("labor");
        }
        if (Object.prototype.hasOwnProperty.call(zustand, "praefix")) {
          if (!Number.isInteger(zustand.praefix) || zustand.praefix < 0 || zustand.praefix > 32) return fehler("labor");
          sauber.praefix = zustand.praefix;
        }
        if (Object.prototype.hasOwnProperty.call(zustand, "basis")) {
          if (BASEN.indexOf(zustand.basis) === -1) return fehler("labor");
          sauber.basis = zustand.basis;
        }
        kontext.laborZustand = sauber;
      }
    }
    return { ok: true, kontext: kontext };
  }

  function fehler(code) {
    return { ok: false, code: code };
  }

  function neueSitzung() {
    return { kontext: null, seitenId: null };
  }

  function verwerfen(sitzung) {
    sitzung.kontext = null;
    sitzung.seitenId = null;
  }

  function setzen(sitzung, roh, beobachtet) {
    var ergebnis = pruefe(roh, beobachtet);
    if (!ergebnis.ok) {
      verwerfen(sitzung);
      return ergebnis;
    }
    if (ergebnis.kontext.modus === "pruefung") {
      sitzung.kontext = null;
      sitzung.seitenId = ergebnis.kontext.seitenId;
      return { ok: true, verworfen: true, code: "pruefung" };
    }
    if (sitzung.seitenId && sitzung.seitenId !== ergebnis.kontext.seitenId) verwerfen(sitzung);
    sitzung.kontext = ergebnis.kontext;
    sitzung.seitenId = ergebnis.kontext.seitenId;
    return { ok: true, kontext: sitzung.kontext };
  }

  function standardAnbieter() {
    return null;
  }

  function simulierterAnbieter(freigabe) {
    if (freigabe !== true) return null;
    return {
      id: "simulation",
      name: "Interner Test",
      echt: false,
      fragen: function (kontext) {
        return Promise.resolve({
          ok: true,
          test: true,
          text: "Testantwort, kein echter KI-Dienst. Seite " + kontext.seitenId + " wurde angenommen."
        });
      }
    };
  }

  function buttonSichtbar(anbieter, modus) {
    if (!anbieter || anbieter.echt !== true || typeof anbieter.fragen !== "function") return false;
    return modus === "lernen" || modus === "ueben";
  }

  function anfrage(sitzung, anbieter, prompt) {
    if (!anbieter || typeof anbieter.fragen !== "function") {
      return Promise.resolve({ ok: false, code: "kein-anbieter", text: "Kein unterstützter Anbieter eingerichtet." });
    }
    if (!sitzung || !sitzung.kontext) return Promise.resolve({ ok: false, code: "kein-kontext" });
    if (sitzung.kontext.modus === "pruefung") return Promise.resolve({ ok: false, code: "pruefung" });
    if (anbieter.echt !== true && anbieter.id !== "simulation") {
      return Promise.resolve({ ok: false, code: "kein-anbieter" });
    }
    return Promise.resolve(anbieter.fragen(sitzung.kontext, String(prompt || "").slice(0, 400))).then(function (antwort) {
      if (!antwort || antwort.ok !== true) return { ok: false, code: "anbieter" };
      if (anbieter.echt !== true) {
        return { ok: true, test: true, text: String(antwort.text || ""), hinweis: "Kein echter KI-Dienst." };
      }
      return { ok: true, test: false, text: String(antwort.text || "") };
    }, function () {
      return { ok: false, code: "anbieter" };
    });
  }

  var api = {
    VERSION: VERSION,
    pruefe: pruefe,
    neueSitzung: neueSitzung,
    setzen: setzen,
    verwerfen: verwerfen,
    standardAnbieter: standardAnbieter,
    simulierterAnbieter: simulierterAnbieter,
    buttonSichtbar: buttonSichtbar,
    anfrage: anfrage
  };
  root.ACADEMY_KI = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;

  if (!root.document || !root.location || root.location.hostname === "app") return;
  var sitzung = neueSitzung();
  function beobachtet() {
    var seite = root.document.body ? root.document.body.getAttribute("data-page") || "" : "";
    var modus = pruefungsSeite(seite) ? "pruefung" : "";
    if (seite === "subnetting") {
      var uebung = root.document.getElementById("uebung");
      modus = uebung && uebung.hidden !== true ? "ueben" : "lernen";
    }
    if (seite === "ipv4-rechner") modus = "ueben";
    return { seitenId: seite, modus: modus };
  }
  function knopfEntfernen() {
    var alt = root.document.getElementById("academy-ki");
    if (alt) alt.remove();
  }
  // ki-seite.js sendet direkt auf dieses window (document.defaultView).
  root.addEventListener("academy-ki-angebot", function (event) {
    var ergebnis = setzen(sitzung, event.detail, beobachtet());
    knopfEntfernen();
    if (!ergebnis.ok || !buttonSichtbar(standardAnbieter(), sitzung.kontext && sitzung.kontext.modus)) return;
  });
  root.ACADEMY_KI_SITZUNG = sitzung;
})(typeof globalThis !== "undefined" ? globalThis : this);
