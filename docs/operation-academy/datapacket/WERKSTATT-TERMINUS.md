# DATAPACKET: Netzwerk-Werkstatt unter Werkzeuge

Technisches Fachkonzept · Terminus · 20.12.2026 · Zieltermin 17.01.2027 · [Lernweg](LERNWEG-TERMINUS.md)

**Empfehlung:** Das Bit-Labor erweitert den Zahlensystemrechner. Der IPv4-Rechner trägt drei Ansichten: Adresse, Maske und Teilnetze. Der Einheitenrechner bleibt die Hilfe für Größen. Der Diagnosepilot bleibt eine Lektion. Damit entstehen vier Lernanwendungen, aber keine vier neuen Rechner.

## Bestand: Was lässt sich übernehmen?

Grundlage: `feature/academy-nav-b`, `d3a0645`. Geprüft wurden [Werkzeug- und Lektionsdaten](../../../modules/it-systemintegration/web/js/module-daten.js), die zugehörigen [Seiten](../../../modules/it-systemintegration/web/module/) und [Skripte](../../../modules/it-systemintegration/web/js/). Die Beobachtungen stammen aus Quellprüfung und lokalen Node-Aufrufen. Es gibt keine neue Oberfläche und keine Benutzerabnahme.

| Bestand und Katalog-ID | Beleg im Skript | Vorschlag und Grenze |
|---|---|---|
| `zahlensysteme` · `lf3-zahlensysteme` | `ZAHLENSYSTEME` bietet `placeTable`, `bitSum`, `groupBinary`, `width` und `convert`. Der Maximalwert ist 4.294.967.295. | Im selben Rechner eine Ansicht „Ein Oktett“ mit acht Schaltern ergänzen. Nie größere Werte abschneiden. Bisherige Basen und allgemeine Eingabe erhalten. |
| `einheiten` · `lf3-einheiten` | `EINHEITEN.convert` und `units` unterscheiden Bit, Byte, dezimale und binäre Einheiten. | Mit den Beispielen 32 Bit → 4 Byte und 8 Mbit → 1 MB verknüpfen. Kein weiterer Umrechner. Keine Übertragungsdauer aus einer Datenmenge allein ableiten. |
| `ipv4-rechner` · `lf3-ipv4-rechner` | `parseIPv4`, `parseMask`, `calculate`, `formatIP`, `tableRows`. `calculate` liefert unter anderem Binärwerte, Präfix, Netz, Blockende, Adresszahl und Rechenweg. | Diesen Rechenkern für alle drei Adressansichten verwenden. Anzeigetexte für Sonderfälle prüfen. Die bestehende Tabellenansicht bleibt nutzbar. |
| `netzwerkgrundlagen` · `lf3-ipv4` | `netzwerk-lektion1.js` enthält `pruefeIPv4`, `zuBinaer8` und eine eigene Fortschrittsberechnung. | Hilfetexte und Vierergruppierung abstimmen. Keinen Lektionsstart zur Eingabeprüfung auslösen. |
| `netzmaske` · `lf3-netzmaske` | `netzmaske.js` prüft Antworten, Netzadresse, Broadcast und Abschluss. `it-ausbildung.netzmaske.v1` hält den Lernstand. Das Beispiel zeigt `/24`. | Die Lektion bleibt die geführte Erklärung. Die freie Maskenansicht im IPv4-Rechner variiert dasselbe Beispiel. Keine Kopie von Aufgaben oder Abschlusslogik. |
| `subnetting` · `lf3-subnetting` | `subnetting.js` nutzt `questions`, `items`, `finish` und `it-ausbildung.subnetting.v1`. Die Lektion teilt `192.168.1.0/24` in zwei `/25`. | Den Fall als Startbeispiel übernehmen. Teilnetze mit demselben IPv4-Kern bestimmen. Die Antworten der Lektion bleiben außerhalb der Werkstatt. |
| `lf3-diagnose-labor` · `lf3-diagnose-pilot` | `lf3-diagnose-kern.js` liefert `beobachtungen`, `hilfe`, `bewerten`, `konsistent`. `lf3-diagnose-labor.js` steuert die Lektion und speichert unter `it-ausbildung.lf3-diagnose-pilot.v1`. | Zunächst als vorhandene Lektion kenntlich verweisen. Später freie Fälle aus dem Kern zeigen, ohne die speichernde Lektionssteuerung zu starten. Kein zweites Diagnoseprodukt. |

