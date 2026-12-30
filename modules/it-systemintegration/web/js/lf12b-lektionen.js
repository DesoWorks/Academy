/* Lernfeld 12b: weitere Lektionen zur kundenspezifischen Systemintegration.
 * Eine Datei mit den Inhalten aller sieben Lektionen und einer gemeinsamen Laufzeit.
 * Die Seite wählt ihre Lektion über data-page. Läuft vollständig im Browser bzw. in Node.
 * Kein Server, keine Fernverbindung, keine Zugangsdaten. Alle Fälle, Preise und Termine sind erfunden.
 * Die Regeln sind vereinfachte Lernregeln dieser Lektionen, keine Vorgabe eines echten Betriebs.
 * Antworten werden über die Options-ID gespeichert, nie über die Beschriftung. */
(function (g) {
  "use strict";

  var FALL = "Nordlicht IT-Service, die Auszubildende Mira und die Fahrradwerkstatt Kettenblatt sind erfunden. Alle Preise, Termine und Messwerte sind feste Übungswerte. Es gibt keine Verbindung zu einem Server, keine Anmeldung und keine Befehle, die ausgeführt werden.";

  var LEKTIONEN = {
    "lf12b-anforderungen": {
      key: "it-ausbildung.lf12b-anforderungen.v1",
      titel: "Anforderungen aufnehmen und prüfbar formulieren",
      ziele: [
        "Du unterscheidest Lastenheft und Pflichtenheft.",
        "Du trennst funktionale von nicht-funktionalen Anforderungen.",
        "Du stufst Anforderungen als Muss, Soll oder Kann ein.",
        "Du formulierst eine Anforderung so, dass sie sich später prüfen lässt."
      ],
      theorie: [
        { titel: "Wer beschreibt was", absaetze: [
          "Im Lastenheft hält die Kundschaft fest, was sie braucht und warum. Es beschreibt das Ziel aus ihrer Sicht, nicht die Technik.",
          "Im Pflichtenheft antwortet der Dienstleister darauf, wie er die Anforderungen umsetzen will. Erst wenn beide Seiten dem Pflichtenheft zustimmen, steht fest, was geliefert wird."
        ] },
        { titel: "Funktional und nicht-funktional", absaetze: [
          "Eine funktionale Anforderung sagt, was das System tun soll, zum Beispiel: Jede Abteilung erhält einen eigenen Ordner.",
          "Eine nicht-funktionale Anforderung sagt, wie gut oder unter welchen Bedingungen es das tun soll, zum Beispiel Antwortzeit, Verfügbarkeit, Bedienbarkeit oder Datenschutz."
        ] },
        { titel: "Muss, Soll, Kann", absaetze: [
          "Muss-Anforderungen sind unverzichtbar. Ohne sie wird das Ergebnis nicht abgenommen. Soll-Anforderungen sind wichtig, lassen sich aber begründet verschieben. Kann-Anforderungen sind Wünsche, die nur umgesetzt werden, wenn Zeit und Budget es zulassen.",
          "Die Einstufung trifft die Kundschaft. Der Dienstleister fragt nach, wenn ein Wunsch unklar ist."
        ] },
        { titel: "Prüfbar formulieren", absaetze: [
          "Wörter wie schnell, sicher oder modern lassen sich nicht prüfen. Ein Qualitätsziel nennt eine Größe und einen Grenzwert, etwa: Die Wiederherstellung dauert höchstens 30 Minuten. Eine Funktion ist prüfbar, wenn das Verhalten beobachtbar ist, etwa: Eine gelöschte Datei lässt sich aus der Sicherung zurückholen.",
          "Funktion und Zeitziel sind zwei Anforderungen. Was prüfbar formuliert ist, wird später zum Maßstab für Test und Abnahme."
        ] }
      ],
      praxis: {
        einleitung: "Mira begleitet das Erstgespräch bei Kettenblatt. Der Inhaber sagt: „Die Ablage brauche ich unbedingt. Schnelles Öffnen wäre wichtig, aber notfalls verschiebbar.“ Er nennt als Ziel fünf Sekunden für eine 50-MB-Datei. Schreibe zwei getrennte Anforderungen ins Lastenheft. Bestimme jeweils Art und Stufe. Ergänze im Pflichtenheft, wie Nordlicht den Zugriff einrichtet und die Zeit prüft.",
        tabellen: [
          { titel: "Notizen aus dem Erstgespräch", spalten: ["ID", "Aussage des Inhabers", "Art", "Stufe", "Prüfbar formuliert"], zeilen: [
            ["M1", "„Alle acht Plätze sollen auf eine gemeinsame Ablage zugreifen.“", "funktional", "Muss", "Alle 8 Arbeitsplätze öffnen und speichern Dateien in der gemeinsamen Ablage."],
            ["M2", "„Wenn mal was gelöscht wird, muss das schnell wieder da sein.“", "funktional", "Muss", "Funktion: Eine gelöschte Datei lässt sich aus der Sicherung zurückholen."],
            ["M3", "„Wenn mal was gelöscht wird, muss das schnell wieder da sein.“", "nicht-funktional", "Muss", "Ziel: Die Wiederherstellung dauert höchstens 30 Minuten."],
            ["M4", "„Die Ablage bleibt im Haus. Nur die Sicherung nehme ich mit.“", "nicht-funktional", "Muss", "Aktive Ablage nur in der Werkstatt. Die Sicherungskopie liegt außer Haus beim Inhaber, nicht in einer Cloud."],
            ["M5", "Im Pflichtenheft vereinbart, nicht nur nebenbei erwähnt.", "funktional", "Muss", "Die nächtliche Sicherung meldet den Erfolg bis 06:00 Uhr."],
            ["S1", "„Das soll nicht ewig laden.“", "nicht-funktional", "Soll", "Eine Datei mit 50 MB öffnet sich am Arbeitsplatz in höchstens 5 Sekunden."],
            ["K1", "„Gern auch mal von zu Hause drauf.“", "funktional", "Kann", "Beobachtbar: Die Ablage lässt sich von außerhalb öffnen. Umgesetzt nur bei Zeit und Budget."]
          ] }
        ],
        hinweis: "Vergleiche mit M1 und S1: Zugriff ist eine Funktion und hier ein Muss. Die Öffnungszeit ist ein Qualitätsziel und hier ein Soll. Beispiel für das Pflichtenheft: Nordlicht bindet die NAS-Freigabe an allen acht Plätzen ein und misst vom Öffnungsbefehl bis zur vollständigen Anzeige der Testdatei (50 MB, höchstens 5 Sekunden). Auch M2 und M3 trennen Funktion und Zeit."
      },
      fragen: [
        { id: "q1", text: "Welche Anforderung ist prüfbar formuliert?", richtig: "messbar", optionen: [
          { id: "schnell", text: "Die Ablage soll schnell sein." },
          { id: "messbar", text: "Eine gelöschte Datei lässt sich innerhalb von 30 Minuten aus der Sicherung zurückholen." },
          { id: "modern", text: "Die Lösung soll auf dem neuesten Stand sein." }
        ] },
        { id: "q2", text: "Wer beschreibt im Lastenheft, was gebraucht wird?", richtig: "kundschaft", optionen: [
          { id: "dienstleister", text: "Nordlicht IT-Service, weil es die Technik kennt." },
          { id: "hersteller", text: "Der Hersteller des Servers." },
          { id: "kundschaft", text: "Die Kundschaft, aus ihrer Sicht und ohne technische Vorgabe." }
        ] },
        { id: "q3", text: "Welche Anforderung ist nicht-funktional?", richtig: "zeit", optionen: [
          { id: "ordner", text: "Jede Abteilung erhält einen eigenen Ordner." },
          { id: "zeit", text: "Eine Datei mit 50 MB öffnet sich in höchstens 5 Sekunden." },
          { id: "zugriff", text: "Alle acht Arbeitsplätze greifen auf die gemeinsame Ablage zu." }
        ] },
        { id: "q4", text: "Der Inhaber sagt „gern auch mal von zu Hause drauf“. Wie wird das eingestuft?", richtig: "kann", optionen: [
          { id: "muss", text: "Als Muss-Anforderung, weil die Kundschaft es nennt." },
          { id: "kann", text: "Als Kann-Anforderung, die nur bei passender Zeit und passendem Budget umgesetzt wird." },
          { id: "weglassen", text: "Gar nicht, Wünsche gehören nicht in die Notizen." }
        ] }
      ],
      merke: [
        "Lastenheft: Was die Kundschaft braucht. Pflichtenheft: Wie der Dienstleister es umsetzt.",
        "Funktional sagt, was das System tut. Nicht-funktional sagt, wie gut es das tut.",
        "Muss, Soll und Kann legt die Kundschaft fest.",
        "Prüfbar ist ein Qualitätsziel mit Größe und Grenzwert, eine Funktion mit beobachtbarem Verhalten."
      ]
    },

    "lf12b-varianten": {
      key: "it-ausbildung.lf12b-varianten.v1",
      titel: "Lösungsvarianten mit einer Nutzwertanalyse vergleichen",
      ziele: [
        "Du prüfst Varianten zuerst gegen die Muss-Anforderungen.",
        "Du gewichtest Kriterien und bewertest Varianten mit Punkten.",
        "Du berechnest den gewichteten Nutzwert.",
        "Du gibst eine Empfehlung und lässt die Kundschaft entscheiden."
      ],
      theorie: [
        { titel: "Zuerst die Muss-Anforderungen", absaetze: [
          "Eine Variante, die eine Muss-Anforderung nicht erfüllt, scheidet aus. Das gilt auch dann, wenn sie bei anderen Kriterien glänzt. Punkte gleichen ein fehlendes Muss nicht aus."
        ] },
        { titel: "Kriterien gewichten", absaetze: [
          "Für die übrigen Varianten legt man Kriterien fest, etwa Kosten, Bedienbarkeit, Erweiterbarkeit und Datenschutz. Jedes Kriterium erhält ein Gewicht in Prozent. Zusammen ergeben die Gewichte 100 %.",
          "Die Gewichte spiegeln, was der Kundschaft wichtig ist. Sie werden vor der Bewertung festgelegt, damit das Ergebnis nicht nachträglich passend gemacht wird."
        ] },
        { titel: "Bewerten und rechnen", absaetze: [
          "Lege vorab für alle Varianten denselben Maßstab fest: 1 Punkt ist die schlechteste, 10 Punkte die beste Bewertung. Bei Kosten geben niedrigere Beträge mehr Punkte. Gewicht als Dezimalzahl mal Punkte ergibt den Teilnutzen, die Summe der Teilnutzen den Nutzwert.",
          "Die Variante mit dem höchsten Nutzwert wird empfohlen. Die Entscheidung trifft die Kundschaft, denn sie trägt die Kosten und arbeitet mit dem Ergebnis."
        ] }
      ],
      praxis: {
        einleitung: "Mira vergleicht drei Varianten für die gemeinsame Ablage. Die aktive Ablage muss im Haus bleiben (M4). Bewerte danach zwei weitere zulässige Angebote A und B. Kosten zählen 60 %, der Rest entfällt auf Bedienbarkeit. Für Kosten erhält A acht Punkte, B sechs. Für jeden von zehn ohne Hilfe erledigten Arbeitsschritten gibt es einen Bedienpunkt. A schafft fünf, B neun. Berechne beide Nutzwerte und formuliere eine Empfehlung für den Inhaber.",
        tabellen: [
          { titel: "Bewertung, Punkte 1 bis 10", spalten: ["Kriterium", "Gewicht", "NAS-Gerät", "Tower-Server", "Cloudspeicher"], zeilen: [
            ["Kosten", "40 %", "8", "5", "7"],
            ["Bedienbarkeit", "25 %", "8", "5", "9"],
            ["Erweiterbarkeit", "15 %", "5", "9", "9"],
            ["Datenschutz", "20 %", "8", "8", "4"],
            ["Muss: Daten bleiben im Haus", "–", "erfüllt", "erfüllt", "nicht erfüllt"]
          ] },
          { titel: "Nutzwert", spalten: ["Variante", "Rechenweg", "Nutzwert", "Ergebnis"], zeilen: [
            ["NAS-Gerät", "0,40 × 8 + 0,25 × 8 + 0,15 × 5 + 0,20 × 8", "7,55", "empfohlen"],
            ["Tower-Server", "0,40 × 5 + 0,25 × 5 + 0,15 × 9 + 0,20 × 8", "6,20", "zweiter Platz"],
            ["Cloudspeicher", "0,40 × 7 + 0,25 × 9 + 0,15 × 9 + 0,20 × 4", "7,20", "scheidet aus"]
          ] }
        ],
        hinweis: "Der Cloudspeicher scheidet trotz seiner Punktzahl wegen M4 aus. Prüfe deinen Vergleich in der Projektwerkstatt mit 60;40 und den Zeilen A;ja;8;5 und B;ja;6;9. A erreicht 4,8 + 2,0 = 6,8. B erreicht 3,6 + 3,6 = 7,2. Der Vorteil bei der Bedienung überwiegt. Empfiehl B, die Entscheidung bleibt beim Inhaber."
      },
      fragen: [
        { id: "q1", text: "Warum scheidet der Cloudspeicher aus, obwohl er mehr Punkte als der Tower-Server hat?", richtig: "muss", optionen: [
          { id: "punkte", text: "Weil er die wenigsten Punkte hat." },
          { id: "teuer", text: "Weil Cloudspeicher grundsätzlich teurer ist." },
          { id: "muss", text: "Weil er die Muss-Anforderung „Daten bleiben im Haus“ nicht erfüllt." }
        ] },
        { id: "q2", text: "Welchen Teilnutzen hat das NAS-Gerät beim Kriterium Kosten (Gewicht 40 %, 8 Punkte)?", richtig: "t32", optionen: [
          { id: "t32", text: "3,2" },
          { id: "t8", text: "8" },
          { id: "t48", text: "48" }
        ] },
        { id: "q3", text: "Welche Variante empfiehlt Mira?", richtig: "nas", optionen: [
          { id: "nas", text: "Das NAS-Gerät mit dem höchsten Nutzwert unter den zulässigen Varianten." },
          { id: "cloud", text: "Den Cloudspeicher, weil er bei Bedienbarkeit vorn liegt." },
          { id: "server", text: "Den Tower-Server, weil er am besten erweiterbar ist." }
        ] },
        { id: "q4", text: "Wer entscheidet, welche Variante umgesetzt wird?", richtig: "kundschaft", optionen: [
          { id: "mira", text: "Mira, weil sie die Rechnung aufgestellt hat." },
          { id: "kundschaft", text: "Die Kundschaft, auf Grundlage der Empfehlung." },
          { id: "automatisch", text: "Niemand, es gilt automatisch die Variante mit den niedrigsten Kosten." }
        ] }
      ],
      merke: [
        "Wer ein Muss nicht erfüllt, scheidet aus. Punkte gleichen das nicht aus.",
        "Gewichte vor der Bewertung festlegen. Zusammen ergeben sie 100 %.",
        "Nutzwert = Summe aus Gewicht mal Punkte.",
        "Der Dienstleister empfiehlt, die Kundschaft entscheidet."
      ]
    },

    "lf12b-kalkulation": {
      key: "it-ausbildung.lf12b-kalkulation.v1",
      titel: "Ein Angebot kalkulieren und aufbauen",
      ziele: [
        "Du berechnest Material- und Arbeitskosten eines kleinen Projekts.",
        "Du rechnest Gewinnzuschlag und Umsatzsteuer nach einer festen Lernregel.",
        "Du unterscheidest Netto- und Bruttobetrag.",
        "Du nennst die Bestandteile eines vollständigen Angebots."
      ],
      theorie: [
        { titel: "Kosten sammeln", absaetze: [
          "Materialkosten sind die Einkaufspreise für Geräte und Zubehör. Arbeitskosten ergeben sich aus den geplanten Stunden mal dem Stundensatz. Der Stundensatz deckt nicht nur den Lohn, sondern auch Fahrzeug, Werkzeug und Verwaltung des Betriebs.",
          "Zusammen bilden Material und Arbeit in dieser Lektion die Zwischensumme."
        ] },
        { titel: "Lernregel dieser Lektion", absaetze: [
          "Auf die Zwischensumme kommt ein Gewinnzuschlag in Prozent. Das ergibt den Nettobetrag. Auf den Nettobetrag kommt die Umsatzsteuer von 19 %. Das ergibt den Bruttobetrag, den die Kundschaft bezahlt.",
          "Betriebe kalkulieren oft feiner, etwa mit Gemeinkostenzuschlägen oder Rabatten. Die Reihenfolge bleibt aber: erst Kosten, dann Zuschlag, zuletzt Steuer."
        ] },
        { titel: "Was in ein Angebot gehört", absaetze: [
          "Ein Angebot nennt die Leistung in Positionen, Mengen und Einzelpreise, die Netto- und Bruttosumme, Liefer- oder Ausführungszeit, Zahlungsbedingungen und eine Frist, bis wann es gilt.",
          "Ohne Frist ist unklar, wie lange der Betrieb an seine Preise gebunden ist. Steigen Einkaufspreise, trägt sonst er das Risiko."
        ] }
      ],
      praxis: {
        einleitung: "Die Kundschaft hat sich für das NAS-Gerät entschieden. Mira bereitet mit ihrem Ausbilder das Angebot vor. Der Stundensatz beträgt 75 €, der Gewinnzuschlag 10 %. Prüfe die Positionen und Summen mit der Projektwerkstatt. Was fehlt dem Kunden noch? Formuliere den Schlussteil mit dem vereinbarten Wartungsfenster am Samstagvormittag, zwei Wochen Zahlungsziel ab Rechnungseingang und 30 Tagen Bindefrist ab Angebotsdatum.",
        tabellen: [
          { titel: "Positionen", spalten: ["Position", "Menge", "Einzelpreis", "Gesamt"], zeilen: [
            ["NAS-Gerät mit vier Einschüben", "1", "1 400,00 €", "1 400,00 €"],
            ["Festplatte 8 TB", "2", "160,00 €", "320,00 €"],
            ["Unterbrechungsfreie Stromversorgung", "1", "260,00 €", "260,00 €"],
            ["Arbeitszeit Einrichtung, Test, Einweisung", "14 h", "75,00 €", "1 050,00 €"]
          ] },
          { titel: "Rechnung", spalten: ["Schritt", "Rechenweg", "Betrag"], zeilen: [
            ["Material", "1 400 + 320 + 260", "1 980,00 €"],
            ["Arbeit", "14 × 75", "1 050,00 €"],
            ["Zwischensumme", "1 980 + 1 050", "3 030,00 €"],
            ["Gewinnzuschlag 10 %", "3 030 × 0,10", "303,00 €"],
            ["Nettobetrag", "3 030 + 303", "3 333,00 €"],
            ["Umsatzsteuer 19 %", "3 333 × 0,19", "633,27 €"],
            ["Bruttobetrag", "3 333 + 633,27", "3 966,27 €"]
          ] }
        ],
        hinweis: "Beispiel: Einrichtung am vereinbarten Samstag, 08:00 bis 12:00 Uhr. Zahlung ohne Abzug innerhalb von 14 Tagen nach Rechnungseingang. Das Angebot gilt 30 Tage ab Angebotsdatum. Die Bindefrist betrifft die Annahme des Angebots, nicht die Zahlung."
      },
      fragen: [
        { id: "q1", text: "Wie hoch sind die Arbeitskosten bei 14 Stunden zu je 75 €?", richtig: "a1050", optionen: [
          { id: "a89", text: "89,00 €" },
          { id: "a1050", text: "1 050,00 €" },
          { id: "a1400", text: "1 400,00 €" }
        ] },
        { id: "q2", text: "Worauf wird der Gewinnzuschlag nach der Lernregel berechnet?", richtig: "zwischensumme", optionen: [
          { id: "zwischensumme", text: "Auf die Zwischensumme aus Material und Arbeit." },
          { id: "material", text: "Nur auf das Material." },
          { id: "brutto", text: "Auf den Bruttobetrag mit Umsatzsteuer." }
        ] },
        { id: "q3", text: "Wie hoch ist der Bruttobetrag des Angebots?", richtig: "b3966", optionen: [
          { id: "b3333", text: "3 333,00 €" },
          { id: "b3606", text: "3 605,70 €" },
          { id: "b3966", text: "3 966,27 €" }
        ] },
        { id: "q4", text: "Ein früheres Angebot nannte keine Frist. Danach stiegen die Festplattenpreise. Was lernt Mira daraus?", richtig: "frist", optionen: [
          { id: "erhoehen", text: "Nach der Annahme den Preis stillschweigend erhöhen." },
          { id: "frist", text: "Ein Angebot nennt eine Frist, bis wann es gilt." },
          { id: "muendlich", text: "Angebote künftig nur noch mündlich abgeben." }
        ] }
      ],
      merke: [
        "Arbeitskosten = Stunden × Stundensatz.",
        "Erst Kosten, dann Gewinnzuschlag, zuletzt Umsatzsteuer.",
        "Netto ohne Steuer, brutto mit Steuer.",
        "Ein Angebot nennt Positionen, Summen, Termine, Zahlungsbedingungen und eine Frist."
      ]
    },

    "lf12b-zeitplan": {
      key: "it-ausbildung.lf12b-zeitplan.v1",
      titel: "Einen Zeitplan aufstellen und den kritischen Pfad finden",
      ziele: [
        "Du zerlegst ein Projekt in Vorgänge mit Dauer und Vorgängern.",
        "Du berechnest früheste Anfänge und die Projektdauer.",
        "Du bestimmst Puffer und den kritischen Pfad.",
        "Du schätzt ab, wie sich eine Verzögerung auf das Projektende auswirkt."
      ],
      theorie: [
        { titel: "Vorgänge und Abhängigkeiten", absaetze: [
          "Ein Projekt besteht aus Vorgängen. Jeder Vorgang hat eine Dauer und kann Vorgänger haben, die vorher abgeschlossen sein müssen. Vorgänge ohne gegenseitige Abhängigkeit können gleichzeitig laufen.",
          "Eine Tabelle mit Vorgang, Dauer und Vorgängern ist die Grundlage für einen Netzplan oder ein Balkendiagramm."
        ] },
        { titel: "Vorwärts und rückwärts rechnen", absaetze: [
          "Vorwärts: Ein Vorgang beginnt frühestens, wenn sein spätester Vorgänger fertig ist. Frühester Anfang plus Dauer ergibt das früheste Ende. Das größte früheste Ende ist die Projektdauer.",
          "Rückwärts: Der letzte Vorgang endet spätestens am Projektende. Ziehe seine Dauer ab, um den spätesten Anfang zu erhalten. Für jeden Vorgänger ist der kleinste späteste Anfang seiner direkten Nachfolger das späteste Ende. Ziehe wieder die Dauer ab."
        ] },
        { titel: "Puffer und kritischer Pfad", absaetze: [
          "Puffer ist die Zeit, um die ein Vorgang sich verschieben darf, ohne das Projektende zu verschieben: spätester Anfang minus frühester Anfang.",
          "Vorgänge ohne Puffer liegen auf einem kritischen Pfad. Laufen zwei davon parallel, gibt es mehrere Pfade. Eine Liste in Eingabereihenfolge ist noch kein Pfad. Nur zeitlich bindende Abhängigkeiten verbinden die Vorgänge. Jede Verzögerung auf einem kritischen Pfad verschiebt das Projektende."
        ] }
      ],
      praxis: {
        einleitung: "Mira plant in Arbeitstagen ab Tag 0. Die Lieferung dauert nach der Freigabe fünf Tage. Lade den Beispielplan in der Projektwerkstatt. Ergänze eine zweitägige Prüfung der fertigen Einweisungsunterlagen als Vorgang J. Die Übergabe erfordert jetzt die geprüften Unterlagen und den abgeschlossenen Systemtest. Notiere vor dem Rechnen die neuen Vorgänger, Start und Puffer von J sowie das Projektende. Wie wirkt sich ein vier Tage längerer Prüflauf aus?",
        tabellen: [
          { titel: "Vorgangsliste", spalten: ["ID", "Vorgang", "Dauer", "Vorgänger", "Frühester Anfang", "Puffer"], zeilen: [
            ["A", "Anforderungen klären", "2", "–", "0", "0"],
            ["B", "Ist-Zustand aufnehmen", "1", "A", "2", "0"],
            ["C", "Konzept erstellen", "2", "B", "3", "0"],
            ["D", "Freigabe einholen", "1", "C", "5", "0"],
            ["E", "Hardware bestellen und liefern lassen", "5", "D", "6", "0"],
            ["F", "Einweisungsunterlagen erstellen", "2", "D", "6", "5"],
            ["G", "Einrichten im Wartungsfenster", "1", "E", "11", "0"],
            ["H", "Testen", "1", "G", "12", "0"],
            ["I", "Übergeben und einweisen", "1", "H, F", "13", "0"]
          ] }
        ],
        hinweis: "Grundplan: 14 Arbeitstage, kritischer Pfad A → B → C → D → E → G → H → I. F hat 5 Tage Puffer. Ergänze J;2;F und ersetze die Zeile für I durch I;1;H,J. J beginnt frühestens an Tag 8 und spätestens an Tag 11, hat also 3 Tage Puffer. Der Plan bleibt bei 14 Tagen. Dauert J sechs statt zwei Tage, endet J an Tag 14 und das Projekt an Tag 15."
      },
      fragen: [
        { id: "q1", text: "Wie lange dauert das Projekt mindestens?", richtig: "t14", optionen: [
          { id: "t16", text: "16 Arbeitstage, die Summe aller Dauern." },
          { id: "t14", text: "14 Arbeitstage, das größte früheste Ende." },
          { id: "t11", text: "11 Arbeitstage, der Beginn der Einrichtung." }
        ] },
        { id: "q2", text: "Welcher Vorgang hat Puffer?", richtig: "unterlagen", optionen: [
          { id: "lieferung", text: "Hardware bestellen und liefern lassen" },
          { id: "test", text: "Testen" },
          { id: "unterlagen", text: "Einweisungsunterlagen erstellen" }
        ] },
        { id: "q3", text: "Die Lieferung verzögert sich um zwei Tage. Was folgt daraus?", richtig: "spaeter", optionen: [
          { id: "spaeter", text: "Das Projekt endet zwei Tage später, weil die Lieferung auf dem kritischen Pfad liegt." },
          { id: "puffer", text: "Nichts, der Puffer der Einweisungsunterlagen fängt die Verzögerung auf." },
          { id: "frueher", text: "Das Projekt endet früher, weil mehr Zeit für die Unterlagen bleibt." }
        ] },
        { id: "q4", text: "Warum wird die Hardware erst nach der Freigabe bestellt?", richtig: "freigabe", optionen: [
          { id: "lager", text: "Damit sie nicht zu lange im Lager liegt." },
          { id: "freigabe", text: "Weil vor der Freigabe nicht verbindlich feststeht, was gekauft wird." },
          { id: "egal", text: "Das ist egal, man kann auch vorher bestellen." }
        ] }
      ],
      merke: [
        "Ein Vorgang beginnt frühestens, wenn sein spätester Vorgänger fertig ist.",
        "Die Projektdauer ist das größte früheste Ende, nicht die Summe aller Dauern.",
        "Puffer = spätester Anfang − frühester Anfang.",
        "Verzögerungen auf dem kritischen Pfad verschieben das Projektende."
      ]
    },

    "lf12b-aenderung": {
      key: "it-ausbildung.lf12b-aenderung.v1",
      titel: "Änderungswünsche steuern und den Projektstand berichten",
      ziele: [
        "Du nimmst einen Änderungswunsch auf, ohne ihn sofort umzusetzen.",
        "Du bewertest die Auswirkungen auf Leistung, Zeit, Kosten und Risiko.",
        "Du weißt, dass eine Änderung erst nach Freigabe umgesetzt wird.",
        "Du stellst einen Projektstand sachlich mit einer Ampel dar."
      ],
      theorie: [
        { titel: "Änderungen sind normal", absaetze: [
          "Während eines Projekts entstehen neue Wünsche. Das ist kein Fehler. Problematisch wird es, wenn Änderungen nebenbei umgesetzt werden und am Ende niemand weiß, was vereinbart war.",
          "Ein Änderungswunsch wird deshalb schriftlich aufgenommen: Was soll sich ändern, warum, und wer hat es gewünscht."
        ] },
        { titel: "Auswirkungen bewerten", absaetze: [
          "Jede Änderung wird auf vier Größen geprüft: Leistung, Zeit, Kosten und Risiko. Oft verschiebt sich auch der kritische Pfad.",
          "Die Kundschaft erhält die Bewertung und entscheidet. Erst nach ihrer Freigabe wird die Änderung umgesetzt und das Pflichtenheft angepasst."
        ] },
        { titel: "Den Stand berichten", absaetze: [
          "Ein Statusbericht nennt, was erledigt ist, was offen ist, welche Abweichungen es gibt und was als Nächstes geschieht. Er beschreibt Tatsachen, keine Stimmung.",
          "Eine Ampel fasst zusammen: Grün heißt im Plan. Gelb heißt gefährdet, aber mit einer Maßnahme haltbar. Rot heißt nicht mehr haltbar, eine Entscheidung ist nötig."
        ] }
      ],
      praxis: {
        einleitung: "Am Tag 7 bittet der Inhaber um Zugriff für zwei Notebooks der Auslieferung (Ä-01). Bearbeite danach einen unabhängigen Fall Ä-02: Der Inhaber will für neue Mitarbeiter eine zweite Einweisung. Zwei Zusatzstunden zu je 75 € passen nur in den Plan, wenn der Schulungsraum heute reserviert wird. Notiere Antragsteller, Zweck, Leistung, Zeit, Nettopreis mit 10 % Zuschlag und Risiko. Schreibe eine Statuszeile mit Ampel und nächstem Schritt. Darf Mira die Einweisung schon verbindlich zusagen?",
        tabellen: [
          { titel: "Änderungsanfrage Ä-01", spalten: ["Größe", "Bewertung"], zeilen: [
            ["Leistung", "Zwei weitere Geräte erhalten Zugriff auf die Ablage"],
            ["Zeit", "plus 1 Arbeitstag für Einrichtung und Test"],
            ["Kosten", "plus 3 Stunden, interne Mehrkosten 225,00 € vor Zuschlag. Angebotspreis nach der Lernregel: 247,50 € netto."],
            ["Risiko", "mobile Geräte verlassen die Werkstatt, Verschlüsselung der Notebooks nötig"],
            ["Entscheidung", "offen, liegt beim Inhaber"]
          ] },
          { titel: "Statusbericht Tag 7", spalten: ["Bereich", "Stand", "Ampel"], zeilen: [
            ["Leistung", "Konzept freigegeben, Ä-01 in Bewertung", "gelb"],
            ["Termin", "Lieferung bestätigt, Einrichtung am Samstag möglich", "grün"],
            ["Kosten", "im Angebot, Ä-01 noch nicht enthalten", "grün"]
          ] }
        ],
        hinweis: "Mira richtet die Notebooks nicht nebenbei ein. Für Ä-02: Der Inhaber beantragt eine weitere Einweisung für neue Mitarbeiter. Zwei Stunden kosten intern 150 €, im Angebot 165,00 € netto. Termin gelb: Ohne Raum droht Verzug. Heute die Freigabe des Inhabers einholen, dann den Raum buchen, Angebot, Zeitplan und Pflichtenheft anpassen. Bis dahin bleibt die Zusage offen."
      },
      fragen: [
        { id: "q1", text: "Der Inhaber bittet am Telefon, zusätzlich zwei Notebooks einzubinden. Was macht Mira zuerst?", richtig: "aufnehmen", optionen: [
          { id: "sofort", text: "Sie richtet die Notebooks gleich mit ein, das spart Zeit." },
          { id: "aufnehmen", text: "Sie nimmt den Wunsch schriftlich auf und lässt die Auswirkungen bewerten." },
          { id: "ablehnen", text: "Sie lehnt ab, weil das Pflichtenheft feststeht." }
        ] },
        { id: "q2", text: "Wann wird die Änderung umgesetzt?", richtig: "freigabe", optionen: [
          { id: "freigabe", text: "Nachdem die Kundschaft die Bewertung mit Zeit und Kosten freigegeben hat." },
          { id: "sofort", text: "Sobald der Wunsch ausgesprochen ist." },
          { id: "ende", text: "Nach der Abnahme, ohne weitere Absprache." }
        ] },
        { id: "q3", text: "Ein Termin ist gefährdet, lässt sich mit einer Maßnahme aber halten. Welche Ampelfarbe passt?", richtig: "gelb", optionen: [
          { id: "gruen", text: "Grün" },
          { id: "gelb", text: "Gelb" },
          { id: "rot", text: "Rot" }
        ] },
        { id: "q4", text: "Was gehört in einen Statusbericht?", richtig: "tatsachen", optionen: [
          { id: "gefuehl", text: "Eine Einschätzung, wie gut die Stimmung im Team ist." },
          { id: "erfolge", text: "Nur das, was schon gut gelaufen ist." },
          { id: "tatsachen", text: "Erledigtes, Offenes, Abweichungen und die nächsten Schritte." }
        ] }
      ],
      merke: [
        "Änderungswünsche schriftlich aufnehmen, nicht nebenbei umsetzen.",
        "Auswirkungen auf Leistung, Zeit, Kosten und Risiko bewerten.",
        "Umgesetzt wird erst nach Freigabe. Danach wird das Pflichtenheft angepasst.",
        "Ampel: grün im Plan, gelb mit Maßnahme haltbar, rot Entscheidung nötig."
      ]
    },

    "lf12b-test": {
      key: "it-ausbildung.lf12b-test.v1",
      titel: "Testfälle aus Anforderungen ableiten und auswerten",
      ziele: [
        "Du leitest Testfälle aus den vereinbarten Anforderungen ab.",
        "Du beschreibst einen Testfall mit Ausgangslage, Schritten und erwartetem Ergebnis.",
        "Du vergleichst erwartetes und tatsächliches Ergebnis ehrlich.",
        "Du dokumentierst eine Abweichung, statt die Erwartung anzupassen."
      ],
      theorie: [
        { titel: "Woher Testfälle kommen", absaetze: [
          "Maßstab für den Test sind die Anforderungen aus dem Pflichtenheft. Zu jeder Muss-Anforderung gehört mindestens ein Testfall. Was nicht getestet wurde, gilt als ungeprüft.",
          "Technische Prüfungen des Dienstleisters und der Abnahmetest mit der Kundschaft ergänzen sich. Den Abnahmetest führen beide Seiten gemeinsam nach vereinbarten Kriterien durch."
        ] },
        { titel: "Aufbau eines Testfalls", absaetze: [
          "Ein Testfall nennt die geprüfte Anforderung, die Ausgangslage, die Testschritte und das erwartete Ergebnis. Nach dem Test kommen das tatsächliche Ergebnis, das Urteil bestanden oder nicht bestanden, Datum und prüfende Person hinzu.",
          "Ein Testfall ist so genau beschrieben, dass eine andere Person ihn wiederholen kann."
        ] },
        { titel: "Ehrlich auswerten", absaetze: [
          "Weicht das tatsächliche vom erwarteten Ergebnis ab, ist der Test nicht bestanden. Die Abweichung wird mit Beobachtung festgehalten und behoben. Danach wird erneut getestet.",
          "Wer die Erwartung nachträglich an das Ergebnis anpasst, verschleiert einen Mangel. Ändert sich eine Anforderung wirklich, braucht das eine Freigabe wie jede andere Änderung."
        ] }
      ],
      praxis: {
        einleitung: "Nach der Einrichtung am Samstag prüft Mira die Wiederherstellung. Entwirf auf Papier zu M2 (Datei zurückholen) und M3 (höchstens 30 Minuten) einen gemeinsamen Test mit zwei getrennten Urteilen. Notiere Ausgangslage, Schritte, Messbeginn, Messende und Soll. Werte danach die Messung im Protokoll aus und schreibe einen Fehlerbericht. Was musst du beim zweiten Lauf beibehalten?",
        tabellen: [
          { titel: "Testprotokoll", spalten: ["Nr.", "Anforderung", "Erwartet", "Tatsächlich", "Urteil"], zeilen: [
            ["T1", "M1, Zugriff der 8 Arbeitsplätze", "8 von 8 erfolgreich", "8 von 8 erfolgreich", "bestanden"],
            ["T2", "S1, Soll, nicht Muss", "≤ 5 s", "3,1 s", "bestanden"],
            ["T3", "M2, Wiederherstellung möglich", "Datei ist zurück", "Datei ist zurück", "bestanden"],
            ["T3b", "M3, höchstens 30 min", "≤ 30 min", "55 min", "nicht bestanden"],
            ["T4", "M5, Erfolg bis 06:00 Uhr", "Erfolgsmeldung bis 06:00 Uhr", "Meldung um 02:14 Uhr", "bestanden"],
            ["T5", "M4, Speicherorte", "nur Werkstatt und Sicherung außer Haus beim Inhaber, keine Cloud", "so vorgefunden", "bestanden"]
          ] }
        ],
        hinweis: "Beispiel: Die gesicherte Übungsdatei fehlt im Testordner, ein Vergleichsexemplar liegt bereit. Starte die Uhr mit dem Wiederherstellungsauftrag. Stoppe sie, sobald die Datei wieder lesbar ist. Vergleiche den Inhalt mit dem Original. T3: Inhalt identisch, bestanden. T3b: Soll höchstens 30 Minuten, Ist 55 Minuten, um 25 Minuten überschritten, nicht bestanden. Langsamen Datenträger prüfen, Ursache beheben und den Nachtest mit derselben Datei und Messregel getrennt protokollieren. Beide Läufe mit Datum und Prüfer festhalten. T2 prüft nur ein Soll, T5 die Speicherorte."
      },
      fragen: [
        { id: "q1", text: "Woraus werden die Testfälle abgeleitet?", richtig: "anforderungen", optionen: [
          { id: "anforderungen", text: "Aus den vereinbarten Anforderungen im Pflichtenheft." },
          { id: "gefuehl", text: "Aus dem, was der Technik spontan wichtig erscheint." },
          { id: "hersteller", text: "Aus der Werbebroschüre des Herstellers." }
        ] },
        { id: "q2", text: "T3b erwartet höchstens 30 Minuten, gemessen wurden 55. Wie ist es richtig?", richtig: "nicht", optionen: [
          { id: "bestanden", text: "Bestanden, die Datei kam ja zurück." },
          { id: "anpassen", text: "Die Erwartung auf 60 Minuten ändern, dann ist der Test bestanden." },
          { id: "nicht", text: "Nicht bestanden. Die Abweichung festhalten, beheben und erneut testen." }
        ] },
        { id: "q3", text: "Was gehört zu einem wiederholbaren Testfall?", richtig: "vollstaendig", optionen: [
          { id: "urteil", text: "Nur das Urteil bestanden oder nicht bestanden." },
          { id: "vollstaendig", text: "Anforderung, Ausgangslage, Testschritte, erwartetes und tatsächliches Ergebnis." },
          { id: "dauer", text: "Nur die Dauer, die der Test gebraucht hat." }
        ] },
        { id: "q4", text: "Wer führt den Abnahmetest durch?", richtig: "gemeinsam", optionen: [
          { id: "mira", text: "Mira allein, die Kundschaft unterschreibt danach." },
          { id: "gemeinsam", text: "Kundschaft und Dienstleister gemeinsam nach den vereinbarten Kriterien." },
          { id: "niemand", text: "Niemand, die technischen Tests reichen aus." }
        ] }
      ],
      merke: [
        "Jede Muss-Anforderung erhält mindestens einen Testfall.",
        "Ein Testfall ist so beschrieben, dass andere ihn wiederholen können.",
        "Abweichung heißt nicht bestanden. Festhalten, beheben, erneut testen.",
        "Die Erwartung wird nicht an das Ergebnis angepasst."
      ]
    },

    "lf12b-uebergabe": {
      key: "it-ausbildung.lf12b-uebergabe.v1",
      titel: "Übergeben, einweisen und die Abnahme protokollieren",
      ziele: [
        "Du nennst die Bestandteile einer Betriebsdokumentation.",
        "Du unterscheidest wesentliche und unwesentliche Mängel.",
        "Du weißt, was ein Abnahmeprotokoll festhält.",
        "Du übergibst Zugangsdaten getrennt von der Dokumentation."
      ],
      theorie: [
        { titel: "Dokumentation", absaetze: [
          "Die Betriebsdokumentation beschreibt den Aufbau, die Konfiguration, den Sicherungsplan, den Ablauf einer Wiederherstellung und die Ansprechpersonen. Sie ist so geschrieben, dass eine andere Fachkraft den Betrieb übernehmen kann.",
          "Die Benutzerdokumentation erklärt in einfachen Schritten, wie Mitarbeitende mit dem Ergebnis arbeiten. Zur Übergabe gehört eine Einweisung."
        ] },
        { titel: "Zugangsdaten", absaetze: [
          "Zugangsdaten stehen nicht im Klartext in der Dokumentation und gehen nicht per unverschlüsselter Mail an viele Personen. Sie werden getrennt und nur an die berechtigte Person übergeben, mit dem Hinweis, sie zu ändern."
        ] },
        { titel: "Abnahme und Mängel", absaetze: [
          "Mit der Abnahme bestätigt die Kundschaft, dass die vereinbarte Leistung im Wesentlichen erbracht ist. Das Protokoll hält Datum, Beteiligte, geprüften Umfang, Testergebnisse, festgestellte Mängel mit Frist und die Unterschriften fest.",
          "Ein wesentlicher Mangel betrifft eine Muss-Anforderung oder macht das Ergebnis unbrauchbar. Dann wird die Abnahme verweigert. Ein unwesentlicher Mangel kommt mit Frist in eine Mängelliste, die Abnahme kann trotzdem erfolgen."
        ] }
      ],
      praxis: {
        einleitung: "Eine Woche nach dem Nachtest von T3b findet die Übergabe statt. Mira weist zwei Mitarbeiter ein. Ein Kollege findet in der Betriebsmappe nur Netzplan, Konfiguration und Hotline. Was fehlt für den nächsten Datenverlust? Ergänze die Checkliste und notiere, wem du den versiegelten Umschlag mit den Zugangsdaten aushändigst. Prüfe dann, was im Protokollauszug vor der Unterzeichnung noch fehlt.",
        tabellen: [
          { titel: "Abnahmeprotokoll, Auszug", spalten: ["Punkt", "Eintrag"], zeilen: [
            ["Beteiligte", "Inhaber Kettenblatt, Ausbilder und Mira von Nordlicht IT-Service"],
            ["Geprüfter Umfang", "Muss M1, M2, M3, M4 und M5. Zusätzlich Soll S1. Kein ungeprüftes Muss."],
            ["Ergebnis Tests", "T1, T3, T4 und T5 bestanden. T3b nach Behebung in 18 Minuten bestanden. T2 ist ein bestandener Soll-Test."],
            ["Mängel", "Beschriftung der Kabel im Serverschrank fehlt, unwesentlich, Frist 14 Tage"],
            ["Übergeben", "Betriebsdokumentation, Benutzeranleitung, Zugangsdaten getrennt im verschlossenen Umschlag an den Inhaber"],
            ["Ergebnis", "abgenommen mit Mängelliste"]
          ] }
        ],
        hinweis: "Ergänze den Sicherungsplan mit Zeiten und Speicherorten und die Anleitung zur Wiederherstellung mit Erfolgskontrolle. Übergib den Umschlag nach Prüfung der Berechtigung persönlich an den Inhaber und weise auf den Passwortwechsel hin. Ergänze Datum und Unterschriften beider Seiten im Protokoll. Wäre M5 ausgefallen, hätte der Inhaber die Abnahme verweigern dürfen."
      },
      fragen: [
        { id: "q1", text: "Bei der Abnahme fehlt die Kabelbeschriftung im Serverschrank. Alles andere funktioniert. Wie geht es weiter?", richtig: "liste", optionen: [
          { id: "verweigern", text: "Die Abnahme wird verweigert." },
          { id: "liste", text: "Abnahme mit Mängelliste und Frist, weil der Mangel unwesentlich ist." },
          { id: "ignorieren", text: "Der Mangel wird nicht erwähnt, er ist ja klein." }
        ] },
        { id: "q2", text: "Die nächtliche Sicherung läuft nicht. Kann abgenommen werden?", richtig: "nein", optionen: [
          { id: "nein", text: "Nein, eine Muss-Anforderung ist nicht erfüllt. Das ist ein wesentlicher Mangel." },
          { id: "ja", text: "Ja, die Ablage selbst funktioniert." },
          { id: "spaeter", text: "Ja, die Sicherung kann man irgendwann nachholen." }
        ] },
        { id: "q3", text: "Wie werden die Zugangsdaten übergeben?", richtig: "getrennt", optionen: [
          { id: "doku", text: "Im Klartext in der Betriebsdokumentation, damit nichts verloren geht." },
          { id: "mail", text: "Per Mail an alle Mitarbeitenden." },
          { id: "getrennt", text: "Getrennt von der Dokumentation an die berechtigte Person, mit dem Hinweis, sie zu ändern." }
        ] },
        { id: "q4", text: "Was gehört in die Betriebsdokumentation?", richtig: "betrieb", optionen: [
          { id: "betrieb", text: "Aufbau, Konfiguration, Sicherungsplan, Wiederherstellungsablauf und Ansprechpersonen." },
          { id: "werbung", text: "Die Produktbeschreibungen des Herstellers." },
          { id: "angebot", text: "Nur das Angebot und die Rechnung." }
        ] }
      ],
      merke: [
        "Die Betriebsdokumentation befähigt eine andere Fachkraft, den Betrieb zu übernehmen.",
        "Zugangsdaten getrennt und nur an Berechtigte übergeben.",
        "Wesentlicher Mangel: Abnahme verweigern. Unwesentlicher Mangel: Mängelliste mit Frist.",
        "Das Abnahmeprotokoll hält Umfang, Ergebnisse, Mängel und Unterschriften fest."
      ]
    }
  };

  Object.keys(LEKTIONEN).forEach(function (id) {
    var l = LEKTIONEN[id];
    l.fragen.forEach(function (f) { f.optionen.forEach(Object.freeze); Object.freeze(f.optionen); Object.freeze(f); });
    Object.freeze(l.fragen);
    Object.freeze(l);
  });
  Object.freeze(LEKTIONEN);

  var STEPS = ["start", "theorie", "praxis", "exercise", "finish"];

  function lektion(id) {
    var l = LEKTIONEN[id];
    if (!l) throw new Error("Unbekannte Lektion: " + id);
    return l;
  }
  function pruefeAntworten(id, antworten) {
    antworten = antworten || {};
    var ergebnis = {};
    lektion(id).fragen.forEach(function (f) { ergebnis[f.id] = antworten[f.id] === f.richtig; });
    return ergebnis;
  }
  function alleRichtig(id, antworten) {
    var e = pruefeAntworten(id, antworten);
    return lektion(id).fragen.every(function (f) { return e[f.id] === true; });
  }
  function richtigeAnzahl(id, s) {
    s = s || {};
    if (!s.checked) return 0;
    var e = pruefeAntworten(id, s.answers);
    return lektion(id).fragen.filter(function (f) { return e[f.id]; }).length;
  }
  function total(id) { return lektion(id).fragen.length + 1; }
  function progress(id, s) { s = s || {}; return richtigeAnzahl(id, s) + (s.finish ? 1 : 0); }
  function barWidth(id, s) { return Math.round(progress(id, s) / total(id) * 100); }
  function progressText(id, s) { s = s || {}; return "Fortschritt: " + progress(id, s) + " von " + total(id) + " Schritten · Abschluss " + (s.finish ? "geöffnet" : "noch nicht geöffnet"); }
  function abgeschlossen(id, s) { s = s || {}; return !!s.finish && !!s.checked && alleRichtig(id, s.answers); }

  /* Ein gespeicherter Stand wird nur mit bekannten Frage- und Options-IDs übernommen. */
  function normalize(id, raw) {
    var s = { answers: {}, checked: false, finish: false, step: "start" };
    if (!raw || typeof raw !== "object") return s;
    lektion(id).fragen.forEach(function (f) {
      var wert = raw.answers && raw.answers[f.id];
      if (f.optionen.some(function (o) { return o.id === wert; })) s.answers[f.id] = wert;
    });
    s.checked = raw.checked === true;
    s.finish = raw.finish === true;
    s.step = STEPS.indexOf(raw.step) >= 0 ? raw.step : "start";
    return s;
  }

  var api = { FALL: FALL, LEKTIONEN: LEKTIONEN, STEPS: STEPS, lektion: lektion, pruefeAntworten: pruefeAntworten,
    alleRichtig: alleRichtig, progress: progress, barWidth: barWidth, progressText: progressText,
    abgeschlossen: abgeschlossen, normalize: normalize };
  g.LF12B_LEKTIONEN = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document || !g.document.body) return;

  var d = g.document, ID = d.body.getAttribute("data-page"), L = LEKTIONEN[ID];
  if (!L) return;
  var s = normalize(ID);
  function $(x) { return d.getElementById(x); }
  function el(tag, text) { var e = d.createElement(tag); if (text !== undefined) e.textContent = text; return e; }
  function load() { try { s = normalize(ID, JSON.parse(g.localStorage.getItem(L.key) || "null")); } catch (e) { s = normalize(ID); } }
  function speicherHinweis(text) {
    var p = $("speicher-hinweis");
    if (!p) return;
    p.textContent = text || "";
  }
  function save() {
    try { g.localStorage.setItem(L.key, JSON.stringify(s)); speicherHinweis(""); }
    catch (e) { speicherHinweis("Der Stand kann nicht gespeichert werden. Die Antworten bleiben nur für diesen Besuch erhalten."); }
    if (g.LERNFORTSCHRITT) g.LERNFORTSCHRITT.benachrichtigen();
  }
  function update() { $("bar").style.width = barWidth(ID, s) + "%"; $("pct").textContent = progressText(ID, s); }

  function tabelle(titel, spalten, zeilen) {
    var rahmen = el("div"); rahmen.className = "tabelle-rahmen";
    var tab = el("table"), kopf = el("tr");
    if (titel) tab.appendChild(el("caption", titel));
    spalten.forEach(function (k) { var th = el("th", k); th.scope = "col"; kopf.appendChild(th); });
    tab.appendChild(kopf);
    zeilen.forEach(function (werte) { var tr = el("tr"); werte.forEach(function (w) { tr.appendChild(el("td", w)); }); tab.appendChild(tr); });
    rahmen.appendChild(tab);
    return rahmen;
  }
  function liste(ziel, eintraege) { ziel.textContent = ""; eintraege.forEach(function (t) { ziel.appendChild(el("li", t)); }); }

  function inhalte() {
    liste($("ziele"), L.ziele);
    $("fall-hinweis").textContent = FALL;
    var th = $("theorie-inhalt"); th.textContent = "";
    L.theorie.forEach(function (abschnitt) {
      var art = el("article"); art.className = "step";
      art.appendChild(el("h3", abschnitt.titel));
      abschnitt.absaetze.forEach(function (p) { art.appendChild(el("p", p)); });
      th.appendChild(art);
    });
    var pr = $("praxis-inhalt"); pr.textContent = "";
    pr.appendChild(el("p", L.praxis.einleitung));
    L.praxis.tabellen.forEach(function (t) { pr.appendChild(tabelle(t.titel, t.spalten, t.zeilen)); });
    var hin = el("aside"); hin.className = "hinweis-box"; hin.textContent = L.praxis.hinweis; pr.appendChild(hin);
    if (ID === "lf12b-uebergabe") {
      var auftrag = el("a", "Praxisauftrag in der Projektwerkstatt: Entwirf eine Alternative, richte die Ablage ein, weise das Team ein und ziehe mit dem Inhaber Bilanz.");
      auftrag.href = "lf12b-projektwerkstatt.html#kettenblatt";
      pr.appendChild(el("p")).appendChild(auftrag);
    }
    liste($("merke"), L.merke);
  }

  function baueFragen() {
    var ziel = $("questions"); ziel.textContent = "";
    L.fragen.forEach(function (frage) {
      var field = el("fieldset"), group = el("div");
      field.className = "question"; field.appendChild(el("legend", frage.text)); group.className = "opts";
      frage.optionen.forEach(function (option) {
        var label = el("label"), input = el("input"), span = el("span", option.text);
        input.type = "radio"; input.name = frage.id; input.value = option.id; input.checked = s.answers[frage.id] === option.id;
        label.className = "opt"; label.append(input, span);
        input.addEventListener("change", function () {
          var gewaehlt = d.querySelector('input[name="' + frage.id + '"]:checked');
          if (gewaehlt) s.answers[frage.id] = gewaehlt.value; else delete s.answers[frage.id];
          s.checked = false; $("result").hidden = true;
          save(); update();
        });
        group.appendChild(label);
      });
      field.appendChild(group); ziel.appendChild(field);
    });
  }

  function auswerten() {
    s.checked = true;
    var e = pruefeAntworten(ID, s.answers), fb = $("feedback");
    fb.textContent = "";
    L.fragen.forEach(function (f, i) {
      var gewaehlt = f.optionen.find(function (o) { return o.id === s.answers[f.id]; });
      var fach = f.hinweis || (gewaehlt ? gewaehlt.text : "Wähle eine Antwort.");
      fb.appendChild(el("li", (!s.answers[f.id] ? "○ Nicht beantwortet: " : (e[f.id] ? "✓ Richtig: " : "✗ Noch nicht richtig: ")) + fach));
    });
    $("result").hidden = false;
    save(); update();
  }

  function go(id, fromHistory) {
    if (STEPS.indexOf(id) < 0) id = "start";
    STEPS.forEach(function (x) { $(x).hidden = x !== id; });
    d.querySelectorAll("[data-step]").forEach(function (b) { if (b.dataset.step === id) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    s.step = id;
    if (!fromHistory && g.history && g.history.pushState) g.history.pushState({ lf12bSchritt: id }, "", "");
    if (id === "finish" && !s.finish) s.finish = true;
    if (id === "finish") $("done").textContent = abgeschlossen(ID, s) ? "Lektion abgeschlossen." : "Du hast " + richtigeAnzahl(ID, s) + " von " + L.fragen.length + " Fragen richtig ausgewertet. Du kannst die Übung jederzeit fortsetzen.";
    save(); update(); $("main").focus(); g.scrollTo(0, 0);
  }

  function reset() {
    s = { answers: {}, checked: false, finish: false, step: s.step || "start" };
    baueFragen(); $("result").hidden = true; $("feedback").textContent = ""; $("done").textContent = "";
    save(); update();
  }

  d.querySelectorAll("[data-step]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.step); }); });
  d.querySelectorAll("[data-next]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.next); }); });
  if (g.addEventListener) g.addEventListener("popstate", function (event) { go(event && event.state ? event.state.lf12bSchritt : "start", true); });
  $("check").addEventListener("click", auswerten);
  $("reset").addEventListener("click", reset);
  $("reset-all").addEventListener("click", function () { if (g.confirm("Gespeicherten Lernfortschritt dieser Lektion zurücksetzen?")) { reset(); go("start"); } });
  load();
  inhalte();
  baueFragen();
  if (s.checked) auswerten();
  go(s.step, true);
  if (g.history && g.history.replaceState) g.history.replaceState({ lf12bSchritt: s.step }, "", "");
})(typeof window !== "undefined" ? window : globalThis);
