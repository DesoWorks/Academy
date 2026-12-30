/* Lernfeld 3: Planungsauftrag „Vom Kundengespräch zum Integrationskonzept“. Reine Daten und Bewertung.
 * Eigener Block mit eigener Fassung. Der Praxisauftrag „Arbeitsplatz anbinden“ und die Lernzielkontrolle bleiben unverändert.
 * Keine Netzwerkzugriffe, keine Speicherung, kein Freitext. Fall, Firmen, Preise und Messwerte sind frei erfunden. */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.LF3_KONZEPT = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  /* Eigene Fassung dieses Blocks. Es gibt keinen gespeicherten Stand, also auch keine Umwertung alter Antworten. */
  var FASSUNG = 1;
  var SCHLUESSEL = "lf3-integrationskonzept";

  /* ---------- Kundengespräch (frei erfunden) ---------- */
  var GESPRAECH = [
    { id: "g1", text: "Ab März sitzen zwei technische Zeichner in Raum 3. Sie öffnen täglich große Projektdateien, oft mehrere Gigabyte, direkt vom Dateiserver im Büro-Segment.", art: "muss" },
    { id: "g2", text: "Die Rechner laufen an rund 220 Arbeitstagen etwa 8 Stunden. Nachts und am Wochenende sind sie ausgeschaltet.", art: "rahmen" },
    { id: "g3", text: "Besucher sollen in Raum 3 ins Internet kommen, aber keinen Zugang zum Büro-Segment mit unseren Projektdaten erhalten.", art: "muss" },
    { id: "g4", text: "Über vier Jahre sollen die Rechner so wenig wie möglich kosten, Anschaffung und Strom zusammen. Liegt der Unterschied unter 50 Euro je Gerät, nehmen wir die Variante mit dem geringeren Energiebedarf.", art: "muss" },
    { id: "g5", text: "Schön wäre es, wenn die Geräte weiß sind.", art: "wunsch" },
    { id: "g6", text: "Mein Neffe meint, wir sollten gleich alles auf Glasfaser umstellen.", art: "keine" },
    { id: "g7", text: "In Raum 3 gibt es zwei freie LAN-Dosen. Laut Patchliste sind sie dem Büro-Segment zugeordnet, am Etagenswitch sind Ports frei.", art: "rahmen" }
  ];
  var ARTEN = [
    { wert: "rahmen", text: "Rahmenbedingung oder Bestand" },
    { wert: "muss", text: "Muss-Anforderung" },
    { wert: "keine", text: "Lösungsvorschlag ohne belegten Bedarf" },
    { wert: "wunsch", text: "Wunsch ohne Einfluss auf die Technik" }
  ];
  var ART_TEXT = {
    muss: "Muss-Anforderung", rahmen: "Rahmenbedingung oder Bestand",
    wunsch: "Wunsch ohne Einfluss auf die Technik", keine: "Lösungsvorschlag ohne belegten Bedarf"
  };

  var BESTAND = [
    "Büro-Segment 10.40.8.0/24 mit DHCP. Dateiserver im Büro-Segment.",
    "Firmen-WLAN FIRMA-INTERN im Büro-Segment, in Raum 3 schwach. Gast-WLAN in Raum 3 gut empfangbar, nur Internetzugang.",
    "Etagenswitch im Technikraum, verwaltet, freie Ports im Büro-Segment."
  ];

  /* Prüft die Zuordnung der Gesprächsaussagen. Nur angebotene Werte. */
  function pruefeAnforderungen(werte) {
    werte = werte || {};
    var erlaubt = ARTEN.map(function (a) { return a.wert; });
    var vollstaendig = GESPRAECH.every(function (g) { return erlaubt.indexOf(werte[g.id]) !== -1; });
    if (!vollstaendig) return { gueltig: false, abweichend: ["unvollstaendig"], text: "Nicht richtig. Ordne jede Aussage einer der angebotenen Arten zu." };
    var abweichend = GESPRAECH.filter(function (g) { return werte[g.id] !== g.art; }).map(function (g) { return g.id; });
    if (abweichend.length) {
      return { gueltig: false, abweichend: abweichend,
        text: "Nicht richtig. Noch nicht passend zugeordnet: Aussage " + abweichend.map(function (id) { return id.slice(1); }).join(", ") +
          ". Frage dich je Aussage: Muss die Lösung das leisten, setzt es nur einen Rahmen, oder ist es ein Wunsch bzw. ein Vorschlag ohne Bedarf?" };
    }
    return { gueltig: true, abweichend: [], text: "Richtig. Muss-Anforderungen sind Aussage 1, 3 und 4. Rahmen sind Betriebszeit und vorhandene Dosen. Farbe und Glasfaser entscheiden die Technik nicht." };
  }

  /* ---------- Integrationskonzept ---------- */
  var KONZEPT_FELDER = [
    { id: "zugang", label: "Anbindung der zwei Zeichner-Arbeitsplätze", optionen: [
      { wert: "wlan", text: "Firmen-WLAN FIRMA-INTERN" },
      { wert: "lan", text: "Die zwei freien LAN-Dosen in Raum 3 im Büro-Segment" },
      { wert: "gast", text: "Gast-WLAN" }
    ]},
    { id: "netz", label: "Netzkomponente", optionen: [
      { wert: "repeater", text: "Neuer WLAN-Repeater in Raum 3" },
      { wert: "minischalter", text: "Zusätzlicher kleiner Switch unter dem Schreibtisch" },
      { wert: "etage", text: "Vorhandener Etagenswitch, freie Ports im Büro-Segment" }
    ]},
    { id: "vergabe", label: "Adressvergabe der Arbeitsplätze", optionen: [
      { wert: "statisch", text: "Selbst gewählte statische Adressen" },
      { wert: "dhcp", text: "DHCP im Büro-Segment" }
    ]},
    { id: "gaeste", label: "Zugang für Besucher", optionen: [
      { wert: "dose", text: "Eine freie LAN-Dose in Raum 3" },
      { wert: "intern", text: "Firmen-WLAN mit weitergegebenem Kennwort" },
      { wert: "gast", text: "Vorhandenes Gast-WLAN" }
    ]}
  ];
  var KONZEPT_SOLL = { zugang: "lan", netz: "etage", vergabe: "dhcp", gaeste: "gast" };
  /* Jede Abweichung mit Bezug auf Gespräch oder Bestand. */
  var KONZEPT_BEFUND = {
    "zugang:wlan": "Anbindung: Für mehrere Gigabyte am Tag (Aussage 1) ist das in Raum 3 schwache WLAN keine tragfähige Wahl, zwei Dosen sind vorhanden (Aussage 7).",
    "zugang:gast": "Anbindung: Das Gast-WLAN führt nicht ins Büro-Segment, der Dateiserver ist so nicht erreichbar (Aussage 1).",
    "netz:repeater": "Netzkomponente: Ein Repeater verbessert keine Kabelanbindung und kostet zusätzlich Strom.",
    "netz:minischalter": "Netzkomponente: Zwei Dosen für zwei Geräte reichen. Ein zusätzliches Gerät ist ungeplant und braucht Strom.",
    "vergabe:statisch": "Adressvergabe: Das Büro-Segment vergibt per DHCP. Ohne Zuweisung keine statische Adresse.",
    "gaeste:dose": "Besucher: Über die LAN-Dose gelangen Besucher ins Büro-Segment. Das verletzt die geforderte Netztrennung (Aussage 3). Ob sie Projektdateien lesen dürfen, hängt von den Zugriffsrechten ab.",
    "gaeste:intern": "Besucher: Das Firmen-WLAN gibt Besuchern Zugang zum Büro-Segment. Das verletzt die geforderte Netztrennung (Aussage 3). Ein erreichbarer Dateiserver allein bedeutet noch kein Leserecht für Projektdateien."
  };

  function pruefeKonzept(werte) {
    werte = werte || {};
    var vollstaendig = KONZEPT_FELDER.every(function (f) {
      return f.optionen.some(function (o) { return o.wert === werte[f.id]; });
    });
    if (!vollstaendig) return { gueltig: false, befunde: ["unvollstaendig"], text: "Nicht richtig. Wähle für jedes Feld einen der angebotenen Werte." };
    var befunde = KONZEPT_FELDER.filter(function (f) { return werte[f.id] !== KONZEPT_SOLL[f.id]; })
      .map(function (f) { return f.id + ":" + werte[f.id]; });
    if (befunde.length) {
      return { gueltig: false, befunde: befunde,
        text: "Nicht richtig. " + befunde.map(function (b) { return KONZEPT_BEFUND[b]; }).join(" ") + " Passe das Konzept an und prüfe erneut." };
    }
    return { gueltig: true, befunde: [], text: "Richtig. Kabel über die vorhandenen Dosen und den Etagenswitch, DHCP wie im Segment, Besucher getrennt im Gast-WLAN. Offen ist noch die Wahl der Rechner." };
  }

  /* ---------- Abwägung zweier Rechnervarianten ---------- */
  /* Mittlere Leistungsaufnahme laut fiktivem Datenblatt. Beide erfüllen die Anforderung an CAD-Arbeitsplätze. */
  var VARIANTEN = {
    a: { id: "a", name: "Variante A · Tower-Workstation", anschaffung: 1450, watt: 120 },
    b: { id: "b", name: "Variante B · Kompakt-Workstation", anschaffung: 1600, watt: 65 }
  };
  var RAHMEN = { tage: 220, stundenProTag: 8, jahre: 4, euroProKwh: 0.30, grenzeEuro: 50 };

  function runde2(x) { return Math.round(x * 100) / 100; }
  /* kWh je Gerät und Jahr bei der genannten Betriebszeit. */
  function kwhJahr(v, r) { return runde2(v.watt / 1000 * r.tage * r.stundenProTag); }
  /* Anschaffung plus Strom über die Nutzungsdauer, je Gerät. */
  function gesamtkosten(v, r) { return runde2(v.anschaffung + kwhJahr(v, r) * r.euroProKwh * r.jahre); }
  /* Regel der Kundin aus Aussage 4. */
  function entscheide(r) {
    var ka = gesamtkosten(VARIANTEN.a, r), kb = gesamtkosten(VARIANTEN.b, r);
    var differenz = runde2(Math.abs(ka - kb));
    if (differenz < r.grenzeEuro) return kwhJahr(VARIANTEN.a, r) <= kwhJahr(VARIANTEN.b, r) ? "a" : "b";
    return ka <= kb ? "a" : "b";
  }
  function euro(x) { return x.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €"; }

  function variantenZeilen() {
    return [VARIANTEN.a, VARIANTEN.b].map(function (v) {
      return v.name + ": Anschaffung " + euro(v.anschaffung) + " je Gerät, mittlere Leistungsaufnahme im Betrieb " + v.watt + " W";
    }).concat(["Strompreis laut Vertrag der Kundin: 0,30 € je kWh. Nutzungsdauer: 4 Jahre. Betriebszeit siehe Aussage 2."]);
  }

  function o(id, text, richtig, erklaerung, zusatz) {
    var opt = { id: id, text: text, richtig: richtig, erklaerung: erklaerung };
    if (zusatz) Object.keys(zusatz).forEach(function (k) { opt[k] = zusatz[k]; });
    return opt;
  }

  var SCHRITTE = [
    { id: "anforderungen", art: "anforderungen", frage: "Lies das Gespräch. Ordne jede Aussage ein: Was muss die Lösung leisten, was ist Rahmen, was ist Wunsch oder Vorschlag?" },
    { id: "konzept", art: "konzept", frage: "Skizziere das Integrationskonzept. Wähle je Feld die Komponente, die zu den Anforderungen und zum Bestand passt." },
    { id: "kosten", nachKonzept: true, rechnung: true, frage: "Rechne beide Varianten je Gerät über vier Jahre: Anschaffung plus Strom bei der Betriebszeit aus Aussage 2. Welche Werte stimmen?", optionen: [
      o("ohnestrom", "A 1.450,00 € und B 1.600,00 €.", false, "Das ist nur die Anschaffung. Aussage 4 verlangt Anschaffung und Strom zusammen.", { kosten: { a: 1450, b: 1600 } }),
      o("dauer", "A 2.711,44 € und B 2.283,28 €.", false, "Hier laufen die Rechner rund um die Uhr. Laut Aussage 2 laufen sie 220 Tage zu 8 Stunden.", { kosten: { a: 2711.44, b: 2283.28 } }),
      o("richtig", "A 1.703,44 € und B 1.737,28 €.", true, "A: 0,12 kW × 1.760 h = 211,2 kWh im Jahr, 63,36 € Strom, über vier Jahre 253,44 €. B: 114,4 kWh, 34,32 € im Jahr, über vier Jahre 137,28 €.", { kosten: { a: 1703.44, b: 1737.28 } })
    ]},
    { id: "entscheidung", nachKonzept: true, frage: "Welche Variante empfiehlst du nach der Regel der Kundin?", optionen: [
      o("anschaffung", "Variante A, weil sie in der Anschaffung 150 € je Gerät günstiger ist.", false, "Aussage 4 zählt Anschaffung und Strom über vier Jahre und nennt eine Grenze von 50 €.", { wahl: "a" }),
      o("regel", "Variante B. A ist über vier Jahre nur 33,84 € je Gerät günstiger. Das liegt unter 50 €, also zählt der Energiebedarf: B braucht rund 97 kWh je Gerät und Jahr weniger.", true, "Die Empfehlung folgt der Regel der Kundin und nennt beide Zahlen, die sie trägt.", { wahl: "b" }),
      o("immer", "Variante B, weil die sparsamere Variante immer die bessere ist.", false, "Die Wahl stimmt, die Begründung nicht. Wäre A um mehr als 50 € günstiger, würde die Kundin A nehmen.", { wahl: "b", regelBegruendet: false })
    ]},
    { id: "rueckblick", nachKonzept: true, frage: "Rückblick: Was trägt dein Konzept, und was trägt es nicht?", optionen: [
      o("alles", "Es ist für alle Zukunft die beste Lösung, weil es berechnet wurde.", false, "Eine Rechnung gilt nur für ihre Annahmen. Ändern sich Betriebszeit oder Strompreis, muss neu gerechnet werden."),
      o("glasfaser", "Getragen ist alles, nur die Glasfaser aus Aussage 6 fehlt noch.", false, "Für Glasfaser gibt es im Gespräch keinen Bedarf. Sie gehört nicht ins Konzept."),
      o("ehrlich", "Getragen: Kabel für große Dateien über vorhandene Dosen, Besucher getrennt im Gast-WLAN, Variante B nach der Kostenregel. Nicht getragen: Die Zahlen beruhen auf Datenblattwerten, 8 Stunden Betrieb und dem heutigen Strompreis. Ändert sich das, wird neu gerechnet. Die Farbe hat die Wahl nicht entschieden.", true, "Der Rückblick trennt, was belegt ist, von den Annahmen, an denen die Wahl hängt.")
    ]}
  ];

  function findeSchritt(id) { return SCHRITTE.filter(function (s) { return s.id === id; })[0] || null; }

  /* Bewertet einen Auswahlschritt. kontext.konzept sind die eigenen Konzeptwerte. */
  function bewerte(schrittId, optionId, kontext) {
    var schritt = findeSchritt(schrittId);
    if (!schritt) return null;
    if (!schritt.optionen) return { richtig: false, text: "Diese Stufe wird über die eigene Zuordnung geprüft." };
    if (schritt.nachKonzept && !(kontext && kontext.konzept && pruefeKonzept(kontext.konzept).gueltig)) {
      return { richtig: false, gesperrt: true, text: "Erst das Konzept gültig skizzieren. Danach werden die Varianten abgewogen." };
    }
    var option = schritt.optionen.filter(function (x) { return x.id === optionId; })[0];
    if (!option) return { richtig: false, text: "Wähle eine Antwort." };
    var richtig = option.richtig;
    if (schritt.rechnung && option.kosten) {
      richtig = option.kosten.a === gesamtkosten(VARIANTEN.a, RAHMEN) && option.kosten.b === gesamtkosten(VARIANTEN.b, RAHMEN);
    } else if (option.wahl) {
      richtig = option.wahl === entscheide(RAHMEN) && option.regelBegruendet !== false;
    }
    return { richtig: richtig, text: (richtig ? "Richtig. " : "Nicht richtig. ") + option.erklaerung };
  }

  return {
    FASSUNG: FASSUNG, SCHLUESSEL: SCHLUESSEL, GESPRAECH: GESPRAECH, ARTEN: ARTEN, ART_TEXT: ART_TEXT, BESTAND: BESTAND,
    KONZEPT_FELDER: KONZEPT_FELDER, KONZEPT_SOLL: KONZEPT_SOLL, VARIANTEN: VARIANTEN, RAHMEN: RAHMEN, SCHRITTE: SCHRITTE,
    pruefeAnforderungen: pruefeAnforderungen, pruefeKonzept: pruefeKonzept, kwhJahr: kwhJahr, gesamtkosten: gesamtkosten,
    entscheide: entscheide, variantenZeilen: variantenZeilen, findeSchritt: findeSchritt, bewerte: bewerte
  };
});
