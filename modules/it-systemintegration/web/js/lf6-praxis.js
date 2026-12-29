/* Lernfeld 6: Praxisfälle zu den elf Lektionen.
 * Jeder Fall ist ein neuer, frei erfundener Vorgang bei Nordlicht IT-Service. Die Lernenden wenden das
 * Lernziel der Seite an, statt den Beispielfall der Seite wiederzuerkennen.
 * Der Praxisfall zählt nicht zum Lernfortschritt und speichert nichts. Die bewertete Übung der Seite
 * bleibt unverändert. Kein echtes Ticketsystem, kein Login, kein produktives System. */
(function (g) {
  "use strict";

  var DATEN = {
    "lf6-anfrage": {
      titel: "Praxisfall: Eine neue Anfrage aufnehmen",
      fall: "Um 8:40 Uhr schreibt Frau Yilmaz aus der Buchhaltung, Büro 2: „Seit dem Update gestern druckt unser Drucker nur leere Seiten. Die Monatsabrechnung muss heute raus. Bestimmt hat das Update den Treiber kaputt gemacht.“ Ordne jeden Satzteil der passenden Spalte von Samiras Notiz zu.",
      wahl: [
        { id: "wer", label: "Wer meldet" },
        { id: "was", label: "Was geht nicht" },
        { id: "seit", label: "Seit wann" },
        { id: "dringend", label: "Wie dringend" },
        { id: "nicht", label: "Gehört nicht als Tatsache in die Aufnahme" }
      ],
      punkte: [
        { id: "p1", text: "Frau Yilmaz, Buchhaltung, Büro 2", richtig: "wer", warum: "Name und Ort sagen, wer meldet und wo die Störung auftritt.", tipp: "Überlege, welche Spalte eine Person und ihren Arbeitsplatz aufnimmt." },
        { id: "p2", text: "Der Drucker druckt nur leere Seiten.", richtig: "was", warum: "Das ist die beschriebene Störung, so wie Frau Yilmaz sie sieht.", tipp: "Der Satz beschreibt, was beobachtet wird. Welche Spalte nimmt das auf?" },
        { id: "p3", text: "Seit gestern, nach dem Update", richtig: "seit", warum: "Das ist der zeitliche Beginn. Dass das Update die Ursache ist, folgt daraus noch nicht.", tipp: "Achte auf die Zeitangabe, nicht auf das Wort Update." },
        { id: "p4", text: "Die Monatsabrechnung muss heute raus.", richtig: "dringend", warum: "Der Satz zeigt, wie stark die Arbeit behindert ist. Das bestimmt die Dringlichkeit.", tipp: "Der Satz sagt etwas über die Folgen für die Arbeit." },
        { id: "p5", text: "Das Update hat den Treiber kaputt gemacht.", richtig: "nicht", warum: "Das ist eine Vermutung von Frau Yilmaz. Samira darf sie als Aussage der Kundin vermerken, legt sie aber nicht als Ursache fest.", tipp: "Hat jemand geprüft, ob das stimmt?" }
      ]
    },
    "lf6-fragen": {
      titel: "Praxisfall: Die nächste Rückfrage wählen",
      fall: "Herr Lange aus dem Lager meldet: „Mein Handscanner piept nicht mehr.“ Er hat schon gesagt, dass es seit 7 Uhr so ist. Mehr weiß Samira noch nicht. Bewerte jede mögliche Rückfrage.",
      wahl: [
        { id: "sinnvoll", label: "Sinnvoll: fragt nach einer fehlenden Angabe" },
        { id: "doppelt", label: "Überflüssig: die Angabe ist schon bekannt" },
        { id: "unsicher", label: "Unpassend: verlangt einen Eingriff, ein Passwort oder legt eine Ursache fest" }
      ],
      punkte: [
        { id: "p1", text: "„Seit wann piept der Scanner nicht mehr?“", richtig: "doppelt", warum: "Herr Lange hat den Beginn schon genannt. Eine erneute Frage kostet Zeit und wirkt, als habe Samira nicht zugehört.", tipp: "Was hat Herr Lange bereits gesagt?" },
        { id: "p2", text: "„Betrifft es nur Ihren Scanner oder auch die anderen im Lager?“", richtig: "sinnvoll", warum: "Der Umfang ist noch offen. Die Antwort grenzt ein, ohne etwas zu verändern.", tipp: "Ist der Umfang der Störung schon bekannt?" },
        { id: "p3", text: "„Was zeigt das Display des Scanners gerade an?“", richtig: "sinnvoll", warum: "Herr Lange kann beschreiben, was er sieht. Das ist eine sichere Beobachtung.", tipp: "Muss Herr Lange dafür etwas verändern?" },
        { id: "p4", text: "„Schrauben Sie bitte den Akkudeckel ab und prüfen Sie die Kontakte.“", richtig: "unsicher", warum: "Das ist ein Eingriff ins Gerät. Beim Eingrenzen beschreibt die anfragende Person nur, was sie sieht.", tipp: "Fragt der Satz nach einer Beobachtung oder nach einer Handlung am Gerät?" },
        { id: "p5", text: "„Dann ist sicher der Akku leer, das schreibe ich so auf, oder?“", richtig: "unsicher", warum: "Die Frage legt eine Ursache fest, die niemand beobachtet hat.", tipp: "Wird hier etwas erfragt oder etwas behauptet?" }
      ]
    },
    "lf6-level": {
      titel: "Praxisfall: Wer bearbeitet was?",
      fall: "An einem Vormittag liegen bei Nordlicht IT-Service vier Vorgänge vor. Ordne jeden Vorgang der Stufe zu, die ihn jetzt bearbeitet.",
      wahl: [
        { id: "first", label: "First-Level" },
        { id: "second", label: "Second-Level" }
      ],
      punkte: [
        { id: "p1", text: "Frau Petersen fragt, wie sie im Mailprogramm eine Abwesenheitsnotiz einrichtet. Dafür gibt es eine Kurzanleitung.", richtig: "first", warum: "Mit der vorhandenen Anleitung kann First-Level die Frage direkt lösen.", tipp: "Gibt es schon ein Hilfsmittel, mit dem die erste Stufe das lösen kann?" },
        { id: "p2", text: "Eine neue Meldung ist gerade eingegangen. Noch hat niemand nachgefragt.", richtig: "first", warum: "Jede Anfrage wird zuerst im First-Level aufgenommen und eingegrenzt.", tipp: "Wo beginnt jeder Vorgang?" },
        { id: "p3", text: "Der Bildschirm bleibt dunkel. Stecker sitzen fest, Aus- und Einschalten hat nichts geändert.", richtig: "second", warum: "Die Schritte der ersten Stufe sind ausgeschöpft. Der offene Fall geht nachvollziehbar weiter.", tipp: "Was kann die erste Stufe hier noch tun?" },
        { id: "p4", text: "Ein Notebook startet nicht. Um weiterzukommen, müsste das Gehäuse geöffnet werden.", richtig: "second", warum: "Ein Eingriff ins Gerät liegt über dem First-Level.", tipp: "Wer darf ein Gerät öffnen?" }
      ]
    },
    "lf6-notiz": {
      titel: "Praxisfall: Einen Notizentwurf bereinigen",
      fall: "Samira hat zum Drucker von Frau Yilmaz einen Entwurf geschrieben. Ordne jeden Satz ein: Was bleibt als Stand, was als nächster Schritt, was als Information, und was muss sie streichen oder ändern?",
      wahl: [
        { id: "stand", label: "Beobachteter Stand" },
        { id: "naechster", label: "Nächster Schritt" },
        { id: "informiert", label: "Wer informiert wurde" },
        { id: "streichen", label: "Streichen oder ändern" }
      ],
      punkte: [
        { id: "p1", text: "„9:10 Uhr Testseite gedruckt: Blatt kommt leer heraus.“", richtig: "stand", warum: "Das hat Samira selbst gesehen. Zeit und Ergebnis machen den Stand nachprüfbar.", tipp: "Wurde das beobachtet oder geplant?" },
        { id: "p2", text: "„Als Nächstes frage ich, welche Meldung das Druckerdisplay zeigt.“", richtig: "naechster", warum: "Der Satz sagt, was als Nächstes passiert.", tipp: "Liegt das schon hinter Samira oder noch vor ihr?" },
        { id: "p3", text: "„Frau Yilmaz weiß, dass sie bis 10 Uhr eine Rückmeldung bekommt.“", richtig: "informiert", warum: "Der Satz hält fest, wer was erfahren hat.", tipp: "Um wen geht es in dem Satz?" },
        { id: "p4", text: "„Ursache: Toner leer.“", richtig: "streichen", warum: "Niemand hat den Toner geprüft. Als Ursache wäre das erfunden.", tipp: "Ist diese Aussage durch eine Beobachtung gedeckt?" },
        { id: "p5", text: "„Einträge von gestern entfernt, damit die Notiz kürzer ist.“", richtig: "streichen", warum: "Der bisherige Verlauf bleibt erhalten. Kürzen darf nicht heißen, Geschichte zu löschen.", tipp: "Was braucht eine Kollegin, die den Fall morgen übernimmt?" }
      ]
    },
    "lf6-sla": {
      titel: "Praxisfall: Fristen und Umfang selbst bestimmen",
      fall: "Es gilt dasselbe fiktive Übungs-SLA wie auf dieser Seite: Servicezeit Montag bis Freitag 8 bis 16 Uhr, erste qualifizierte Rückmeldung innerhalb von zwei Servicestunden, vereinbart sind Aufnahme und telefonische Eingrenzung für den betreuten Empfangsarbeitsplatz. In dieser Woche gibt es keinen Feiertag. Der folgende Montag ist ein regulärer Servicetag. Wähle jeweils die passende Antwort.",
      wahl: [],
      punkte: [
        { id: "p1", text: "Eingang Dienstag um 15 Uhr. Bis wann muss die erste qualifizierte Rückmeldung spätestens kommen?", wahl: [
          { id: "di17", label: "Dienstag 17 Uhr" },
          { id: "mi9", label: "Mittwoch 9 Uhr" },
          { id: "mi8", label: "Mittwoch 8 Uhr" }
        ], richtig: "mi9", warum: "Dienstag zählt nur eine Servicestunde bis 16 Uhr. Die zweite beginnt Mittwoch um 8 Uhr und endet um 9 Uhr.", tipp: "Zähle nur Zeit zwischen 8 und 16 Uhr." },
        { id: "p2", text: "Eingang Freitag um 15:30 Uhr. Bis wann spätestens?", wahl: [
          { id: "fr1730", label: "Freitag 17:30 Uhr" },
          { id: "sa930", label: "Samstag 9:30 Uhr" },
          { id: "mo930", label: "Montag 9:30 Uhr" }
        ], richtig: "mo930", warum: "Freitag zählt eine halbe Servicestunde. Samstag und Sonntag liegen außerhalb der Servicezeit. Die übrigen anderthalb Stunden laufen Montag von 8 bis 9:30 Uhr.", tipp: "Welche Tage gehören zur Servicezeit?" },
        { id: "p3", text: "Eine Meldung kommt Montag um 7:15 Uhr über das Webformular. Bis wann spätestens?", wahl: [
          { id: "mo915", label: "Montag 9:15 Uhr" },
          { id: "mo10", label: "Montag 10 Uhr" },
          { id: "mo8", label: "Montag 8 Uhr" }
        ], richtig: "mo10", warum: "Die Servicestunden beginnen erst um 8 Uhr. Zwei Stunden danach ist es 10 Uhr.", tipp: "Ab wann zählt die Frist?" },
        { id: "p4", text: "Der Empfang bittet, dass Nordlicht einen neuen Monitor kauft und liefert.", wahl: [
          { id: "enthalten", label: "Enthalten, Samira sagt es zu" },
          { id: "klaeren", label: "Nicht enthalten: Wunsch dokumentieren und Freigabe klären" }
        ], richtig: "klaeren", warum: "Gerätekauf ist ausdrücklich ausgeschlossen. Samira sagt nichts zu, was nicht vereinbart ist.", tipp: "Lies die Liste der Ausschlüsse." },
        { id: "p5", text: "Herr Berger bittet Samira, auch seinen privaten Drucker zu Hause einzurichten.", wahl: [
          { id: "enthalten", label: "Enthalten, weil er ohnehin betreut wird" },
          { id: "klaeren", label: "Nicht enthalten: Wunsch dokumentieren und Freigabe klären" }
        ], richtig: "klaeren", warum: "Vereinbart ist nur der betreute Empfangsarbeitsplatz. Ein privates Gerät gehört nicht zum Umfang.", tipp: "Für welchen Arbeitsplatz gilt das SLA?" }
      ]
    },
    "lf6-status": {
      titel: "Praxisfall: Den Status richtig setzen",
      fall: "Frau Petersen aus dem Vertrieb kann sich nicht im Kundenportal anmelden. Ordne jeder Lage den passenden Status zu.",
      wahl: [
        { id: "neu", label: "Neu" },
        { id: "arbeit", label: "In Bearbeitung" },
        { id: "warten", label: "Wartet auf Rückmeldung" },
        { id: "erledigt", label: "Erledigt" }
      ],
      punkte: [
        { id: "p1", text: "Die Mail von Frau Petersen ist eingegangen. Niemand hat sie bisher bearbeitet.", richtig: "neu", warum: "Die Anfrage ist da, aber noch ist kein Bearbeitungsschritt passiert.", tipp: "Hat schon jemand angefangen?" },
        { id: "p2", text: "Samira probiert gerade mit Frau Petersen am Telefon die Anmeldung aus.", richtig: "arbeit", warum: "Samira arbeitet in diesem Moment aktiv an der Anfrage.", tipp: "Was passiert gerade?" },
        { id: "p3", text: "Samira hat Frau Petersen per Mail gefragt, welche Fehlermeldung erscheint. Die Antwort steht aus.", richtig: "warten", warum: "Ohne die Antwort kommt Samira nicht weiter. Der Fall bleibt offen und sichtbar.", tipp: "Wer ist gerade am Zug?" },
        { id: "p4", text: "Die Anmeldung klappt wieder, Frau Petersen hat das bestätigt und die Lösung ist notiert.", richtig: "erledigt", warum: "Der Schritt ist passiert und bestätigt. Die Notiz bleibt dabei erhalten.", tipp: "Fehlt noch etwas, damit der Fall abgeschlossen ist?" }
      ]
    },
    "lf6-kontakt": {
      titel: "Praxisfall: Kontaktwege einordnen",
      fall: "Bei Nordlicht IT-Service kommen Meldungen auf verschiedenen Wegen an. Ordne jeden Weg ein. Entscheidend ist, ob eine Rückfrage sofort eine Antwort bekommt.",
      wahl: [
        { id: "direkt", label: "Direkter Kundenkontakt" },
        { id: "indirekt", label: "Indirekter Kundenkontakt" }
      ],
      punkte: [
        { id: "p1", text: "Ein Videoanruf, in dem Samira Fragen stellt und sofort Antworten bekommt.", richtig: "direkt", warum: "Das Gespräch läuft in Echtzeit.", tipp: "Muss Samira auf Antworten warten?" },
        { id: "p2", text: "Eine Sprachnachricht auf dem Anrufbeantworter, aufgesprochen um 6:50 Uhr.", richtig: "indirekt", warum: "Die Nachricht wird später abgehört. Eine Rückfrage braucht einen neuen Kontakt.", tipp: "Ein Telefon allein entscheidet es nicht. Wann hört Samira die Nachricht?" },
        { id: "p3", text: "Ein Kommentar im Kundenportal, den Samira am Nachmittag liest.", richtig: "indirekt", warum: "Die Meldung kommt zeitversetzt an.", tipp: "Liegen Frage und Antwort zeitlich nah beieinander?" },
        { id: "p4", text: "Herr Lange kommt persönlich an den Servicetresen.", richtig: "direkt", warum: "Fragen und Antworten laufen im Gespräch.", tipp: "Wie schnell kommt hier eine Antwort?" },
        { id: "p5", text: "Zum Portalkommentar fehlen Samira noch drei Angaben. Wie fragt sie nach?", wahl: [
          { id: "gesammelt", label: "Alle drei Fragen gesammelt in einer klaren Nachricht" },
          { id: "einzeln", label: "Jede Frage einzeln, jeweils nach der vorigen Antwort" }
        ], richtig: "gesammelt", warum: "Bei indirektem Kontakt kostet jede Rückfrage Wartezeit. Eine gesammelte Nachricht spart Runden.", tipp: "Wie oft müsste die Person sonst antworten?" }
      ]
    },
    "lf6-ursache": {
      titel: "Praxisfall: Beobachtung, Vermutung oder eingegrenzt?",
      fall: "Ein Handscanner im Lager lädt nicht in seiner Ladeschale. Samira sammelt Aussagen. Ordne jede Aussage ein.",
      wahl: [
        { id: "beobachtung", label: "Beobachtung" },
        { id: "vermutung", label: "Vermutung, noch nicht geprüft" },
        { id: "eingegrenzt", label: "Durch einen Schritt eingegrenzt" }
      ],
      punkte: [
        { id: "p1", text: "Die Ladelampe an der Schale bleibt aus.", richtig: "beobachtung", warum: "Das ist sichtbar und von jeder Person nachprüfbar.", tipp: "Kann man das einfach ansehen?" },
        { id: "p2", text: "Das Netzteil der Ladeschale ist kaputt.", richtig: "vermutung", warum: "Dafür gibt es noch keinen Beleg. Es ist eine von mehreren Möglichkeiten.", tipp: "Hat jemand das geprüft?" },
        { id: "p3", text: "Jemand hat den Scanner bestimmt fallen lassen.", richtig: "vermutung", warum: "Niemand hat das gesehen. Es ist eine Annahme.", tipp: "Woher stammt die Aussage?" },
        { id: "p4", text: "An Steckdose 1 bleibt die Ladelampe aus, nach dem Umstecken in Steckdose 2 leuchtet sie.", richtig: "eingegrenzt", warum: "Ein einzelner, sicherer Schritt hat eine Möglichkeit bestätigt. Die Schale selbst lädt.", tipp: "Was hat sich durch den Schritt verändert?" },
        { id: "p5", text: "Noch vor dem Umstecken: Welcher Schritt ist der sichere nächste?", wahl: [
          { id: "sicher", label: "Netzstecker der Schale prüfen und eine andere Steckdose probieren" },
          { id: "oeffnen", label: "Die Ladeschale aufschrauben und die Platine ansehen" },
          { id: "alles", label: "Scanner, Akku und Schale gleichzeitig tauschen" }
        ], richtig: "sicher", warum: "Der Schritt greift in kein Gerät ein und prüft genau eine Möglichkeit.", tipp: "Welcher Schritt verrät danach, woran es lag?" }
      ]
    },
    "lf6-loesung": {
      titel: "Praxisfall: Selbst lösen oder abgeben?",
      fall: "Der Drucker in Büro 2 druckt leere Seiten. Samira arbeitet im First-Level. Ordne jede Maßnahme ein.",
      wahl: [
        { id: "selbst", label: "Im eigenen First-Level erledigen" },
        { id: "abgeben", label: "Geht darüber hinaus: an das Second-Level abgeben" }
      ],
      punkte: [
        { id: "p1", text: "Den Drucker aus- und wieder einschalten.", richtig: "selbst", warum: "Ein kleiner Schritt ohne Eingriff ins Gerät.", tipp: "Muss dafür etwas geöffnet werden?" },
        { id: "p2", text: "Frau Yilmaz mit der Kurzanleitung zeigen, wie sie eine Testseite druckt.", richtig: "selbst", warum: "Eine Anleitung zeigen gehört zur ersten Stufe.", tipp: "Gibt es ein vorhandenes Hilfsmittel?" },
        { id: "p3", text: "Die Hauptplatine des Druckers tauschen.", richtig: "abgeben", warum: "Das ist ein Eingriff ins Gerät und liegt über dem First-Level.", tipp: "Wer darf in ein Gerät eingreifen?" },
        { id: "p4", text: "Einen neuen Drucker bestellen.", richtig: "abgeben", warum: "Eine Neubestellung geht über das First-Level hinaus. Samira bestellt nicht selbst, sondern gibt den Fall mit klarer Notiz ab.", tipp: "Steht eine Bestellung bei dem, was das First-Level selbst tun darf?" },
        { id: "p5", text: "Samira gibt ab. Welche Übergabe ist brauchbar?", wahl: [
          { id: "gut", label: "Drucker Büro 2 druckt seit gestern leere Seiten. Neustart und Testseite ohne Erfolg. Ansprechperson Frau Yilmaz, Durchwahl 214." },
          { id: "leer", label: "Drucker Büro 2, bitte übernehmen." },
          { id: "raten", label: "Treiber ist durch das Update kaputt, bitte neu installieren." }
        ], richtig: "gut", warum: "Beobachtung, bisherige Schritte und Ansprechperson stehen drin. Das Second-Level muss nicht neu fragen.", tipp: "Was müsste das Second-Level sonst erst erfragen?" }
      ]
    },
    "lf6-gespraech": {
      titel: "Praxisfall: Was hilft im Gespräch?",
      fall: "Frau Yilmaz ruft zum dritten Mal an und ist hörbar gestresst. Bewerte jeden Satz, den Samira sagen könnte.",
      wahl: [
        { id: "hilft", label: "Hilft: ruhig, sachlich, mit nächstem Schritt" },
        { id: "schadet", label: "Verschärft die Lage" }
      ],
      punkte: [
        { id: "p1", text: "„Sie sind heute nicht die Erste, die sich beschwert.“", richtig: "schadet", warum: "Der Satz wertet den Ärger ab und nennt keinen nächsten Schritt.", tipp: "Fühlt sich Frau Yilmaz damit ernst genommen?" },
        { id: "p2", text: "„Ich höre, dass Ihnen die Zeit davonläuft. Ich sehe mir jetzt als Erstes die Druckeranzeige mit Ihnen an.“", richtig: "hilft", warum: "Der Ärger wird anerkannt, und es folgt ein konkreter Schritt.", tipp: "Nennt der Satz, was jetzt passiert?" },
        { id: "p3", text: "„Das liegt bestimmt daran, dass Sie das Update falsch gemacht haben.“", richtig: "schadet", warum: "Ein Vorwurf ohne Beleg. Er verlagert das Gespräch von der Sache auf die Person.", tipp: "Spricht der Satz über die Sache oder über die Person?" },
        { id: "p4", text: "„Damit es schnell geht: Welche Meldung zeigt das Display gerade?“", richtig: "hilft", warum: "Der Satz führt ruhig zur Sache zurück.", tipp: "Bringt der Satz die Lösung näher?" },
        { id: "p6", text: "Frau Yilmaz sagt: „Seit 9 Uhr kommt nur leeres Papier raus, und ich verliere langsam die Nerven!“ Was davon notiert Samira als Sachinformation?", wahl: [
          { id: "sache", label: "Seit 9 Uhr druckt der Drucker leere Seiten." },
          { id: "gefuehl", label: "Frau Yilmaz verliert die Nerven." },
          { id: "beides", label: "Nichts davon, weil die Aussage verärgert klingt." }
        ], richtig: "sache", warum: "Beginn und Störung sind die Sache. Den Ärger nimmt Samira ernst, er gehört aber nicht als technische Angabe in die Notiz.", tipp: "Welcher Teil beschreibt das Gerät und welcher die Stimmung?" },
        { id: "p5", text: "An English-speaking caller reports the same printer problem. Which sentence asks whether other devices are affected?", wahl: [
          { id: "andere", label: "Does the problem affect other devices too?" },
          { id: "schuld", label: "Did you break the other devices too?" },
          { id: "abweisen", label: "Other devices are not my problem today." }
        ], richtig: "andere", warum: "Der Satz fragt höflich nach dem Umfang, ohne Vorwurf.", tipp: "Welcher Satz ist eine sachliche Frage?" }
      ]
    },
    "lf6-qualitaet": {
      titel: "Praxisfall: Einen Rückblick auswerten",
      fall: "Rückblick auf zehn Druckerfälle der letzten Woche: Die erste Rückmeldung kam immer innerhalb der Frist. In vier Notizen fehlte der Beginn der Störung, deshalb musste nachgefragt werden. Ordne jede Aussage aus der Teambesprechung ein.",
      wahl: [
        { id: "gelungen", label: "Gelungen" },
        { id: "luecke", label: "Lücke" },
        { id: "massnahme", label: "Prüfbare Maßnahme" },
        { id: "unbrauchbar", label: "Nicht brauchbar: zu allgemein oder sucht Schuldige" }
      ],
      punkte: [
        { id: "p1", text: "Alle ersten Rückmeldungen kamen innerhalb der vereinbarten Frist.", richtig: "gelungen", warum: "Das ist ein belegtes positives Ergebnis.", tipp: "Ist das gut oder schlecht gelaufen?" },
        { id: "p2", text: "In vier von zehn Notizen fehlte der Beginn der Störung.", richtig: "luecke", warum: "Eine konkrete, gezählte Lücke.", tipp: "Beschreibt der Satz ein Problem oder eine Lösung?" },
        { id: "p3", text: "Bei jeder Erstmeldung fragt das Team nach dem Beginn. Nach zwei Wochen zählt Samira, in wie vielen Notizen er fehlt.", richtig: "massnahme", warum: "Ein konkreter Schritt, und es steht fest, wann und wie die Wirkung geprüft wird.", tipp: "Kann man später nachsehen, ob es umgesetzt wurde?" },
        { id: "p4", text: "Wir müssen einfach besser kommunizieren.", richtig: "unbrauchbar", warum: "So allgemein lässt sich nichts umsetzen oder prüfen.", tipp: "Woran würde man erkennen, ob das geklappt hat?" },
        { id: "p5", text: "Tim ist schuld, er hat die Fragen vergessen.", richtig: "unbrauchbar", warum: "Ein Rückblick verbessert den Ablauf. Schuldzuweisungen verbessern ihn nicht.", tipp: "Verbessert der Satz den Ablauf?" }
      ]
    }
  };

  function punkteVon(seite) { return DATEN[seite] ? DATEN[seite].punkte : []; }
  function wahlVon(seite, punkt) { return punkt.wahl && punkt.wahl.length ? punkt.wahl : DATEN[seite].wahl; }

  function auswerten(seite, antworten) {
    antworten = antworten || {};
    var ergebnisse = punkteVon(seite).map(function (p) {
      var a = antworten[p.id];
      var gueltig = wahlVon(seite, p).some(function (w) { return w.id === a; });
      var status = !gueltig ? "leer" : a === p.richtig ? "richtig" : "falsch";
      var rueckmeldung = status === "richtig" ? "Passt. " + p.warum : status === "falsch" ? "Passt noch nicht. " + p.tipp : "Noch keine Auswahl.";
      return { id: p.id, status: status, rueckmeldung: rueckmeldung };
    });
    var zaehle = function (s) { return ergebnisse.filter(function (e) { return e.status === s; }).length; };
    return { ergebnisse: ergebnisse, richtig: zaehle("richtig"), falsch: zaehle("falsch"), leer: zaehle("leer"), alleRichtig: ergebnisse.length > 0 && zaehle("richtig") === ergebnisse.length };
  }

  var api = { DATEN: DATEN, auswerten: auswerten, wahlVon: wahlVon };
  g.LF6_PRAXIS = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document) return;

  var d = g.document;
  var seite = d.body && d.body.getAttribute("data-page");
  var host = d.getElementById("praxis");
  if (!host || !DATEN[seite]) return;
  var daten = DATEN[seite];

  var titel = d.createElement("h3");
  titel.id = "praxis-titel";
  titel.textContent = daten.titel;
  host.appendChild(titel);
  var fall = d.createElement("p");
  fall.textContent = daten.fall;
  host.appendChild(fall);
  var hinweis = d.createElement("p");
  hinweis.className = "hinweis";
  hinweis.textContent = "Der Praxisfall zählt nicht zum Fortschritt und wird nicht gespeichert. Probiere ruhig mehrmals.";
  host.appendChild(hinweis);

  var felder = {};
  daten.punkte.forEach(function (p, index) {
    var block = d.createElement("div");
    block.className = "frage";
    var label = d.createElement("label");
    var id = "praxis-" + p.id;
    label.setAttribute("for", id);
    label.textContent = (index + 1) + ". " + p.text;
    var auswahl = d.createElement("select");
    auswahl.id = id;
    var leer = d.createElement("option");
    leer.value = "";
    leer.textContent = "Bitte wählen";
    auswahl.appendChild(leer);
    wahlVon(seite, p).forEach(function (w) {
      var o = d.createElement("option");
      o.value = w.id;
      o.textContent = w.label;
      auswahl.appendChild(o);
    });
    var rm = d.createElement("p");
    rm.id = "praxis-rm-" + p.id;
    rm.hidden = true;
    auswahl.addEventListener("change", function () {
      rm.hidden = true;
      rm.textContent = "";
      var summeJetzt = d.getElementById("praxis-ergebnis");
      if (summeJetzt) summeJetzt.textContent = "";
    });
    block.appendChild(label);
    block.appendChild(d.createElement("br"));
    block.appendChild(auswahl);
    block.appendChild(rm);
    host.appendChild(block);
    felder[p.id] = { auswahl: auswahl, rm: rm };
  });

  var reihe = d.createElement("div");
  reihe.className = "knopf-reihe";
  var pruefen = d.createElement("button");
  pruefen.type = "button";
  pruefen.className = "knopf knopf-haupt";
  pruefen.id = "praxis-pruefen";
  pruefen.textContent = "Praxisfall prüfen";
  var zurueck = d.createElement("button");
  zurueck.type = "button";
  zurueck.className = "knopf";
  zurueck.id = "praxis-zuruecksetzen";
  zurueck.textContent = "Praxisfall leeren";
  reihe.appendChild(pruefen);
  reihe.appendChild(zurueck);
  host.appendChild(reihe);
  var summe = d.createElement("p");
  summe.id = "praxis-ergebnis";
  summe.setAttribute("role", "status");
  host.appendChild(summe);

  pruefen.addEventListener("click", function () {
    var antworten = {};
    Object.keys(felder).forEach(function (k) { antworten[k] = felder[k].auswahl.value; });
    var ev = auswerten(seite, antworten);
    ev.ergebnisse.forEach(function (e) {
      var f = felder[e.id];
      f.rm.textContent = (e.status === "richtig" ? "✓ " : e.status === "falsch" ? "✗ " : "○ ") + e.rueckmeldung;
      f.rm.hidden = false;
    });
    summe.textContent = ev.alleRichtig
      ? "Alle " + ev.richtig + " Punkte passen."
      : ev.richtig + " von " + ev.ergebnisse.length + " Punkten passen" + (ev.leer ? ", " + ev.leer + " noch ohne Auswahl." : ". Lies die Hinweise und versuche es erneut.");
  });
  zurueck.addEventListener("click", function () {
    Object.keys(felder).forEach(function (k) { felder[k].auswahl.value = ""; felder[k].rm.hidden = true; felder[k].rm.textContent = ""; });
    summe.textContent = "";
  });
})(typeof window !== "undefined" ? window : globalThis);
