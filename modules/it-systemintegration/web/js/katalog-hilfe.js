/* Hilfen auf dem bestehenden Katalog. Keine zweite Dateiliste, kein zweiter Lernstand. */
(function (global) {
  "use strict";

  var LETZTE = "it-ausbildung.letzte-lektion.v1";
  var HERKUNFT = "it-ausbildung.herkunft.v1";

  function felder() {
    var out = [];
    (global.MODULE_DATEN || []).forEach(function (year) {
      (year.module || []).forEach(function (field) {
        out.push({ year: year, field: field });
      });
    });
    return out;
  }

  function lektionen() {
    var out = [];
    felder().forEach(function (row) {
      (row.field.unterthemen || []).forEach(function (lesson) {
        out.push({ year: row.year, field: row.field, lesson: lesson });
      });
    });
    return out;
  }

  function offen(lesson, field) {
    if (global.UEBERSICHT_STATUS && global.UEBERSICHT_STATUS.lektionAbnahme) {
      return global.UEBERSICHT_STATUS.lektionAbnahme(lesson, field);
    }
    return global.UEBERSICHT_STATUS
      ? global.UEBERSICHT_STATUS.lektionOffen(lesson, field)
      : !!(field && field.status === "verfuegbar" && lesson && lesson.status === "verfuegbar" && lesson.datei);
  }

  function findeId(id) {
    return lektionen().find(function (row) { return row.lesson.id === id; }) || null;
  }

  function findeSeite(page) {
    return lektionen().find(function (row) { return row.lesson.page === page; }) || null;
  }

  function findeDatei(datei) {
    return lektionen().find(function (row) { return row.lesson.datei === datei; }) || null;
  }

  function regulareLektion(row) {
    return row.lesson.typ === "lektion" && row.lesson.fortschritt !== "isoliert";
  }

  function naechsteOffene() {
    return lektionen().find(function (row) {
      return regulareLektion(row) && offen(row.lesson, row.field) &&
        !(global.LERNFORTSCHRITT && global.LERNFORTSCHRITT.abgeschlossen(row.lesson.id));
    }) || null;
  }

  function weiterZiel() {
    var id = "";
    try { id = localStorage.getItem(LETZTE) || ""; } catch (e) { id = ""; }
    var letzte = id ? findeId(id) : null;
    if (letzte && regulareLektion(letzte) && offen(letzte.lesson, letzte.field)) {
      var fertig = !!(global.LERNFORTSCHRITT && global.LERNFORTSCHRITT.abgeschlossen(letzte.lesson.id));
      return { art: fertig ? "zuletzt" : "weiter", row: letzte };
    }
    var naechste = naechsteOffene();
    if (naechste) return { art: "naechste", row: naechste };
    var irgend = lektionen().find(function (row) { return regulareLektion(row) && offen(row.lesson, row.field); });
    if (irgend) return { art: "feld", row: irgend };
    return { art: "leer", row: null };
  }

  function merkeLektion(id) {
    if (!id) return;
    // Auch Fachwissen-Links können eine reine Leseseite als Ziel haben.
    var row = findeId(id);
    if (row && row.lesson.fortschritt === "isoliert") return;
    try { localStorage.setItem(LETZTE, id); } catch (e) {}
  }

  function merkeHerkunft(wert) {
    try {
      if (wert) sessionStorage.setItem(HERKUNFT, wert);
      else sessionStorage.removeItem(HERKUNFT);
    } catch (e) {}
  }

  function herkunft() {
    try { return sessionStorage.getItem(HERKUNFT) || ""; } catch (e) { return ""; }
  }

  function pfad(base, datei) {
    return (base || "") + datei;
  }

  /* Themen verweisen nur auf Katalog-IDs. Datei und Freigabe kommen aus MODULE_DATEN. */
  var THEMEN = [
    {
      id: "betrieb",
      titel: "Betrieb und Wirtschaft",
      frage: "Wie entsteht ein Angebot?",
      zeichen: "Gebäude",
      lektionen: ["lf1-wertschoepfung", "lf2-angebot", "lf2-wirtschaftlichkeit"],
      werkzeuge: ["bwl-werkstatt"]
    },
    {
      id: "hardware",
      titel: "Hardware und Speicher",
      frage: "Welche Bauteile brauche ich?",
      zeichen: "Geöffnetes PC-Gehäuse",
      lektionen: ["computer-grundlagen", "lf2-technische-daten", "lf2-cpu-ram", "lf2-mainboard",
        "lf2-massenspeicher", "lf2-strom-kuehlung", "lf2-monitore"],
      werkzeuge: ["pc-explorer", "raid-labor"]
    },
    {
      id: "netzwerke",
      titel: "Netzwerke",
      frage: "Wie erreicht mein Rechner einen Dienst?",
      zeichen: "Verbundene Rechner",
      lektionen: ["lf3-osi", "lf3-ethernet-mac-arp", "lf3-switching-routing", "lf3-tcp-udp", "lf3-ports-dienste",
        "lf3-ipv6", "lf3-client-anbindung", "lf3-dhcp", "lf3-dns", "lf3-verbindung-eingrenzen", "lf3-netzmaske", "lf3-subnetting"],
      werkzeuge: ["lf3-ipv4-rechner", "lf3-zahlensysteme"]
    },
    {
      id: "sicherheit",
      titel: "Informationssicherheit",
      frage: "Was muss ich schützen?",
      zeichen: "Schild mit Schloss",
      lektionen: ["lf4-schutzziele", "lf4-schutzbedarf"],
      werkzeuge: []
    },
    {
      id: "daten",
      titel: "Daten und Abläufe",
      frage: "Wie beschreibe ich einen Prozess?",
      zeichen: "Tabelle mit Ablaufpfeil",
      lektionen: ["lf5-ablauf", "lf5-testfall"],
      werkzeuge: ["lf3-einheiten"]
    },
    {
      id: "support",
      titel: "Service und Support",
      frage: "Wie grenze ich eine Störung ein?",
      zeichen: "Sprechblasen",
      lektionen: ["lf6-fragen", "lf3-verbindung-eingrenzen", "lf2-betriebssystem", "lf2-praxisfall"],
      werkzeuge: ["windows-werkzeugkiste"]
    }
  ];

  function werkzeug(id) {
    return (global.MODULE_TOOLS || []).find(function (tool) { return tool.id === id; }) || null;
  }

  function einstieg(id) {
    return (global.MODULE_EINSTIEG || []).find(function (entry) { return entry.id === id; }) || null;
  }

  global.KATALOG_HILFE = {
    LETZTE: LETZTE,
    felder: felder,
    lektionen: lektionen,
    offen: offen,
    findeId: findeId,
    findeSeite: findeSeite,
    findeDatei: findeDatei,
    weiterZiel: weiterZiel,
    merkeLektion: merkeLektion,
    merkeHerkunft: merkeHerkunft,
    herkunft: herkunft,
    pfad: pfad,
    themen: THEMEN,
    werkzeug: werkzeug,
    einstieg: einstieg
  };
})(typeof window !== "undefined" ? window : globalThis);
