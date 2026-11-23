/* Isolierte Oberfläche für den LF3-Prototyp. Keine Netzwerkzugriffe, kein Speicher. */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.LABOR_FLAECHE = api;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : null), function () {
  "use strict";

  var FALL_ID = "physisch";
  var SCHRITTE = [
    { id: "auftrag", label: "Auftrag" },
    { id: "untersuchen", label: "Untersuchen" },
    { id: "diagnose", label: "Diagnose" },
    { id: "beheben", label: "Beheben" },
    { id: "rueckblick", label: "Rückblick" }
  ];
  var KNOTEN = [
    { id: "mira", name: "Mira-01", rolle: "Arbeitsplatzrechner", aktionen: ["config"], pfad: false },
    { id: "kabel", name: "Patchkabel", rolle: "Netzwerkkabel", aktionen: ["link"], pfad: true },
    { id: "dose", name: "Dose D-12", rolle: "Netzwerkdose", aktionen: ["link"], pfad: true },
    { id: "strecke", name: "Gebäude", rolle: "Verkabelung", aktionen: ["link"], pfad: true },
    { id: "switch", name: "SW-EG", rolle: "Switch", aktionen: ["link", "gateway-dns"], pfad: false },
    { id: "dienst", name: "Auftragskarte", rolle: "Netzwerkdienst", aktionen: ["ping-ip", "ping-name"], pfad: false }
  ];
  var AKTION_LABEL = {
    link: "Leitung prüfen",
    config: "Einstellungen lesen",
    "ping-ip": "Per IP-Adresse prüfen",
    "ping-name": "Per Namen prüfen",
    "gateway-dns": "Gateway und DNS lesen"
  };
  var KURZ = {
    "link-mira-down": {
      knoten: ["kabel", "dose", "strecke"],
      form: "bruch",
      text: "Kein Link. An Dose D-12 ist die Leitung nicht aktiv.",
      begriff: "Linkstatus"
    },
    "link-mira-up": {
      knoten: ["kabel", "dose", "strecke"],
      form: "aktiv",
      text: "Link aktiv. Die Leitung trägt.",
      begriff: "Linkstatus"
    },
    "link-mira02-up": {
      knoten: ["switch"],
      form: "aktiv",
      text: "Mira-02 am selben Switch hat Link und erreicht den Dienst.",
      begriff: null
    },
    "config-passend": {
      knoten: ["mira"],
      form: "aktiv",
      text: "Adresse und Subnetzmaske passen zum vorgesehenen Netz. Das ist die richtige Einstellung.",
      begriff: "Subnetzmaske"
    },
    "config-falsches-netz": {
      knoten: ["mira"],
      form: "hinweis",
      text: "Die Adresse liegt nicht im vorgesehenen Netz.",
      begriff: "Subnetzmaske"
    },
    "ping-ip-ok": {
      knoten: ["dienst"],
      form: "aktiv",
      text: "Die bekannte IP-Adresse antwortet.",
      begriff: null
    },
    "ping-ip-fail": {
      knoten: ["dienst"],
      form: "hinweis",
      text: "Die bekannte IP-Adresse antwortet nicht.",
      begriff: null
    },
    "ping-name-ok": {
      knoten: ["dienst"],
      form: "aktiv",
      text: "Der Name wird aufgelöst und erreicht.",
      begriff: "DNS"
    },
    "ping-name-fail": {
      knoten: ["dienst"],
      form: "hinweis",
      text: "Der Name wird nicht erreicht. Das allein nennt die Ursache nicht.",
      begriff: "DNS"
    },
    "gateway-ok": {
      knoten: ["switch"],
      form: "aktiv",
      text: "Das Gateway ist die richtige Einstellung und antwortet.",
      begriff: "Gateway"
    },
    "gateway-fail": {
      knoten: ["switch"],
      form: "hinweis",
      text: "Das Gateway antwortet nicht. Der Eintrag selbst ist die richtige Einstellung.",
      begriff: "Gateway"
    },
    "dns-ok": {
      knoten: ["switch"],
      form: "aktiv",
      text: "Der DNS-Server ist die richtige Einstellung und antwortet.",
      begriff: "DNS"
    },
    "dns-falsch": {
      knoten: ["switch"],
      form: "hinweis",
      text: "Der DNS-Eintrag ist nicht die richtige Einstellung.",
      begriff: "DNS"
    },
    "dns-unerreichbar": {
      knoten: ["switch"],
      form: "hinweis",
      text: "Die DNS-Anfrage wird nicht beantwortet. Der Eintrag ist die richtige Einstellung.",
      begriff: "DNS"
    }
  };
  var BEGRIFFE = {
    Linkstatus: "Linkstatus heißt: ob an diesem Anschluss eine aktive Leitung erkannt wird.",
    DNS: "DNS übersetzt einen Namen wie auftrag.werkstatt-nord.test in eine IP-Adresse.",
    Gateway: "Das Gateway ist der Weg aus dem eigenen Netz hinaus.",
    Subnetzmaske: "Die Subnetzmaske sagt, welcher Teil der Adresse das Netz bezeichnet."
  };
  var URTEIL = {
    tragfaehig: "Fehler richtig erkannt und begründet",
    "ohne-untersuchung": "Die Ursache kann stimmen. Die Untersuchung reicht noch nicht.",
    "ohne-begruendung": "Ursache und Behebung passen. Die Beobachtung, die den Fehler bestätigt, fehlt.",
    "falsche-diagnose": "Das passt nicht zu den Beobachtungen.",
    "unpassende-massnahme": "Die Ursache stimmt. Die Behebung passt nicht.",
    unzureichend: "Wähle zuerst eine Ursache.",
    ungueltig: "Diese Angabe lässt sich so nicht werten.",
    aufgegeben: "Fall aufgegeben"
  };
  var HILFE_LABEL = { 1: "Kleiner Tipp", 2: "Nächster Schritt", 3: "Erklärung" };
  var LERNFRAGE = {
    id: "link-ist-nicht-adresse",
    frage: "Der Link ist aktiv, die bekannte IP-Adresse antwortet nicht. Was folgt daraus?",
    richtig: "adresse-offen",
    optionen: [
      { id: "kabel-sicher", text: "Das Kabel ist sicher defekt." },
      { id: "adresse-offen", text: "Die Leitung trägt. Die Adresse kann trotzdem falsch sein." },
      { id: "dns-immer", text: "DNS ist immer die Ursache." }
    ],
    feedback: {
      "kabel-sicher": "Der Anschluss erkennt gerade eine Verbindung. Das beweist weder einen Kabeldefekt noch ein fehlerfreies Kabel. Prüfe als Nächstes, ob die IP-Einstellungen zum Netz passen.",
      "adresse-offen": "Richtig. Linkstatus und Adresse sind zwei verschiedene Befunde. Ein aktiver Link schließt eine falsche Adresse nicht aus.",
      "dns-immer": "DNS ist eine mögliche spätere Ursache, nicht die automatische. Prüfe zuerst, ob die bekannte IP-Adresse und der Name unterschiedlich ausgehen."
    }
  };

  function starten() {
    return {
      fallId: FALL_ID,
      schritt: "auftrag",
      gewaehlt: "mira",
      aktionen: [],
      befunde: [],
      zitiert: [],
      ursache: "",
      massnahme: "",
      hilfe: 0,
      hilfeAngezeigt: 0,
      hilfeText: null,
      abgegeben: false,
      aufgegeben: false,
      geprueft: false,
      ergebnis: null,
      loesung: null,
      lernantwort: "",
      lernfeedback: ""
    };
  }

  function kopie(z) {
    return {
      fallId: z.fallId,
      schritt: z.schritt,
      gewaehlt: z.gewaehlt,
      aktionen: z.aktionen.slice(),
      befunde: z.befunde.slice(),
      zitiert: z.zitiert.slice(),
      ursache: z.ursache,
      massnahme: z.massnahme,
      hilfe: z.hilfe,
      hilfeAngezeigt: z.hilfeAngezeigt,
      hilfeText: z.hilfeText,
      abgegeben: z.abgegeben,
      aufgegeben: z.aufgegeben,
      geprueft: z.geprueft,
      ergebnis: z.ergebnis,
      loesung: z.loesung,
      lernantwort: z.lernantwort,
      lernfeedback: z.lernfeedback
    };
  }

  function knotenVon(id) {
    for (var i = 0; i < KNOTEN.length; i += 1) {
      if (KNOTEN[i].id === id) return KNOTEN[i];
    }
    return null;
  }

  function waehleKnoten(zustand, id) {
    if (!knotenVon(id) || zustand.aufgegeben) return kopie(zustand);
    var next = kopie(zustand);
    next.gewaehlt = id;
    if (next.schritt === "auftrag") next.schritt = "untersuchen";
    return next;
  }

  function untersuche(zustand, aktion, kern) {
    var next = kopie(zustand);
    if (next.aufgegeben || next.abgegeben) return next;
    if (!AKTION_LABEL[aktion]) return next;
    var obs = kern.beobachtungen(next.fallId, aktion);
    if (!obs.length) return next;
    if (next.aktionen.indexOf(aktion) === -1) next.aktionen.push(aktion);
    obs.forEach(function (ein) {
      if (next.befunde.indexOf(ein.id) === -1) next.befunde.push(ein.id);
    });
    if (next.schritt === "auftrag" || next.schritt === "rueckblick") next.schritt = "untersuchen";
    next.geprueft = false;
    next.ergebnis = null;
    return next;
  }

  function oeffne(zustand, schritt) {
    var next = kopie(zustand);
    if (next.aufgegeben) return next;
    if (schritt === "diagnose" || schritt === "beheben") {
      if (!next.aktionen.length) return next;
      next.schritt = schritt === "beheben" && next.ursache ? "beheben" : "diagnose";
      return next;
    }
    if (schritt === "rueckblick" && !(next.abgegeben || next.aufgegeben)) return next;
    if (schritt === "auftrag" || schritt === "untersuchen") {
      next.schritt = schritt;
      return next;
    }
    return next;
  }

  function waehleUrsache(zustand, id, kern) {
    var next = kopie(zustand);
    if (next.aufgegeben || next.abgegeben || !next.aktionen.length) return next;
    if (!kern.ursachen.some(function (ein) { return ein.id === id; })) return next;
    next.ursache = id;
    next.schritt = "diagnose";
    next.geprueft = false;
    next.ergebnis = null;
    return next;
  }

  function waehleMassnahme(zustand, id, kern) {
    var next = kopie(zustand);
    if (next.aufgegeben || next.abgegeben || !next.ursache) return next;
    if (!kern.massnahmen.some(function (ein) { return ein.id === id; })) return next;
    next.massnahme = id;
    next.schritt = "beheben";
    next.geprueft = false;
    next.ergebnis = null;
    return next;
  }

  function zitiere(zustand, befundId, an) {
    var next = kopie(zustand);
    if (next.aufgegeben || next.abgegeben) return next;
    if (next.befunde.indexOf(befundId) === -1) return next;
    var idx = next.zitiert.indexOf(befundId);
    if (an && idx === -1) next.zitiert.push(befundId);
    if (!an && idx !== -1) next.zitiert.splice(idx, 1);
    return next;
  }

  function pruefen(zustand, kern) {
    var next = kopie(zustand);
    if (next.aufgegeben) return next;
    next.ergebnis = kern.bewerten(next.fallId, {
      aktionen: next.aktionen,
      befunde: next.zitiert,
      ursache: next.ursache,
      massnahme: next.massnahme
    });
    next.geprueft = true;
    if (next.ergebnis && next.ergebnis.vollstaendig) {
      next.abgegeben = true;
      next.schritt = "rueckblick";
      next.loesung = kern.musterloesung(next.fallId);
    }
    return next;
  }

  function aufgeben(zustand, kern) {
    var next = kopie(zustand);
    next.aufgegeben = true;
    next.abgegeben = false;
    next.schritt = "rueckblick";
    next.loesung = kern.musterloesung(next.fallId);
    next.ergebnis = {
      ok: true,
      urteil: "aufgegeben",
      vollstaendig: false,
      erklaerung: "Du hast den Fall aufgegeben. Die Lösung steht nur deshalb hier."
    };
    return next;
  }

  function zeigeHilfe(zustand, stufe, kern) {
    var nummer = Number(stufe);
    var next = kopie(zustand);
    if (nummer !== 1 && nummer !== 2 && nummer !== 3) return next;
    if (nummer > next.hilfe + 1) return next;
    if (nummer > next.hilfe) next.hilfe = nummer;
    next.hilfeAngezeigt = nummer;
    next.hilfeText = kern.hilfe(next.fallId, nummer);
    return next;
  }

  function lernfrage(zustand, antwortId) {
    var next = kopie(zustand);
    var bekannt = LERNFRAGE.optionen.some(function (ein) { return ein.id === antwortId; });
    if (!bekannt) return next;
    next.lernantwort = antwortId;
    next.lernfeedback = LERNFRAGE.feedback[antwortId] || "";
    return next;
  }

  function loesungFrei(zustand) {
    return zustand.abgegeben === true || zustand.aufgegeben === true;
  }

  function formAm(zustand, knotenId) {
    var knoten = knotenVon(knotenId);
    if (!knoten || !knoten.pfad) return "geraet";
    var form = "unbekannt";
    zustand.befunde.forEach(function (id) {
      var kurz = KURZ[id];
      if (!kurz || kurz.knoten.indexOf(knotenId) === -1) return;
      if (kurz.form === "bruch") form = "bruch";
      else if (form !== "bruch" && kurz.form === "aktiv") form = "aktiv";
    });
    return form;
  }

  function texteAm(zustand, knotenId) {
    var aus = [];
    zustand.befunde.forEach(function (id) {
      var kurz = KURZ[id];
      if (!kurz || kurz.knoten.indexOf(knotenId) === -1) return;
      aus.push({ id: id, text: kurz.text, begriff: kurz.begriff, form: kurz.form });
    });
    return aus;
  }

  function statusWort(form) {
    if (form === "bruch") return "Kein Link";
    if (form === "aktiv") return "Link aktiv";
    if (form === "unbekannt") return "Noch nicht geprüft";
    return "";
  }

  function naechsterKnoten(id, richtung) {
    var idx = -1;
    for (var i = 0; i < KNOTEN.length; i += 1) {
      if (KNOTEN[i].id === id) idx = i;
    }
    if (idx < 0) return KNOTEN[0].id;
    var neu = idx + (richtung < 0 ? -1 : 1);
    if (neu < 0) neu = 0;
    if (neu >= KNOTEN.length) neu = KNOTEN.length - 1;
    return KNOTEN[neu].id;
  }

  return {
    FALL_ID: FALL_ID,
    SCHRITTE: SCHRITTE,
    KNOTEN: KNOTEN,
    AKTION_LABEL: AKTION_LABEL,
    KURZ: KURZ,
    BEGRIFFE: BEGRIFFE,
    URTEIL: URTEIL,
    HILFE_LABEL: HILFE_LABEL,
    LERNFRAGE: LERNFRAGE,
    starten: starten,
    knotenVon: knotenVon,
    waehleKnoten: waehleKnoten,
    untersuche: untersuche,
    oeffne: oeffne,
    waehleUrsache: waehleUrsache,
    waehleMassnahme: waehleMassnahme,
    zitiere: zitiere,
    pruefen: pruefen,
    aufgeben: aufgeben,
    zeigeHilfe: zeigeHilfe,
    lernfrage: lernfrage,
    loesungFrei: loesungFrei,
    formAm: formAm,
    texteAm: texteAm,
    statusWort: statusWort,
    naechsterKnoten: naechsterKnoten,
    simulation: true,
    netzwerkzugriff: false
  };
});
