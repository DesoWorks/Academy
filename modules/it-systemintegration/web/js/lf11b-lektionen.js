/* Lernfeld 11b: weitere Lektionen zum sicheren Betrieb vernetzter IT-Systeme.
 * Eine Datei mit den Inhalten aller elf Lektionen und einer gemeinsamen Laufzeit.
 * Die Seite wählt ihre Lektion über data-page. Läuft vollständig im Browser bzw. in Node.
 * Kein Server, keine Fernverbindung, keine Zugangsdaten. Alle Fälle und Messwerte sind erfunden.
 * Die Regeln sind vereinfachte Lernregeln dieser Lektionen, keine Vorgabe eines echten Betriebs.
 * Antworten werden über die Options-ID gespeichert, nie über die Beschriftung. */
(function (g) {
  "use strict";

  var FALL = "Nordlicht IT-Service, Jonas, die Fährgesellschaft und der Server SRV-HAFEN-02 sind erfunden. Die Seite zeigt feste Übungswerte. Es gibt keine Verbindung zu einem Server, keine Anmeldung und keine Befehle, die ausgeführt werden.";

  var LEKTIONEN = {
    "lf11b-ueberwachung": {
      key: "it-ausbildung.lf11b-ueberwachung.v1",
      titel: "Einen Dienst mit Kennzahlen und Schwellwerten überwachen",
      ziele: [
        "Du nennst typische Kennzahlen, mit denen ein Dienst überwacht wird.",
        "Du ordnest einen Messwert über Warn- und kritische Grenze einem Zustand zu.",
        "Du beachtest, ob bei einer Kennzahl ein hoher oder ein niedriger Wert schlecht ist.",
        "Du meldest eine Warnung, statt eigenmächtig etwas zu verändern."
      ],
      theorie: [
        { titel: "Was Überwachung leistet", absaetze: [
          "Überwachung (Monitoring) misst in festen Abständen, wie es einem Dienst geht. So fällt eine Entwicklung auf, bevor Nutzer sie als Störung melden.",
          "Typische Kennzahlen sind Erreichbarkeit, Antwortzeit, Auslastung von Prozessor und Arbeitsspeicher, freier Speicherplatz, Fehlerrate und die Restlaufzeit von Zertifikaten."
        ] },
        { titel: "Zwei Grenzen je Kennzahl", absaetze: [
          "Für jede Kennzahl legt der Betrieb eine Warngrenze und eine kritische Grenze fest. Ist ein hoher Wert schlecht, ist der Zustand unterhalb der Warngrenze in Ordnung, ab der Warngrenze eine Warnung und ab der kritischen Grenze kritisch. Ist ein niedriger Wert schlecht, kehrt sich das um: unterhalb der Warngrenze besteht mindestens eine Warnung.",
          "Die Richtung zählt: Bei der Antwortzeit ist ein hoher Wert schlecht. Beim freien Speicherplatz oder der Restlaufzeit eines Zertifikats ist ein niedriger Wert schlecht. Diese Lektion zählt das Erreichen einer Grenze bereits zur schlechteren Stufe."
        ] },
        { titel: "Ausreißer und Alarmflut", absaetze: [
          "Ein einzelner kurzer Ausreißer ist oft harmlos. Sinnvoll ist ein Alarm erst, wenn ein Wert über mehrere Messungen hinweg jenseits der Grenze liegt.",
          "Meldet die Überwachung ständig Unwichtiges, gehen wichtige Meldungen unter. Grenzen werden deshalb begründet festgelegt und nicht einfach hochgesetzt, damit eine Meldung verschwindet."
        ] },
        { titel: "Überwachen heißt lesen", absaetze: [
          "Wer überwacht, verändert am Dienst nichts. Eine Warnung geht mit Kennzahl, Messwert und Uhrzeit an die zuständige Stelle."
        ] }
      ],
      praxis: {
        einleitung: "Jonas sieht sich um 09:15 Uhr die Überwachung von SRV-HAFEN-02 an. Er ordnet jeden Wert nach den Grenzen ein, die der Betrieb festgelegt hat.",
        tabellen: [
          { titel: "Messstand um 09:15 Uhr", spalten: ["Kennzahl", "Messwert", "Warnung ab", "Kritisch ab", "Schlecht ist", "Zustand"], zeilen: [
            ["Prozessorlast", "72 %", "80 %", "95 %", "hoch", "in Ordnung"],
            ["Freier Speicher Laufwerk D:", "12 %", "20 %", "10 %", "niedrig", "Warnung"],
            ["Antwortzeit Startseite", "2,6 s", "2 s", "5 s", "hoch", "Warnung"],
            ["Restlaufzeit Zertifikat", "6 Tage", "30 Tage", "7 Tage", "niedrig", "kritisch"]
          ] }
        ],
        hinweis: "Das Zertifikat ist kritisch, obwohl der Dienst gerade problemlos läuft. Läuft es ab, lehnen Browser die verschlüsselte Verbindung ab."
      },
      fragen: [
        { id: "q1", text: "Welchen Zustand hat der freie Speicherplatz auf Laufwerk D: mit 12 %?", richtig: "warnung", optionen: [
          { id: "ok", text: "In Ordnung, denn 12 % sind noch über der kritischen Grenze von 10 %." },
          { id: "warnung", text: "Warnung, denn die Warngrenze von 20 % ist unterschritten, die kritische Grenze von 10 % noch nicht." },
          { id: "kritisch", text: "Kritisch, denn jeder Wert unter 20 % ist kritisch." }
        ] },
        { id: "q2", text: "Warum ist das Zertifikat mit 6 Tagen Restlaufzeit kritisch, obwohl der Dienst läuft?", richtig: "grenze", optionen: [
          { id: "laeuft", text: "Es ist nicht kritisch, solange der Dienst erreichbar ist." },
          { id: "cpu", text: "Weil die Prozessorlast bei 72 % liegt." },
          { id: "grenze", text: "Die Restlaufzeit hat die kritische Grenze von 7 Tagen unterschritten. Danach würden Browser die Verbindung ablehnen." }
        ] },
        { id: "q3", text: "Die Prozessorlast steigt einmal kurz auf 97 % und liegt danach wieder bei 60 %. Was ist sinnvoll?", richtig: "dauer", optionen: [
          { id: "dauer", text: "Einen Alarm erst auslösen, wenn der Wert über mehrere Messungen hinweg über der Grenze liegt." },
          { id: "sofort", text: "Bei jedem einzelnen Ausreißer sofort alle Beteiligten anrufen." },
          { id: "abschalten", text: "Die Überwachung der Prozessorlast abschalten, weil sie zu oft meldet." }
        ] },
        { id: "q4", text: "Was macht Jonas, wenn eine Warnung erscheint?", richtig: "melden", optionen: [
          { id: "loeschen", text: "Dateien auf Laufwerk D: löschen, bis die Warnung verschwindet." },
          { id: "melden", text: "Kennzahl, Messwert und Uhrzeit an die zuständige Stelle geben und nichts eigenmächtig verändern." },
          { id: "grenze", text: "Die Warngrenze hochsetzen, damit die Meldung verschwindet." }
        ] }
      ],
      merke: [
        "Jede Kennzahl hat eine Warngrenze und eine kritische Grenze.",
        "Ob ein hoher oder ein niedriger Wert schlecht ist, hängt von der Kennzahl ab.",
        "Ein Alarm braucht einen anhaltenden Befund, nicht einen einzelnen Ausreißer.",
        "Wer überwacht, liest und meldet. Grenzen werden nicht verschoben, um Meldungen loszuwerden."
      ]
    },

    "lf11b-protokolle": {
      key: "it-ausbildung.lf11b-protokolle.v1",
      titel: "Protokolleinträge auswerten und zeitlich ordnen",
      ziele: [
        "Du liest Zeitstempel, Quelle, Schweregrad und Meldungstext eines Protokolleintrags.",
        "Du ordnest Einträge verschiedener Dienste zeitlich und erkennst den frühesten Hinweis.",
        "Du trennst einen zeitlichen Zusammenhang von einer bewiesenen Ursache.",
        "Du gehst sparsam mit personenbezogenen Angaben in Protokollen um."
      ],
      theorie: [
        { titel: "Aufbau eines Eintrags", absaetze: [
          "Protokolle (Logs) halten fest, was ein System oder Dienst getan hat. Ein auswertbarer Eintrag enthält einen Zeitstempel, die Quelle, einen Schweregrad wie Information, Warnung oder Fehler und einen Meldungstext."
        ] },
        { titel: "Zeit ist der rote Faden", absaetze: [
          "Wer Einträge mehrerer Dienste oder Server vergleicht, ordnet sie nach der Zeit. Das klappt nur, wenn die Uhren der Systeme synchronisiert sind, etwa über einen Zeitdienst. Weichen Uhren voneinander ab, kann die Reihenfolge verfälscht sein. Sie muss es aber nicht: Liegt der frühere Vorgang auch nach der abweichenden Uhr vor dem späteren, bleibt die Reihenfolge erhalten.",
          "Der früheste auffällige Eintrag ist oft ein besserer Ansatzpunkt als der lauteste Fehler am Ende."
        ] },
        { titel: "Zusammenhang ist kein Beweis", absaetze: [
          "Folgen zwei Ereignisse kurz aufeinander, ist das ein Hinweis. Ob das eine das andere verursacht hat, ist damit nicht bewiesen. In die Meldung gehört deshalb der beobachtete zeitliche Zusammenhang, gekennzeichnet als Hinweis."
        ] },
        { titel: "Protokolle schützen", absaetze: [
          "Protokolle enthalten oft personenbezogene Angaben wie Benutzernamen oder Adressen. Sie werden nur für den Zweck gelesen, für den sie geführt werden, und nur die nötigen Angaben werden weitergegeben.",
          "Einträge werden nicht verändert oder gelöscht. Ein verändertes Protokoll verliert seinen Wert als Nachweis."
        ] }
      ],
      praxis: {
        einleitung: "Zur Störung des Buchungsportals aus der ersten Lektion holt Jonas einen Protokollauszug von SRV-HAFEN-02. Er soll die Einträge ordnen und den Hinweis für die zuständige Stelle formulieren.",
        tabellen: [
          { titel: "Protokollauszug, Montag", spalten: ["Zeit", "Quelle", "Schweregrad", "Meldung"], zeilen: [
            ["08:02", "Sicherungsdienst", "Information", "Sicherung der Buchungsdaten gestartet"],
            ["08:09", "Datenbankdienst", "Warnung", "Antwortzeit über 2 Sekunden"],
            ["08:10", "Buchungsportal", "Fehler", "Zeitüberschreitung bei einer Datenbankabfrage"],
            ["08:14", "Anmeldedienst", "Information", "Benutzer jkoch angemeldet"],
            ["08:31", "Sicherungsdienst", "Information", "Sicherung der Buchungsdaten beendet"]
          ] }
        ],
        hinweis: "Jonas notiert: „Seit 08:09 Uhr Warnungen zur Antwortzeit der Datenbank, ab 08:10 Uhr Fehler im Portal. Zeitgleich lief von 08:02 bis 08:31 Uhr eine Sicherung. Zusammenhang möglich, nicht geprüft.“ Den Benutzernamen braucht die Meldung nicht."
      },
      fragen: [
        { id: "q1", text: "Welcher Eintrag ist der früheste Hinweis auf das Problem?", richtig: "w0809", optionen: [
          { id: "i0802", text: "08:02 Uhr: Die Sicherung wurde gestartet." },
          { id: "w0809", text: "08:09 Uhr: Die Datenbank meldet eine Antwortzeit über 2 Sekunden." },
          { id: "f0810", text: "08:10 Uhr: Das Portal meldet eine Zeitüberschreitung." }
        ] },
        { id: "q2", text: "Was belegt der Auszug zur laufenden Sicherung?", richtig: "zusammenhang", optionen: [
          { id: "beweis", text: "Die Sicherung ist nachweislich die Ursache der Störung." },
          { id: "unabhaengig", text: "Sicherung und Störung haben sicher nichts miteinander zu tun." },
          { id: "zusammenhang", text: "Einen zeitlichen Zusammenhang, der als Hinweis gemeldet wird, aber keine bewiesene Ursache." }
        ] },
        { id: "q3", text: "Warum müssen die Uhren aller Server synchronisiert sein?", richtig: "zeit", optionen: [
          { id: "zeit", text: "Sonst lassen sich Einträge verschiedener Systeme nicht verlässlich in die richtige Reihenfolge bringen." },
          { id: "speicher", text: "Damit Protokolle weniger Speicherplatz belegen." },
          { id: "schnell", text: "Damit die Dienste schneller antworten." }
        ] },
        { id: "q4", text: "Wie geht Jonas mit dem Eintrag „Benutzer jkoch angemeldet“ um?", richtig: "noetig", optionen: [
          { id: "loeschen", text: "Er löscht den Eintrag, damit niemand den Benutzernamen sieht." },
          { id: "vollstaendig", text: "Er schickt das gesamte Protokoll mit allen Benutzernamen an alle Beteiligten." },
          { id: "noetig", text: "Er lässt das Protokoll unverändert und übernimmt nur die Angaben, die die Meldung braucht." }
        ] }
      ],
      merke: [
        "Zeitstempel, Quelle, Schweregrad und Meldungstext machen einen Eintrag auswertbar.",
        "Ordnen nach der Zeit braucht synchronisierte Uhren.",
        "Ein zeitlicher Zusammenhang ist ein Hinweis, keine bewiesene Ursache.",
        "Protokolle bleiben unverändert, weitergegeben wird nur das Nötige."
      ]
    },

    "lf11b-schutzziele": {
      key: "it-ausbildung.lf11b-schutzziele.v1",
      titel: "Schutzziele, Bedrohungen und Schwachstellen unterscheiden",
      ziele: [
        "Du unterscheidest Vertraulichkeit, Integrität und Verfügbarkeit.",
        "Du ordnest einen Vorfall dem verletzten Schutzziel zu.",
        "Du trennst eine Bedrohung von einer Schwachstelle.",
        "Du erkennst verschiedene Arten von Bedrohungen."
      ],
      theorie: [
        { titel: "Drei Schutzziele", absaetze: [
          "Vertraulichkeit: Nur Berechtigte können Daten lesen. Integrität: Daten sind vollständig und unverfälscht, Änderungen sind nachvollziehbar. Verfügbarkeit: Daten und Dienste sind nutzbar, wenn sie gebraucht werden.",
          "Ein Vorfall kann mehrere Schutzziele berühren. Für die Einordnung zählt zuerst, welches Ziel unmittelbar verletzt ist."
        ] },
        { titel: "Bedrohung und Schwachstelle", absaetze: [
          "Eine Bedrohung ist ein mögliches Ereignis, das Schaden anrichten kann, zum Beispiel Schadsoftware, eine Täuschungsmail, ein Hardwaredefekt, ein Stromausfall oder ein Wasserschaden.",
          "Eine Schwachstelle ist eine Lücke, durch die eine Bedrohung wirksam werden kann, zum Beispiel ein fehlendes Sicherheitsupdate, ein schwaches Passwort oder ein Serverraum ohne Zutrittsregel. Gefährlich wird es, wenn beides zusammentrifft."
        ] },
        { titel: "Arten von Bedrohungen", absaetze: [
          "Bedrohungen können von außen oder innen kommen, absichtlich oder versehentlich entstehen. Sie können technisch, organisatorisch, menschlich oder durch die Umgebung wie Feuer und Wasser verursacht sein."
        ] }
      ],
      praxis: {
        einleitung: "Jonas sammelt für die Fährgesellschaft Vorfälle und Befunde der letzten Wochen und ordnet sie ein.",
        tabellen: [
          { titel: "Vorfälle und Befunde", spalten: ["Beobachtung", "Einordnung"], zeilen: [
            ["Eine Liste mit Kundennamen liegt für alle lesbar auf einem Netzlaufwerk.", "Vertraulichkeit verletzt"],
            ["Ein Fahrpreis in einer Buchung wurde unbemerkt verändert.", "Integrität verletzt"],
            ["Nach einem Stromausfall ist das Portal zwei Stunden nicht nutzbar.", "Verfügbarkeit verletzt"],
            ["Eine Täuschungsmail fordert das Buchungsteam zur Passworteingabe auf.", "Bedrohung, menschlich und absichtlich"],
            ["Auf SRV-HAFEN-02 fehlt ein Sicherheitsupdate seit drei Monaten.", "Schwachstelle"]
          ] }
        ],
        hinweis: "Die Täuschungsmail zielt auf Zugangsdaten und damit zuerst auf die Vertraulichkeit. Das fehlende Update greift nicht selbst an, es öffnet nur eine Tür."
      },
      fragen: [
        { id: "q1", text: "Eine Liste mit Kundennamen ist für alle lesbar. Welches Schutzziel ist verletzt?", richtig: "vertraulichkeit", optionen: [
          { id: "integritaet", text: "Integrität" },
          { id: "vertraulichkeit", text: "Vertraulichkeit" },
          { id: "verfuegbarkeit", text: "Verfügbarkeit" }
        ] },
        { id: "q2", text: "Ein Fahrpreis wird unbemerkt verändert. Welches Schutzziel ist verletzt?", richtig: "integritaet", optionen: [
          { id: "integritaet", text: "Integrität" },
          { id: "vertraulichkeit", text: "Vertraulichkeit" },
          { id: "verfuegbarkeit", text: "Verfügbarkeit" }
        ] },
        { id: "q3", text: "Was ist ein seit Monaten fehlendes Sicherheitsupdate?", richtig: "schwachstelle", optionen: [
          { id: "bedrohung", text: "Eine Bedrohung, denn es greift das System selbst an." },
          { id: "schutzziel", text: "Ein Schutzziel, denn es beschreibt, was erreicht werden soll." },
          { id: "schwachstelle", text: "Eine Schwachstelle, durch die eine Bedrohung wirksam werden kann." }
        ] },
        { id: "q4", text: "Das Portal ist nach einem Stromausfall zwei Stunden nicht nutzbar. Welches Schutzziel ist verletzt?", richtig: "verfuegbarkeit", optionen: [
          { id: "verfuegbarkeit", text: "Verfügbarkeit" },
          { id: "integritaet", text: "Integrität" },
          { id: "vertraulichkeit", text: "Vertraulichkeit" }
        ] }
      ],
      merke: [
        "Vertraulichkeit, Integrität und Verfügbarkeit sind die drei Schutzziele.",
        "Eine Bedrohung ist ein mögliches schädigendes Ereignis.",
        "Eine Schwachstelle ist die Lücke, durch die es wirksam wird.",
        "Bedrohungen kommen von innen und außen, absichtlich und versehentlich."
      ]
    },

    "lf11b-risiko": {
      key: "it-ausbildung.lf11b-risiko.v1",
      titel: "Risiken bewerten und Schutzmaßnahmen ableiten",
      ziele: [
        "Du bewertest ein Risiko aus Wahrscheinlichkeit und Schaden mit einer einfachen Matrix.",
        "Du unterscheidest technische und organisatorische Maßnahmen.",
        "Du kennst die Möglichkeiten, mit einem Risiko umzugehen.",
        "Du weißt, wer über ein verbleibendes Risiko entscheidet."
      ],
      theorie: [
        { titel: "Risiko einschätzen", absaetze: [
          "Ein Risiko ergibt sich aus der Wahrscheinlichkeit, dass ein Schaden eintritt, und aus der Höhe des Schadens. Diese Lektion bewertet beides in drei Stufen: 1 gering, 2 mittel, 3 hoch.",
          "Das Produkt beider Stufen ergibt die Risikostufe dieser Lektion: 1 bis 2 gering, 3 bis 4 mittel, 6 bis 9 hoch. Betriebe nutzen oft feinere Skalen, das Prinzip bleibt gleich."
        ] },
        { titel: "Maßnahmen", absaetze: [
          "Technische Maßnahmen wirken im System, zum Beispiel Sicherheitsupdates, Schutz vor Schadsoftware, Paketfilter, Verschlüsselung oder eine zweite Anmeldestufe.",
          "Organisatorische Maßnahmen regeln, wie Menschen arbeiten, zum Beispiel Schulungen, klare Zuständigkeiten, schriftliche Regeln oder das Vier-Augen-Prinzip bei wichtigen Änderungen."
        ] },
        { titel: "Mit einem Risiko umgehen", absaetze: [
          "Ein Risiko lässt sich vermeiden, indem man auf die riskante Tätigkeit verzichtet, vermindern durch Maßnahmen, übertragen etwa durch eine Versicherung, oder bewusst tragen.",
          "Nach allen Maßnahmen bleibt ein Restrisiko. Ob es getragen wird, entscheidet die verantwortliche Leitung. Wer ein Risiko erkennt, bewertet und meldet es, entscheidet aber nicht allein über seine Annahme."
        ] }
      ],
      praxis: {
        einleitung: "Jonas bewertet vier Risiken für den Betrieb der Fährgesellschaft und schlägt Maßnahmen vor. Die Entscheidung trifft die Leitung.",
        tabellen: [
          { titel: "Risikobewertung", spalten: ["Risiko", "Wahrscheinlichkeit", "Schaden", "Produkt", "Stufe", "Vorgeschlagene Maßnahme"], zeilen: [
            ["Täuschungsmail an das Buchungsteam", "3", "2", "6", "hoch", "Schulung und zweite Anmeldestufe"],
            ["Plattendefekt im Server ohne Spiegelung", "2", "3", "6", "hoch", "Platten spiegeln und Sicherung prüfen"],
            ["Brand im Serverraum", "1", "3", "3", "mittel", "Sicherung außer Haus, Rauchmelder"],
            ["Getränk über einer Tastatur", "2", "1", "2", "gering", "Ersatztastatur bereithalten"]
          ] }
        ],
        hinweis: "Die Tabelle ist ein Vorschlag. Erst die Leitung legt fest, welche Maßnahmen umgesetzt werden und welches Restrisiko bleibt."
      },
      fragen: [
        { id: "q1", text: "Täuschungsmail: Wahrscheinlichkeit 3, Schaden 2. Welche Stufe ergibt die Regel der Lektion?", richtig: "hoch", optionen: [
          { id: "gering", text: "Gering" },
          { id: "mittel", text: "Mittel" },
          { id: "hoch", text: "Hoch" }
        ] },
        { id: "q2", text: "Welche Maßnahme ist organisatorisch?", richtig: "schulung", optionen: [
          { id: "mfa", text: "Eine zweite Anmeldestufe für das Portal einschalten." },
          { id: "schulung", text: "Das Buchungsteam regelmäßig zu Täuschungsmails schulen." },
          { id: "update", text: "Fehlende Sicherheitsupdates einspielen." }
        ] },
        { id: "q3", text: "Wer entscheidet, ob ein Restrisiko getragen wird?", richtig: "leitung", optionen: [
          { id: "leitung", text: "Die verantwortliche Leitung, auf Grundlage der Bewertung." },
          { id: "jonas", text: "Jonas selbst, weil er das Risiko erkannt hat." },
          { id: "niemand", text: "Niemand, denn nach Maßnahmen bleibt kein Restrisiko." }
        ] },
        { id: "q4", text: "Brand im Serverraum: Wahrscheinlichkeit 1, Schaden 3. Welche Stufe?", richtig: "mittel", optionen: [
          { id: "gering", text: "Gering, weil ein Brand selten ist." },
          { id: "mittel", text: "Mittel, denn das Produkt ist 3." },
          { id: "hoch", text: "Hoch, weil der Schaden hoch ist." }
        ] }
      ],
      merke: [
        "Risiko entsteht aus Wahrscheinlichkeit und Schadenshöhe.",
        "Technische Maßnahmen wirken im System, organisatorische regeln das Arbeiten.",
        "Vermeiden, vermindern, übertragen oder bewusst tragen.",
        "Über ein Restrisiko entscheidet die Leitung."
      ]
    },

    "lf11b-zugriff": {
      key: "it-ausbildung.lf11b-zugriff.v1",
      titel: "Zugriffe nach dem Prinzip der geringsten Rechte vergeben",
      ziele: [
        "Du unterscheidest Anmeldung und Berechtigung.",
        "Du vergibst Rechte über Rollen und nur im nötigen Umfang.",
        "Du erkennst, wann Rechte entzogen werden müssen.",
        "Du begründest, warum gemeinsame Konten und dauerhafte Verwaltungsrechte vermieden werden."
      ],
      theorie: [
        { titel: "Anmeldung und Berechtigung", absaetze: [
          "Die Anmeldung (Authentifizierung) prüft, wer jemand ist. Die Berechtigung (Autorisierung) legt fest, was diese Person danach tun darf. Beides wird getrennt geregelt.",
          "Eine zweite Anmeldestufe, etwa ein Code aus einer App, schützt zusätzlich, wenn ein Passwort in falsche Hände geraten ist."
        ] },
        { titel: "So wenig wie möglich, so viel wie nötig", absaetze: [
          "Jedes Konto erhält nur die Rechte, die für die Aufgabe nötig sind. Rechte werden über Rollen vergeben, etwa Buchung oder Buchhaltung, statt jedem Konto einzeln Rechte zuzuweisen.",
          "Verwaltungsaufgaben erledigt man mit einem eigenen Verwaltungskonto. Der Alltag läuft über ein normales Konto, damit ein Fehler oder eine Schadsoftware nicht sofort volle Rechte hat."
        ] },
        { titel: "Rechte pflegen", absaetze: [
          "Endet eine Vertretung, wechselt jemand die Abteilung oder verlässt den Betrieb, werden Rechte zeitnah angepasst oder entzogen. Regelmäßige Rechteprüfungen finden übrig gebliebene Rechte.",
          "Gemeinsam genutzte Konten machen unklar, wer was getan hat. Jede Person erhält ein eigenes Konto."
        ] }
      ],
      praxis: {
        einleitung: "Jonas prüft die Konten des Buchungsportals. Die Leitung hat Rollen festgelegt. Er findet drei Abweichungen und meldet sie.",
        tabellen: [
          { titel: "Rollen der Fährgesellschaft", spalten: ["Rolle", "Buchungen lesen", "Buchungen anlegen", "Rechnungen lesen", "Einstellungen ändern"], zeilen: [
            ["Buchung", "ja", "ja", "nein", "nein"],
            ["Buchhaltung", "ja", "nein", "ja", "nein"],
            ["Praktikum", "ja", "nein", "nein", "nein"],
            ["Verwaltung", "ja", "ja", "ja", "ja"]
          ] },
          { titel: "Befunde der Prüfung", spalten: ["Befund", "Problem", "Vorschlag"], zeilen: [
            ["Eine Praktikantin hat seit einer Vertretung noch die Rolle Verwaltung.", "mehr Rechte als nötig", "auf Rolle Praktikum zurücksetzen"],
            ["Das Konto eines ausgeschiedenen Mitarbeiters ist aktiv.", "Zugang ohne Aufgabe", "Konto sperren"],
            ["Drei Personen teilen sich das Konto „buchung1“.", "nicht nachvollziehbar, wer was getan hat", "eigene Konten anlegen"]
          ] }
        ],
        hinweis: "Jonas ändert die Konten nicht selbst. Er meldet die Befunde mit Vorschlag an die zuständige Stelle."
      },
      fragen: [
        { id: "q1", text: "Wie hängen Anmeldung und Berechtigung zusammen?", richtig: "trennung", optionen: [
          { id: "gleich", text: "Es ist dasselbe: Wer sich anmelden kann, darf alles." },
          { id: "trennung", text: "Die Anmeldung prüft, wer jemand ist. Die Berechtigung legt fest, was er danach tun darf." },
          { id: "umgekehrt", text: "Die Berechtigung prüft das Passwort, die Anmeldung vergibt Rechte." }
        ] },
        { id: "q2", text: "Die Vertretung der Praktikantin ist beendet. Was passiert mit der Rolle Verwaltung?", richtig: "entziehen", optionen: [
          { id: "behalten", text: "Sie behält die Rolle, falls wieder eine Vertretung nötig wird." },
          { id: "erweitern", text: "Sie erhält zusätzlich die Rolle Buchhaltung." },
          { id: "entziehen", text: "Die Rolle wird entzogen, sie erhält wieder nur die Rolle Praktikum." }
        ] },
        { id: "q3", text: "Was ist das Problem am gemeinsamen Konto „buchung1“?", richtig: "nachvollzug", optionen: [
          { id: "nachvollzug", text: "Es ist nicht nachvollziehbar, welche Person was getan hat." },
          { id: "keins", text: "Es gibt keins, solange das Passwort lang genug ist." },
          { id: "kosten", text: "Es verursacht zu hohe Lizenzkosten." }
        ] },
        { id: "q4", text: "Jonas braucht für eine Aufgabe Verwaltungsrechte. Wie ist es richtig?", richtig: "getrennt", optionen: [
          { id: "dauerhaft", text: "Sein Alltagskonto erhält dauerhaft Verwaltungsrechte." },
          { id: "kollege", text: "Er nutzt das Passwort eines Kollegen mit Verwaltungsrechten." },
          { id: "getrennt", text: "Er nutzt ein eigenes Verwaltungskonto nur für diese Aufgabe und arbeitet sonst mit seinem normalen Konto." }
        ] }
      ],
      merke: [
        "Anmeldung klärt, wer jemand ist. Berechtigung klärt, was er darf.",
        "Rechte über Rollen und nur im nötigen Umfang vergeben.",
        "Rechte bei Wechsel oder Austritt zeitnah entziehen.",
        "Eigene Konten für jede Person, eigene Verwaltungskonten für Verwaltung."
      ]
    },

    "lf11b-sicherung": {
      key: "it-ausbildung.lf11b-sicherung.v1",
      titel: "Datensicherung planen und die Wiederherstellung prüfen",
      ziele: [
        "Du unterscheidest Voll-, differenzielle und inkrementelle Sicherung.",
        "Du bestimmst, welche Sicherungen für eine Wiederherstellung nötig sind.",
        "Du schätzt den möglichen Datenverlust aus dem Sicherungszeitpunkt ab.",
        "Du weißt, dass erst eine geprüfte Wiederherstellung eine Sicherung belegt."
      ],
      theorie: [
        { titel: "Drei Sicherungsarten", absaetze: [
          "Eine Vollsicherung sichert alle ausgewählten Daten. Eine differenzielle Sicherung sichert alle Änderungen seit der letzten Vollsicherung. Eine inkrementelle Sicherung sichert nur die Änderungen seit der letzten Sicherung, gleich welcher Art.",
          "Zur Wiederherstellung braucht man bei differenzieller Sicherung die letzte Vollsicherung und die letzte differenzielle. Bei inkrementeller Sicherung braucht man die letzte Vollsicherung und alle inkrementellen Sicherungen danach in der richtigen Reihenfolge."
        ] },
        { titel: "Wie viel darf verloren gehen", absaetze: [
          "Was nach der letzten Sicherung geändert wurde, ist bei einem Ausfall verloren. Der Betrieb legt fest, wie viel Datenverlust, gemessen in Zeit, höchstens hinnehmbar ist (Recovery Point Objective, RPO), und wie lange die Wiederherstellung höchstens dauern darf (Recovery Time Objective, RTO).",
          "Für die Aufbewahrung hilft die 3-2-1-Regel: drei Kopien der Daten, auf zwei verschiedenen Medien, eine davon an einem anderen Standort. Eine vom Netz getrennte Kopie schützt zusätzlich vor einem Netzangriff. Sie ersetzt die räumliche Trennung nicht: Eine abgezogene Platte neben dem Server trifft derselbe Raumbrand."
        ] },
        { titel: "Belegt ist, was zurückkommt", absaetze: [
          "Eine Meldung „Sicherung erfolgreich“ zeigt nur, dass geschrieben wurde. Ob sich die Daten zurückholen lassen, zeigt erst ein Wiederherstellungstest.",
          "Gespiegelte Platten sind keine Sicherung. Ein Spiegel überträgt versehentliches Löschen oder eine Verschlüsselung durch Schadsoftware sofort auf beide Platten."
        ] }
      ],
      praxis: {
        einleitung: "Der Sicherungsplan der Buchungsdaten: sonntags Vollsicherung, montags bis samstags inkrementelle Sicherung, jeweils um 22:00 Uhr. Am Donnerstag um 10:00 Uhr fällt der Datenträger aus.",
        tabellen: [
          { titel: "Sicherungsplan", spalten: ["Tag", "So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"], zeilen: [
            ["Art um 22:00 Uhr", "voll", "inkrementell", "inkrementell", "inkrementell", "inkrementell", "inkrementell", "inkrementell"]
          ] },
          { titel: "Wiederherstellung nach dem Ausfall am Donnerstag 10:00 Uhr", spalten: ["Frage", "Antwort"], zeilen: [
            ["Letzte abgeschlossene Sicherung", "Mittwoch 22:00 Uhr"],
            ["Nötige Sicherungen", "Vollsicherung So, dann inkrementell Mo, Di und Mi"],
            ["Möglicher Datenverlust", "Änderungen von Mittwoch 22:00 bis Donnerstag 10:00 Uhr, also 12 Stunden"]
          ] }
        ],
        hinweis: "Mit differenzieller statt inkrementeller Sicherung bräuchte Jonas nur die Vollsicherung vom Sonntag und die differenzielle Sicherung vom Mittwoch. Die Betriebswerkstatt rechnet beide Fälle nach."
      },
      fragen: [
        { id: "q1", text: "Welche Sicherungen braucht Jonas für die Wiederherstellung am Donnerstag?", richtig: "kette", optionen: [
          { id: "mittwoch", text: "Nur die inkrementelle Sicherung vom Mittwoch." },
          { id: "vollmi", text: "Die Vollsicherung vom Sonntag und die Sicherung vom Mittwoch." },
          { id: "kette", text: "Die Vollsicherung vom Sonntag und die inkrementellen Sicherungen von Montag, Dienstag und Mittwoch." }
        ] },
        { id: "q2", text: "Gesichert wird um 22:00 Uhr, der Ausfall ist um 10:00 Uhr. Wie viel Zeit an Änderungen kann verloren sein?", richtig: "zwoelf", optionen: [
          { id: "null", text: "Nichts, denn es gibt eine Sicherung." },
          { id: "zwoelf", text: "12 Stunden" },
          { id: "vierundzwanzig", text: "24 Stunden" }
        ] },
        { id: "q3", text: "Wann ist belegt, dass die Sicherung brauchbar ist?", richtig: "test", optionen: [
          { id: "meldung", text: "Wenn die Sicherungssoftware „erfolgreich“ meldet." },
          { id: "test", text: "Wenn eine Wiederherstellung getestet wurde und die Daten vollständig zurückkamen." },
          { id: "groesse", text: "Wenn die Sicherungsdatei ungefähr so groß ist wie die Daten." }
        ] },
        { id: "q4", text: "Der Server hat gespiegelte Platten. Ersetzt das die Sicherung?", richtig: "nein", optionen: [
          { id: "nein", text: "Nein, der Spiegel überträgt Löschen und Verschlüsselung sofort auf beide Platten." },
          { id: "ja", text: "Ja, die Daten liegen doch doppelt vor." },
          { id: "halb", text: "Ja, aber nur für die Hälfte der Daten." }
        ] }
      ],
      merke: [
        "Differenziell: seit der letzten Vollsicherung. Inkrementell: seit der letzten Sicherung.",
        "Inkrementell braucht die ganze Kette ab der Vollsicherung.",
        "Was nach der letzten Sicherung geändert wurde, kann verloren sein.",
        "Erst ein Wiederherstellungstest belegt die Sicherung. Ein Spiegel ist keine Sicherung."
      ]
    },

    "lf11b-verfuegbarkeit": {
      key: "it-ausbildung.lf11b-verfuegbarkeit.v1",
      titel: "Verfügbarkeit berechnen und Redundanz einordnen",
      ziele: [
        "Du berechnest die erlaubte Ausfallzeit aus einer vereinbarten Verfügbarkeit.",
        "Du prüfst, ob gemessene Ausfallzeiten eine Vereinbarung einhalten.",
        "Du berechnest die Gesamtverfügbarkeit hintereinander geschalteter Bausteine.",
        "Du erkennst einen einzelnen Ausfallpunkt und wie Redundanz ihn entschärft."
      ],
      theorie: [
        { titel: "Verfügbarkeit in Prozent", absaetze: [
          "Verfügbarkeit ist der Anteil der vereinbarten Zeit, in der ein Dienst nutzbar war: Verfügbarkeit = (Gesamtzeit − Ausfallzeit) ÷ Gesamtzeit.",
          "Umgekehrt ergibt sich die erlaubte Ausfallzeit: Gesamtzeit × (100 % − Verfügbarkeit). Ein Monat mit 30 Tagen hat 43 200 Minuten. Bei 99,9 % sind 0,1 % davon erlaubt, also 43,2 Minuten.",
          "Ob geplante Wartung als Ausfall zählt, regelt die Vereinbarung. Ohne Regelung zählt die Zeit, in der der Dienst nicht nutzbar war. Eine unterbrechungsfreie Wartung ist dann kein Ausfall, eine durchgehende Unterbrechung schon."
        ] },
        { titel: "Bausteine hintereinander", absaetze: [
          "Braucht ein Dienst mehrere Bausteine gleichzeitig, etwa Server und Internetleitung, und fallen sie unabhängig voneinander aus, werden ihre Verfügbarkeiten multipliziert. Das Ergebnis ist höchstens so hoch wie die geringste Einzelverfügbarkeit, nie höher. Gleich hoch ist es nur, wenn alle anderen Bausteine 100 % haben. Liegen alle Ausfälle eines Bausteins innerhalb der Ausfälle eines anderen, gilt diese Multiplikation nicht."
        ] },
        { titel: "Redundanz", absaetze: [
          "Ein einzelner Ausfallpunkt ist ein Baustein ohne Ersatz, dessen Ausfall den ganzen Dienst stoppt. Redundanz stellt einen zweiten Baustein daneben, etwa eine zweite Leitung oder ein zweites Netzteil.",
          "Für zwei Bausteine nebeneinander, von denen einer genügt, gilt nur unter der Annahme unabhängiger Ausfälle: Die Verfügbarkeit ist 1 − (1 − a) × (1 − b). Gleiche Einzelverfügbarkeit reicht dafür nicht. Zwei Leitungen mit je 99,5 % über dasselbe Kabel im selben Graben fallen beim Baggerschaden gemeinsam aus, dann bringt die Formel einen zu guten Wert."
        ] }
      ],
      praxis: {
        einleitung: "Das Buchungsportal braucht den Server (99,9 %) und eine Internetleitung (99,5 %). Vereinbart sind 99,9 % auf einen Monat mit 30 Tagen. Für alle Rechnungen unten wird angenommen, dass die Bausteine unabhängig voneinander ausfallen, auch die beiden Leitungen.",
        tabellen: [
          { titel: "Rechnung", spalten: ["Frage", "Rechenweg", "Ergebnis"], zeilen: [
            ["Erlaubte Ausfallzeit bei 99,9 %", "43 200 min × 0,001", "43,2 Minuten"],
            ["Gemessen: 90 Minuten Ausfall", "(43 200 − 90) ÷ 43 200", "rund 99,79 %, Vereinbarung nicht eingehalten"],
            ["Server und eine Leitung hintereinander (unabhängig)", "0,999 × 0,995 = 0,994005", "99,4005 %"],
            ["Zwei Leitungen nebeneinander (nur bei unabhängigen Ausfällen)", "1 − 0,005 × 0,005 = 0,999975", "99,9975 %"],
            ["Server und zwei Leitungen (unabhängig)", "0,999 × 0,999975 = 0,998975025", "99,8975025 %, vor dem Runden verglichen: unter 99,9 %"]
          ] }
        ],
        hinweis: "Mit einer Leitung ist sie der einzelne Ausfallpunkt. Auch mit zwei Leitungen werden 99,9 % rechnerisch knapp verfehlt: 99,8975025 % ist kleiner als 99,9 %. Gerundet auf zwei Stellen stünde dort 99,90 %. Deshalb wird vor dem Runden verglichen. Jetzt begrenzt der Server mit 99,9 % das Ergebnis. Die Werte sind erfundene Übungswerte."
      },
      fragen: [
        { id: "q1", text: "Vereinbart sind 99,9 % auf 30 Tage. Wie viel Ausfallzeit ist erlaubt?", richtig: "m43", optionen: [
          { id: "m4", text: "4,32 Minuten" },
          { id: "m43", text: "43,2 Minuten" },
          { id: "m432", text: "432 Minuten" }
        ] },
        { id: "q2", text: "Server (99,9 %) und Leitung (99,5 %) werden beide gebraucht. Die Ausfälle gelten als unabhängig. Wie hoch ist die Gesamtverfügbarkeit?", richtig: "kleiner", optionen: [
          { id: "groesser", text: "99,9 %, denn der bessere Wert zählt." },
          { id: "mittel", text: "99,7 %, der Mittelwert beider Bausteine." },
          { id: "kleiner", text: "99,4005 %, also höchstens so hoch wie der schwächste Baustein, hier sogar darunter." }
        ] },
        { id: "q3", text: "Was ist ein einzelner Ausfallpunkt?", richtig: "einzeln", optionen: [
          { id: "einzeln", text: "Ein Baustein ohne Ersatz, dessen Ausfall den ganzen Dienst stoppt." },
          { id: "wartung", text: "Ein geplantes Wartungsfenster." },
          { id: "messung", text: "Eine einzelne Messung der Überwachung." }
        ] },
        { id: "q4", text: "Im Monat mit 30 Tagen fiel das Portal 90 Minuten aus. Sind 99,9 % eingehalten?", richtig: "nein", optionen: [
          { id: "ja", text: "Ja, 90 Minuten sind weniger als zwei Stunden." },
          { id: "unklar", text: "Das lässt sich nur beim Hersteller klären." },
          { id: "nein", text: "Nein, das sind rund 99,79 %. Erlaubt wären 43,2 Minuten." }
        ] }
      ],
      merke: [
        "Erlaubte Ausfallzeit = Gesamtzeit × (100 % − Verfügbarkeit).",
        "Hintereinander und unabhängig: die Verfügbarkeiten werden multipliziert. Das Ergebnis liegt höchstens bei der geringsten Einzelverfügbarkeit.",
        "Redundanz entschärft einen einzelnen Ausfallpunkt. Die Parallelformel gilt nur bei unabhängigen Ausfällen.",
        "Vor dem Runden vergleichen: 99,8975025 % erreichen 99,9 % nicht.",
        "Ob Wartung zählt, regelt die Vereinbarung."
      ]
    },

    "lf11b-netzsicherheit": {
      key: "it-ausbildung.lf11b-netzsicherheit.v1",
      titel: "Netze trennen: Segmente, Paketfilter und VPN",
      ziele: [
        "Du begründest, warum ein Netz in Segmente mit unterschiedlichem Schutzbedarf geteilt wird.",
        "Du liest eine Paketfilterregel als Satz: von wo, wohin, welcher Dienst, erlauben oder verwerfen.",
        "Du erklärst, warum am Ende einer Regelliste alles Übrige verworfen wird.",
        "Du ordnest ein, wofür ein VPN schützt und wofür nicht."
      ],
      theorie: [
        { titel: "Segmente", absaetze: [
          "Ein flaches Netz lässt jedes Gerät mit jedem anderen sprechen. Gelangt Schadsoftware auf einen Arbeitsplatz, erreicht sie auch Server, Drucker und Kassen. Segmentierung teilt das Netz in Bereiche mit ähnlichem Schutzbedarf, zum Beispiel Arbeitsplätze, Server, Gäste und Verwaltung der Netztechnik.",
          "Zwischen den Segmenten entscheidet ein Paketfilter, welche Verbindungen erlaubt sind. Ein Segment verringert so den Schaden eines Vorfalls, es verhindert den Vorfall aber nicht."
        ] },
        { titel: "Regeln lesen", absaetze: [
          "Eine Regel beschreibt Herkunft, Ziel, Dienst und Aktion. Die Liste wird von oben nach unten gelesen, die erste passende Regel entscheidet.",
          "Am Ende steht eine Regel, die alles Übrige verwirft. Erlaubt ist damit nur, was ausdrücklich freigegeben wurde. Eine Regel „alles erlauben“ weiter oben hebt diesen Schutz auf, auch wenn die Schlussregel noch dasteht."
        ] },
        { titel: "VPN", absaetze: [
          "Ein VPN baut einen verschlüsselten Tunnel durch ein fremdes Netz, etwa vom Notebook im Homeoffice ins Firmennetz. Unterwegs kann niemand mitlesen oder unbemerkt verändern.",
          "Ein VPN prüft nicht, ob das Notebook selbst sauber ist. Wer im Tunnel ist, darf nur in die Segmente, die die Regeln für VPN-Zugänge freigeben."
        ] }
      ],
      praxis: {
        einleitung: "Jonas prüft den Entwurf für das Netz der Fährgesellschaft. Es gibt vier Segmente: Arbeitsplätze, Server, Gäste-WLAN im Terminal und VPN-Zugänge. Die Regeln sind in Worten beschrieben, es gibt keine echten Adressen und keine echte Firewall.",
        tabellen: [
          { titel: "Regelentwurf, von oben nach unten", spalten: ["Nr.", "Von", "Nach", "Dienst", "Aktion"], zeilen: [
            ["1", "Arbeitsplätze", "Server", "Buchungsdienst", "erlauben"],
            ["2", "VPN-Zugänge", "Server", "Buchungsdienst", "erlauben"],
            ["3", "Gäste-WLAN", "Internet", "Webseiten", "erlauben"],
            ["4", "Gäste-WLAN", "alle Segmente", "alle Dienste", "erlauben"],
            ["5", "alle", "alle", "alle", "verwerfen"]
          ] },
          { titel: "Befund", spalten: ["Regel", "Problem", "Vorschlag"], zeilen: [
            ["4", "Gäste erreichen alle vier internen Segmente, auch Server und Arbeitsplätze. Für diese Zugriffe passt Regel 4 zuerst, Regel 5 greift dort nicht.", "Regel 4 streichen"],
            ["5", "keins", "bleibt als letzte Regel"]
          ] }
        ],
        hinweis: "Jonas ändert keine Regel selbst. Er meldet den Befund mit Begründung an die zuständige Stelle. Die Regeln sind erfundene Übungsregeln."
      },
      fragen: [
        { id: "q1", text: "Warum wird das Gäste-WLAN vom Servernetz getrennt?", richtig: "schaden", optionen: [
          { id: "schneller", text: "Damit das WLAN schneller wird." },
          { id: "schaden", text: "Damit ein unbekanntes Gerät im Gästenetz die Server nicht erreicht." },
          { id: "lizenz", text: "Weil Gäste sonst Lizenzen verbrauchen." }
        ] },
        { id: "q2", text: "Was bewirkt Regel 4 im Entwurf?", richtig: "aufheben", optionen: [
          { id: "aufheben", text: "Gäste erreichen alle vier internen Segmente, weil die erste passende Regel entscheidet. Für diese Zugriffe greift Regel 5 nicht." },
          { id: "nichts", text: "Nichts, Regel 5 verwirft ohnehin alles." },
          { id: "internet", text: "Sie erlaubt nur den Weg ins Internet." }
        ] },
        { id: "q3", text: "Wozu dient die letzte Regel „alle, alle, alle, verwerfen“?", richtig: "rest", optionen: [
          { id: "rest", text: "Alles, was keine Regel darüber ausdrücklich erlaubt, wird verworfen." },
          { id: "neustart", text: "Sie startet den Paketfilter neu." },
          { id: "protokoll", text: "Sie schaltet nur die Protokollierung ein." }
        ] },
        { id: "q4", text: "Eine Mitarbeiterin arbeitet über VPN. Was leistet das VPN?", richtig: "tunnel", optionen: [
          { id: "virus", text: "Es entfernt Schadsoftware vom Notebook." },
          { id: "alles", text: "Es erlaubt ihr den Zugang zu allen Segmenten." },
          { id: "tunnel", text: "Es schützt die Verbindung unterwegs vor Mitlesen und Verändern. Wohin sie darf, regeln die Filterregeln." }
        ] }
      ],
      merke: [
        "Segmente begrenzen den Schaden eines Vorfalls.",
        "Die erste passende Regel entscheidet.",
        "Am Ende wird alles Übrige verworfen.",
        "Ein VPN schützt den Weg, nicht das Gerät."
      ]
    },

    "lf11b-patch": {
      key: "it-ausbildung.lf11b-patch.v1",
      titel: "Schwachstellen behandeln: der Patchablauf",
      ziele: [
        "Du beschreibst die Schritte eines geordneten Patchablaufs.",
        "Du ordnest ein Update nach Schweregrad und Betroffenheit ein.",
        "Du begründest Test, Wartungsfenster und Rückfallweg.",
        "Du weißt, dass ein Patch erst nach einer Kontrolle als eingespielt gilt."
      ],
      theorie: [
        { titel: "Von der Meldung zum Patch", absaetze: [
          "Ein Hersteller meldet eine Schwachstelle und ein Update. Der Betrieb prüft zuerst, ob er betroffen ist: Läuft das Produkt hier, in der genannten Version?",
          "Danach wird bewertet: Wie schwer ist die Lücke, ist sie von außen erreichbar, wird sie schon ausgenutzt? Daraus folgt die Dringlichkeit."
        ] },
        { titel: "Testen und planen", absaetze: [
          "Das Update wird zuerst auf einem Testsystem eingespielt. Erst wenn der Dienst dort läuft, folgt das Produktivsystem im vereinbarten Wartungsfenster.",
          "Vorher steht der Rückfallweg fest, zum Beispiel eine geprüfte Sicherung oder der Stand vor dem Update. Die Nutzer werden über das Fenster informiert."
        ] },
        { titel: "Kontrolle", absaetze: [
          "Nach dem Einspielen prüft der Betrieb die Versionsnummer und die Funktion des Dienstes. Erst dann gilt das Update als eingespielt und wird dokumentiert.",
          "Gibt es noch kein Update, hilft eine vorläufige Maßnahme: einen Dienst abschalten, den Zugang beschränken oder enger überwachen. Sie wird befristet. Aufgehoben wird sie nicht schon, wenn das Update verfügbar ist, sondern erst, wenn es wirksam eingespielt ist und die Kontrolle von Version und Funktion bestanden hat.",
          "Schlägt die Funktionsprüfung fehl, gilt die Lücke nicht als behoben. Der Schutz wird erneut sichergestellt, dann folgt der Rückfallweg oder eine Fehlersuche."
        ] }
      ],
      praxis: {
        einleitung: "Für den Webserver des Buchungsportals erscheint ein Sicherheitsupdate. Die Lücke ist von außen erreichbar und gilt als schwer. Jonas plant mit seiner Betreuerin den Ablauf. Produkt, Version und Meldung sind erfunden.",
        tabellen: [
          { titel: "Patchablauf", spalten: ["Schritt", "Ergebnis im Beispiel"], zeilen: [
            ["1 Betroffenheit prüfen", "Version auf SRV-HAFEN-02 ist betroffen"],
            ["2 Bewerten", "schwer, von außen erreichbar: hohe Dringlichkeit"],
            ["3 Testen", "Testsystem: Portal läuft nach dem Update"],
            ["4 Planen", "Wartungsfenster Dienstag 05:00 bis 05:30 Uhr, Rückfallweg: Sicherung von 04:30 Uhr, Wiederherstellung vorher erprobt"],
            ["5 Einspielen", "im Fenster"],
            ["6 Kontrollieren", "Version neu, Probebuchung erfolgreich"],
            ["7 Dokumentieren", "Datum, Version, Ergebnis, Verantwortliche"]
          ] }
        ],
        hinweis: "Die Seite spielt nichts ein. Jonas führt keine Befehle aus, die Schritte sind Planung auf Papier."
      },
      fragen: [
        { id: "q1", text: "Was prüft der Betrieb als Erstes nach einer Herstellermeldung?", richtig: "betroffen", optionen: [
          { id: "sofort", text: "Nichts, das Update wird sofort auf allen Servern eingespielt." },
          { id: "betroffen", text: "Ob das Produkt in der genannten Version hier läuft." },
          { id: "warten", text: "Ob andere Betriebe schon Probleme gemeldet haben, und sonst nichts." }
        ] },
        { id: "q2", text: "Warum wird das Update zuerst auf dem Testsystem eingespielt?", richtig: "test", optionen: [
          { id: "test", text: "Um zu sehen, ob der Dienst danach noch läuft, bevor der Betrieb betroffen ist." },
          { id: "pflicht", text: "Weil der Hersteller es sonst nicht freigibt." },
          { id: "schneller", text: "Weil es dort schneller geht und dann nicht mehr nötig ist." }
        ] },
        { id: "q3", text: "Was muss vor dem Wartungsfenster feststehen?", richtig: "rueckfall", optionen: [
          { id: "rueckfall", text: "Ein Rückfallweg, zum Beispiel eine geprüfte Sicherung." },
          { id: "nichts", text: "Nichts, Updates gehen nicht schief." },
          { id: "neu", text: "Ein neuer Server als Ersatz." }
        ] },
        { id: "q4", text: "Wann gilt das Update als eingespielt?", richtig: "kontrolle", optionen: [
          { id: "start", text: "Sobald die Installation gestartet wurde." },
          { id: "meldung", text: "Sobald die Installationsroutine „fertig“ anzeigt." },
          { id: "kontrolle", text: "Wenn Version und Funktion des Dienstes geprüft und dokumentiert sind." }
        ] }
      ],
      merke: [
        "Erst Betroffenheit prüfen, dann bewerten.",
        "Testen, Fenster planen, Rückfallweg festlegen.",
        "Eingespielt ist, was kontrolliert und dokumentiert ist.",
        "Ohne Update: befristete vorläufige Maßnahme, aufgehoben erst nach bestandener Kontrolle."
      ]
    },

    "lf11b-notfall": {
      key: "it-ausbildung.lf11b-notfall.v1",
      titel: "Für den Notfall vorsorgen: Wiederanlauf, Eskalation, Übung",
      ziele: [
        "Du unterscheidest eine Störung von einem Notfall.",
        "Du ordnest Dienste nach ihrer Wiederanlaufreihenfolge.",
        "Du liest eine Eskalationskette und weißt, wann sie greift.",
        "Du begründest, warum ein Notfallplan geübt werden muss."
      ],
      theorie: [
        { titel: "Störung oder Notfall", absaetze: [
          "Eine Störung wird im normalen Betrieb behoben. Ein Notfall liegt vor, wenn wichtige Abläufe länger ausfallen, als der Betrieb hinnehmen kann, und die normale Störungsbearbeitung nicht reicht.",
          "Den Notfall erklärt eine festgelegte Stelle, meist die Leitung. Danach gilt der Notfallplan statt des Alltags."
        ] },
        { titel: "Wiederanlaufplan", absaetze: [
          "Der Plan legt fest, welche Dienste in welcher Reihenfolge wieder anlaufen. Zuerst kommt, wovon andere abhängen, etwa Netz und Anmeldung, dann die Dienste, die das Geschäft am dringendsten braucht.",
          "Für jeden Schritt stehen Zuständige, Hilfsmittel und die Zielzeit aus der Vereinbarung fest. Der Plan liegt auch auf Papier vor, denn im Notfall kann das Netzlaufwerk fehlen."
        ] },
        { titel: "Eskalation und Übung", absaetze: [
          "Die Eskalationskette sagt, wer nach welcher Zeit informiert wird, wenn eine Stufe nicht weiterkommt.",
          "Ein Plan, der nie geübt wurde, enthält meist Lücken: veraltete Telefonnummern, fehlende Rechte, vergessene Abhängigkeiten. Eine Übung deckt sie auf, danach wird der Plan verbessert."
        ] }
      ],
      praxis: {
        einleitung: "Die Fährgesellschaft übt den Ausfall des Serverraums. Annahme der Übung: Alle Server sind aus, die Ersatztechnik steht bereit. Jonas protokolliert. Alles ist erfunden, kein Server wird abgeschaltet.",
        tabellen: [
          { titel: "Wiederanlauf, Reihenfolge", spalten: ["Rang", "Dienst", "Grund"], zeilen: [
            ["1", "Netz und Namensauflösung", "ohne sie erreicht kein Dienst den anderen"],
            ["2", "Anmeldedienst", "ohne Anmeldung kann niemand arbeiten"],
            ["3", "Buchungsportal", "Kundschaft bucht Überfahrten"],
            ["4", "Intranet mit Speiseplan", "kann warten"]
          ] },
          { titel: "Eskalation", spalten: ["Nach", "Wer wird informiert"], zeilen: [
            ["sofort", "Bereitschaft der IT"],
            ["30 Minuten ohne Fortschritt", "Leitung IT"],
            ["1 Stunde ohne Fortschritt", "Geschäftsführung, sie entscheidet über den Notfall"]
          ] },
          { titel: "Befunde der Übung", spalten: ["Befund", "Maßnahme"], zeilen: [
            ["Telefonnummer der Bereitschaft veraltet", "Liste korrigieren"],
            ["Plan lag nur auf dem ausgefallenen Netzlaufwerk", "Ausdruck im Notfallordner"]
          ] }
        ],
        hinweis: "Die Übung hat zwei Lücken gefunden. Das ist ein gutes Ergebnis: Sie wurden gefunden, bevor ein echter Notfall eintrat."
      },
      fragen: [
        { id: "q1", text: "Warum laufen Netz und Namensauflösung vor dem Buchungsportal an?", richtig: "abhaengig", optionen: [
          { id: "abhaengig", text: "Das Portal hängt von ihnen ab und könnte ohne sie nicht erreicht werden." },
          { id: "klein", text: "Weil sie kleiner sind und schneller starten." },
          { id: "egal", text: "Die Reihenfolge ist gleichgültig." }
        ] },
        { id: "q2", text: "Seit 30 Minuten gibt es keinen Fortschritt. Wer wird laut Kette jetzt informiert?", richtig: "leitungit", optionen: [
          { id: "niemand", text: "Niemand, die Bereitschaft arbeitet weiter." },
          { id: "leitungit", text: "Die Leitung IT." },
          { id: "presse", text: "Die Presse." }
        ] },
        { id: "q3", text: "Warum liegt der Notfallplan auch ausgedruckt vor?", richtig: "papier", optionen: [
          { id: "papier", text: "Im Notfall kann gerade das Laufwerk fehlen, auf dem der Plan liegt." },
          { id: "vorschrift", text: "Weil digitale Pläne nicht gelten." },
          { id: "lesbar", text: "Weil Papier besser lesbar ist." }
        ] },
        { id: "q4", text: "Die Übung findet eine veraltete Telefonnummer. Wie ist das zu bewerten?", richtig: "nutzen", optionen: [
          { id: "fehlschlag", text: "Die Übung ist gescheitert und wird nicht wiederholt." },
          { id: "nutzen", text: "Die Übung hat ihren Zweck erfüllt. Die Nummer wird korrigiert, der Plan verbessert." },
          { id: "egal", text: "Unwichtig, im Notfall findet man die Nummer schon." }
        ] }
      ],
      merke: [
        "Notfall: länger ausgefallen, als hinnehmbar ist. Eine festgelegte Stelle erklärt ihn.",
        "Wiederanlauf: erst die Grundlagen, dann das Dringendste.",
        "Eskalation nach Zeit ohne Fortschritt.",
        "Ein Plan gilt erst als belastbar, wenn er geübt wurde."
      ]
    },

    "lf11b-dokumentation": {
      key: "it-ausbildung.lf11b-dokumentation.v1",
      titel: "Den Betrieb dokumentieren und an den Betrieb übergeben",
      ziele: [
        "Du nennst die Bestandteile einer Betriebsdokumentation.",
        "Du trennst Betriebswissen von Zugangsdaten.",
        "Du prüfst eine Übergabe mit einer Liste.",
        "Du hältst offene Punkte bei der Übergabe fest."
      ],
      theorie: [
        { titel: "Was dazugehört", absaetze: [
          "Eine Betriebsdokumentation beschreibt, was läuft, wo es läuft und wie man es betreibt: Systemübersicht, Abhängigkeiten, Zuständige, regelmäßige Aufgaben, Überwachung, Sicherung und Wiederherstellung sowie Verweise auf Notfallplan und Änderungsprotokoll.",
          "Gute Dokumentation beantwortet die Fragen der Person, die nachts allein Bereitschaft hat."
        ] },
        { titel: "Keine Geheimnisse im Text", absaetze: [
          "Zugangsdaten gehören nicht in die Dokumentation. Sie stehen in einem geschützten Kennwortspeicher. Die Dokumentation nennt nur, wo der Eintrag liegt und wer ihn öffnen darf."
        ] },
        { titel: "Übergabe", absaetze: [
          "Bei der Übergabe an den Betrieb geht der Dienst vom Projekt in den Alltag. Eine Übergabeliste prüft Punkt für Punkt, ob alles vorhanden und verstanden ist.",
          "Was fehlt, wird als offener Punkt mit Zuständigem und Termin festgehalten. Beide Seiten bestätigen die Übergabe. Offene Punkte werden nicht verschwiegen."
        ] }
      ],
      praxis: {
        einleitung: "Das neue Buchungsportal geht vom Projektteam in den Betrieb von Nordlicht IT-Service. Jonas prüft die Übergabeliste. Alle Einträge sind erfunden.",
        tabellen: [
          { titel: "Übergabeliste", spalten: ["Punkt", "Stand"], zeilen: [
            ["Systemübersicht und Abhängigkeiten", "vorhanden"],
            ["Zuständige und Bereitschaft", "vorhanden"],
            ["Überwachung mit Grenzen", "vorhanden"],
            ["Sicherung und Wiederherstellungstest", "Sicherung vorhanden, Test fehlt"],
            ["Notfallplan", "vorhanden"],
            ["Verwaltungskennwort", "steht im Klartext auf Seite 4"]
          ] },
          { titel: "Offene Punkte", spalten: ["Punkt", "Zuständig", "Termin"], zeilen: [
            ["Wiederherstellungstest durchführen", "Projektteam", "vor der Übergabe"],
            ["Kennwort aus dem Dokument entfernen, ändern, in den Kennwortspeicher legen", "Projektteam", "sofort"]
          ] }
        ],
        hinweis: "Die Übergabe wird erst bestätigt, wenn der Wiederherstellungstest bestanden ist. Das Kennwort im Text gilt als bekannt und wird deshalb geändert, nicht nur gelöscht."
      },
      fragen: [
        { id: "q1", text: "Wofür ist eine Betriebsdokumentation vor allem da?", richtig: "betrieb", optionen: [
          { id: "betrieb", text: "Damit andere den Dienst betreiben und im Fehlerfall handeln können." },
          { id: "werbung", text: "Als Werbung für das Projekt." },
          { id: "ablage", text: "Für die Ablage, gelesen wird sie nicht." }
        ] },
        { id: "q2", text: "Das Verwaltungskennwort steht im Klartext im Dokument. Was ist richtig?", richtig: "aendern", optionen: [
          { id: "lassen", text: "Stehen lassen, dann findet man es schnell." },
          { id: "loeschen", text: "Nur die Zeile löschen." },
          { id: "aendern", text: "Entfernen, das Kennwort ändern und im Kennwortspeicher ablegen." }
        ] },
        { id: "q3", text: "Der Wiederherstellungstest fehlt. Wie wird das bei der Übergabe behandelt?", richtig: "offen", optionen: [
          { id: "offen", text: "Als offener Punkt mit Zuständigem und Termin. Er muss vor der Übergabe erledigt sein." },
          { id: "weglassen", text: "Gar nicht, eine Sicherung ist ja vorhanden." },
          { id: "spaeter", text: "Der Betrieb macht ihn irgendwann." }
        ] },
        { id: "q4", text: "Wer bestätigt die Übergabe?", richtig: "beide", optionen: [
          { id: "projekt", text: "Nur das Projektteam." },
          { id: "beide", text: "Projektteam und Betrieb." },
          { id: "niemand", text: "Niemand, sie geschieht automatisch." }
        ] }
      ],
      merke: [
        "Dokumentation für die Person, die nachts allein Bereitschaft hat.",
        "Keine Zugangsdaten im Text, nur der Verweis auf den Kennwortspeicher.",
        "Übergabe nach Liste. Fehlendes wird offener Punkt mit Termin.",
        "Beide Seiten bestätigen."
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
  g.LF11B_LEKTIONEN = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document || !g.document.body) return;

  var d = g.document, ID = d.body.getAttribute("data-page"), L = LEKTIONEN[ID];
  if (!L) return;
  var s = normalize(ID);
  function $(x) { return d.getElementById(x); }
  function el(tag, text) { var e = d.createElement(tag); if (text !== undefined) e.textContent = text; return e; }
  function load() { try { s = normalize(ID, JSON.parse(g.localStorage.getItem(L.key) || "null")); } catch (e) { s = normalize(ID); } }
  function save() { try { g.localStorage.setItem(L.key, JSON.stringify(s)); } catch (e) { /* Lektion bleibt ohne Speicherung bedienbar. */ } if (g.LERNFORTSCHRITT) g.LERNFORTSCHRITT.benachrichtigen(); }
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
    if (!fromHistory && g.history && g.history.pushState) g.history.pushState({ lf11bSchritt: id }, "", "");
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
  if (g.addEventListener) g.addEventListener("popstate", function (event) { go(event && event.state ? event.state.lf11bSchritt : "start", true); });
  $("check").addEventListener("click", auswerten);
  $("reset").addEventListener("click", reset);
  $("reset-all").addEventListener("click", function () { if (g.confirm("Gespeicherten Lernfortschritt dieser Lektion zurücksetzen?")) { reset(); go("start"); } });
  load();
  inhalte();
  baueFragen();
  if (s.checked) auswerten();
  go(s.step, true);
  if (g.history && g.history.replaceState) g.history.replaceState({ lf11bSchritt: s.step }, "", "");
})(typeof window !== "undefined" ? window : globalThis);