### Vor der Umsetzung klären

1. **Eingabe:** Im lokalen Vergleich akzeptiert `parseIPv4` die Adresse `192.0.2.001`. `pruefeIPv4` meldet `fuehrende-null`. Vorschlag für die Lernansichten: „Schreibe im vierten Feld 1 statt 001.“ Keine stillschweigende Umdeutung. Die führenden Nullen der binären Acht-Bit-Anzeige bleiben sichtbar. Die freie Rechnerfunktion nicht ohne Kompatibilitätsprüfung verschärfen.
2. **Grenzadressen:** Der Rechner erläutert `/31` und `/32` bereits im nutzbaren Bereich. `render` nennt die obere Grenze trotzdem „Broadcastadresse“ und zeigt einen Broadcast-Rechenweg. Vor Übernahme allgemeine Blockgrenze und tatsächliche Broadcastfunktion trennen. Dasselbe gilt für Tabelle, Vorlesetext und Demo. Bei `/0` 4.294.967.296 rechnerische Adressen, nicht ebenso viele vergebbare Plätze. Sonderbereiche und lokale Reservierungen sind keine Verfügbarkeitsprüfung.
3. **Diagnose:** Der Kern meldete `simulation: true` und `netzwerkzugriff: false`. `konsistent` war für `physisch`, `ip` und `dns` jeweils wahr. Das prüft Falldaten, nicht den gesamten Laufzeitverkehr. Die Prototypen außerhalb des Moduls sind keine Voraussetzung.

## Vorschlag: So arbeitet die Werkstatt

Unter **Werkzeuge** gruppieren kurze Verweise die vorhandenen Rechner. Es gibt weder einen neuen Hauptbereich noch einen zweiten Themenkatalog. Jeder Verweis löst die vorhandene Werkzeug-ID auf. Die gewählte Ansicht ist nur eine lokale Voreinstellung. Der normale Rechnerstart funktioniert weiter. Die Herkunft und der Rückweg bleiben erhalten. Ein Wechsel zu einer speichernden Lektion trägt die Beschriftung „Lektion öffnen“.

Eine Ansicht hält nur die aktuelle Eingabe, das Beispiel, die ausgewählte Stelle und den sichtbaren Rechenschritt im Arbeitsspeicher. Eine Eingabeänderung verwirft veraltete Ergebnisse. Nur gültige Werte gelangen in die Rechnung. Das Rechenergebnis liefert sowohl den Text als auch die Darstellung. Keine zweite Formel in der Grafik. Bei einem Fehler bleiben Eingaben erhalten. „Beispiel zurücksetzen“ wirkt nur auf diese Ansicht.

Die vorhandenen Skripte enthalten teilweise auch Seitensteuerung. Vor gemeinsamer Nutzung prüfen, ob sie beim Laden Formulare, Ereignisse oder Speicherung initialisieren. Falls nötig, nur die reinen Rechenfunktionen herauslösen und mit denselben Ergebnissen absichern. Keine komplette Lektionsseite unsichtbar laden. Keine neuen Fortschrittsschlüssel, keine automatische Abgabe und kein Schreiben in Teststände.

**Selbstlernen:** Beispiel ansehen, einen Wert vorhersagen, ändern, einen Rechenschritt aufdecken, Ergebnis in einem Satz erklären. Hinweise helfen stufenweise. Eine falsche Vermutung kostet keine Punkte.

**Vorführen:** Ausbilder öffnet ein benanntes Beispiel mit einem Schritt. Er verdeckt das Ergebnis, ändert genau einen Wert und zeigt Vorher/Nachher nebeneinander oder untereinander. Ein Tastendruck auf „Ausgangsbeispiel“ stellt die Vorlage wieder her. Kein Konto, kein Zeitlimit, kein Fortschritt durch Vorführen.

