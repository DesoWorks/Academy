/* Datengetriebene Modulübersicht der Startseite.
 * Neue Module werden über Einträge in dieser Liste ergänzt.
 * Lernstruktur nach KMK-Rahmenlehrplan, ergänzt mit betrieblichen Inhalten der FIAusbV.
 * Keine verbindliche betriebliche Monatsplanung.
 */
(function (global) {
  "use strict";

  global.MODULE_TOOLS = [
    { id: "raid-labor", typ: "werkzeug", titel: "RAID-Lernlabor", beschreibung: "Kapazität, Blockverteilung und gruppenabhängige Ausfälle sicher simulieren.", page: "raid-labor", status: "verfuegbar", datei: "module/raid-labor.html" },
    { id: "windows-werkzeugkiste", typ: "werkzeug", titel: "Windows-Werkzeugkiste", beschreibung: "Windows-Tastenkombinationen und Systemwerkzeuge lernen, üben und testen.", page: "windows-werkzeugkiste", status: "verfuegbar", datei: "module/windows-werkzeugkiste.html" },
    { id: "lf3-zahlensysteme", typ: "werkzeug", titel: "Zahlensystemrechner", beschreibung: "Binär, Dezimal und Hexadezimal umrechnen, mit Stellenwerten und Rechenweg.", page: "zahlensysteme", status: "verfuegbar", datei: "module/zahlensysteme.html" },
    { id: "lf3-einheiten", typ: "werkzeug", titel: "Bit-/Byte- und Einheitenrechner", beschreibung: "Bit, Byte, GB und GiB umrechnen, mit nachvollziehbarem Rechenweg.", page: "einheiten", status: "verfuegbar", datei: "module/einheiten.html" },
    { id: "lf3-ipv4-rechner", typ: "werkzeug", titel: "IPv4-Subnetzrechner", beschreibung: "Präfix oder Netzmaske, Adressgrenzen und Rechenweg nachvollziehen.", page: "ipv4-rechner", status: "verfuegbar", datei: "module/ipv4-rechner.html" },
    { id: "bwl-werkstatt", typ: "werkzeug", titel: "BWL-Werkstatt", beschreibung: "Angebot, Gewinn, Rabatt sowie Netto und Brutto centgenau rechnen, mit sichtbarem Rechenweg.", page: "bwl-werkstatt", status: "verfuegbar", datei: "module/bwl-werkstatt.html" },
    { id: "pc-explorer", typ: "werkzeug", titel: "PC-Explorer", beschreibung: "Desktop und Notebook von innen: Bauteile wählen und Funktion, Einbauort und Zusammenspiel nachlesen. Entwurf, nicht fachlich freigegeben.", page: "pc-explorer", status: "verfuegbar", datei: "module/pc-explorer.html" },
    { id: "lf12b-projektwerkstatt", typ: "werkzeug", titel: "Projektwerkstatt", beschreibung: "Angebote kalkulieren, Varianten mit einer Nutzwertanalyse vergleichen und einen Netzplan mit kritischem Pfad rechnen. Läuft lokal ohne Server.", page: "lf12b-projektwerkstatt", status: "verfuegbar", datei: "module/lf12b-projektwerkstatt.html" },
    { id: "lf11b-betriebswerkstatt", typ: "werkzeug", titel: "Betriebswerkstatt", beschreibung: "Schwellwerte, Risikostufen, Verfügbarkeit und Sicherungsketten mit sichtbarem Rechenweg prüfen. Läuft lokal ohne Server.", page: "lf11b-betriebswerkstatt", status: "verfuegbar", datei: "module/lf11b-betriebswerkstatt.html" }

  ];

  global.MODULE_EINSTIEG = [
    { id: "computer-grundlagen", titel: "Den Computer kennenlernen",
      beschreibung: "Einstieg: Computer, Bildschirm, Tastatur, Maus, Netzwerk. Ca. 10 Minuten.", page: "computer-grundlagen",
      status: "verfuegbar", datei: "module/computer-grundlagen.html" }
  ];

  global.MODULE_DATEN = [
    {
      jahr: 1,
      titel: "1. Ausbildungsjahr",
      module: [
        { id: "lf1", lernfeld: "Lernfeld 1", titel: "Ausbildungsbetrieb und berufliche Rolle", status: "verfuegbar", abdeckung: "im-aufbau",
          unterthemen: [
            { id: "lf1-betrieb-aufgaben", typ: "lektion", titel: "Dein Ausbildungsbetrieb und deine Aufgaben", beschreibung: "Betrieb, Abteilung und Team unterscheiden; Aufgaben und Ansprechpersonen einordnen.", page: "lf1-ausbildungsbetrieb", status: "verfuegbar", datei: "module/lf1-ausbildungsbetrieb.html" },
            { id: "lf1-leitbild-ziele", typ: "lektion", titel: "Woran orientiert sich ein Betrieb?", beschreibung: "Ökonomische, ökologische und soziale Ziele sowie das Leitbild unterscheiden.", page: "lf1-leitbild", status: "verfuegbar", datei: "module/lf1-leitbild.html" },
            { id: "lf1-markt-kundschaft", typ: "lektion", titel: "Betrieb, Markt und Kundschaft", beschreibung: "Branche, Marktbeziehungen, Kundengruppen, Lieferanten und Wettbewerber im fiktiven Beispiel einordnen.", page: "lf1-markt-kundschaft", status: "verfuegbar", datei: "module/lf1-markt-kundschaft.html" },
            { id: "lf1-wertschoepfung", typ: "lektion", titel: "Von der Anfrage zur IT-Leistung", beschreibung: "Leistungsschritte und Wertbeitrag im fiktiven Kundenauftrag beschreiben.", page: "lf1-wertschoepfung", status: "verfuegbar", datei: "module/lf1-wertschoepfung.html" },
            { id: "lf1-organisation", typ: "lektion", titel: "Wie ein Betrieb organisiert sein kann", beschreibung: "Fiktive Aufbauorganisation und bereitgestellte Rechtsformprofile einordnen.", page: "lf1-organisation", status: "verfuegbar", datei: "module/lf1-organisation.html" },
            { id: "lf1-handlungsspielraum", typ: "lektion", titel: "Was darf ich entscheiden?", beschreibung: "Eigene Aufgaben, Handlungsspielraum und Freigaben anhand sicherer Fälle unterscheiden.", page: "lf1-handlungsspielraum", status: "verfuegbar", datei: "module/lf1-handlungsspielraum.html" },
            { id: "lf1-weiterbildung", typ: "lektion", titel: "Lernen und sich weiterentwickeln", beschreibung: "Passende Lernwege, Feedback und Entwicklung im Beruf einordnen.", page: "lf1-weiterbildung", status: "verfuegbar", datei: "module/lf1-weiterbildung.html" },
            { id: "lf1-praesentation", typ: "lektion", titel: "Arbeitsergebnisse verständlich präsentieren", beschreibung: "Einen fiktiven IT-Arbeitsstand strukturiert und adressatengerecht vorstellen.", page: "lf1-praesentation", status: "verfuegbar", datei: "module/lf1-praesentation.html" },
            { id: "lf1-qualitaet", typ: "lektion", titel: "Qualität prüfen und verbessern", beschreibung: "Eine fiktive Darstellung nach klaren Kriterien prüfen und Verbesserungsvorschläge ableiten.", page: "lf1-qualitaet", status: "verfuegbar", datei: "module/lf1-qualitaet.html" },
            { id: "lf1-reflexion", typ: "lektion", titel: "Rolle und eigenes Handeln reflektieren", beschreibung: "Eine fiktive berufliche Situation auswerten und einen nächsten Entwicklungsschritt benennen.", page: "lf1-reflexion", status: "verfuegbar", datei: "module/lf1-reflexion.html" },
            { id: "lf1-lernziel", typ: "lernzielkontrolle", titel: "LF1 Lernzielkontrolle", beschreibung: "24 Fragen zu den vorhandenen Lektionen. Nach der Abgabe gesperrt. Zurücksetzen nur mit dem Passwort der Lernzielkontrolle.", page: "lf1-lernziel", status: "verfuegbar", datei: "module/lf1-lernziel.html" }
          ] },
        { id: "lf2", lernfeld: "Lernfeld 2", titel: "Arbeitsplätze nach Kundenwunsch ausstatten", status: "verfuegbar", abdeckung: "im-aufbau",
          unterthemen: [
            { id: "lf2-kundenbedarf", typ: "lektion", titel: "Kundenbedarf verstehen", beschreibung: "Fiktiven Auftrag in Wünsche, Anforderungen und offene Rückfragen gliedern.", page: "lf2-kundenbedarf", status: "verfuegbar", datei: "module/lf2-kundenbedarf.html" },
            { id: "lf2-kriterien", typ: "lektion", titel: "Anforderungen in Kriterien übersetzen", beschreibung: "Pflicht- und Wunschkriterien aus dem Bedarf ableiten.", page: "lf2-kriterien", status: "verfuegbar", datei: "module/lf2-kriterien.html" },
            { id: "lf2-sichere-auswahl", typ: "lektion", titel: "Sicher auswählen und Kennzeichnungen prüfen", beschreibung: "Sicherheitsinformationen aus bereitgestellten Quellen prüfen.", page: "lf2-sichere-auswahl", status: "verfuegbar", datei: "module/lf2-sichere-auswahl.html" },
            { id: "lf2-technische-daten", typ: "lektion", titel: "Technische Daten lesen", beschreibung: "Fiktive Produktdaten und fremdsprachige Angaben auswerten.", page: "lf2-technische-daten", status: "verfuegbar", datei: "module/lf2-technische-daten.html" },
            { id: "lf2-cpu-ram", typ: "lektion", titel: "Prozessor und Arbeitsspeicher", beschreibung: "Am Empfang der Praxis Rechenleistung und Speicherbedarf unterscheiden und eine Aufrüstung beurteilen.", page: "lf2-cpu-ram", status: "verfuegbar", datei: "module/lf2-cpu-ram.html", fortschritt: "isoliert" },
            { id: "lf2-mainboard", typ: "lektion", titel: "Mainboard und Schnittstellen", beschreibung: "Die Freigabe für Prozessor und RAM prüfen und zwei Monitore passend anschließen.", page: "lf2-mainboard", status: "verfuegbar", datei: "module/lf2-mainboard.html", fortschritt: "isoliert" },
            { id: "lf2-massenspeicher", typ: "lektion", titel: "Massenspeicher", beschreibung: "Den Platzbedarf berechnen und bei einer SSD Bauform, Anbindung und Protokoll auseinanderhalten.", page: "lf2-massenspeicher", status: "verfuegbar", datei: "module/lf2-massenspeicher.html", fortschritt: "isoliert" },
            { id: "lf2-strom-kuehlung", typ: "lektion", titel: "Stromversorgung und Kühlung", beschreibung: "Nennleistung und Verbrauch unterscheiden und für den Einbauort die Luftführung prüfen.", page: "lf2-strom-kuehlung", status: "verfuegbar", datei: "module/lf2-strom-kuehlung.html", fortschritt: "isoliert" },
            { id: "lf2-varianten", typ: "lektion", titel: "Arbeitsplatzvarianten vergleichen", beschreibung: "Technische, wirtschaftliche, ergonomische und ökologische Kriterien abwägen.", page: "lf2-varianten", status: "verfuegbar", datei: "module/lf2-varianten.html" },
            { id: "lf2-energie", typ: "lektion", titel: "Energiebedarf transparent vergleichen", beschreibung: "Energieverbrauch anhand fiktiver Daten berechnen und Annahmen nennen.", page: "lf2-energie", status: "verfuegbar", datei: "module/lf2-energie.html" },
            { id: "lf2-angebote", typ: "lektion", titel: "Angebote und Bezugsquellen vergleichen", beschreibung: "Fiktive Anbieter anhand Preis, Lieferzeit und Service vergleichen.", page: "lf2-angebote", status: "verfuegbar", datei: "module/lf2-angebote.html" },
            { id: "lf2-angebot", typ: "lektion", titel: "Ein nachvollziehbares Angebot erstellen", beschreibung: "Beispielwerte und vorgegebene Zuschläge transparent berechnen.", page: "lf2-angebot", status: "verfuegbar", datei: "module/lf2-angebot.html" },
            { id: "lf2-beschaffung", typ: "lektion", titel: "Beschaffung und Wareneingang planen", beschreibung: "Fiktiven Bestellablauf und Mängelmeldung einordnen.", page: "lf2-beschaffung", status: "verfuegbar", datei: "module/lf2-beschaffung.html" },
            { id: "lf2-einrichten", typ: "lektion", titel: "Arbeitsplatz einrichten und prüfen", beschreibung: "Simulierte, sichere Einrichtung und Prüfung planen.", page: "lf2-einrichten", status: "verfuegbar", datei: "module/lf2-einrichten.html" },
            { id: "lf2-uebergabe", typ: "lektion", titel: "Arbeitsplatz übergeben und dokumentieren", beschreibung: "Prüfergebnisse in einem fiktiven Übergabeprotokoll festhalten.", page: "lf2-uebergabe", status: "verfuegbar", datei: "module/lf2-uebergabe.html" },
            { id: "lf2-auswertung", typ: "lektion", titel: "Auftrag auswerten und verbessern", beschreibung: "Fiktiven Auftrag anhand von Kriterien auswerten und Verbesserungen ableiten.", page: "lf2-auswertung", status: "verfuegbar", datei: "module/lf2-auswertung.html" },
            { id: "lf2-monitore", typ: "lektion", titel: "Monitore und Ergonomie", beschreibung: "Zwei Anzeigen für den Empfang einstellen und die Sicht aus dem Wartebereich prüfen.", page: "lf2-monitore", status: "verfuegbar", datei: "module/lf2-monitore.html", fortschritt: "isoliert" },
            { id: "lf2-betriebssystem", typ: "lektion", titel: "Betriebssystem und Arbeitsplatzbereitstellung", beschreibung: "Systemstand, Treiber und Rechte planen und den Arbeitsplatz mit einem Standardkonto testen.", page: "lf2-betriebssystem", status: "verfuegbar", datei: "module/lf2-betriebssystem.html", fortschritt: "isoliert" },
            { id: "lf2-wirtschaftlichkeit", typ: "lektion", titel: "Wirtschaftlichkeit über die Nutzungsdauer", beschreibung: "Bei der Beschaffung einmalige Ausgaben und Folgekosten für zwei Laufzeiten vergleichen.", page: "lf2-wirtschaftlichkeit", status: "verfuegbar", datei: "module/lf2-wirtschaftlichkeit.html", fortschritt: "isoliert" },
            { id: "lf2-praxisfall", typ: "lektion", titel: "Praxisfall: Ein zweiter Bildschirm für Platz 3", beschreibung: "Für die Praxis am Park eine Entscheidung begründen, einen Mangel protokollieren und die Nachprüfung auswerten.", page: "lf2-praxisfall", status: "verfuegbar", datei: "module/lf2-praxisfall.html", fortschritt: "isoliert" },
            { id: "lf2-lernziel", typ: "lernzielkontrolle", titel: "LF2 Lernzielkontrolle", beschreibung: "24 Fragen zu den vorhandenen Lektionen. Nach der Abgabe gesperrt. Zurücksetzen nur mit dem Passwort der Lernzielkontrolle.", page: "lf2-lernziel", status: "verfuegbar", datei: "module/lf2-lernziel.html" }
          ] },
        { id: "lf3", lernfeld: "Lernfeld 3", titel: "Netzwerkgrundlagen und Client-Anbindung", status: "verfuegbar", abdeckung: "im-aufbau",
          unterthemen: [
            { id: "lf3-osi", typ: "lektion", titel: "Das ISO/OSI-Modell: sieben Schichten", beschreibung: "Eine Anfrage von Mira-01 zum Wiki durch die sieben Schichten verfolgen und OSI mit TCP/IP vergleichen.", page: "lf3-osi", status: "verfuegbar", datei: "module/lf3-osi.html", fortschritt: "isoliert" },
            { id: "lf3-ethernet-mac-arp", typ: "lektion", titel: "Ethernet, MAC und ARP: Wer bekommt den Rahmen?", beschreibung: "Mit Mira-01 Ethernet-Rahmen lesen und per ARP die MAC-Adresse des Wikis oder des Gateways ermitteln.", page: "lf3-ethernet-mac-arp", status: "verfuegbar", datei: "module/lf3-ethernet-mac-arp.html", fortschritt: "isoliert" },
            { id: "lf3-switching-routing", typ: "lektion", titel: "Switching und Routing: Wie kommt der Plan ins Archiv?", beschreibung: "Mit Mira-01 die MAC-Tabelle und die Routingtabelle lesen und eine fehlende Standardroute erkennen.", page: "lf3-switching-routing", status: "verfuegbar", datei: "module/lf3-switching-routing.html", fortschritt: "isoliert" },
            { id: "lf3-tcp-udp", typ: "lektion", titel: "TCP und UDP: Was passiert bei Verlust?", beschreibung: "Eine DNS-Frage und einen Download vergleichen. An einer Lücke im Datenstrom nachvollziehen, wer fehlende Bytes erneut sendet.", page: "lf3-tcp-udp", status: "verfuegbar", datei: "module/lf3-tcp-udp.html", fortschritt: "isoliert" },
            { id: "lf3-ports-dienste", typ: "lektion", titel: "Ports und Dienste: Wohin geht die Antwort?", beschreibung: "An zwei Verbindungen zum Wiki Quellport und Zielport unterscheiden und Standardports von DNS, HTTP, HTTPS und DHCP lesen.", page: "lf3-ports-dienste", status: "verfuegbar", datei: "module/lf3-ports-dienste.html", fortschritt: "isoliert" },
            { id: "lf3-ipv6", typ: "lektion", titel: "IPv6-Grundlagen: Zwei Adressen für das Wiki", beschreibung: "IPv6-Adressen kürzen und ausschreiben, das Präfix erkennen und den IPv6-Weg vom IPv4-Weg unterscheiden.", page: "lf3-ipv6", status: "verfuegbar", datei: "module/lf3-ipv6.html", fortschritt: "isoliert" },
            { id: "lf3-client-anbindung", typ: "lektion", titel: "Client-Anbindung: vom Anschluss bis zur Verbindung", beschreibung: "Bausteine einer fiktiven Client-Anbindung benennen und eine Verbindungsskizze lesen.", page: "lf3-client-anbindung", status: "verfuegbar", datei: "module/lf3-client-anbindung.html" },
            { id: "lf3-dhcp", typ: "lektion", titel: "DHCP: automatische Konfiguration nachvollziehen", beschreibung: "Zweck von DHCP und eine vereinfachte fiktive Adressvergabe in einem Ablaufbild lesen.", page: "lf3-dhcp", status: "verfuegbar", datei: "module/lf3-dhcp.html" },
            { id: "lf3-ipv4-konfiguration", typ: "lektion", titel: "IPv4-Konfiguration eines Clients lesen", beschreibung: "Adresse, Präfix/Netzmaske und Gateway einer fiktiven Client-Anzeige lesen und mit einer Testnetz-Karte vergleichen.", page: "lf3-ipv4-konfiguration", status: "verfuegbar", datei: "module/lf3-ipv4-konfiguration.html" },
            { id: "lf3-dns", typ: "lektion", titel: "DNS: Namen und IP-Adressen unterscheiden", beschreibung: "Eine fiktive Namensauflösung in einer Übungstabelle lesen und Namen von IP-Adressen unterscheiden.", page: "lf3-dns", status: "verfuegbar", datei: "module/lf3-dns.html" },
            { id: "lf3-verbindung-eingrenzen", typ: "lektion", titel: "Verbindung systematisch eingrenzen", beschreibung: "Netzwerkdiagnose mit Mira-01: Konfiguration, Ping, DNS, TCP und Webantwort vergleichen und den nächsten Schritt begründen.", page: "lf3-verbindung-eingrenzen", status: "verfuegbar", datei: "module/lf3-verbindung-eingrenzen.html" },
            { id: "lf3-fehlerbild-protokoll", typ: "lektion", titel: "Typische Client-Fehlerbilder dokumentieren und übergeben", beschreibung: "Beobachtung, getesteten Schritt und Ergebnis in einem fiktiven Supportprotokoll trennen und geordnet übergeben.", page: "lf3-fehlerbild-protokoll", status: "verfuegbar", datei: "module/lf3-fehlerbild-protokoll.html" },
            { id: "lf3-ipv4", typ: "lektion", titel: "IPv4", beschreibung: "Lektion 1: IPv4-Adresse und vier Oktette.", page: "netzwerkgrundlagen",
              status: "verfuegbar", datei: "module/netzwerkgrundlagen.html" },
            { id: "lf3-netzmaske", typ: "lektion", titel: "Netzmaske und Netz-/Geräteanteil", beschreibung: "Lektion 2: Beispiel 192.168.1.20/24.",
              status: "verfuegbar", datei: "module/netzmaske.html", page: "netzmaske" },
            { id: "lf3-subnetting", typ: "lektion", titel: "Subnetting: /24 in zwei /25-Netze teilen", beschreibung: "Lektion 3: zwei gleich große Teilnetze Schritt für Schritt.", page: "subnetting", status: "verfuegbar", datei: "module/subnetting.html" },
            { id: "lf3-diagnose-pilot", typ: "lektion", titel: "Diagnoselabor: Dienst nicht erreichbar", beschreibung: "Fiktive Aufträge untersuchen. Der Pilotstand bleibt von den Lernzielkontrollen getrennt.", page: "lf3-diagnose-labor", status: "verfuegbar", datei: "module/lf3-diagnose-labor.html", fortschritt: "isoliert" },
            { id: "lf3-abnahme", typ: "lektion", titel: "Lernfeld 3: Lektionsabnahme", beschreibung: "Ausfüllbare Abnahme für vorhandene Lernfeld-3-Lektionen. Gleiche Kriterien wie die LF2-Abnahme, Ergebnis bleibt lokal im Browser.", page: "lf3-abnahme", status: "verfuegbar", datei: "module/lf3-abnahme.html", fortschritt: "isoliert" },
            { id: "lf3-lernziel", typ: "lernzielkontrolle", titel: "LF3 Lernzielkontrolle", beschreibung: "24 Fragen zu den vorhandenen Lektionen. Nach der Abgabe gesperrt. Zurücksetzen nur mit dem Passwort der Lernzielkontrolle.", page: "lf3-lernziel", status: "verfuegbar", datei: "module/lf3-lernziel.html" },
          ] },
        { id: "lf4", lernfeld: "Lernfeld 4", titel: "Schutzbedarf und Grundlagen der IT-Sicherheit", status: "verfuegbar", abdeckung: "im-aufbau",
          unterthemen: [
            { id: "lf4-schutzbedarf", typ: "lektion", titel: "Schutzbedarf erkennen", beschreibung: "Hohen, mittleren und niedrigen Schutzbedarf an fiktiven Beispielen unterscheiden.", page: "lf4-schutzbedarf", status: "verfuegbar", datei: "module/lf4-schutzbedarf.html" },
            { id: "lf4-schutzziele", typ: "lektion", titel: "Schutzziele unterscheiden", beschreibung: "Vertraulichkeit, Integrität und Verfügbarkeit an fiktiven Beispielen unterscheiden.", page: "lf4-schutzziele", status: "verfuegbar", datei: "module/lf4-schutzziele.html" },
            { id: "lf4-massnahmen", typ: "lektion", titel: "Schutzmaßnahmen aus dem Schutzbedarf ableiten", beschreibung: "Zu hohem, mittlerem und niedrigem Schutzbedarf fiktiver Beispiele eine passende technische, organisatorische oder räumliche Maßnahme wählen.", page: "lf4-massnahmen", status: "verfuegbar", datei: "module/lf4-massnahmen.html" },
            { id: "lf4-risiken", typ: "lektion", titel: "Einfache Risiken einordnen", beschreibung: "Erkennbare Risiken in einem fiktiven Arbeitsplatzfall benennen und die passende Meldung wählen.", page: "lf4-risiken", status: "verfuegbar", datei: "module/lf4-risiken.html" },
            { id: "lf4-handlungen", typ: "lektion", titel: "Sichere und unsichere Handlungen unterscheiden", beschreibung: "Sichere und unsichere Handlungen an einem fiktiven Arbeitsplatz unterscheiden und bei Unklarheit nachfragen.", page: "lf4-handlungen", status: "verfuegbar", datei: "module/lf4-handlungen.html" },
            { id: "lf4-zugang", typ: "lektion", titel: "Zugangsgrundlagen ohne echte Zugangswörter", beschreibung: "Eigene Zugänge nutzen, Funde melden und keine Beispielwörter oder fremden Zugänge verwenden.", page: "lf4-zugang", status: "verfuegbar", datei: "module/lf4-zugang.html" },
            { id: "lf4-vorfall", typ: "lektion", titel: "Einen Vorfall beobachten und melden", beschreibung: "Beobachtung, Meldung und offenen Stand trennen, ohne Ursache zu behaupten.", page: "lf4-vorfall", status: "verfuegbar", datei: "module/lf4-vorfall.html" },
            { id: "lf4-lernziel", typ: "lernzielkontrolle", titel: "LF4 Lernzielkontrolle", beschreibung: "24 Fragen zu den vorhandenen Lektionen. Nach der Abgabe gesperrt. Zurücksetzen nur mit dem Passwort der Lernzielkontrolle.", page: "lf4-lernziel", status: "verfuegbar", datei: "module/lf4-lernziel.html" }
          ] },
        { id: "lf5", lernfeld: "Lernfeld 5", titel: "Programmiergrundlagen und Datenverwaltung", status: "verfuegbar", abdeckung: "im-aufbau",
          unterthemen: [
            { id: "lf5-anweisung", typ: "lektion", titel: "Anweisung und Daten unterscheiden", beschreibung: "An einer fiktiven Übungskarte Anweisung und Daten trennen.", page: "lf5-anweisung", status: "verfuegbar", datei: "module/lf5-anweisung.html" },
            { id: "lf5-werte", typ: "lektion", titel: "Einfache Werte lesen", beschreibung: "Text, ganze Zahl und Ja oder Nein an einer fiktiven Karte unterscheiden.", page: "lf5-werte", status: "verfuegbar", datei: "module/lf5-werte.html" },
            { id: "lf5-ablauf", typ: "lektion", titel: "Reihenfolge und Entscheidung lesen", beschreibung: "Einen fiktiven Ablaufzettel in Reihenfolge und Entscheidung lesen.", page: "lf5-ablauf", status: "verfuegbar", datei: "module/lf5-ablauf.html" },
            { id: "lf5-wiederholung", typ: "lektion", titel: "Eine Wiederholung erkennen", beschreibung: "Dieselbe Prüfung an mehreren fiktiven Karten als Wiederholung erkennen.", page: "lf5-wiederholung", status: "verfuegbar", datei: "module/lf5-wiederholung.html" },
            { id: "lf5-ablage", typ: "lektion", titel: "Daten ablegen und wiederfinden", beschreibung: "Eine fiktive Datei an einem vereinbarten Namen ablegen und wiederfinden.", page: "lf5-ablage", status: "verfuegbar", datei: "module/lf5-ablage.html" },
            { id: "lf5-einordnen", typ: "lektion", titel: "Daten vor dem Speichern einordnen", beschreibung: "Herkunft, Art, Schutz und Speicherbedarf an einem fiktiven Gerätenamen unterscheiden.", page: "lf5-einordnen", status: "verfuegbar", datei: "module/lf5-einordnen.html" },
            { id: "lf5-testfall", typ: "lektion", titel: "Einen Testfall formulieren", beschreibung: "Ausgangslage, Handlung, erwartetes Ergebnis und Abweichung an einer fiktiven Übungskarte trennen.", page: "lf5-testfall", status: "verfuegbar", datei: "module/lf5-testfall.html" },
            { id: "lf5-doku", typ: "lektion", titel: "Eine kurze Dokumentation lesen", beschreibung: "Zweck, Eingabe, Prüfung und offenen Punkt in einer fiktiven Notiz unterscheiden.", page: "lf5-doku", status: "verfuegbar", datei: "module/lf5-doku.html" },
            { id: "lf5-format", typ: "lektion", titel: "Ein Datenformat wählen", beschreibung: "Text, ganze Zahl und eine kleine Tabelle an einer fiktiven Übungskarte unterscheiden.", page: "lf5-format", status: "verfuegbar", datei: "module/lf5-format.html" },
            { id: "lf5-prozess", typ: "lektion", titel: "Den Arbeitsprozess bewerten", beschreibung: "Geplant, geprüft und offen an einem fiktiven Zettel unterscheiden.", page: "lf5-prozess", status: "verfuegbar", datei: "module/lf5-prozess.html" },
            { id: "lf5-abfrage", typ: "lektion", titel: "Eine Abfrage auswerten", beschreibung: "Mit Feld, Vergleich und Wert die passenden Zeilen aus einer fiktiven Gerätetabelle abfragen.", page: "lf5-abfrage", status: "verfuegbar", datei: "module/lf5-abfrage.html" },
            { id: "lf5-lernziel", typ: "lernzielkontrolle", titel: "LF5 Lernzielkontrolle", beschreibung: "24 Fragen zu den vorhandenen Lektionen. Nach der Abgabe gesperrt. Zurücksetzen nur mit dem Passwort der Lernzielkontrolle.", page: "lf5-lernziel", status: "verfuegbar", datei: "module/lf5-lernziel.html" }
          ] }
      ]
    },
    {
      jahr: 2,
      titel: "2. Ausbildungsjahr",
      module: [
        { id: "lf6", lernfeld: "Lernfeld 6", titel: "Support und Bearbeitung von Servicefällen", status: "verfuegbar", abdeckung: "im-aufbau",
          unterthemen: [
            { id: "lf6-anfrage", typ: "lektion", titel: "Eine Serviceanfrage einordnen", beschreibung: "Eine fiktive Anfrage notieren, ohne die Ursache festzulegen.", page: "lf6-anfrage", status: "verfuegbar", datei: "module/lf6-anfrage.html" },
            { id: "lf6-fragen", typ: "lektion", titel: "Die Störung enger fassen", beschreibung: "Eine fiktive Serviceanfrage durch sichere Rückfragen eingrenzen.", page: "lf6-fragen", status: "verfuegbar", datei: "module/lf6-fragen.html" },
            { id: "lf6-level", typ: "lektion", titel: "Das Support-Level einordnen", beschreibung: "First-Level und Second-Level an einer fiktiven Anfrage unterscheiden.", page: "lf6-level", status: "verfuegbar", datei: "module/lf6-level.html" },
            { id: "lf6-notiz", typ: "lektion", titel: "Den Bearbeitungsstand notieren", beschreibung: "Beobachteten Stand, nächsten Schritt und informierte Person notieren.", page: "lf6-notiz", status: "verfuegbar", datei: "module/lf6-notiz.html" },
            { id: "lf6-sla", typ: "lektion", titel: "Die vertragliche Grundlage prüfen", beschreibung: "An einem fiktiven SLA Reaktionszeit, Leistungsumfang und Ausschlüsse prüfen.", page: "lf6-sla", status: "verfuegbar", datei: "module/lf6-sla.html" },
            { id: "lf6-status", typ: "lektion", titel: "Den Status einer Anfrage unterscheiden", beschreibung: "Neu, in Bearbeitung, wartet auf Rückmeldung und erledigt unterscheiden.", page: "lf6-status", status: "verfuegbar", datei: "module/lf6-status.html" },
            { id: "lf6-kontakt", typ: "lektion", titel: "Direkten und indirekten Kundenkontakt unterscheiden", beschreibung: "Direkten und indirekten Kundenkontakt an fiktiven Serviceanfragen unterscheiden.", page: "lf6-kontakt", status: "verfuegbar", datei: "module/lf6-kontakt.html" },
            { id: "lf6-ursache", typ: "lektion", titel: "Eine Fehlerursache eingrenzen", beschreibung: "Eine Fehlerursache an einem fiktiven Fall eingrenzen und sie erst nennen, wenn die Beobachtung reicht.", page: "lf6-ursache", status: "verfuegbar", datei: "module/lf6-ursache.html" },
            { id: "lf6-loesung", typ: "lektion", titel: "Eine Lösung im eigenen Support-Level wählen", beschreibung: "An einem fiktiven Fall eine Lösung im eigenen Support-Level wählen und weitergehende Arbeit abgeben.", page: "lf6-loesung", status: "verfuegbar", datei: "module/lf6-loesung.html" },
            { id: "lf6-gespraech", typ: "lektion", titel: "Situationsgerecht kommunizieren und deeskalieren", beschreibung: "In einem fiktiven Gespräch ruhig kommunizieren, deeskalieren und einen einfachen englischen Satz erkennen.", page: "lf6-gespraech", status: "verfuegbar", datei: "module/lf6-gespraech.html" },
            { id: "lf6-qualitaet", typ: "lektion", titel: "Den Bearbeitungsprozess reflektieren", beschreibung: "Einen fiktiven Bearbeitungsprozess auswerten und eine prüfbare Maßnahme zur Qualität vorschlagen.", page: "lf6-qualitaet", status: "verfuegbar", datei: "module/lf6-qualitaet.html" },
            { id: "lf6-kontrolle", typ: "lernzielkontrolle", titel: "LF6 Lernzielkontrolle", beschreibung: "24 Fragen zu den vorhandenen Lektionen. Nach der Abgabe gesperrt. Zurücksetzen nur mit dem Passwort der Lernzielkontrolle.", page: "lf6-kontrolle", status: "verfuegbar", datei: "module/lf6-kontrolle.html" }
          ] },
        { id: "lf7", lernfeld: "Lernfeld 7", titel: "Cyber-physische Systeme ergänzen", status: "kommt-bald", abdeckung: "in-vorbereitung",
          unterthemen: [
            { id: "lf7-system", typ: "lektion", titel: "Ein cyber-physisches System erkennen", beschreibung: "Kundenauftrag, Sensor, Steuerung, Aktor und IT-System an einer fiktiven Raumklima-Station unterscheiden.", page: "lf7-system", status: "verfuegbar", datei: "module/lf7-system.html" },
            { id: "lf7-schnittstelle", typ: "lektion", titel: "Den Datenfluss an der Schnittstelle beschreiben", beschreibung: "Physische Größe, digitalen Messwert, Einheit, Zeitpunkt und vorgesehenen Nachrichtenaustausch unterscheiden.", page: "lf7-schnittstelle", status: "verfuegbar", datei: "module/lf7-schnittstelle.html" },
            { id: "lf7-fluesse", typ: "lektion", titel: "Energiefluss, Stofffluss und Informationsfluss unterscheiden", beschreibung: "Energie, Materietransport und Information im fiktiven Funktionsplan getrennt betrachten.", page: "lf7-fluesse", status: "verfuegbar", datei: "module/lf7-fluesse.html" },
            { id: "lf7-auswahl", typ: "lektion", titel: "Kriterien für Energieversorgung, Hardware und Software aufstellen", beschreibung: "Versorgung, Sensor, Schnittstellen, Bibliotheken und Protokolle nach belegten Kriterien vergleichen, ohne einen Kauf.", page: "lf7-auswahl", status: "verfuegbar", datei: "module/lf7-auswahl.html" },
            { id: "lf7-unterlage", typ: "lektion", titel: "Eine technische Unterlage lesen und eine fehlende Angabe erkennen", beschreibung: "Fiktiven Auszug lesen, fehlende Genauigkeit erkennen und die eigene technische Notiz nachvollziehbar ergänzen.", page: "lf7-unterlage", status: "verfuegbar", datei: "module/lf7-unterlage.html" },
            { id: "lf7-zusammenfuehren", typ: "lektion", titel: "Komponenten funktional zusammenführen", beschreibung: "Quelle, Ziel und Aufgabe von Funktionspfeilen benennen, ohne echte Komponenten anzuschließen.", page: "lf7-zusammenfuehren", status: "verfuegbar", datei: "module/lf7-zusammenfuehren.html" },
            { id: "lf7-pruefung", typ: "lektion", titel: "Funktion, Messwert und Energiebedarf prüfen", beschreibung: "Fiktive Testfälle, Betriebswerte und Energiebedarf auswerten; Abweichungen und nächste Schritte protokollieren.", page: "lf7-pruefung", status: "verfuegbar", datei: "module/lf7-pruefung.html" },
            { id: "lf7-sicherheit", typ: "lektion", titel: "Betriebssicherheit und Datensicherheit unterscheiden", beschreibung: "Sicheren Betrieb, Vertraulichkeit, Integrität und Verfügbarkeit am Lernmodell abgrenzen.", page: "lf7-sicherheit", status: "verfuegbar", datei: "module/lf7-sicherheit.html" },
            { id: "lf7-kontrolle", typ: "lernzielkontrolle", titel: "LF7 Lernzielkontrolle", beschreibung: "24 Fragen nur zu den acht neuen LF7-Lektionen. Nach der Abgabe gesperrt. Zurücksetzen nur mit dem Passwort der Lernzielkontrolle.", page: "lf7-kontrolle", status: "verfuegbar", datei: "module/lf7-kontrolle.html" }
          ] },
        { id: "lf8", lernfeld: "Lernfeld 8", titel: "Datenaustausch zwischen Systemen", status: "kommt-bald", abdeckung: "in-vorbereitung",
          unterthemen: [
            { id: "lf8-quellen", typ: "lektion", titel: "Datenquellen und ihren Zweck unterscheiden", beschreibung: "Kasse und Schichttabelle als Quellen eines fiktiven Auftrags benennen und ihren Zweck beschreiben.", page: "lf8-quellen", status: "verfuegbar", datei: "module/lf8-quellen.html" },
            { id: "lf8-struktur", typ: "lektion", titel: "Struktur, Format und Zugriff einer Quelle beschreiben", beschreibung: "Felder, Format und Zugriff einer fiktiven Quelle beschreiben und fehlende Angaben sichtbar lassen.", page: "lf8-struktur", status: "verfuegbar", datei: "module/lf8-struktur.html" },
            { id: "lf8-recht", typ: "lektion", titel: "Rechtliche Grenze und Zugriffszweck klären", beschreibung: "Zugriffszweck und Personenbezug an einem fiktiven Fall klären; offene Rechtsfragen werden gestellt, nicht erfunden.", page: "lf8-recht", status: "verfuegbar", datei: "module/lf8-recht.html" },
            { id: "lf8-auswahl", typ: "lektion", titel: "Quellen nach Auftrag auswählen, nicht nach Gewohnheit", beschreibung: "Quellen nach Feld, Format und Zugriff zum Auftrag wählen und eine Ablehnung begründen.", page: "lf8-auswahl", status: "verfuegbar", datei: "module/lf8-auswahl.html" },
            { id: "lf8-konzept", typ: "lektion", titel: "Ein Bereitstellungskonzept mit Schutzbedarf skizzieren", beschreibung: "Empfänger, Aktualisierung und Schutzbedarf als Papierskizze festhalten, ohne etwas einzurichten.", page: "lf8-konzept", status: "verfuegbar", datei: "module/lf8-konzept.html" },
            { id: "lf8-aufbereiten", typ: "lektion", titel: "Daten für die Übersicht aufbereiten, ohne sie zu verfälschen", beschreibung: "Schreibweise und Darstellung anpassen, fehlende Werte als fehlend zeigen und Regeln nennen.", page: "lf8-aufbereiten", status: "verfuegbar", datei: "module/lf8-aufbereiten.html" },
            { id: "lf8-uebergabe", typ: "lektion", titel: "Übergabe und Dokumentation vorbereiten", beschreibung: "Quellen, Zweck, Regeln und offene Fragen in einer nachvollziehbaren Notiz übergeben.", page: "lf8-uebergabe", status: "verfuegbar", datei: "module/lf8-uebergabe.html" },
            { id: "lf8-reflexion", typ: "lektion", titel: "Werkzeug und Dokumentationsqualität beurteilen", beschreibung: "Das gewählte Werkzeug und die eigene Notiz an einem fiktiven Fall beurteilen.", page: "lf8-reflexion", status: "verfuegbar", datei: "module/lf8-reflexion.html" },
            { id: "lf8-kontrolle", typ: "lernzielkontrolle", titel: "LF8 Lernzielkontrolle", beschreibung: "24 Fragen zu den acht LF8-Lektionen. Nach der Abgabe gesperrt. Zurücksetzen nur mit dem Passwort der Lernzielkontrolle.", page: "lf8-kontrolle", status: "verfuegbar", datei: "module/lf8-kontrolle.html" }
          ] },
        { id: "lf9", lernfeld: "Lernfeld 9", titel: "Planung und Einrichtung von Netzwerken und Diensten", status: "kommt-bald", abdeckung: "in-vorbereitung",
          unterthemen: [
            { id: "lf9-anforderung", typ: "lektion", titel: "Anforderungen an das Netzwerk mit dem Kunden klären", beschreibung: "Anforderungen an das Netzwerk im fiktiven Kundenauftrag klären.", page: "lf9-anforderung", status: "verfuegbar", datei: "module/lf9-anforderung.html" },
            { id: "lf9-ist", typ: "lektion", titel: "Den vorhandenen Zustand beschreiben, ohne ihn zu verändern", beschreibung: "Den vorhandenen Zustand im fiktiven Beispiel beschreiben, ohne ihn zu verändern.", page: "lf9-ist", status: "verfuegbar", datei: "module/lf9-ist.html" },
            { id: "lf9-dienste", typ: "lektion", titel: "Benötigte Dienste vom Kundenauftrag ableiten", beschreibung: "Benötigte Dienste aus dem fiktiven Kundenauftrag ableiten.", page: "lf9-dienste", status: "verfuegbar", datei: "module/lf9-dienste.html" },
            { id: "lf9-infrastruktur", typ: "lektion", titel: "Infrastruktur skizzieren: Trennung, Weg und Grenze", beschreibung: "Trennung, Weg und Grenze der fiktiven Infrastruktur auf Papier skizzieren.", page: "lf9-infrastruktur", status: "verfuegbar", datei: "module/lf9-infrastruktur.html" },
            { id: "lf9-eignung", typ: "lektion", titel: "Technische, wirtschaftliche und nachhaltige Eignung vergleichen", beschreibung: "Die technische, wirtschaftliche und nachhaltige Eignung der fiktiven Planung vergleichen.", page: "lf9-eignung", status: "verfuegbar", datei: "module/lf9-eignung.html" },
            { id: "lf9-standard", typ: "lektion", titel: "Einen Standard und eine Funktionsprüfung festlegen", beschreibung: "Einen Standard und eine Funktionsprüfung für die fiktive Planung festlegen.", page: "lf9-standard", status: "verfuegbar", datei: "module/lf9-standard.html" },
            { id: "lf9-schutz", typ: "lektion", titel: "Datenschutz und Datensicherheit am geplanten Dienst beurteilen", beschreibung: "Datenschutz und Datensicherheit am fiktiv geplanten Dienst beurteilen.", page: "lf9-schutz", status: "verfuegbar", datei: "module/lf9-schutz.html" },
            { id: "lf9-zukunft", typ: "lektion", titel: "Kundenzufriedenheit und Zukunftsfähigkeit der Planung beurteilen", beschreibung: "Kundenzufriedenheit und Zukunftsfähigkeit der fiktiven Planung beurteilen.", page: "lf9-zukunft", status: "verfuegbar", datei: "module/lf9-zukunft.html" },
            { id: "lf9-kontrolle", typ: "lernzielkontrolle", titel: "LF9 Lernzielkontrolle", beschreibung: "24 Fragen zu den acht LF9-Lektionen. Nach der Abgabe gesperrt. Zurücksetzen nur mit dem Passwort der Lernzielkontrolle.", page: "lf9-kontrolle", status: "verfuegbar", datei: "module/lf9-kontrolle.html" }
          ] }
      ]
    },
    {
      jahr: 3,
      titel: "3. Ausbildungsjahr",
      module: [
        { id: "lf10b", lernfeld: "Lernfeld 10b", titel: "Serveradministration und Automatisierung", status: "verfuegbar", abdeckung: "im-aufbau",
          unterthemen: [
            { id: "lf10b-dienst", typ: "lektion", titel: "Einen Dienst prüfen und den Prüfschritt automatisieren", beschreibung: "Auf einem fiktiven Übungsserver einen auffälligen Dienst erkennen und eine lesende Prüfschleife einordnen.", page: "lf10b-dienst", status: "verfuegbar", datei: "module/lf10b-dienst.html" },
            { id: "lf10b-anforderung", typ: "lektion", titel: "Anforderungen an Serverdienste analysieren", beschreibung: "Aussagen eines fiktiven Kundenauftrags einordnen und den passenden Diensten zuordnen. Abhängige Dienste begründet ergänzen.", page: "lf10b-anforderung", status: "verfuegbar", datei: "module/lf10b-anforderung.html" },
            { id: "lf10b-rechte", typ: "lektion", titel: "Benutzer, Gruppen und Rechte auf dem Server", beschreibung: "Rechte über Gruppen vergeben, minimale Rechte anwenden und Freigabe- und Dateisystemrechte zusammen lesen.", page: "lf10b-rechte", status: "verfuegbar", datei: "module/lf10b-rechte.html" },
            { id: "lf10b-skript", typ: "lektion", titel: "Kontenanlage mit einem Skript automatisieren", beschreibung: "Ein Verwaltungsskript lesen: Schleife, Bedingung, Probelauf, Wiederholbarkeit, Protokoll und keine Kennwörter in der Datei.", page: "lf10b-skript", status: "verfuegbar", datei: "module/lf10b-skript.html" },
            { id: "lf10b-ueberwachung", typ: "lektion", titel: "Einen Server überwachen", beschreibung: "Messwerte mit Warn- und kritischer Schwelle bewerten, einen Trend abschätzen und Protokolleinträge als Befund festhalten.", page: "lf10b-ueberwachung", status: "verfuegbar", datei: "module/lf10b-ueberwachung.html" },
            { id: "lf10b-sicherung", typ: "lektion", titel: "Daten sichern und wiederherstellen", beschreibung: "Sicherungsverfahren unterscheiden, eine Wiederherstellungskette bestimmen, die 3-2-1-Regel anwenden und eine Probewiederherstellung fordern.", page: "lf10b-sicherung", status: "verfuegbar", datei: "module/lf10b-sicherung.html" },
            { id: "lf10b-verzeichnis", typ: "lektion", titel: "Konten zentral verwalten: der Verzeichnisdienst", beschreibung: "Zentrale Anmeldung, Organisationseinheiten, Gruppen und Richtlinien unterscheiden und den Lebenszyklus eines Kontos planen.", page: "lf10b-verzeichnis", status: "verfuegbar", datei: "module/lf10b-verzeichnis.html" },
            { id: "lf10b-fernwartung", typ: "lektion", titel: "Server aus der Ferne verwalten", beschreibung: "Verschlüsselte Protokolle wählen, Schlüsselpaar und Fingerabdruck einordnen und den Verwaltungszugang nicht offen ins Internet stellen. Ohne echte Verbindung.", page: "lf10b-fernwartung", status: "verfuegbar", datei: "module/lf10b-fernwartung.html" },
            { id: "lf10b-haertung", typ: "lektion", titel: "Einen Server aktualisieren und härten", beschreibung: "Updates geordnet einspielen, die Angriffsfläche verkleinern und Abweichungen von der Grundkonfiguration begründen.", page: "lf10b-haertung", status: "verfuegbar", datei: "module/lf10b-haertung.html" },
            { id: "lf10b-virtualisierung", typ: "lektion", titel: "Server virtualisieren", beschreibung: "Hypervisor-Arten unterscheiden, Arbeitsspeicher eines Hosts planen und Snapshot von Sicherung trennen.", page: "lf10b-virtualisierung", status: "verfuegbar", datei: "module/lf10b-virtualisierung.html" },
            { id: "lf10b-shell", typ: "lektion", titel: "Ein Linux-Shellskript lesen", beschreibung: "Interpreterzeile, Variablen, Bedingung, Schleife, Umleitung und Rückgabewert lesen. Nur Leseschreibweise, nichts wird ausgeführt.", page: "lf10b-shell", status: "verfuegbar", datei: "module/lf10b-shell.html" },
            { id: "lf10b-werkstatt", typ: "lektion", titel: "Serverwerkstatt", beschreibung: "Wirksame Rechte, Wiederherstellungsketten und Schwellwerte lokal ausprobieren. Zählt nicht zum Fortschritt und nicht zur Lernzielkontrolle.", page: "lf10b-werkstatt", status: "verfuegbar", datei: "module/lf10b-werkstatt.html", fortschritt: "isoliert" },
            { id: "lf10b-kontrolle", typ: "lernzielkontrolle", titel: "LF10b Lernzielkontrolle", beschreibung: "33 Fragen zu den elf LF10b-Lektionen. Nach der Abgabe gesperrt. Zurücksetzen nur mit dem Passwort der Lernzielkontrolle.", page: "lf10b-kontrolle", status: "verfuegbar", datei: "module/lf10b-kontrolle.html" }
          ] },
        { id: "lf11b", lernfeld: "Lernfeld 11b", titel: "Sicherer Betrieb vernetzter IT-Systeme", status: "verfuegbar", abdeckung: "im-aufbau",
          unterthemen: [
            { id: "lf11b-stoerung", typ: "lektion", titel: "Eine Störung einordnen, ohne etwas zu verändern", beschreibung: "An einem fiktiven Buchungsportal Art, Auswirkung, Dringlichkeit und Priorität einer Störung bestimmen und Beobachtung von Vermutung trennen.", page: "lf11b-stoerung", status: "verfuegbar", datei: "module/lf11b-stoerung.html" },
            { id: "lf11b-ueberwachung", typ: "lektion", titel: "Systeme überwachen und Schwellwerte begründen", beschreibung: "Kennzahlen eines fiktiven Buchungsservers mit Warn- und Kritischgrenzen einordnen und eine Alarmflut vermeiden.", page: "lf11b-ueberwachung", status: "verfuegbar", datei: "module/lf11b-ueberwachung.html" },
            { id: "lf11b-protokolle", typ: "lektion", titel: "Protokolle lesen und zeitlich auswerten", beschreibung: "Fiktive Protokolleinträge nach Zeit ordnen, Hinweis von Ursache trennen und nur nötige Daten festhalten.", page: "lf11b-protokolle", status: "verfuegbar", datei: "module/lf11b-protokolle.html" },
            { id: "lf11b-schutzziele", typ: "lektion", titel: "Schutzziele, Bedrohungen und Schwachstellen unterscheiden", beschreibung: "Vertraulichkeit, Integrität und Verfügbarkeit an einem fiktiven Betrieb zuordnen und Bedrohung von Schwachstelle trennen.", page: "lf11b-schutzziele", status: "verfuegbar", datei: "module/lf11b-schutzziele.html" },
            { id: "lf11b-risiko", typ: "lektion", titel: "Risiken bewerten und Maßnahmen zuordnen", beschreibung: "Mit einer einfachen Matrix Risikostufen bestimmen, Maßnahmen technisch oder organisatorisch zuordnen und Entscheidungen der Leitung erkennen.", page: "lf11b-risiko", status: "verfuegbar", datei: "module/lf11b-risiko.html" },
            { id: "lf11b-zugriff", typ: "lektion", titel: "Zugriffe regeln: Anmeldung, Rechte, Rollen", beschreibung: "Anmeldung von Berechtigung trennen, Rechte nach Rollen und dem Prinzip der geringsten Rechte vergeben und bei Wechseln anpassen.", page: "lf11b-zugriff", status: "verfuegbar", datei: "module/lf11b-zugriff.html" },
            { id: "lf11b-sicherung", typ: "lektion", titel: "Datensicherung planen und Wiederherstellung prüfen", beschreibung: "Voll-, differenzielle und inkrementelle Sicherung unterscheiden, eine Wiederherstellungskette bestimmen und den Test begründen.", page: "lf11b-sicherung", status: "verfuegbar", datei: "module/lf11b-sicherung.html" },
            { id: "lf11b-verfuegbarkeit", typ: "lektion", titel: "Verfügbarkeit berechnen und Ausfallpunkte erkennen", beschreibung: "Erlaubte Ausfallzeit aus einer fiktiven Vereinbarung berechnen, Bausteine in Reihe und parallel kombinieren und einzelne Ausfallpunkte benennen.", page: "lf11b-verfuegbarkeit", status: "verfuegbar", datei: "module/lf11b-verfuegbarkeit.html" },
            { id: "lf11b-netzsicherheit", typ: "lektion", titel: "Netze trennen: Segmente, Paketfilter und VPN", beschreibung: "Ein fiktives Netz in Segmente teilen, einen Regelentwurf von oben nach unten lesen und einordnen, wofür ein VPN schützt und wofür nicht.", page: "lf11b-netzsicherheit", status: "verfuegbar", datei: "module/lf11b-netzsicherheit.html" },
            { id: "lf11b-patch", typ: "lektion", titel: "Schwachstellen behandeln: der Patchablauf", beschreibung: "Von der Herstellermeldung über Test, Wartungsfenster und Rückfallweg bis zur Kontrolle ein Update geordnet planen.", page: "lf11b-patch", status: "verfuegbar", datei: "module/lf11b-patch.html" },
            { id: "lf11b-notfall", typ: "lektion", titel: "Für den Notfall vorsorgen: Wiederanlauf, Eskalation, Übung", beschreibung: "Störung von Notfall trennen, eine Wiederanlaufreihenfolge begründen, eine Eskalationskette lesen und Übungsbefunde auswerten.", page: "lf11b-notfall", status: "verfuegbar", datei: "module/lf11b-notfall.html" },
            { id: "lf11b-dokumentation", typ: "lektion", titel: "Den Betrieb dokumentieren und übergeben", beschreibung: "Bestandteile einer Betriebsdokumentation kennen, Zugangsdaten heraushalten und eine Übergabe mit offenen Punkten prüfen.", page: "lf11b-dokumentation", status: "verfuegbar", datei: "module/lf11b-dokumentation.html" },
            { id: "lf11b-kontrolle", typ: "lernzielkontrolle", titel: "LF11b Lernzielkontrolle", beschreibung: "36 Fragen zu den zwölf LF11b-Lektionen. Nach der Abgabe gesperrt. Zurücksetzen nur mit dem Passwort der Lernzielkontrolle.", page: "lf11b-kontrolle", status: "verfuegbar", datei: "module/lf11b-kontrolle.html" }
          ] },
        { id: "lf12b", lernfeld: "Lernfeld 12b", titel: "Planung und Umsetzung eines Systemintegrationsprojekts", status: "verfuegbar", abdeckung: "im-aufbau",
          unterthemen: [
            { id: "lf12b-reihenfolge", typ: "lektion", titel: "Ein Projekt begründet ordnen, ohne etwas auszuführen", beschreibung: "Die Schritte eines fiktiven Systemintegrationsprojekts nach ihren Voraussetzungen ordnen und die Reihenfolge begründen.", page: "lf12b-reihenfolge", status: "verfuegbar", datei: "module/lf12b-reihenfolge.html" },
            { id: "lf12b-anforderungen", typ: "lektion", titel: "Anforderungen aufnehmen und prüfbar formulieren", beschreibung: "Lastenheft und Pflichtenheft unterscheiden, Anforderungen als Muss, Soll oder Kann einstufen und mit Grenzwert prüfbar machen.", page: "lf12b-anforderungen", status: "verfuegbar", datei: "module/lf12b-anforderungen.html" },
            { id: "lf12b-varianten", typ: "lektion", titel: "Lösungsvarianten mit einer Nutzwertanalyse vergleichen", beschreibung: "Varianten gegen Muss-Anforderungen prüfen, Kriterien gewichten, den Nutzwert berechnen und eine Empfehlung begründen.", page: "lf12b-varianten", status: "verfuegbar", datei: "module/lf12b-varianten.html" },
            { id: "lf12b-kalkulation", typ: "lektion", titel: "Ein Angebot kalkulieren und aufbauen", beschreibung: "Material und Arbeit kalkulieren, Zuschlag und Umsatzsteuer nach einer Lernregel rechnen und ein vollständiges Angebot aufbauen.", page: "lf12b-kalkulation", status: "verfuegbar", datei: "module/lf12b-kalkulation.html" },
            { id: "lf12b-zeitplan", typ: "lektion", titel: "Einen Zeitplan aufstellen und den kritischen Pfad finden", beschreibung: "Vorgänge mit Dauer und Vorgängern planen, Puffer bestimmen und die Wirkung einer Verzögerung abschätzen.", page: "lf12b-zeitplan", status: "verfuegbar", datei: "module/lf12b-zeitplan.html" },
            { id: "lf12b-aenderung", typ: "lektion", titel: "Änderungswünsche steuern und den Projektstand berichten", beschreibung: "Änderungswünsche aufnehmen und nach Leistung, Zeit, Kosten und Risiko bewerten, erst nach Freigabe umsetzen und den Stand mit einer Ampel berichten.", page: "lf12b-aenderung", status: "verfuegbar", datei: "module/lf12b-aenderung.html" },
            { id: "lf12b-test", typ: "lektion", titel: "Testfälle aus Anforderungen ableiten und auswerten", beschreibung: "Wiederholbare Testfälle aus dem Pflichtenheft ableiten, Ergebnisse ehrlich bewerten und Abweichungen festhalten.", page: "lf12b-test", status: "verfuegbar", datei: "module/lf12b-test.html" },
            { id: "lf12b-uebergabe", typ: "lektion", titel: "Übergeben, einweisen und die Abnahme protokollieren", beschreibung: "Betriebsdokumentation übergeben, Zugangsdaten getrennt aushändigen und wesentliche von unwesentlichen Mängeln im Abnahmeprotokoll trennen.", page: "lf12b-uebergabe", status: "verfuegbar", datei: "module/lf12b-uebergabe.html" },
            { id: "lf12b-kontrolle", typ: "lernzielkontrolle", titel: "LF12b Lernzielkontrolle", beschreibung: "24 Fragen zu den acht LF12b-Lektionen. Nach der Abgabe gesperrt. Zurücksetzen nur mit dem Passwort der Lernzielkontrolle.", page: "lf12b-kontrolle", status: "verfuegbar", datei: "module/lf12b-kontrolle.html" }
          ] }
      ]
    }
  ];

  var ABDECKUNG = {
    "verfuegbar": {
      label: "Verfügbar",
      hinweis: "Dieses Lernfeld kann geöffnet und bearbeitet werden. Das allein sagt nicht, dass der berufliche Lernfeldumfang vollständig ist."
    },
    "im-aufbau": {
      label: "Im Aufbau",
      hinweis: "Vorhandene Karten sind bearbeitbar. Der Lernfeldumfang ist noch nicht vollständig abgedeckt."
    },
    "in-vorbereitung": {
      label: "In Vorbereitung",
      hinweis: "Es gibt Inhalte. Sie sind noch nicht zur Bearbeitung freigegeben."
    },
    geplant: {
      label: "Geplant",
      hinweis: "Dieses Lernfeld ist angekündigt und hat noch keine nutzbaren Lerninhalte."
    }
  };

  function abdeckungVon(field) {
    if (field && ABDECKUNG[field.abdeckung]) return field.abdeckung;
    if (field && field.status === "verfuegbar") return "im-aufbau";
    return field && field.unterthemen && field.unterthemen.length ? "in-vorbereitung" : "geplant";
  }
  function statusInfo(field) {
    var key = abdeckungVon(field);
    return {
      key: key,
      label: ABDECKUNG[key].label,
      hinweis: ABDECKUNG[key].hinweis,
      offen: !!(field && field.status === "verfuegbar")
    };
  }
  function lektionOffen(lesson, field) {
    return !!(field && field.status === "verfuegbar" && lesson && lesson.status === "verfuegbar" && lesson.datei);
  }
  var ABNAHME_KEY = "it-ausbildung.interne-abnahme.v1";
  function abnahmeAktiv() {
    try { return !!(global.localStorage && global.localStorage.getItem(ABNAHME_KEY) === "1"); }
    catch (e) { return false; }
  }
  function abnahmeSetzen(an) {
    try {
      if (!global.localStorage) return false;
      if (an) global.localStorage.setItem(ABNAHME_KEY, "1");
      else global.localStorage.removeItem(ABNAHME_KEY);
      return abnahmeAktiv() === !!an;
    } catch (e) { return false; }
  }
  /* Öffnet vorhandene Lektionen nur für die persönliche DEV-Abnahme.
     Katalogstatus, Abdeckung und lektionOffen bleiben die Produktgrenze. */
  function lektionAbnahme(lesson, field) {
    if (lektionOffen(lesson, field)) return true;
    if (!abnahmeAktiv()) return false;
    return !!(field && lesson && lesson.status === "verfuegbar" && lesson.datei);
  }
  function feldzeile(field, abgeschlossen) {
    var info = statusInfo(field);
    if (info.offen) return info.label + " · " + abgeschlossen + " abgeschlossen";
    if (info.key === "in-vorbereitung") return info.label + " · nicht freigegeben";
    return info.label + " · noch keine Lerninhalte";
  }
  global.UEBERSICHT_STATUS = {
    abdeckung: ABDECKUNG,
    abdeckungVon: abdeckungVon,
    statusInfo: statusInfo,
    lektionOffen: lektionOffen,
    abnahmeKey: ABNAHME_KEY,
    abnahmeAktiv: abnahmeAktiv,
    abnahmeSetzen: abnahmeSetzen,
    lektionAbnahme: lektionAbnahme,
    feldzeile: feldzeile
  };

  /* Langfristige Pfade. Lernfelder 1 bis 9 bleiben eine gemeinsame Quelle. */
  global.AUSBILDUNGSPFADE = [
    { id: "fi-systemintegration", beruf: "Fachinformatiker", fachrichtung: "Systemintegration", stand: "aktiv", hinweis: "Aktueller Ausbildungspfad bis zur Beta am 17.01.2027." },
    { id: "fi-anwendungsentwicklung", beruf: "Fachinformatiker", fachrichtung: "Anwendungsentwicklung", stand: "geplant", hinweis: "Langfristig geplant. Lernfelder 1 bis 9 werden nicht kopiert. Lernfelder 10 bis 12 kommen später und bleiben fachrichtungsspezifisch." },
    { id: "fi-daten-prozessanalyse", beruf: "Fachinformatiker", fachrichtung: "Daten- und Prozessanalyse", stand: "geplant", hinweis: "Langfristig geplant. Keine eigene Inhaltsbibliothek in dieser Mission." },
    { id: "fi-digitale-vernetzung", beruf: "Fachinformatiker", fachrichtung: "Digitale Vernetzung", stand: "geplant", hinweis: "Langfristig geplant. Keine eigene Inhaltsbibliothek in dieser Mission." },
    { id: "verwaltungsausbildung", beruf: "Verwaltungsausbildung", fachrichtung: "", stand: "geplant", hinweis: "Bleibt Teil der Plattformstrategie und ist kein zweiter Systemintegrationskatalog." }
  ];

  /* Eine Liste. Vorhandene Werkzeuge behalten Status und Datei in MODULE_TOOLS. Geplante Einträge haben keine Seite. */
  global.WERKSTATT_KATALOG = [
    { id: "raid-labor", quelle: "werkzeug" },
    { id: "windows-werkzeugkiste", quelle: "werkzeug" },
    { id: "lf3-zahlensysteme", quelle: "werkzeug" },
    { id: "lf3-einheiten", quelle: "werkzeug" },
    { id: "lf3-ipv4-rechner", quelle: "werkzeug" },
    { id: "bwl-werkstatt", quelle: "werkzeug" },
    { id: "pc-explorer", quelle: "werkzeug" },
    { id: "lf12b-projektwerkstatt", quelle: "werkzeug" },
    { id: "lf11b-betriebswerkstatt", quelle: "werkzeug" },
    { id: "ipv6-erweiterung", status: "geplant", titel: "IPv6-Erweiterung", beschreibung: "Geplante Ergänzung der vorhandenen Netzwerkwerkzeuge. Noch kein eigenes Labor.", fachrichtungen: ["systemintegration", "digitale-vernetzung"] },
    { id: "mac-labor", status: "geplant", titel: "MAC-Labor", beschreibung: "Geplantes Labor zu MAC-Adressen. Die Lektion bleibt die Quelle, bis ein Labor gebaut ist.", fachrichtungen: ["systemintegration"] },
    { id: "switch-labor", status: "geplant", titel: "Switch-Labor", beschreibung: "Geplantes Labor zu Switching. Noch nicht gebaut.", fachrichtungen: ["systemintegration"] },
    { id: "router-labor", status: "geplant", titel: "Router-Labor", beschreibung: "Geplantes Labor zu Routing. Noch nicht gebaut.", fachrichtungen: ["systemintegration"] },
    { id: "osi-labor", status: "geplant", titel: "OSI-Labor", beschreibung: "Geplantes Labor zum Schichtenmodell. Die Lektion bleibt die Quelle.", fachrichtungen: ["systemintegration", "digitale-vernetzung"] },
    { id: "programmierwerkstatt", status: "geplant", titel: "Programmierwerkstatt", beschreibung: "Gemeinsames Ausbildungswerkzeug zum Schreiben und Prüfen von Code. Die kleine IDE wäre nur die erste Stufe. Noch nicht gebaut.", fachrichtungen: ["systemintegration", "anwendungsentwicklung", "daten-prozessanalyse", "digitale-vernetzung", "verwaltung"] }
  ];

  function werkstattListe() {
    return global.WERKSTATT_KATALOG.map(function (eintrag) {
      if (eintrag.quelle === "werkzeug") {
        var tool = (global.MODULE_TOOLS || []).find(function (item) { return item.id === eintrag.id; });
        if (!tool || !tool.datei) return null;
        return { id: tool.id, titel: tool.titel, beschreibung: tool.beschreibung, status: tool.status, datei: tool.datei, oeffenbar: tool.status === "verfuegbar" };
      }
      return { id: eintrag.id, titel: eintrag.titel, beschreibung: eintrag.beschreibung, status: eintrag.status || "geplant", datei: "", oeffenbar: false, fachrichtungen: eintrag.fachrichtungen || [] };
    }).filter(Boolean);
  }
  global.WERKSTATT_LISTE = werkstattListe;

  /* Seiten ohne id="questions". Lektionen mit diesem Element gelten als Übung. Lernzielkontrollen sind keine Lektionen. */
  global.REINE_LERNINHALTE = [
    "lf1-ausbildungsbetrieb", "lf1-leitbild", "lf1-wertschoepfung", "lf1-weiterbildung", "lf1-praesentation", "lf1-qualitaet", "lf1-reflexion",
    "lf2-cpu-ram", "lf2-mainboard", "lf2-massenspeicher", "lf2-strom-kuehlung", "lf2-monitore", "lf2-betriebssystem", "lf2-wirtschaftlichkeit", "lf2-praxisfall",
    "lf3-osi", "lf3-ethernet-mac-arp", "lf3-switching-routing", "lf3-tcp-udp", "lf3-ports-dienste", "lf3-ipv6",
    "netzwerkgrundlagen", "netzmaske", "subnetting", "lf3-diagnose-labor", "lf3-abnahme",
    "lf10b-werkstatt"
  ];
  function lektionArt(lesson) {
    if (!lesson || lesson.typ !== "lektion") return "";
    return global.REINE_LERNINHALTE.indexOf(lesson.page) !== -1 ? "Lerninhalt" : "Mit Übung";
  }
  global.LEKTION_ART = lektionArt;
})(typeof window !== "undefined" ? window : globalThis);
if (typeof module !== "undefined" && module.exports) {
  var academyRoot = typeof window !== "undefined" ? window : globalThis;
  module.exports = {
    MODULE_DATEN: academyRoot.MODULE_DATEN,
    UEBERSICHT_STATUS: academyRoot.UEBERSICHT_STATUS,
    AUSBILDUNGSPFADE: academyRoot.AUSBILDUNGSPFADE,
    WERKSTATT_KATALOG: academyRoot.WERKSTATT_KATALOG,
    WERKSTATT_LISTE: academyRoot.WERKSTATT_LISTE,
    REINE_LERNINHALTE: academyRoot.REINE_LERNINHALTE,
    LEKTION_ART: academyRoot.LEKTION_ART
  };
}
