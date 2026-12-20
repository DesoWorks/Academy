# DATAPACKET: Wie findet Mira-01 den Drucker?

Fachkonzept für die DesoWorks Academy · Terminus · 20.12.2026 · Zieltermin 17.01.2027

**Empfehlung:** Am Ende erklärt der Azubi, warum eine Verbindung trotz gültiger Adresse scheitern kann. Er zeigt am Beispiel, was er beobachtet hat und welche Prüfung noch fehlt. Der Weg dorthin ergänzt bestehende Lektionen. Er ist kein zweiter Lehrplan. [Werkstatt und Zeitplan](WERKSTATT-TERMINUS.md)

## Bestand und Grenzen

Geprüfter Stand: `feature/academy-nav-b`, `d3a0645`. Maßgeblich sind [Moduldaten](../../../modules/it-systemintegration/web/js/module-daten.js), [Themenverweise](../../../modules/it-systemintegration/web/js/katalog-hilfe.js), die [Lektionsseiten](../../../modules/it-systemintegration/web/module/) und der [Navigationsabschluss](../NAV-B-ABSCHLUSS.md).

- LF3 beginnt mit Client-Anbindung, IPv4-Konfiguration, DHCP, DNS, Verbindung eingrenzen und Fehlerbild protokollieren. Es folgen IPv4, Netzmaske, Subnetting, Diagnosepilot und Lernzielkontrolle. Diese Reihenfolge bleibt einschließlich aller IDs erhalten.
- Fachwissen → Netzwerke verweist derzeit zuerst auf Subnetting, dann auf Netzmaske, DNS und Client-Anbindung. Hinzu kommen IPv4- und Zahlensystemrechner. Der Einheitenrechner steht im Thema Daten und Abläufe. Der vorhandene Direkteinstieg „Wie teile ich ein Netz?“ bleibt sinnvoll für eine gezielte Frage.
- Die Mira-01-Seiten nutzen `192.168.10.25`. Die Rechenlektionen nutzen `192.168.1.20` beziehungsweise `192.168.1.0/24`. Das sind verschiedene Beispiele. Ein Wechsel ohne Hinweis sähe für Anfänger wie ein Konfigurationsfehler aus.
- LF9 behandelt die Planung von Netzen und Diensten. Das Lernfeld steht im Katalog auf `kommt-bald`. Vorhandene Dateien sind keine Freigabe. Der Weg führt weder daran vorbei noch verschiebt er Planungsaufgaben in LF3.

## Vorschlag: Zwei Einstiege, dieselbe Lektion

Im Ausbildungsweg reicht zunächst das Lesen einer vorbereiteten Konfiguration. Die Seite erklärt die vier Angaben einzeln. Wer die Rechenregel braucht, kann freiwillig zum passenden Beispiel springen und wieder zurück. Das schafft keinen neuen Pflichtschritt vor DHCP.

Über Fachwissen kann ein Anfänger dagegen erst das Rechnen verstehen. Ein kurzer Hinweis in der vorhandenen Lektion nennt das nötige Vorwissen. Beispiel bei Subnetting: „Warum beginnt das zweite Netz bei 128? Schau dir zuerst das erste Bit der Netzmaske an.“ Der Verweis nutzt `lf3-netzmaske`. Ein geübter Azubi kann direkt weiterarbeiten. Keine neue Startseite, keine zweite Fortschrittsanzeige, keine Änderung an „Weiterlernen“.

Die Nummern unten sind die empfohlene **Lesefolge für Fachwissen**, keine Produkt-IDs oder neuen Lektionen im Katalog. Mehrere Abschnitte mit derselben ID gehören in die gleiche Lektion. Rechenbeispiele ergänzen den Bestand, ohne bestehende Aufgaben oder Lösungen auszutauschen.

## Abschnitt A: Vom Arbeitsplatz zur Adresse

### 1. Was soll funktionieren? · `lf3-client-anbindung`

