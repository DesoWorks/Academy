/* Lernfeld 4: Praxisauftrag „Nach Leitlinie analysieren und eine freigegebene Maßnahme selbst umsetzen“.
 * Reine Daten und Bewertung. Eigener Block mit eigener Fassung. Die Übung „Passende Maßnahme wählen“, ihre Fragen,
 * Schlüssel und der Lektionsfortschritt bleiben unverändert. Keine Netzwerkzugriffe, keine Speicherung, kein Freitext.
 * Betrieb, Leitlinie, Rechnernamen und Beobachtungen sind frei erfunden. */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.LF4_LEITLINIE = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  /* Eigene Fassung dieses Blocks. Es gibt keinen gespeicherten Stand, also auch keine Umwertung alter Antworten. */
  var FASSUNG = 1;
  var SCHLUESSEL = "lf4-leitlinie";

  /* ---------- Vorliegende Sicherheitsleitlinie (frei erfundene Übungsfassung) ---------- */
  var LEITLINIE = [
    { id: "L1", text: "Eine Schutzbedarfsanalyse gilt für einen abgegrenzten Bereich. Vor Beginn werden Grenze, betrachtete Objekte und die verantwortliche Person festgehalten." },
    { id: "L2", text: "Der Schutzbedarf wird je Schutzziel in den betrieblichen Übungsstufen niedrig, mittel oder hoch eingestuft und mit einem Schadensszenario begründet. Der höchste Wert eines Ziels gilt für den ganzen Bereich." },
    { id: "L3", text: "Für personenbezogene Kundendaten ist die Vertraulichkeit mindestens hoch. Grundlage ist die Datenschutz-Grundverordnung: Art. 32 DSGVO verlangt technische und organisatorische Maßnahmen, die dem Risiko angemessen sind." },
    { id: "L4", text: "Bedrohungen werden gewichtet: Wahrscheinlichkeit gering 1 oder hoch 2, Schaden klein 1 oder schwer 3, beide Werte multipliziert. Ab 6 wird sofort gehandelt, bei 3 bis Monatsende. Bis 2 wird dokumentiert und beobachtet." },
    { id: "L5", text: "An Arbeitsplätzen mit hoher Vertraulichkeit sperrt sich der Bildschirm nach höchstens 5 Minuten ohne Eingabe und verlangt beim Fortsetzen das Kennwort. Der Bildschirm ist nicht zum Kundenbereich gerichtet. Unterlagen mit Kundendaten liegen nach Feierabend verschlossen." },
    { id: "L6", text: "Auszubildende setzen im eigenen Bereich nur Maßnahmen aus der Freigabeliste um, und erst nach Freigabe durch die ausbildende Person. Rechte, Beschaffung, Möbel und Server verantwortet die zuständige Stelle." },
    { id: "L7", text: "Jede umgesetzte Maßnahme wird dokumentiert. Ihre Wirkung wird geprüft. Ergebnis und verbleibendes Risiko gehen an die verantwortliche Person." }
  ];

  /* Freigabeliste zu L6 (Anhang A, frei erfunden). */
  var FREIGABELISTE = [
    "Bildschirmsperre am eigenen Arbeitsplatz auf den Wert aus L5 einstellen: 5 Minuten, Kennwort beim Fortsetzen.",
    "Eigene Ausdrucke mit Kundendaten im verschlossenen Ablagefach aufbewahren."
  ];

  /* ---------- Der eigene Bereich: Annahmetresen der Werkstatt ---------- */
  var BEREICH = {
    name: "Annahmetresen der Werkstatt von Nordlicht IT-Service",
    verantwortlich: "Werkstattleitung; die ausbildende Person begleitet die Analyse",
    objekte: [
      "Tresenrechner TRESEN-01, an dem du Aufträge annimmst",
      "Auftragsliste mit Kundennamen, Telefonnummern und Gerät",
      "Ablagefach für Auftragszettel unter dem Tresen"
    ]
  };

  /* Beobachtungen beim Rundgang am Tresen. Ist-Stand, frei erfunden. */
  var BEOBACHTUNGEN = [
    { id: "b1", text: "TRESEN-01 sperrt sich nach 15 Minuten ohne Eingabe. Beim Fortsetzen wird das Kennwort verlangt." },
    { id: "b2", text: "Der Bildschirm steht seitlich zum Tresen. Wartende Kunden können die Auftragsliste schräg mitlesen." },
    { id: "b3", text: "In Stoßzeiten verlässt du den Tresen mehrmals am Tag kurz, um Geräte aus der Werkstatt zu holen." },
    { id: "b4", text: "Das Ablagefach wird nach Feierabend abgeschlossen. Ein offen liegender Zettel ist seit Monaten nicht vorgekommen." },
    { id: "b5", text: "Fällt TRESEN-01 aus, nimmt der Tresen Aufträge auf einem Papierformular an und trägt sie später nach." },
    { id: "b6", text: "Eine falsch eingetragene Telefonnummer führt dazu, dass die Fertigmeldung den Kunden erst nach einer Rückfrage erreicht." }
  ];

  function o(wert, text) { return { wert: wert, text: text }; }
  var STUFEN = [o("niedrig", "niedrig"), o("mittel", "mittel"), o("hoch", "hoch")];
  var BEFUND = [o("erfuellt", "Leitlinie erfüllt"), o("abweichung", "Abweichung")];
  var WEG = [o("selbst", "Nach Freigabe selbst umsetzen (Freigabeliste)"), o("empfehlen", "Der zuständigen Stelle empfehlen")];
  var WAHRSCHEINLICH = [o("1", "gering (1)"), o("2", "hoch (2)")];
  var SCHADEN = [o("1", "klein (1)"), o("3", "schwer (3)")];

  /* Risikowert nach L4. */
  function risiko(w, s) { return Number(w) * Number(s); }
  function handlungsstufe(wert) {
    if (wert >= 6) return "sofort handeln";
    if (wert >= 3) return "bis Monatsende behandeln";
    return "dokumentieren und beobachten";
  }

  /* ---------- Schritte ---------- */
  /* Felderschritt: soll je Feld, befund je Fehlwahl mit Bezug auf Leitlinie oder Beobachtung. */
  var SCHRITTE = [
    { id: "abgrenzung", frage: "Plane die Analyse: Welchen Bereich betrachtest du, und welche Vorgaben ziehst du heran?", optionen: [
      { id: "betrieb", text: "Den ganzen Betrieb mit allen Servern, damit nichts fehlt. Vorgabe ist die Leitlinie.", richtig: false,
        erklaerung: "L1 verlangt einen abgegrenzten Bereich. Server gehören nicht zu deinem Bereich und liegen nach L6 bei der zuständigen Stelle." },
      { id: "tresen", text: "Den Annahmetresen mit TRESEN-01, der Auftragsliste und dem Ablagefach. Vorgaben sind die Leitlinie L1 bis L7 und wegen der Kundendaten die DSGVO, auf die L3 verweist.", richtig: true,
        erklaerung: "Grenze, Objekte und verantwortliche Person stehen fest (L1). Die Auftragsliste enthält personenbezogene Daten, deshalb gehört die rechtliche Vorgabe aus L3 dazu." },
      { id: "rechner", text: "Nur TRESEN-01. Gesetze spielen keine Rolle, die Leitlinie reicht.", richtig: false,
        erklaerung: "Auftragsliste und Ablagefach gehören zum Tresen. L3 verweist für Kundendaten ausdrücklich auf die DSGVO." }
    ]},
    { id: "schutzbedarf", felder: [
      { id: "v_stufe", label: "Vertraulichkeit der Auftragsliste: Stufe", optionen: STUFEN },
      { id: "v_szenario", label: "Vertraulichkeit: Schadensszenario", optionen: [
        o("taeuschung", "Wer Namen, Nummer und Gerät kennt, kann sich am Telefon als Werkstatt ausgeben und Kunden zu Zahlungen verleiten."),
        o("ausfall", "Fällt TRESEN-01 aus, verzögert sich die Annahme."),
        o("tippfehler", "Eine falsche Nummer verzögert die Fertigmeldung.")
      ]},
      { id: "i_stufe", label: "Integrität der Auftragsliste: Stufe", optionen: STUFEN },
      { id: "i_szenario", label: "Integrität: Schadensszenario", optionen: [
        o("mitlesen", "Wartende Kunden lesen fremde Namen mit."),
        o("tippfehler", "Eine falsche Nummer verzögert die Fertigmeldung bis zur Rückfrage."),
        o("ausfall", "Fällt TRESEN-01 aus, verzögert sich die Annahme.")
      ]},
      { id: "a_stufe", label: "Verfügbarkeit der Auftragsliste: Stufe", optionen: STUFEN },
      { id: "a_szenario", label: "Verfügbarkeit: Schadensszenario", optionen: [
        o("papier", "Fällt TRESEN-01 aus, läuft die Annahme auf Papier weiter. Die Aufträge werden später nachgetragen."),
        o("mitlesen", "Wartende Kunden lesen fremde Namen mit."),
        o("stillstand", "Fällt TRESEN-01 aus, steht die ganze Werkstatt für Tage still.")
      ]}
    ], soll: { v_stufe: "hoch", v_szenario: "taeuschung", i_stufe: "mittel", i_szenario: "tippfehler", a_stufe: "mittel", a_szenario: "papier" },
    befund: {
      "v_stufe:niedrig": "Vertraulichkeit: L3 setzt für Kundendaten mindestens hoch.",
      "v_stufe:mittel": "Vertraulichkeit: L3 setzt für Kundendaten mindestens hoch.",
      "v_szenario:ausfall": "Vertraulichkeit: Ein Ausfall betrifft die Verfügbarkeit, nicht die Einsicht durch Unbefugte.",
      "v_szenario:tippfehler": "Vertraulichkeit: Eine falsche Nummer betrifft die Integrität.",
      "i_stufe:niedrig": "Integrität: Die verzögerte Fertigmeldung ist eine deutliche Störung (Beobachtung 6), keine kaum spürbare.",
      "i_stufe:hoch": "Integrität: Nach einer Rückfrage ist der Fehler behoben (Beobachtung 6). Das ist mittel, nicht schwer.",
      "i_szenario:mitlesen": "Integrität: Mitlesen betrifft die Vertraulichkeit.",
      "i_szenario:ausfall": "Integrität: Ein Ausfall betrifft die Verfügbarkeit.",
      "a_stufe:niedrig": "Verfügbarkeit: Das Nachtragen vom Papier ist spürbare Mehrarbeit (Beobachtung 5).",
      "a_stufe:hoch": "Verfügbarkeit: Das Papierformular hält die Annahme am Laufen (Beobachtung 5). Die Störung ist behebbar.",
      "a_szenario:mitlesen": "Verfügbarkeit: Mitlesen betrifft die Vertraulichkeit.",
      "a_szenario:stillstand": "Verfügbarkeit: Beobachtung 5 nennt ein Papierformular. Ein tagelanger Stillstand ist nicht belegt."
    },
    ok: "Richtig. Vertraulichkeit hoch nach L3, Integrität und Verfügbarkeit mittel. Nach L2 gilt für den Tresen hohe Vertraulichkeit, also auch L5.",
    frage: "Führe die Schutzbedarfsanalyse durch: Stufe und Schadensszenario je Schutzziel der Auftragsliste." },
    { id: "risiko", felder: [
      { id: "r1_w", label: "Bedrohung 1 – Wartende lesen die Liste am verlassenen, noch nicht gesperrten Bildschirm: Wahrscheinlichkeit", optionen: WAHRSCHEINLICH },
      { id: "r1_s", label: "Bedrohung 1: Schaden", optionen: SCHADEN },
      { id: "r2_w", label: "Bedrohung 2 – Ein Auftragszettel liegt nach Feierabend offen: Wahrscheinlichkeit", optionen: WAHRSCHEINLICH },
      { id: "r2_s", label: "Bedrohung 2: Schaden", optionen: SCHADEN }
    ], soll: { r1_w: "2", r1_s: "3", r2_w: "1", r2_s: "3" },
    befund: {
      "r1_w:1": "Bedrohung 1: Du verlässt den Tresen mehrmals am Tag (Beobachtung 3), die Sperre greift erst nach 15 Minuten (Beobachtung 1). Das ist hoch.",
      "r1_s:1": "Bedrohung 1: Die Liste enthält Kundendaten mit hoher Vertraulichkeit. Der Schaden ist schwer.",
      "r2_w:2": "Bedrohung 2: Das Fach wird abgeschlossen, ein offener Zettel ist seit Monaten nicht vorgekommen (Beobachtung 4). Das ist gering.",
      "r2_s:1": "Bedrohung 2: Ein Auftragszettel enthält dieselben Kundendaten. Der Schaden ist schwer."
    },
    ok: "Richtig. Bedrohung 1: 2 × 3 = 6, nach L4 sofort handeln. Bedrohung 2: 1 × 3 = 3, bis Monatsende behandeln.",
    frage: "Gewichte zwei Bedrohungen nach der Regel aus L4." },
    { id: "abweichung", felder: [
      { id: "sperre_befund", label: "Sperrzeit von TRESEN-01 gegen L5", optionen: BEFUND },
      { id: "sperre_weg", label: "Sperrzeit: Weg", optionen: WEG },
      { id: "blick_befund", label: "Ausrichtung des Bildschirms gegen L5", optionen: BEFUND },
      { id: "blick_weg", label: "Ausrichtung: Weg", optionen: WEG },
      { id: "fach_befund", label: "Ablagefach nach Feierabend gegen L5", optionen: BEFUND }
    ], soll: { sperre_befund: "abweichung", sperre_weg: "selbst", blick_befund: "abweichung", blick_weg: "empfehlen", fach_befund: "erfuellt" },
    befund: {
      "sperre_befund:erfuellt": "Sperrzeit: 15 Minuten (Beobachtung 1) liegen über den 5 Minuten aus L5.",
      "sperre_weg:empfehlen": "Sperrzeit: Die Einstellung am eigenen Arbeitsplatz steht auf der Freigabeliste. Nach Freigabe setzt du sie selbst um.",
      "blick_befund:erfuellt": "Ausrichtung: Kunden können schräg mitlesen (Beobachtung 2). L5 verlangt einen Bildschirm, der nicht zum Kundenbereich zeigt.",
      "blick_weg:selbst": "Ausrichtung: Möbel und Beschaffung eines Sichtschutzes liegen nach L6 bei der zuständigen Stelle. Das steht nicht auf der Freigabeliste.",
      "fach_befund:abweichung": "Ablagefach: Es wird nach Feierabend abgeschlossen (Beobachtung 4). Das erfüllt L5."
    },
    ok: "Richtig. Zwei Abweichungen: Die Sperrzeit setzt du nach Freigabe selbst um, die Ausrichtung empfiehlst du der Werkstattleitung. Das Ablagefach erfüllt L5.",
    frage: "Gleiche den Ist-Stand mit der Leitlinie ab und bewerte jede Abweichung: Wer behebt sie?" },
    { id: "empfehlung", frage: "Welche Empfehlung legst du der ausbildenden Person vor?", optionen: [
      { id: "sammeln", text: "Beide Abweichungen bis Monatsende sammeln und dann zusammen besprechen.", richtig: false,
        erklaerung: "Bedrohung 1 hat den Wert 6. Nach L4 wird sofort gehandelt." },
      { id: "umbauen", text: "Ich setze die Sperrzeit sofort selbst um und drehe heute auch den Tresen, damit beides erledigt ist.", richtig: false,
        erklaerung: "Ohne Freigabe setzt du nach L6 nichts um. Der Tresen ist Möbel und liegt bei der zuständigen Stelle." },
      { id: "freigabe", text: "Sofort: Sperrzeit an TRESEN-01 nach Freigabeliste auf 5 Minuten mit Kennwort, ich setze sie nach Freigabe selbst um. An die Werkstattleitung: Bildschirm drehen oder Sichtschutz beschaffen. Bis dahin sperre ich beim Verlassen selbst.", richtig: true,
        erklaerung: "Die Empfehlung folgt der Dringlichkeit aus L4 und den Zuständigkeiten aus L6. Sie nennt eine Übergangsregel für die offene Abweichung." }
    ]},
    { id: "umsetzung", braucht: "abweichung", felder: [
      { id: "sperre_min", label: "Bildschirmsperre nach", optionen: [o("1", "1 Minute"), o("5", "5 Minuten"), o("10", "10 Minuten"), o("15", "15 Minuten")] },
      { id: "kennwort", label: "Beim Fortsetzen", optionen: [o("ja", "Kennwort verlangen"), o("nein", "ohne Kennwort fortsetzen")] },
      { id: "geltung", label: "Gilt für", optionen: [o("tresen", "nur TRESEN-01, deinen Arbeitsplatz"), o("alle", "alle Rechner der Werkstatt über die Verwaltungskonsole")] }
    ], soll: { sperre_min: "5", kennwort: "ja", geltung: "tresen" },
    befund: {
      "sperre_min:1": "Sperre: 1 Minute hält L5 ein, ist aber nicht freigegeben. Freigegeben sind 5 Minuten. Eine strengere Einstellung stört die Annahme und braucht eine eigene Freigabe.",
      "sperre_min:10": "Sperre: 10 Minuten liegen über dem Höchstwert aus L5.",
      "sperre_min:15": "Sperre: 15 Minuten sind der alte Stand. Die Abweichung bliebe bestehen.",
      "kennwort:nein": "Fortsetzen: Eine Sperre ohne Kennwort hält niemanden ab. L5 verlangt das Kennwort.",
      "geltung:alle": "Geltung: Andere Rechner liegen außerhalb deines Bereichs. Die Freigabe gilt nur für deinen Arbeitsplatz (L6)."
    },
    ok: "Umgesetzt. TRESEN-01 sperrt nach 5 Minuten ohne Eingabe und verlangt beim Fortsetzen das Kennwort. Nur dein Arbeitsplatz ist geändert.",
    frage: "Die ausbildende Person gibt frei: „Sperrzeit an TRESEN-01 nach Freigabeliste.“ Stelle die Übungseinstellung selbst ein." },
    { id: "wirkung", braucht: "umsetzung", protokoll: true, frage: "Prüfe die Wirkung mit dem Testprotokoll. Wie bewertest du sie?", optionen: [
      { id: "geloest", text: "Vollständig gelöst. Am Tresen kann niemand mehr etwas mitlesen.", richtig: false,
        erklaerung: "In den ersten 5 Minuten bleibt die Liste lesbar, und der Bildschirm steht weiter seitlich. Ein Restrisiko bleibt." },
      { id: "wirksam", text: "Wirksam für L5: Nach 5 Minuten ist gesperrt, Fortsetzen nur mit Kennwort. Restrisiko: In den ersten 5 Minuten bleibt die Liste lesbar, die Ausrichtung ist offen. Beim Verlassen sperre ich weiter selbst mit Windows-Taste und L.", richtig: true,
        erklaerung: "Der Messpunkt nach 5 Minuten zeigt, dass die Sperre spätestens zur Höchstfrist greift. Die Bewertung benennt auch das Restrisiko." },
      { id: "ungeprueft", text: "Eine Einstellung muss man nicht testen. Was eingestellt ist, wirkt.", richtig: false,
        erklaerung: "L7 verlangt eine Wirkungsprüfung. Eine Einstellung kann an der falschen Stelle gesetzt oder überschrieben worden sein." }
    ]},
    { id: "dokumentation", braucht: "umsetzung", frage: "Dokumentiere und melde: Welche Nachricht geht an die ausbildende Person?", optionen: [
      { id: "kurz", text: "„Erledigt.“", richtig: false,
        erklaerung: "L7 verlangt Dokumentation, Prüfergebnis und Restrisiko. „Erledigt“ lässt alles offen." },
      { id: "vollstaendig", text: "„TRESEN-01: Sperre heute von 15 auf 5 Minuten mit Kennwort umgestellt, wie freigegeben. Test: nach 4 Minuten offen, nach 5 und 6 Minuten gesperrt mit Kennwortabfrage. Restrisiko: erste 5 Minuten. Offen: Ausrichtung, Empfehlung an die Werkstattleitung. Bis dahin sperre ich beim Verlassen selbst.“", richtig: true,
        erklaerung: "Die Meldung nennt Änderung, Freigabe, Prüfergebnis, Restrisiko und den offenen Punkt. Sie enthält kein Kennwort." },
      { id: "kennwort", text: "„Sperre umgestellt. Zum Testen habe ich das Kennwort von TRESEN-01 hier notiert, damit du es nachprüfen kannst.“", richtig: false,
        erklaerung: "Kennwörter gehören nie in eine Meldung. Die Prüfung belegst du mit dem Testergebnis, nicht mit Zugangsdaten." }
    ]},
    { id: "reflexion", braucht: "umsetzung", frage: "Rückblick auf deinen Ablauf und deine Verantwortung: Welche Aussage trifft zu?", optionen: [
      { id: "abgegeben", text: "Für die Wirkung ist die ausbildende Person verantwortlich, weil sie freigegeben hat.", richtig: false,
        erklaerung: "Die Freigabe erlaubt die Umsetzung. Für eine korrekte Umsetzung und die Prüfung bleibst du verantwortlich (L7)." },
      { id: "verantwortung", text: "Ich habe nur den abgegrenzten Tresen bewertet, die Stufen mit Leitlinie und DSGVO begründet und nur die freigegebene Maßnahme umgesetzt. Ich verantworte, dass sie wirkt und die offene Empfehlung gemeldet bleibt. Nächstes Mal lese ich die Freigabeliste schon bei der Planung.", richtig: true,
        erklaerung: "Der Rückblick trennt eigene Verantwortung von der Zuständigkeit anderer und leitet eine Verbesserung für den nächsten Ablauf ab." },
      { id: "alle", text: "Ich hätte gleich alle Rechner der Werkstatt umstellen sollen. Das wäre effizienter gewesen.", richtig: false,
        erklaerung: "Andere Rechner liegen außerhalb deines Bereichs und deiner Freigabe (L6). Effizienz ersetzt keine Befugnis." }
    ]}
  ];

  function findeSchritt(id) { return SCHRITTE.filter(function (s) { return s.id === id; })[0] || null; }

  /* Prüft einen Felderschritt. Nur angebotene Werte zählen. */
  function pruefeFelder(schrittId, werte) {
    var schritt = findeSchritt(schrittId);
    if (!schritt || !schritt.felder) return null;
    werte = werte || {};
    var vollstaendig = schritt.felder.every(function (f) {
      return f.optionen.some(function (x) { return x.wert === werte[f.id]; });
    });
    if (!vollstaendig) return { gueltig: false, befunde: ["unvollstaendig"], text: "Nicht richtig. Wähle für jedes Feld einen der angebotenen Werte." };
    var befunde = schritt.felder.filter(function (f) { return werte[f.id] !== schritt.soll[f.id]; })
      .map(function (f) { return f.id + ":" + werte[f.id]; });
    if (befunde.length) {
      return { gueltig: false, befunde: befunde,
        text: "Nicht richtig. " + befunde.map(function (b) { return schritt.befund[b]; }).join(" ") + " Passe die Auswahl an und prüfe erneut." };
    }
    return { gueltig: true, befunde: [], text: schritt.ok };
  }

  /* Voraussetzung eines Schritts: ein gültig geprüfter früherer Felderschritt. */
  function frei(schritt, kontext) {
    if (!schritt.braucht) return true;
    var werte = kontext && kontext[schritt.braucht];
    var r = pruefeFelder(schritt.braucht, werte);
    return !!(r && r.gueltig);
  }

  /* Bewertet einen Auswahlschritt. kontext enthält die gültigen Werte der Felderschritte. */
  function bewerte(schrittId, optionId, kontext) {
    var schritt = findeSchritt(schrittId);
    if (!schritt) return null;
    if (!schritt.optionen) return { richtig: false, text: "Diese Stufe wird über die eigene Auswahl geprüft." };
    if (!frei(schritt, kontext)) {
      return { richtig: false, gesperrt: true, text: "Erst die Maßnahme gültig umsetzen. Danach prüfst, dokumentierst und reflektierst du." };
    }
    var option = schritt.optionen.filter(function (x) { return x.id === optionId; })[0];
    if (!option) return { richtig: false, text: "Wähle eine Antwort." };
    return { richtig: option.richtig, text: (option.richtig ? "Richtig. " : "Nicht richtig. ") + option.erklaerung };
  }

  /* Simulierter Wirkungstest an TRESEN-01 mit der eigenen Einstellung. Drei Messpunkte: 4, 5 und 6 Minuten ohne Eingabe. */
  function wirkungsTest(einstellung) {
    einstellung = einstellung || {};
    var grenze = Number(einstellung.sperre_min);
    var kennwort = einstellung.kennwort === "ja";
    var zeilen = [4, 5, 6].map(function (minuten) {
      var gesperrt = grenze > 0 && minuten >= grenze;
      return "Test: " + minuten + " Minuten ohne Eingabe – Bildschirm " +
        (gesperrt ? "gesperrt, Fortsetzen " + (kennwort ? "nur mit Kennwort" : "ohne Kennwort") : "offen, Liste lesbar") + ".";
    });
    var wirksam = grenze > 0 && grenze <= 5 && kennwort;
    return { zeilen: zeilen, wirksam: wirksam };
  }

  function textZu(schritt, feldId, wert) {
    var feld = schritt.felder.filter(function (f) { return f.id === feldId; })[0];
    var opt = feld && feld.optionen.filter(function (x) { return x.wert === wert; })[0];
    return opt ? opt.text : "";
  }

  /* Dokumentation der Analyse aus den eigenen, gültig geprüften Werten. Ohne gültige Werte: null. */
  function dokumentation(kontext) {
    kontext = kontext || {};
    var ids = ["schutzbedarf", "risiko", "abweichung", "umsetzung"];
    var alleGueltig = ids.every(function (id) { var r = pruefeFelder(id, kontext[id]); return r && r.gueltig; });
    if (!alleGueltig) return null;
    var sb = findeSchritt("schutzbedarf"), rk = kontext.risiko, um = kontext.umsetzung;
    var r1 = risiko(rk.r1_w, rk.r1_s), r2 = risiko(rk.r2_w, rk.r2_s);
    var test = wirkungsTest(um);
    return [
      "Bereich: " + BEREICH.name + ". Objekte: TRESEN-01, Auftragsliste, Ablagefach. Verantwortlich: " + BEREICH.verantwortlich + ".",
      "Vorgaben: Sicherheitsleitlinie L1 bis L7, Art. 32 DSGVO über L3.",
      "Schutzbedarf Auftragsliste: Vertraulichkeit " + kontext.schutzbedarf.v_stufe + " (" + textZu(sb, "v_szenario", kontext.schutzbedarf.v_szenario) + ") · Integrität " +
        kontext.schutzbedarf.i_stufe + " · Verfügbarkeit " + kontext.schutzbedarf.a_stufe + ".",
      "Bedrohung 1: " + rk.r1_w + " × " + rk.r1_s + " = " + r1 + ", " + handlungsstufe(r1) + ". Bedrohung 2: " + rk.r2_w + " × " + rk.r2_s + " = " + r2 + ", " + handlungsstufe(r2) + ".",
      "Abweichungen: Sperrzeit 15 statt höchstens 5 Minuten, selbst umgesetzt nach Freigabe. Ausrichtung des Bildschirms, an die Werkstattleitung empfohlen. Ablagefach erfüllt L5.",
      "Umsetzung: Sperre nach " + um.sperre_min + " Minuten, Kennwort beim Fortsetzen, nur TRESEN-01.",
      "Wirkung: " + test.zeilen.join(" ") + " Ergebnis: " + (test.wirksam ? "wirksam für L5" : "nicht wirksam") + ".",
      "Offen: Ausrichtung des Bildschirms. Restrisiko in den ersten 5 Minuten, Übergangsregel: beim Verlassen selbst sperren."
    ];
  }

  return {
    FASSUNG: FASSUNG, SCHLUESSEL: SCHLUESSEL, LEITLINIE: LEITLINIE, FREIGABELISTE: FREIGABELISTE, BEREICH: BEREICH,
    BEOBACHTUNGEN: BEOBACHTUNGEN, SCHRITTE: SCHRITTE, findeSchritt: findeSchritt, pruefeFelder: pruefeFelder, frei: frei,
    bewerte: bewerte, risiko: risiko, handlungsstufe: handlungsstufe, wirkungsTest: wirkungsTest, dokumentation: dokumentation
  };
});
