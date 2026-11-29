"use strict";
/* Bewertungslogik von Lernfeld 1. Reine Funktionen, kein DOM, kein Speicher.
   Wissensfragen liefern richtig, teilweise oder falsch. Leere Antworten sind offen.
   Handlungsprodukte werden an Belegen bewertet: belegt, teilweise belegt, noch nicht belegt, offen. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.LF01Bewertung = factory();
})(typeof self !== "undefined" ? self : this, function () {
  var BELEG = {
    belegt: { verdict: "richtig", titel: "belegt", symbol: "✓" },
    teilweise: { verdict: "teilweise", titel: "teilweise belegt", symbol: "◐" },
    nicht: { verdict: "falsch", titel: "noch nicht belegt", symbol: "✕" },
    offen: { verdict: null, titel: "offen", symbol: "○" }
  };

  /* Gleiche Schreibweise für Lernende und Regelmuster: klein, ae/oe/ue/ss, einfache Leerzeichen. */
  function normalisiere(text) {
    return String(text == null ? "" : text)
      .toLowerCase()
      .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
      .replace(/[„“”"]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function woerter(text) {
    var n = normalisiere(text);
    return n ? n.split(" ").length : 0;
  }

  function finde(muster, norm) {
    for (var i = 0; i < muster.length; i++) {
      var treffer = new RegExp(muster[i]).exec(norm);
      if (treffer) return { index: treffer.index, text: treffer[0] };
    }
    return null;
  }

  function mengeGleich(a, b) {
    if (a.length !== b.length) return false;
    var kopie = b.slice();
    for (var i = 0; i < a.length; i++) {
      var pos = kopie.indexOf(a[i]);
      if (pos === -1) return false;
      kopie.splice(pos, 1);
    }
    return true;
  }

  /* Wissensfrage. antwort: String (single), Array (multi), Objekt (match).
     Rückgabe: { verdict, rueckmeldung, begruendung }. Die Begründung nennt die Lösung und erscheint nur bei richtig. */
  function bewerteFrage(frage, antwort) {
    if (frage.typ === "single") {
      if (!antwort) return { verdict: "offen" };
      if (antwort === frage.richtig) return { verdict: "richtig", rueckmeldung: "", begruendung: frage.begruendung };
      var text = (frage.falsch && frage.falsch[antwort]) || frage.falschStandard ||
        "Das passt nicht zum Auszug. Lies die genannte Fundstelle noch einmal.";
      return { verdict: "falsch", rueckmeldung: text };
    }
    if (frage.typ === "multi") {
      var gewaehlt = Array.isArray(antwort) ? antwort : [];
      if (!gewaehlt.length) return { verdict: "offen" };
      if (mengeGleich(gewaehlt, frage.richtig)) return { verdict: "richtig", rueckmeldung: "", begruendung: frage.begruendung };
      var treffer = gewaehlt.filter(function (id) { return frage.richtig.indexOf(id) !== -1; }).length;
      var daneben = gewaehlt.length - treffer;
      var notizen = gewaehlt.filter(function (id) { return frage.richtig.indexOf(id) === -1; })
        .map(function (id) { return (frage.falsch && frage.falsch[id]) || ""; }).filter(Boolean);
      var fehlt = frage.richtig.length - treffer;
      var lage;
      if (treffer > 0 && fehlt > 0 && daneben === 0) {
        lage = treffer === 1
          ? "Du hast eine richtige Aussage ausgewählt. Deine Auswahl ist noch nicht vollständig. Überprüfe die übrigen Aussagen erneut."
          : "Du hast richtige Aussagen ausgewählt. Deine Auswahl ist noch nicht vollständig. Überprüfe die übrigen Aussagen erneut.";
      } else if (treffer > 0 && daneben > 0 && fehlt > 0) {
        lage = "Ein Teil deiner Auswahl passt. Es sind auch Aussagen dabei, die nicht passen. Die Auswahl ist noch nicht vollständig. Überprüfe die übrigen Aussagen erneut.";
      } else if (treffer > 0 && daneben > 0) {
        lage = "Die passenden Aussagen sind dabei. Es sind zusätzlich Aussagen ausgewählt, die nicht passen.";
      } else if (treffer === 0) {
        lage = "Keine der ausgewählten Aussagen passt. Überprüfe die übrigen Aussagen erneut.";
      } else {
        lage = "Prüfe jede Aussage einzeln gegen den Auszug.";
      }
      var rueck = (lage + (notizen.length ? " " + notizen.join(" ") : "")).trim();
      if (treffer > 0 && daneben < treffer) return { verdict: "teilweise", rueckmeldung: rueck };
      return { verdict: "falsch", rueckmeldung: rueck };
    }
    if (frage.typ === "match") {
      var zuordnung = antwort && typeof antwort === "object" ? antwort : {};
      var ids = Object.keys(frage.richtig);
      var gefuellt = ids.filter(function (id) { return zuordnung[id]; });
      if (!gefuellt.length) return { verdict: "offen" };
      var richtig = ids.filter(function (id) { return zuordnung[id] === frage.richtig[id]; });
      var einzel = ids.map(function (id) {
        var ok = zuordnung[id] === frage.richtig[id];
        return { id: id, ok: ok, gesetzt: !!zuordnung[id] };
      });
      if (richtig.length === ids.length) return { verdict: "richtig", rueckmeldung: "", begruendung: frage.begruendung, einzel: einzel };
      var hinweis = richtig.length + " von " + ids.length + " Zuordnungen stimmen. Prüfe die übrigen am Auszug.";
      return { verdict: richtig.length > 0 ? "teilweise" : "falsch", rueckmeldung: hinweis, einzel: einzel };
    }
    throw new Error("Unbekannter Fragetyp: " + frage.typ);
  }

  /* Ein Produktfeld wird an seinen Belegen bewertet. Es gibt kein einzelnes Schlüsselwort, das genügt:
     Ein Element zählt, wenn eines seiner Muster im Text steht. Je Feld muss eine Mindestzahl Elemente belegt sein.
     optionen.arbeitsform: "allein" oder "team", nur für Felder mit nurTeam. */
  function bewerteFeld(feld, text, optionen) {
    optionen = optionen || {};
    var norm = normalisiere(text);
    if (feld.nurTeam && optionen.arbeitsform !== "team") {
      return {
        status: "offen", titel: BELEG.offen.titel, symbol: BELEG.offen.symbol, verdict: null,
        nichtAnwendbar: true,
        hinweis: "Als Alleinarbeit gewählt. Dieses Kriterium wird nicht als Teamarbeit verbucht.",
        elemente: [], quellen: feld.quellen
      };
    }
    if (!norm) {
      return { status: "offen", titel: BELEG.offen.titel, symbol: BELEG.offen.symbol, verdict: null, hinweis: "", elemente: [], quellen: feld.quellen };
    }
    var elemente = feld.elemente.map(function (element) {
      var f = finde(element.muster, norm);
      return { id: element.id, label: element.label, belegt: !!f, fundstelle: f ? f.text : "" };
    });
    var belegtIds = elemente.filter(function (e) { return e.belegt; }).map(function (e) { return e.id; });
    var anzahl = belegtIds.length;
    var hinweise = [];
    var deckel = null;

    if (feld.pflicht) {
      var fehlendPflicht = feld.pflicht.filter(function (id) { return belegtIds.indexOf(id) === -1; });
      if (fehlendPflicht.length) {
        deckel = "teilweise";
        hinweise.push("Ein zentraler Beleg fehlt: " + fehlendPflicht.map(function (id) {
          return feld.elemente.filter(function (e) { return e.id === id; })[0].label;
        }).join(", ") + ".");
      }
    }
    if (feld.reihenfolge) {
      var positionen = feld.reihenfolge.map(function (id) {
        var element = feld.elemente.filter(function (e) { return e.id === id; })[0];
        var f = finde(element.muster, norm);
        return f ? f.index : -1;
      });
      var vorhanden = positionen.filter(function (p) { return p >= 0; });
      var geordnet = vorhanden.every(function (p, i) { return i === 0 || p > vorhanden[i - 1]; });
      if (!geordnet) {
        deckel = "teilweise";
        hinweise.push("Die Schritte stehen nicht in der Reihenfolge der Fallmappe.");
      }
    }
    if (feld.behauptung) {
      var b = finde(feld.behauptung.muster, norm);
      if (b && belegtIds.indexOf(feld.behauptung.ausser) === -1) {
        deckel = "nicht";
        hinweise.push(feld.behauptung.text);
      }
    }
    if (woerter(text) < (feld.minWoerter || 0)) {
      if (deckel !== "nicht") deckel = "teilweise";
      hinweise.push("Die Antwort ist sehr kurz. Schreibe mindestens " + feld.minWoerter + " Wörter, damit die Belege erkennbar werden.");
    }

    var status = anzahl >= feld.min ? "belegt" : (anzahl > 0 ? "teilweise" : "nicht");
    if (deckel === "nicht") status = "nicht";
    else if (deckel === "teilweise" && status === "belegt") status = "teilweise";

    var fehlend = elemente.filter(function (e) { return !e.belegt; }).map(function (e) { return e.label; });
    if (status !== "belegt" && fehlend.length && deckel !== "nicht") {
      hinweise.push("Noch nicht erkennbar: " + fehlend.join("; ") + ".");
    }
    return {
      status: status, titel: BELEG[status].titel, symbol: BELEG[status].symbol, verdict: BELEG[status].verdict,
      hinweis: hinweise.join(" "), elemente: elemente, quellen: feld.quellen
    };
  }

  /* Gesamtbild eines Produkts. Alleinarbeit lässt das Teamfeld aus der Wertung heraus. */
  function bewerteProdukt(produkt, texte, optionen) {
    optionen = optionen || {};
    var felder = produkt.felder.map(function (feld) {
      return { id: feld.id, kriterium: feld.kriterium, ergebnis: bewerteFeld(feld, (texte || {})[feld.id], optionen) };
    });
    var gewertet = felder.filter(function (f) { return !f.ergebnis.nichtAnwendbar; });
    var zaehle = function (s) { return gewertet.filter(function (f) { return f.ergebnis.status === s; }).length; };
    var gesamt = "offen";
    if (gewertet.every(function (f) { return f.ergebnis.status === "belegt"; })) gesamt = "belegt";
    else if (zaehle("belegt") + zaehle("teilweise") > 0) gesamt = "teilweise";
    else if (zaehle("nicht") > 0) gesamt = "nicht";
    return { felder: felder, gesamt: gesamt, titel: BELEG[gesamt].titel };
  }

  /* Nach der Prüfung nur für gewählte Aussagen. Nicht gewählte bleiben neutral.
     Fehlende richtige und nicht gewählte falsche Aussagen werden nicht einzeln markiert.
     Die Musterlösung bleibt der Weg zur vollständigen Lösung. Urteil richtig/teilweise/falsch ändert sich hier nicht. */
  function optionenUrteil(frage, antwort) {
    if (!frage || frage.typ !== "multi") return [];
    var gewaehlt = Array.isArray(antwort) ? antwort.slice() : [];
    return (frage.optionen || []).map(function (opt) {
      var id = opt[0];
      var soll = (frage.richtig || []).indexOf(id) !== -1;
      var ist = gewaehlt.indexOf(id) !== -1;
      var lage = ist && soll ? "richtig-gewaehlt" : (ist && !soll ? "falsch-gewaehlt" : "neutral");
      return { id: id, label: opt[1], lage: lage };
    });
  }

  /* Urteil für die Standard-Zustandsmaschine. */
  function urteilFuerMaschine(ergebnis) {
    if (ergebnis.verdict === "richtig" || ergebnis.verdict === "teilweise" || ergebnis.verdict === "falsch") return ergebnis.verdict;
    return "falsch";
  }

  return {
    BELEG: BELEG,
    normalisiere: normalisiere,
    woerter: woerter,
    bewerteFrage: bewerteFrage,
    bewerteFeld: bewerteFeld,
    bewerteProdukt: bewerteProdukt,
    optionenUrteil: optionenUrteil,
    urteilFuerMaschine: urteilFuerMaschine
  };
});