- **Einstieg:** Mira-01 zeigt eine Verbindung an. Warum kommt noch kein Ausdruck?
- **Erklärung:** Der Client fordert eine Leistung an. Der Druckdienst stellt sie bereit. Ein aktiver Anschluss belegt zunächst nur eine Verbindung auf der unteren Ebene.
- **Beispiel:** Am Kabel leuchtet die Anzeige. Eine Antwort des Druckdienstes liegt noch nicht vor.
- **Anwendung:** Sortiere „Verbindung am Anschluss“, „Adresse vorhanden“ und „Druckauftrag angenommen“. Nenne zu jeder Karte, was sie belegt.
- **Fehlvorstellung:** Eine leuchtende Anzeige belegt weder Internetzugang noch einen funktionierenden Druckdienst.

### 2. Wie viel passt in ein Byte? · Einschub in `lf3-ipv4`, Verweis auf `lf3-einheiten`

- **Einstieg:** Auf der Karte stehen 32 Bit. Wie viele Gruppen zu acht Bit sind das?
- **Erklärung:** Ein Bit hat zwei mögliche Werte: 0 oder 1. Ein Byte umfasst hier acht Bit. Eine Gruppe aus genau acht Bit heißt Oktett.
- **Beispiel:** 32 Bit geteilt durch 8 Bit je Byte ergeben 4 Byte. Die IPv4-Adresse besteht aus vier Oktetten.
- **Anwendung:** Rechne 2 Byte in Bit um. Prüfe die 16 Bit am Einheitenrechner. Vergleiche anschließend 8 Mbit mit 1 MB.
- **Fehlvorstellung:** Bit und Byte sind nicht gleich groß. Eine Datenmenge ist noch keine Übertragungsrate. Dafür fehlt die Zeitangabe.

### 3. Warum ergibt das Muster 20? · `lf3-ipv4` mit `lf3-zahlensysteme`

- **Einstieg:** Welche beiden Schalter brauchst du für die letzte Zahl von `192.168.1.20`?
- **Erklärung:** Von rechts nach links verdoppelt sich der Stellenwert: 1, 2, 4, 8, 16, 32, 64, 128. Nur Stellen mit einer 1 zählen zur Summe.
- **Beispiel:** `00010100` steht für `16 + 4 = 20`. Die Nullen halten die Positionen frei.
- **Anwendung:** Schalte nur die Stelle 128 dazu. Begründe vor dem Aufdecken, warum `10010100` den Wert 148 hat.
- **Fehlvorstellung:** Acht Stellen erlauben 256 verschiedene Muster. Das erste hat den Wert 0. Das letzte hat den Wert 255.

### 4. Vier Zahlen lesen · `lf3-ipv4` (`netzwerkgrundlagen.html`)

- **Einstieg:** Kann die letzte Zahl der Adresse 256 sein?
- **Erklärung:** Internet Protocol Version 4 (IPv4) verwendet 32 Bit. Jeder Punkt trennt zwei Oktette. Eine Adresse kann einer Schnittstelle zugewiesen sein. Sie identifiziert nicht dauerhaft den ganzen Rechner.
- **Beispiel:** `192.168.1.20` entspricht `11000000.10101000.00000001.00010100`.
- **Anwendung:** Markiere das fehlerhafte Oktett in `192.168.1.256`. Ersetze es durch 20. Erkläre, was damit noch nicht geprüft ist.
- **Fehlvorstellung:** Eine formal gültige Adresse kann belegt sein oder nicht zum vorgesehenen Netz passen.

## Abschnitt B: Wer ist direkt erreichbar?

### 5. Die Netzgrenze lesen · `lf3-netzmaske`

