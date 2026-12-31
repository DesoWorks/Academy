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

  // Das Modul kennt seine Lektionsstruktur. Die Shell erhält nur v2-Daten, keinen DOM-Zugriff.
  function lernkontext() {
    var doc = global.document;
    var row = findeDatei(global.location.pathname.replace(/^\//, ""));
    if (!row || row.lesson.typ !== "lektion" || row.lesson.status !== "verfuegbar" ||
        row.lesson.page !== doc.body.getAttribute("data-page")) return;
    var haupt = doc.querySelector("main");
    if (!haupt) return;
    var letzter = "";
    var frage = null;

    function kurz(wert, max) {
      return String(wert || "").replace(/\s+/g, " ").trim().slice(0, max);
    }
    function lesen(knoten, max) {
      if (!knoten || knoten.closest("[hidden], [aria-hidden=true], [aria-live], .result, [contenteditable]") ||
          knoten.querySelector("[hidden], [aria-hidden=true], [aria-live], input, select, textarea, button, [contenteditable], script, style")) return "";
      return kurz(knoten.textContent, max);
    }
    function anbieten() {
      var teil = haupt.querySelector(":scope > section.abschnitt:not([hidden])");
      var ueben = teil && teil.id === "exercise";
      var angebot = {
        version: "v2", modul: global.location.hostname, seitenId: row.lesson.id,
        modus: ueben ? "ueben" : "lernen", lernfeld: kurz(row.field.id, 120),
        lektion: kurz(row.lesson.titel, 120)
      };
      var ziel = kurz(row.lesson.beschreibung, 120);
      if (ziel) angebot.lernziel = ziel;
      var titel = teil && lesen(teil.querySelector(":scope > h2"), 120);
      if (titel) angebot.abschnitt = titel;
      if (ueben) {
        // Nur der angeklickte Aufgabenstamm, keine Antworten, Auswertung oder Eingaben.
        var hinweis = lesen(teil.querySelector(":scope > p:first-of-type"), 240);
        if (hinweis) angebot.uebungshinweis = hinweis;
        var stamm = frage && teil.contains(frage) && lesen(frage.querySelector(":scope > legend"), 400);
        if (stamm) angebot.ausschnitt = stamm;
      } else {
        frage = null;
        if (teil && ["start", "case", "finish"].includes(teil.id)) {
          var texte = Array.from(teil.querySelectorAll(":scope > p:not([id]), :scope > #theory > p, :scope > ul > li"))
            .map(function (node) { return lesen(node, 400); }).filter(Boolean);
          if (texte.length) angebot.ausschnitt = kurz(texte.join(" "), 400);
          var beispiele = Array.from(teil.querySelectorAll(":scope > .steps > article > p, :scope > .beispiel > p, :scope > .dora > li"))
            .map(function (node) { return lesen(node, 160); }).filter(Boolean).slice(0, 2);
          if (beispiele.length) angebot.beispiele = beispiele;
        }
      }
      var stand = JSON.stringify(angebot);
      if (stand === letzter) return;
      letzter = stand;
      global.parent.postMessage({ typ: "academy-modulvertrag", vertrag: angebot }, "academy://app");
    }
    haupt.addEventListener("focusin", function (event) {
      var feld = event.target.closest("#exercise #questions > fieldset");
      if (feld && feld !== frage) { frage = feld; anbieten(); }
    });
    var wechsel = new global.MutationObserver(anbieten);
    wechsel.observe(haupt, { subtree: true, attributes: true, attributeFilter: ["hidden"], childList: true });
    global.addEventListener("pageshow", function () { letzter = ""; anbieten(); });
    anbieten();
  }
  if (global.location && global.location.protocol === "academy:" && global.parent && global.parent !== global && global.document) {
    if (global.document.readyState === "loading") global.document.addEventListener("DOMContentLoaded", lernkontext, { once: true });
    else lernkontext();
  }
})(typeof window !== "undefined" ? window : globalThis);