**Grenze:** Sämtliche Netze, Geräte, Antworten und Zeiten sind lokale Modelldaten. Keine echten Pakete, DNS-Anfragen, DHCP-Clients, Betriebssystembefehle, Geräteabfragen, Admin-Rechte oder externen Dienste. Verwende keine Inhalte aus der Netzwerkkonfiguration des Rechners. Ein als „Ping“ beschrifteter Schritt zeigt nur einen vorbereiteten Befund.

## Priorität 1: ein Beispiel durch vier Ansichten

### Bit-Labor · Wie wird aus 20 die Zahl 148?

Acht Schalter zeigen jeweils Stellenwert, Zustand und Beitrag zur Summe. Bei `00010100` zählen 16 und 4. Der Ausbilder aktiviert 128. Die Rechnung lautet `128 + 16 + 4 = 148`. Der Azubi schaltet 4 aus und erklärt die neue Summe 144. Eingabe und Bitmuster aktualisieren sich gegenseitig. 256 löst einen Hinweis aus, keinen Überlauf auf 0.

### IPv4-Explorer · Welche Stelle hat sich verändert?

Vier beschriftete Oktette zeigen `192.168.1.20`. Nur das ausgewählte Oktett öffnet die acht Schalter. Der Wechsel auf `.148` verändert genau das erste Bit des vierten Oktetts. Eine Textzeile nennt die geänderte Stelle. Die anderen drei Werte bleiben stehen. Ohne Präfix zeigt der Explorer nur Adressaufbau und Syntax, keine behauptete Netzzugehörigkeit.

### Netzmasken-Labor · Warum trennt ein Bit zwei Geräte?

Lege `.20` und `.148` unter dieselbe Maske. Wechsle von `/24` auf `/25`. Eine beschriftete Trennlinie wandert um eine Stelle. Die letzte Maske ändert sich von `00000000` auf `10000000`. Das bitweise UND ergibt einmal 0 und einmal 128. Der Text benennt beide Netze und die 25 Netzbits. Für die Maskenwahl nur eine zusammenhängende Grenze anbieten. Bei freier Eingabe `255.0.255.0` mit Erklärung ablehnen.

### Subnetting-Labor · Wo beginnt der zweite Block?

Teile das Ausgangsnetz `192.168.1.0/24` einmal. Zeige den ungeteilten Bereich über den beiden Kindern. Der Text nennt den Schritt `2 hoch 7 = 128` und erklärt, warum der zweite Block bei `.128` beginnt. Die Tabelle bleibt auch ohne Grafik vollständig:

| Teilnetz | Erste bis letzte gewöhnliche Hostadresse | Broadcast | Adressen insgesamt |
|---|---|---|---:|
| `192.168.1.0/25` | `192.168.1.1` bis `192.168.1.126` | `192.168.1.127` | 128 |
| `192.168.1.128/25` | `192.168.1.129` bis `192.168.1.254` | `192.168.1.255` | 128 |

Der Azubi ordnet `.20` und `.148` neu zu. Der Ausbilder macht die Teilung rückgängig. Die vier Grenzen bleiben lesbar, auch wenn Text statt proportionaler Balken nötig ist. Später höchstens den gewählten Block weiter teilen. Keine Liste aller Hosts oder aller möglichen Teilnetze erzeugen.

**Bedienung für alle vier Ansichten:** Tab erreicht jedes Bedienelement in Lesereihenfolge. Leertaste oder Eingabe schaltet einen fokussierten Knopf. Präfixänderung ist ohne Ziehen möglich. Der Fokus bleibt auf der geänderten Stelle. Ein Schalter heißt beispielsweise „Oktett 4, Stellenwert 128“ und meldet seinen Zustand. Kurze Ergebnisansage statt Vorlesen aller 32 Bits nach jedem Klick. Textlabels, Rahmen und Muster tragen dieselbe Aussage wie Farbe. Bei 200 Prozent Textgröße Oktette stapeln, Stellenwerte zusammen mit dem Bit umbrechen und Ergebniszeilen vollständig zeigen.