- **Einstieg:** Gehören `.20` und `.148` bei gleicher Schreibweise der ersten drei Oktette immer zusammen?
- **Erklärung:** Das Präfix zählt die Netzbits von links. Die zugehörige Maske enthält dort Einsen, danach Nullen. Beim bitweisen UND bleibt ein Bit nur dann 1, wenn beide Eingaben 1 sind.
- **Beispiel:** Bei `/24` liegen beide Adressen in `192.168.1.0/24`. Bei `/25` lautet die Maske `255.255.255.128`. Das letzte Oktett von `.148` ergibt `10010100 UND 10000000 = 10000000`, also 128. Für `.20` ergibt sich 0.
- **Anwendung:** Lege die beiden Muster untereinander. Zeige das erste Bit, das bei `/25` zusätzlich zum Netz gehört. Benenne beide Netzadressen.
- **Fehlvorstellung:** Einsen in der Maske markieren Netzpositionen. Die Adresse selbst muss dort keine Einsen enthalten.

### 6. Zwei Räume, zwei Bereiche · `lf3-subnetting`

- **Einstieg:** Welche Adresse bekommt der erste Arbeitsplatz im zweiten Teilnetz?
- **Erklärung:** Ein zusätzliches Netzbit teilt ein `/24` in zwei gleich große `/25`. Sieben Gerätebits ergeben je 128 Adressen. Im gewöhnlichen LAN entfallen je eine auf Netzadresse und Broadcast, die Sammeladresse für das Teilnetz.
- **Beispiel:** In `192.168.1.0/24` reicht der erste Block von `.0` bis `.127`, der zweite von `.128` bis `.255`. Gewöhnliche Hostbereiche: `.1–.126` und `.129–.254`.
- **Anwendung:** Ordne `.126`, `.127`, `.128`, `.129` zu. Erkläre, warum `.129` die erste mögliche Hostadresse im zweiten Block ist, aber nicht zwingend frei ist.
- **Fehlvorstellung:** `.128` ist hier Netzadresse, bei `/24` dagegen eine mögliche Hostadresse. „Immer zwei abziehen“ gilt nicht für `/31` auf Punkt-zu-Punkt-Verbindungen und nicht für `/32`.

### 7. Wer bekommt den nächsten Rahmen? · `lf3-client-anbindung` und `lf3-ipv4-konfiguration`

- **Einstieg:** Zurück zu Mira-01. Warum sieht der Switch eine andere Adresse als die Zieladresse im IP-Paket?
- **Erklärung:** Im Ethernet trägt ein Rahmen lokale MAC-Adressen (Media Access Control). Ein Switch lernt Quelladressen je Anschluss und leitet nach Ziel-MAC im jeweiligen lokalen Netz weiter. Ein Router wählt anhand der Ziel-IP und seiner Routen den weiteren Weg. Das Standardgateway ist der nächste Router, wenn die Standardroute greift.
- **Beispiel:** Mira-01 hat `192.168.10.25/24`. Lokal gehört `.40` zum selben Netz. Für `192.168.20.40` gilt im Beispiel die Standardroute über `192.168.10.1`. ARP ermittelt im lokalen Ethernet die MAC-Adresse des nächsten Ziels. Das ist hier der Router, nicht der entfernte Drucker.
- **Anwendung:** Fülle zwei Zeilen aus: Ziel-IP und Empfänger des ersten Ethernet-Rahmens. Bei lokaler Zustellung steht dort der Drucker, bei entfernter der Router. Es gelten nur die direkt verbundene Route und die Standardroute, ohne Adressübersetzung.
- **Fehlvorstellung:** Das Gateway ersetzt nicht die Ziel-IP. Ein Switch ist kein notwendiger Internetzugang. Eine MAC-Adresse ist kein unveränderlicher Eigentumsnachweis.

## Abschnitt C: Vom Namen zum Dienst

### 8. Woher stammen die Angaben? · `lf3-dhcp`

