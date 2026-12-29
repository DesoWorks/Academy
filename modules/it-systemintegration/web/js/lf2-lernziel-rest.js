(function (global) {
  "use strict";
  /* Fassung 1 (lf2-lernziel.js) bleibt nur lesbar: abgegebene Altversuche bleiben sichtbar und gesperrt,
   * zählen aber nicht mehr als bestanden (fortschritt.js bewertet LF2 nur mit fassung === 2). */
  var FRAGEN_V1 = global.__LF2_FRAGEN || [];
  var HASH = global.__LF2_HASH;
  delete global.__LF2_FRAGEN;
  delete global.__LF2_HASH;

  /* Fassung 2 (J3): Transfer statt Wiedererkennung. Jede Frage bringt ein eigenes, frei erfundenes Szenario
   * und alle nötigen Daten mit. Kein Fragetext ist wortgleich mit einem prompt der zwölf LF2-Übungen.
   * Eigene Nachweise: Filter montiert, aber Anzeige lesbar (21), Rollenfehler (22), Laufzeitwechsel (15).
   * Die freiwilligen Seiten bleiben freiwillig. Hinweise tragen kein Urteil. */
  var FRAGEN = [
    { text: "Bücherei am Markt (fiktiv): Am Ausleihplatz werden Leseausweise mit einem Handscanner eingelesen. Das Personal wechselt stündlich am selben Platz. Welche Anforderung leitest du daraus ab?", optionen: ["Ein unterstützter Anschluss für den Handscanner und ein Platz, den wechselnde Personen ohne Umbau bedienen können.", "Ein Prozessor der obersten Leistungsklasse, weil mehrere Personen den Platz nutzen.", "Ein Gehäuse in der Hausfarbe der Bücherei, damit der Platz zum Raum passt."], richtig: "a", hinweis: "Aus den Tätigkeiten folgen Anforderungen: eine Schnittstelle für das Eingabegerät und eine Einrichtung, die für wechselnde Personen ohne Umstellung funktioniert. Höchstleistung oder Farbe ergeben sich daraus nicht." },
    { text: "Steuerbüro Lindenhof (fiktiv) schreibt nur: „Der neue PC soll mit unserem Programm laufen.“ Was klärst du, bevor du Geräte vorschlägst?", optionen: ["Nichts. Aktuelle Rechner führen jede übliche Bürosoftware aus.", "Welche Bildschirmgröße die Mitarbeitenden am liebsten hätten.", "Welches Programm in welcher Version genutzt wird und welche Systemvoraussetzungen der Hersteller dafür nennt."], richtig: "c", hinweis: "Erst Programmname, Version und Herstellervorgaben machen den Softwarebedarf prüfbar. Eine Annahme über „übliche“ Software ersetzt diese Klärung nicht." },
    { text: "Die Bücherei schreibt: „Der Ausleihplatz muss am 1. März betriebsbereit sein. Schön wäre ein Gerät in Weiß.“ Wie ordnest du beide Angaben ein?", optionen: ["Beides sind Pflichtkriterien, weil beide in der Kundennachricht stehen.", "Der Termin ist ein Pflichtkriterium, die Farbe ein Wunschkriterium.", "Beides sind Wunschkriterien, weil keine technische Kennzahl genannt ist."], richtig: "b", hinweis: "„Muss“ markiert eine unverzichtbare Bedingung; ein Termin kann eine solche sein. „Schön wäre“ beschreibt einen Wunsch, der nur bei ähnlich guten Lösungen den Ausschlag gibt." },
    { text: "Variante X erfüllt alle Wünsche des Steuerbüros und ist am günstigsten. Laut Herstellerliste wird das vorgegebene Buchhaltungsprogramm auf X aber nicht unterstützt. Variante Y erfüllt alle Pflichtkriterien, aber weniger Wünsche. Wie gehst du vor?", optionen: ["X wählen, weil sie im Gesamtbild aus Preis und Wünschen vorn liegt.", "X scheidet aus. Bewertet und empfohlen wird nur Y, die alle Pflichtkriterien erfüllt.", "X wählen und das Buchhaltungsprogramm später auf einem anderen Rechner betreiben."], richtig: "b", hinweis: "Ein verfehltes Pflichtkriterium schließt eine Lösung aus. Preis und erfüllte Wünsche gleichen das nicht aus." },
    { text: "Ein Händler bietet eine sehr günstige Mehrfachsteckdosenleiste an. Auf Verpackung und Produktblatt fehlen die CE-Kennzeichnung und jede Herstelleranschrift. Was tust du?", optionen: ["Nicht auswählen, solange Kennzeichnung und Herstellerangaben nicht geklärt sind. Beim Händler nachfragen oder ein anderes Produkt wählen.", "Kaufen, weil eine Steckdosenleiste ein einfaches Produkt ohne besondere Anforderungen ist.", "Kaufen und das fehlende Zeichen später im Übergabeprotokoll vermerken."], richtig: "a", hinweis: "Fehlende Pflichtangaben werden vor der Auswahl geklärt. Ohne CE-Kennzeichnung und Herstellerangabe ist nicht nachvollziehbar, wer für das Produkt einsteht." },
    { text: "Das Datenblatt einer Schreibtischleuchte zeigt das CE-Zeichen und ein selbst gestaltetes Siegel „Premium Safe“ ohne Angabe einer Prüfstelle. Welche Aussage trifft zu?", optionen: ["„Premium Safe“ belegt eine unabhängige Sicherheitsprüfung.", "Das CE-Zeichen ist das Ergebnis einer Prüfung durch eine unabhängige Prüfstelle.", "Mit CE erklärt der Hersteller, dass das Produkt die geltenden EU-Anforderungen erfüllt. Das Siegel ohne benannte Prüfstelle belegt nichts Zusätzliches."], richtig: "c", hinweis: "CE ist eine Konformitätserklärung des Herstellers, kein Prüfzeichen einer unabhängigen Stelle. Ein Fantasiesiegel ohne benannte Prüfstelle ist kein Nachweis." },
    { text: "Datenblatt des Notebooks „Fjord 14“ (fiktiv): „Storage: 512 GB SSD (M.2), no additional drive bay“. Der Kunde möchte später eine zweite interne Platte einbauen. Was folgt daraus?", optionen: ["Ein zweiter interner Datenträger ist laut Datenblatt nicht vorgesehen. Den Bedarf vor der Auswahl klären und Alternativen besprechen, etwa externen Speicher oder ein anderes Gerät.", "Laut Datenblatt lässt sich die SSD auf das Doppelte erweitern.", "„M.2“ bedeutet, dass bereits zwei Datenträger eingebaut sind."], richtig: "a", hinweis: "„No additional drive bay“ heißt: kein weiterer Einbauplatz. Die Angabe widerspricht dem Kundenwunsch und muss vor der Auswahl geklärt werden." },
    { text: "Pflichtkriterium: zwei Bildschirme gleichzeitig. Mini-PC „Kiesel 3“ (fiktiv): „Video out: 1 × HDMI, 1 × DisplayPort, dual display supported“. Mini-PC „Kiesel 2“: „Video out: 1 × HDMI; 1 × USB-C (data only)“. Was ergibt die Prüfung?", optionen: ["Beide erfüllen das Kriterium, weil jedes Gerät zwei Anschlüsse hat.", "Kiesel 3 erfüllt das Kriterium laut Datenblatt. Bei Kiesel 2 überträgt USB-C nur Daten; es bleibt ein Videoausgang.", "Keines, weil HDMI und DisplayPort nie gleichzeitig genutzt werden können."], richtig: "b", hinweis: "Zwei Buchsen belegen noch keine zwei Anzeigen. Entscheidend sind die Videofähigkeit jedes Anschlusses und die ausdrückliche Angabe zum gleichzeitigen Betrieb." },
    { text: "Nutzwertanalyse mit den Gewichten Leistung 4, Ergonomie 3, Energie 3. Variante P erhält 3 / 5 / 4 Punkte, Variante Q 5 / 3 / 3 Punkte. Beide erfüllen alle Pflichtkriterien. Welches Ergebnis stimmt?", optionen: ["Q liegt vorn, weil sie im am höchsten gewichteten Kriterium die volle Punktzahl hat.", "Gleichstand, weil beide zusammen auf 12 ungewichtete Punkte kommen.", "P liegt mit 39 zu 38 gewichteten Punkten knapp vorn."], richtig: "c", hinweis: "P: 3 × 4 + 5 × 3 + 4 × 3 = 39. Q: 5 × 4 + 3 × 3 + 3 × 3 = 38. Gewertet wird die Summe der gewichteten Punkte, nicht ein einzelnes Kriterium." },
    { text: "Für die Nutzwertanalyse vergibt ein Kollege bei Energie 5 Punkte an Variante R, obwohl ihr Datenblatt keine Leistungsaufnahme nennt. Wie gehst du vor?", optionen: ["Die 5 Punkte lassen, weil aktuelle Geräte meist sparsam sind.", "R sofort ausschließen, weil eine Angabe fehlt.", "Die Leistungsaufnahme beim Anbieter erfragen oder den Wert als offen kennzeichnen. Ohne Beleg wird keine Punktzahl als Tatsache verbucht."], richtig: "c", hinweis: "Punkte brauchen eine belegte Grundlage. Eine fehlende Angabe wird geklärt oder offen ausgewiesen. Sie ist kein automatischer Ausschluss, solange sie kein Pflichtkriterium betrifft." },
    { text: "Ein Bildschirm nimmt im Betrieb 22 W auf, im Bereitschaftsbetrieb 0,4 W. Er läuft täglich 8 Stunden im Betrieb und 16 Stunden in Bereitschaft. Wie hoch ist die Energie pro Tag?", optionen: ["182,4 Wh (22 W × 8 h + 0,4 W × 16 h)", "176 Wh, weil der Bereitschaftsbetrieb nicht zählt.", "22,4 Wh (22 W + 0,4 W)"], richtig: "a", hinweis: "Jeder Betriebszustand wird mit seiner Dauer multipliziert: 176 Wh + 6,4 Wh = 182,4 Wh, also 0,1824 kWh. Leistung allein ist noch keine Energie." },
    { text: "Ein Gerät braucht laut Planwerten 50 kWh im Jahr. Angenommen ist ein Strompreis von 0,30 Euro je kWh. Wie hoch sind die Stromkosten im Jahr?", optionen: ["1,50 Euro", "15,00 Euro", "150,00 Euro"], richtig: "b", hinweis: "50 kWh × 0,30 Euro/kWh = 15,00 Euro. Die Einheit kWh kürzt sich heraus, übrig bleibt der Betrag in Euro." },
    { text: "Zwei Angebote für einen Etikettendrucker: Händler 1 verlangt 420 Euro einschließlich Lieferung und Aufstellung. Händler 2 verlangt 380 Euro zuzüglich 25 Euro Versand und bietet keine Aufstellung an; dafür schätzt du 40 Euro. Welcher Vergleich ist fair?", optionen: ["380 gegen 420 Euro: Händler 2 ist günstiger.", "420 gegen 445 Euro, die 40 Euro als Schätzung gekennzeichnet: Händler 1 ist voraussichtlich günstiger.", "Händler 2 ohne Rechnung ausschließen, weil sein Angebot unvollständig ist."], richtig: "b", hinweis: "Verglichen wird der gleiche Leistungsumfang: 380 + 25 + 40 = 445 Euro. Die geschätzte Position wird offen als Schätzung genannt." },
    { text: "Das Budget beträgt 1.500 Euro netto. Die gewählte Lösung kostet 1.380 Euro. Nachträglich wünscht der Kunde ein Headset für 95 Euro und eine Dockingstation für 60 Euro. Was folgt daraus?", optionen: ["Alles bestellen, weil 1.535 Euro fast im Budget liegen.", "Das Headset ohne Rücksprache weglassen, damit das Budget hält.", "1.535 Euro überschreiten das Budget um 35 Euro. Vor der Bestellung entscheidet der Kunde über eine Budgeterhöhung oder einen Verzicht."], richtig: "c", hinweis: "1.380 + 95 + 60 = 1.535 Euro. Eine Budgetüberschreitung wird offen benannt, und die Entscheidung liegt beim Kunden, nicht bei dir." },
    { text: "Zwei Drucker (fiktive Planwerte, gleiche Leistung): Gerät L kostet 200 Euro einmalig und 60 Euro Folgekosten im Jahr, Gerät M 290 Euro einmalig und 30 Euro im Jahr. Geplant waren fünf Jahre Nutzung. Jetzt steht fest: Der Standort schließt nach zwei Jahren, beide Geräte gehen ohne Erlös zurück. Welche Empfehlung trägt?", optionen: ["Bei zwei Jahren ist L günstiger: 320 gegen 350 Euro. Bei fünf Jahren wäre M günstiger gewesen: 440 gegen 500 Euro.", "M bleibt günstiger, weil seine jährlichen Kosten niedriger sind.", "Der Zeitraum ändert nichts. Maßgeblich ist allein der niedrigere Kaufpreis."], richtig: "a", hinweis: "Gesamtkosten werden über denselben Zeitraum verglichen: L 200 + 2 × 60 = 320, M 290 + 2 × 30 = 350 Euro. M holt den Mehrpreis von 90 Euro erst nach drei Jahren herein. Ändert sich die Nutzungsdauer, kann sich die Empfehlung umkehren." },
    { text: "Kalkulation für einen anderen Kunden: Positionssumme 1.600,00 Euro, Handlungskostenzuschlag 10 % auf die Positionssumme, Gewinnzuschlag 4 % auf die Selbstkosten. Wie hoch ist der Nettoangebotspreis?", optionen: ["1.830,40 Euro", "1.824,00 Euro (14 % auf die Positionssumme)", "1.664,00 Euro (nur der Gewinnzuschlag)"], richtig: "a", hinweis: "Selbstkosten: 1.600 + 160 = 1.760 Euro. Gewinn: 4 % von 1.760 = 70,40 Euro. Zusammen 1.830,40 Euro. Die Zuschläge haben verschiedene Basen und dürfen nicht einfach addiert werden." },
    { text: "Für einen einzelnen Platz ergibt die Kalkulation 845,125 Euro netto. Der Kunde bestellt vier gleiche Plätze. Wie vermeidest du eine Rundungsabweichung im Gesamtpreis?", optionen: ["845,13 × 4 = 3.380,52 Euro", "845 × 4 = 3.380,00 Euro", "Mit dem ungerundeten Wert rechnen: 845,125 × 4 = 3.380,50 Euro, erst den Gesamtbetrag auf Cent runden."], richtig: "c", hinweis: "Wer den Einzelpreis zuerst rundet, vervielfacht den Rundungsfehler: Hier entstehen 2 Cent Abweichung. Gerundet wird erst das Ergebnis." },
    { text: "Wareneingang: Bestellt waren 5 Headsets. Der Lieferschein nennt 4, im Karton liegen 4. Was stellst du fest?", optionen: ["Die Lieferung ist vollständig, weil sie zum Lieferschein passt.", "Die Lieferung entspricht dem Lieferschein, weicht aber um ein Headset von der Bestellung ab. Abweichung dokumentieren und beim Lieferanten klären.", "Es fehlen zwei Headsets."], richtig: "b", hinweis: "Maßgeblich ist die Bestellung. Der Lieferschein zeigt nur, was der Lieferant geschickt haben will. Er kann selbst von der Bestellung abweichen." },
    { text: "Alle Geräte für die Bücherei sind vollständig geliefert. Wer die Einrichtung durchführt, ist für den zugesagten Termin aber noch nicht bestätigt. Was teilst du der Bücherei mit?", optionen: ["Die Einrichtung am zugesagten Tag fest bestätigen, weil die Geräte vorhanden sind.", "Vorerst nichts mitteilen, bis der Termin sicher klappt.", "Die vollständige Lieferung bestätigen und den Einrichtungstermin als offen nennen. Eine verbindliche Zusage folgt, sobald die Zuständigkeit geklärt ist."], richtig: "c", hinweis: "Eine Warenlieferung belegt keine Dienstleistung. Ein noch offener Leistungstermin wird ehrlich als offen benannt, statt ihn zuzusagen oder zu verschweigen." },
    { text: "Bei der Funktionsprüfung eines neu aufgebauten Platzes reagiert die Maus nicht (simuliert), die Tastatur funktioniert. Was ist der sinnvolle nächste einfache Schritt?", optionen: ["Steckverbindung der Maus prüfen und einen anderen USB-Anschluss testen. Beobachtung und Ergebnis notieren.", "Einen neuen Rechner bestellen, weil ein Anschluss defekt sein könnte.", "Den Platz trotzdem als geprüft eintragen, weil die Tastatur funktioniert."], richtig: "a", hinweis: "Zuerst wird die einfachste, häufigste Ursache geprüft und das Ergebnis festgehalten. Ein nicht bestandener Prüfpunkt wird nicht übergangen." },
    { text: "Kanzlei Weidenweg (fiktiv): Die technische Vorprüfung zeigt alle Punkte bestanden, der Blickschutzfilter ist montiert. Bei der Sichtprüfung von der Besucherbank, etwa 1,5 m schräg vor dem Bildschirm, ist ein erfundener Mandantenname lesbar, weil der Bildschirm zur Bank gedreht ist. Wie entscheidest du?", optionen: ["Übergeben, weil der Filter montiert und die Vorprüfung vollständig bestanden ist.", "Übergabe zurückstellen: Der Sichtschutz ist nicht erfüllt. Ausrichtung korrigieren, von derselben Position erneut prüfen und das Ergebnis dokumentieren.", "Übergeben und einen zweiten Filter auf den ersten kleben lassen."], richtig: "b", hinweis: "Maßgeblich ist die Wirkung, nicht das montierte Bauteil. Ein Filter schützt nur gegen seitliche Einblicke außerhalb seines Sichtwinkels. Erst eine bestandene Nachprüfung belegt den Sichtschutz." },
    { text: "Bücherei: Das Standardkonto „ausleihe1“ kann neue Ausleihen nicht speichern und meldet „Keine Berechtigung“. Mit dem Administratorkonto gelingt das Speichern. Die technische Vorprüfung ist vollständig bestanden. Wie geht es weiter?", optionen: ["Übergabe zurückstellen. Die Rechte der Standardrolle über den zuständigen Weg korrigieren lassen, dann mit „ausleihe1“ speichern, abmelden, erneut anmelden und den Eintrag abrufen. Erst danach übergeben.", "Dem Personal das Administratorkonto für den Alltag geben, damit es arbeiten kann.", "Übergeben, weil die Software mit dem Administratorkonto nachweislich funktioniert."], richtig: "a", hinweis: "Geprüft wird mit der Rolle, die im Alltag arbeitet. Dauerhafte Administratorrechte sind keine Lösung. Erst Speichern und Abrufen mit dem Standardkonto belegen die Nutzbarkeit." },
    { text: "Rückmeldung nach einem Auftrag (fiktiv): Zwei von drei Plätzen wurden pünktlich übergeben, einer zwei Tage später, weil Rollenrechte fehlten. Welche Verbesserungsmaßnahme ist überprüfbar?", optionen: ["Beim nächsten Mal sorgfältiger arbeiten.", "Rollenprobleme dem Softwarehersteller zuschreiben und nichts ändern.", "Speichern und Abrufen mit dem Standardkonto vor dem Übergabetermin in die Prüfliste aufnehmen und beim nächsten Auftrag festhalten, ob die Übergabe ohne Rollenbefund gelingt."], richtig: "c", hinweis: "Eine überprüfbare Maßnahme nennt einen konkreten Schritt und ein Merkmal, an dem ihr Erfolg später erkennbar ist." },
    { text: "Welche Aussage über den verspätet übergebenen Platz ist ein Befund?", optionen: ["Der Kollege hat die Rechte bestimmt vergessen.", "Am 12.03. meldete das Standardkonto beim Speichern „Keine Berechtigung“. Nach der Rechtekorrektur bestand am 14.03. die Nachprüfung.", "Diese Software ist grundsätzlich fehleranfällig."], richtig: "b", hinweis: "Ein Befund nennt Zeitpunkt, Beobachtung und Ergebnis. Vermutete Ursachen und Verallgemeinerungen sind nicht belegt." }
  ];

  /* Zuordnung Lernziel -> Übung -> Frage (1-basiert), Grundlage für Tests und Paketprüfung. */
  var ZUORDNUNG = [
    { lernziel: "Kundenbedarf aus Tätigkeiten ableiten und gezielt nachfragen", uebung: "lf2-kundenbedarf", fragen: [1, 2] },
    { lernziel: "Pflicht- und Wunschkriterien unterscheiden und anwenden", uebung: "lf2-kriterien", fragen: [3, 4] },
    { lernziel: "Kennzeichnungen sicher einordnen", uebung: "lf2-sichere-auswahl", fragen: [5, 6] },
    { lernziel: "Technische Daten und englische Datenblätter auswerten", uebung: "lf2-technische-daten", fragen: [7, 8] },
    { lernziel: "Varianten mit Nutzwertanalyse belegt bewerten", uebung: "lf2-varianten", fragen: [9, 10] },
    { lernziel: "Energiebedarf und Energiekosten berechnen", uebung: "lf2-energie", fragen: [11, 12] },
    { lernziel: "Angebote vergleichbar machen, Budget und Nutzungsdauer berücksichtigen", uebung: "lf2-angebote", fragen: [13, 14, 15] },
    { lernziel: "Angebotspreis kalkulieren", uebung: "lf2-angebot", fragen: [16, 17] },
    { lernziel: "Beschaffung, Wareneingang und Leistungstermin prüfen", uebung: "lf2-beschaffung", fragen: [18, 19] },
    { lernziel: "Arbeitsplatz einrichten und Funktion prüfen", uebung: "lf2-einrichten", fragen: [20] },
    { lernziel: "Kundenprüfung vor der Übergabe: Sichtschutz und Rolle", uebung: "lf2-uebergabe", fragen: [21, 22] },
    { lernziel: "Auftrag auswerten und Befunde sachlich festhalten", uebung: "lf2-auswertung", fragen: [23, 24] }
  ];
  var FASSUNG = 2;
  function fragenFuer(fassung) { return fassung === FASSUNG ? FRAGEN : FRAGEN_V1; }
  /* Altbestände können noch ein Urteil im Hinweis tragen. Beim Zeichnen gibt es genau ein Urteil. */
  function hinweisText(frage) { return String(frage.hinweis || "").replace(/^\s*(Richtig|Nicht richtig|Noch nicht)\.\s*/, ""); }
  function rueckmeldung(frage, antwort) {
    return (antwort === frage.richtig ? "Richtig. " : "Nicht richtig. ") + hinweisText(frage);
  }
  /* Gespeicherten Stand einordnen. Liefert { state, hinweis } oder wirft bei ungültigem Stand. */
  function standLesen(saved) {
    if (!saved || typeof saved.answers !== "object" || saved.answers === null || Array.isArray(saved.answers) || typeof saved.finish !== "boolean") throw new Error("ungültig");
    if (saved.fassung !== undefined && saved.fassung !== FASSUNG) throw new Error("ungültig");
    if (saved.fassung === FASSUNG) return { state: { answers: saved.answers, finish: saved.finish, fassung: FASSUNG }, hinweis: "" };
    /* Abgegebener Altversuch: bleibt als Fassung 1 sichtbar und gesperrt, zählt aber nicht als bestanden. */
    if (saved.finish) return { state: { answers: saved.answers, finish: true }, hinweis: "" };
    /* Offener Altentwurf: Seine Antworten gehören zu anderen Fragen. Fassung 2 startet leer. */
    var begonnen = Object.keys(saved.answers).length > 0;
    return { state: { answers: {}, finish: false, fassung: FASSUNG }, hinweis: begonnen ? "Die Fragen wurden überarbeitet. Ein begonnener Entwurf der früheren Fassung wird nicht übernommen." : "" };
  }

  function passwortPasst(wort) {
    if (!global.crypto || !global.crypto.subtle || typeof wort !== "string" || wort.length === 0) return Promise.resolve(false);
    return global.crypto.subtle.digest("SHA-256", new TextEncoder().encode(wort)).then(function (digest) {
      var hex = Array.from(new Uint8Array(digest)).map(function (byte) { return byte.toString(16).padStart(2, "0"); }).join("");
      return hex === HASH;
    });
  }

  var api = { FRAGEN: FRAGEN, FRAGEN_V1: FRAGEN_V1, FASSUNG: FASSUNG, ZUORDNUNG: ZUORDNUNG, fragenFuer: fragenFuer, rueckmeldung: rueckmeldung, standLesen: standLesen, HASH: HASH, passwortPasst: passwortPasst };
  global.LF2_LERNZIEL = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!global.document) return;

  var doc = global.document;
  var key = "it-ausbildung.lf2-lernziel.v1";
  /* Gleicher Speicherschlüssel. Nur ein Stand mit fassung === 2 kann bestehen. */
  var state = { answers: {}, finish: false, fassung: FASSUNG };
  var aktiv = FRAGEN;
  var lesefehler = false;
  var umstellhinweis = "";
  var beschaeftigt = false;
  function $(id) { return doc.getElementById(id); }
  var form = $("lernziel-form");
  var host = $("lernziel-fragen");
  var status = $("lernziel-status");
  var speicherhinweis = $("speicher-hinweis");
  var dialog = $("reset-dialog");
  var passwort = $("reset-passwort");
  var resetHinweis = $("reset-hinweis");
  if (!form || !host || !dialog || FRAGEN.length !== 24 || FRAGEN_V1.length !== 24) return;

  function benachrichtigen() {
    if (global.LERNFORTSCHRITT && global.LERNFORTSCHRITT.benachrichtigen) global.LERNFORTSCHRITT.benachrichtigen();
  }
  try {
    var raw = global.localStorage.getItem(key);
    if (raw !== null) {
      var gelesen = standLesen(JSON.parse(raw));
      state = gelesen.state;
      umstellhinweis = gelesen.hinweis;
    }
  } catch (e) { lesefehler = true; }
  aktiv = fragenFuer(state.fassung);
  form.setAttribute("data-fassung", state.fassung === FASSUNG ? String(FASSUNG) : "1");

  function speichern() {
    try {
      global.localStorage.setItem(key, JSON.stringify(state));
      if (speicherhinweis) speicherhinweis.textContent = "";
      lesefehler = false;
      return true;
    } catch (e) {
      lesefehler = true;
      if (speicherhinweis) speicherhinweis.textContent = "Der Stand konnte nicht gespeichert werden. Die Kontrolle bleibt auf diesem Gerät nur für diesen Besuch sichtbar.";
      return false;
    }
  }
  function buchstabe(index) { return String.fromCharCode(97 + index); }
  function zeichnen() {
    host.textContent = "";
    aktiv.forEach(function (frage, index) {
      var feld = doc.createElement("fieldset");
      feld.className = "frage";
      var legende = doc.createElement("legend");
      legende.textContent = (index + 1) + ". " + frage.text;
      feld.appendChild(legende);
      frage.optionen.forEach(function (option, optionIndex) {
        var id = "f" + index + buchstabe(optionIndex);
        var label = doc.createElement("label");
        label.className = "quiz-option";
        label.setAttribute("for", id);
        var input = doc.createElement("input");
        input.type = "radio";
        input.name = "f" + index;
        input.id = id;
        input.value = buchstabe(optionIndex);
        if (state.answers[index] === buchstabe(optionIndex)) input.checked = true;
        input.disabled = !!state.finish;
        input.addEventListener("change", function () {
          if (state.finish) return;
          state.answers[index] = input.value;
          speichern();
        });
        label.appendChild(input);
        label.appendChild(doc.createTextNode(" " + option));
        feld.appendChild(label);
      });
      if (state.finish) {
        var hinweis = doc.createElement("p");
        hinweis.className = "hinweis";
        hinweis.textContent = rueckmeldung(frage, state.answers[index]);
        feld.appendChild(hinweis);
      }
      host.appendChild(feld);
    });
    var abgeben = $("lernziel-abgeben");
    if (abgeben) abgeben.hidden = !!state.finish;
    form.querySelectorAll("input").forEach(function (input) { input.disabled = !!state.finish; });
    var richtig = aktiv.filter(function (frage, index) { return state.answers[index] === frage.richtig; }).length;
    var offen = aktiv.filter(function (_, index) { return !state.answers[index]; }).length;
    if (!status) return;
    if (!state.finish) status.textContent = (umstellhinweis ? umstellhinweis + " " : "") + (offen ? "Noch " + offen + " von 24 Antworten offen." : "Alle 24 Antworten sind gewählt. Die Kontrolle ist noch nicht abgegeben.");
    else if (state.fassung !== FASSUNG) status.textContent = "Dieser Versuch gehört zur früheren Fragenfassung und zählt nicht als bestanden. Für die überarbeitete Kontrolle braucht es einen Neustart mit dem Passwort.";
    else if (richtig === 24) status.textContent = "Bestanden. Alle 24 Antworten sind richtig. Die Kontrolle bleibt gesperrt, bis sie mit dem Passwort zurückgesetzt wird.";
    else status.textContent = richtig + " von 24 richtig. Die Kontrolle ist nicht bestanden und bleibt gesperrt. Ein neuer Versuch braucht das Passwort.";
  }
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (state.finish || beschaeftigt) return;
    var fehlend = aktiv.map(function (_, index) { return state.answers[index] ? null : index + 1; }).filter(Boolean);
    if (fehlend.length) {
      if (status) status.textContent = "Noch offen: Frage " + fehlend.join(", ") + ".";
      return;
    }
    state.finish = true;
    umstellhinweis = "";
    speichern();
    benachrichtigen();
    zeichnen();
    if (status) status.focus();
  });
  var resetKnopf = $("lernziel-reset");
  if (resetKnopf) resetKnopf.addEventListener("click", function () {
    if (resetHinweis) resetHinweis.textContent = "";
    if (passwort) passwort.value = "";
    try { if (typeof dialog.showModal === "function") dialog.showModal(); }
    catch (e) { /* Sandbox ohne allow-modals. */ }
    if (dialog && !dialog.open && typeof dialog.show === "function") dialog.show();
    if (passwort) passwort.focus();
  });
  var abbrechen = $("reset-abbrechen");
  if (abbrechen) abbrechen.addEventListener("click", function () { dialog.close(); });
  var resetForm = $("reset-form");
  if (resetForm) resetForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (beschaeftigt) return;
    var wort = passwort ? passwort.value : "";
    beschaeftigt = true;
    passwortPasst(wort).then(function (ok) {
      beschaeftigt = false;
      if (passwort) passwort.value = "";
      if (!ok) {
        if (resetHinweis) resetHinweis.textContent = wort.length === 0 ? "Kein Passwort eingegeben. Der Stand bleibt erhalten." : "Passwort nicht richtig. Der Stand bleibt erhalten.";
        if (passwort) passwort.focus();
        return;
      }
      state = { answers: {}, finish: false, fassung: FASSUNG };
      aktiv = FRAGEN;
      umstellhinweis = "";
      form.setAttribute("data-fassung", String(FASSUNG));
      try { global.localStorage.removeItem(key); } catch (e) { speichern(); }
      dialog.close();
      benachrichtigen();
      zeichnen();
      if (status) status.textContent = "Die Lernzielkontrolle ist zurückgesetzt. Die Einzeltests der Lektionen bleiben unverändert.";
    }).catch(function () {
      beschaeftigt = false;
      if (resetHinweis) resetHinweis.textContent = "Prüfung nicht möglich. Der Stand bleibt erhalten.";
    });
  });
  zeichnen();
  if (lesefehler && speicherhinweis) speicherhinweis.textContent = "Der gespeicherte Stand ließ sich nicht lesen. Die Kontrolle startet ohne diesen Stand.";
})(typeof window !== "undefined" ? window : globalThis);