## Priorität 2: ein gemeinsames lokales Modell, vier Perspektiven

Ein vorbereiteter Fall beschreibt Teilnehmer, lokale Verbindungen, IPv4-Konfiguration, Routen, Dienste und eine Liste beobachtbarer Ereignisse. Änderungen gelten nur bis zum Zurücksetzen. Eine leere Beobachtung heißt „nicht geprüft“. Sie ist kein negatives Ergebnis.

| Ansicht | Selbstlernen und Ausbilderbeispiel | Was das Modell nicht behauptet |
|---|---|---|
| Netzwerk-Simulator | Mira-01 sendet im Modell erst lokal, dann über einen Router. Zeige Ziel-IP und MAC des nächsten Empfängers getrennt. Entferne nur die Standardroute. Das lokale Ziel bleibt erreichbar. | Nur die eingezeichneten Routen gelten. Ein Switch ersetzt keinen Router. Kein allgemeiner Netz-Emulator. |
| DHCP-Simulator | Gehe die erste DHCPv4-Vergabe in vier Schritten durch. Blende das Angebot aus. Vergleiche die fehlende Bestätigung mit einer gültigen Lease. | Ein einzelner Ablauf deckt weder alle Erneuerungen noch Relay-Fälle ab. Keine automatische Gleichsetzung mit einem bestimmten Fehlergrund. |
| DNS-Simulator | Vergleiche für `drucker.example` eine passende A-Antwort, einen nicht existierenden Namen und eine ausbleibende Antwort. Zeige daneben den getrennten Dienststatus. | Fehlende Antwort ist keine negative DNS-Antwort. Für einen vorhandenen Namen kann der angefragte Typ fehlen. |
| OSI-Explorer | Wähle dasselbe Ereignis und ordne es einer Aufgabe im Sieben-Schichten-Modell zu. Vergleiche Kabelsignal, Ethernet-Rahmen, IP-Paket und Dienstanfrage. | Keine starre Ein-Schicht-Zuordnung für ganze Geräte. Das Modell bildet nicht jedes Protokoll eins zu eins ab. |

## Priorität 3: Diagnose erweitern

Zuerst die drei vorhandenen Fälle gegen das Modell prüfen. Danach einen zusätzlichen Fall „Name stimmt, Dienst antwortet nicht“ konzipieren. Pro Fall festhalten: Ausgangslage, einzelne Störung, beobachtbare Folgen, zulässige Schlussfolgerungen und passende Gegenprobe. Die Hilfe fragt zuerst nach dem offenen Befund. Erst später zeigt sie eine begründete Musterlösung. Ein Ausbilder kann denselben Fall ohne Störung wiederholen. Mehrfachfehler erst nach eindeutigen Einzelfällen. Freie Fehlersimulation verwendet keine bewertete Abgabe.

## Was bis 17.01.2027 realistisch ist

**Planungsannahme, keine Zusage:** Vier Kalenderwochen einschließlich Feiertagen. Verfügbare Personentage sind nicht bestätigt. Bei etwa zehn konzentrierten Entwicklungstagen für DATAPACKET plus unabhängiger Fachprüfung ist ein schmaler P1-Pilot plausibel. Das setzt voraus, dass die Rechner ohne größeren Umbau wiederverwendbar sind. Für andere Ausbildungsbereiche und den didaktischen Rückstand muss Rick daneben eigene Kapazität einplanen.