- **Einstieg:** Mira-01 startet ohne gespeicherte Konfiguration. Wer liefert die Werte?
- **Erklärung:** Das Dynamic Host Configuration Protocol (DHCP) kann eine Adresse zeitlich befristet zuweisen. Diese Zuweisung heißt Lease. Bei der üblichen ersten DHCPv4-Vergabe folgen Suche, Angebot, Anforderung und Bestätigung aufeinander.
- **Beispiel:** Mira-01 erhält `.25` mit der Maske für `/24`. Weitere Angaben im Beispiel sind Gateway `.1` und DNS-Server `.2` im Netz `192.168.10.0/24`.
- **Anwendung:** Lege die vier Nachrichten in Reihenfolge: Discover, Offer, Request, ACK. Zeige anschließend, welche Angaben der Client für den Weg und welche er für Namen nutzt.
- **Fehlvorstellung:** Ein Angebot ist noch keine Bestätigung. Nicht jede Erneuerung beginnt mit einer neuen Suche. DHCP prüft den Druckdienst nicht.

### 9. Welcher Name gehört zu welcher Adresse? · `lf3-dns`

- **Einstieg:** Warum zeigt eine Abfrage eine Adresse, obwohl kein Ausdruck kommt?
- **Erklärung:** Das Domain Name System (DNS) beantwortet Fragen zu Namen. Ein A-Eintrag nennt eine IPv4-Adresse. Andere Eintragstypen haben andere Aufgaben.
- **Beispiel:** In einer zusätzlichen Übung antwortet `192.168.10.2` für `drucker.example` mit `192.168.10.40`. Die erste Adresse gehört zum befragten DNS-Server.
- **Anwendung:** Markiere Anfrage, Antwort und die noch offene Dienstprüfung. Vergleiche eine negative Antwort mit einer ausgebliebenen Antwort.
- **Fehlvorstellung:** Eine Antwort belegt weder Erreichbarkeit noch einen laufenden Dienst. Ein Name kann mehrere Adressen haben.

### 10. Welcher Dienst antwortet? · Vertiefung in `lf3-verbindung-eingrenzen`

- **Einstieg:** Die Adresse stimmt. Woran erkennt der Rechner, welche Anwendung die Daten erhalten soll?
- **Erklärung:** Transportprotokoll und Port helfen bei der Zuordnung. TCP (Transmission Control Protocol) bietet einen geordneten, zuverlässigen Bytestrom oder meldet Verbindungsfehler. UDP (User Datagram Protocol) überträgt einzelne Datagramme ohne eigene Garantie für Zustellung oder Reihenfolge.
- **Beispiel:** Eine klassische DNS-Abfrage nutzt hier UDP zum Zielport 53. DNS kann auch TCP 53 nutzen. Der Beispieldruckdienst verwendet das Internet Printing Protocol über TCP 631.
- **Anwendung:** Vergleiche „DNS-Antwort erhalten“ mit „TCP-Verbindung zu Port 631 abgelehnt“. Formuliere den noch fehlenden Nachweis für erfolgreiches Drucken.
- **Fehlvorstellung:** Ein Port ist kein Stecker. Dieselbe Portnummer bei TCP und UDP bezeichnet verschiedene Transportendpunkte. Der TCP-Aufbau bestätigt noch keinen Druckauftrag.

### 11. Wo liegt die Beobachtung? · Ordnungshilfe in `lf3-verbindung-eingrenzen`

- **Einstieg:** Was prüft die Kabelanzeige, was die DNS-Antwort?
- **Erklärung:** Das OSI-Modell (Open Systems Interconnection) ordnet Funktionen: 1 Bitübertragung, 2 Sicherung, 3 Vermittlung, 4 Transport, 5 Sitzung, 6 Darstellung, 7 Anwendung. In realen Protokollstapeln sind die oberen Aufgaben oft zusammengefasst.
- **Beispiel:** Signal auf dem Kabel, Ethernet-Rahmen, IPv4-Paket, TCP-Verbindung und DNS-Anfrage passen als Orientierung zu 1, 2, 3, 4 und 7.
- **Anwendung:** Ordne jedem Befund eine Funktion zu. Ergänze für Sitzung „Dialog koordinieren“ und für Darstellung „Datenformat vereinbaren“. Nenne einen Befund, den die Anzeige am Anschluss offenlässt.
- **Fehlvorstellung:** Ein Gerät ist nicht auf eine Schicht beschränkt. Ein Anwendungsfehler beweist nicht automatisch eine Störung der Schicht 7.

### 12. Was wissen wir sicher? · `lf3-diagnose-pilot` und `lf3-fehlerbild-protokoll`

- **Einstieg:** Im Auftrag steht „Netz kaputt“. Was kannst du tatsächlich belegen?
- **Erklärung:** Trenne Meldung, geprüften Schritt, Ergebnis, Vermutung und nächste Prüfung. Eine Beobachtung kann mehrere Ursachen zulassen.
- **Beispiel:** Im Übungsfall antwortet die Ziel-IP auf eine Echo-Anfrage. Für den Namen fehlt eine Antwort. Der Druckdienst wurde noch nicht geprüft.
- **Anwendung:** Nutze einen vorbereiteten Fall. Schreibe: „Die IP antwortet. Die Namensabfrage blieb ohne Antwort. Als Nächstes vergleiche ich die eingetragene DNS-Adresse mit der Vorgabe.“ Begründe, warum ein Routertausch daraus nicht folgt.
- **Fehlvorstellung:** Eine fehlende Echo-Antwort beweist keinen Ausfall. Ein erfolgreicher Ping prüft nicht den Dienst. „Unbekannt“ ist ein zulässiger Befund.

## LRS und Bewertung: Kriterien vor einer Umsetzung

Die [Didaktikprüfung LF3](../DESIGN-HARMONY-2C-DIDAKTIK.md) nennt dichte Aufgabenstellungen, uneinheitliche Begriffshilfen und vorausgesetztes Vorwissen. Daraus folgen konkrete redaktionelle Aufgaben:

1. Jede Seite beginnt mit einem kurzen Auftrag. Erkläre Client, Präfix, Lease und Namensauflösung beim ersten Gebrauch. Verlinke danach das vorhandene Glossar. Keine Pflicht zum Nachschlagen.
2. Zeige zunächst ein vollständiges Beispiel. Ändere danach genau einen Wert. Schreibe die Rechnung zusätzlich als Satz. Nenne vor verkürzten Adressen das gemeinsame Netz. Lies Bits einzeln vor, Dezimalwerte dagegen als Zahl.
3. Beispiel für die Konfigurationskarte: „Lies die Adresse von Mira-01.“ Danach: „Vergleiche die Netzmaske mit der Vorgabe.“ Dann: „Welches Gerät ist das Gateway?“ Jede Anweisung steht neben dem betroffenen Wert.
4. Nutze Ziffern, eindeutige Labels und eine sichtbare Grenze statt alleiniger Farbcodes. Bei 200 Prozent Textgröße bleiben Zahl, Stellenwert und Erklärung zusammen. Ein Fehler benennt die Stelle und hilft beim nächsten Versuch. Kein Zeitdruck, keine Punkte für Lesetempo oder Rechtschreibung.
5. Üben liefert sofort Hilfen und einen begründeten Lösungsweg. Bestehende Abschlussbedingungen bleiben erhalten. Nur die getrennte Lernzielkontrolle `lf3-lernziel` bewertet den Test. Weder Demo noch freie Versuche lösen Abgabe, Bestehen oder Zurücksetzen aus. Abnahmekriterien direkt erklären, nicht LF2-Kenntnis voraussetzen.

**Prüfauftrag:** Ein Anfänger erklärt ohne Farbhilfe, warum `.20` und `.148` bei `/25` getrennt sind. Danach unterscheidet er DNS-Antwort und Dienstnachweis. Ein Ausbilder erreicht dieselben Beispiele ohne Teststart. Der Rückweg führt zur Herkunft. Eine Wiederholung über den anderen Zugang erzeugt keinen zweiten Lernstand. Das sind Abnahmekriterien, keine bereits erzielten Testergebnisse.