| Zeitraum | Ziel und geschätzter Bedarf | Entscheidungspunkt |
|---|---|---|
| 21.–27.12. | 1–2 Tage: Eingaberegeln und Grenzfälle festlegen. Bestehende Tests und Speichergrenzen erfassen. Beispieltexte fachlich prüfen. | Wenn Rechenfunktionen nicht isolierbar sind, auf einen Rechner begrenzen. |
| 28.12.–03.01. | 2–3 Tage: Acht Schalter, ein Beispiel, Rücksetzen und Tastatur im Zahlensystemrechner. | Erst nach fehlerfreiem Wechsel 20 → 148 → 20 auf IPv4 übertragen. |
| 04.–10.01. | 3–4 Tage: Vier Oktette und `/24`–`/25`-Vergleich im IPv4-Rechner. Nur bei Reserve die feste Zweiteilung interaktiv zeigen. | Am 10.01. Umfang schließen. Ohne Reserve bleibt Subnetting eine geführte Bestandslektion mit Verweis. |
| 11.–17.01. | 2–3 Tage: Fehlerbehebung, unabhängige Prüfung und lokaler Paketnachweis. Keine neuen Funktionen. | Nur geprüfte Teilfunktionen vorführen. Bei offenen Pflichtfehlern beim bisherigen Stand bleiben. |

Die Spanne beträgt 8–12 Entwicklungstage. Bei weniger Kapazität zuerst Bit-Labor und den Verweis auf die vorhandene IPv4-Lektion sichern. Nicht die Abnahmezeit kürzen. Vier frei konfigurierbare Vollwerkzeuge, beliebige Teilungsbäume, P2, P3 und eine vollständige Überarbeitung aller Lektionen sind keine belastbare Zusage für Januar.

**Parallele Academy-Arbeit bleibt offen:** Die [LF3-Didaktikbefunde](../DESIGN-HARMONY-2C-DIDAKTIK.md) zu Begriffshilfen, Aufgaben, Protokoll und Abnahme mitführen. Auch die übrigen gelben Lernseiten, Lesbarkeit in anderen Lernfeldern, Farbabstimmung in der Hülle und die Windows-Abnahme aus dem [Navigationsabschluss](../NAV-B-ABSCHLUSS.md) bleiben eingeplant. Den Bestand LF1–6 außerhalb dieses Piloten stichprobenartig auf Rückwege und Lernstände prüfen. LF7–9 und die späteren Ausbildungsbereiche behalten ihren Freigabestatus. Kein automatischer Start vorbereiteter Inhalte. Offene Arbeiten mit Zuständigkeit und Folgetermin weiterführen, auch wenn der Pilot vorführbar ist.

## Nachweis vor einer späteren Freigabe

- **Rechnen:** 0, 1, 20, 128, 148, 255 und 256 prüfen. Adressfehler, leere Oktette und führende Nullen abdecken. Für `/23` muss die Grenze im dritten Oktett liegen. Für `/24` und `/25` beide Beispieladressen prüfen. Bei `/31` im Punkt-zu-Punkt-Fall beide Endpunkte nach RFC 3021 zeigen, bei `/32` die einzelne Adresse. Für beide keine gewöhnliche Broadcastadresse darstellen.
- **Bedienung:** Selbstlernen und Vorführen ohne Maus, ohne Farbinformation und bei 200 Prozent Textgröße abschließen. Anschließend dieselbe Ausgangslage wiederherstellen. Mit einem Anfänger und einem Ausbilder getrennt prüfen, ob sie die Netzgrenze begründen können.
- **Integration:** Über Lernfelder, Fachwissen und Werkzeuge öffnen und zurückkehren. Bei vorhandenem Teilfortschritt und abgeschlossenem Test Vorher/Nachher vergleichen. Ein Demo-Durchlauf verändert weder Antworten noch Abschluss, Tests oder zuletzt gelernte Lektion.
- **Lokaler Betrieb:** Modul mit Nutzlastindex und Paketinhalt abgleichen. Im ausgelieferten Format auf unterstütztem Windows ohne externe Verbindung prüfen. Nur lokale Modulressourcen laden. Keine realen Diagnoseaktionen. Bestehende Projekttests plus neue Grenzfälle ausführen und Ergebnis neu protokollieren.

Diese Liste ist ein Prüfauftrag für eine spätere Umsetzung. Sie ersetzt nicht die unabhängige Abnahme.
