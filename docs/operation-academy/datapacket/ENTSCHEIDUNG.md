# Operation DATAPACKET – Entscheidungsvorlage

Stand: 20.12.2026. Branch `feature/academy-nav-b`. Kein Push, kein Merge, keine Produktionsfreigabe. NIGHTFALL bleibt `75fbb5f`. Meilenstein 17.01.2027. Heute sind das vier Kalenderwochen, nicht vier volle Entwicklungsmonate.

## Empfehlung

Die Werkstatt nicht als vier neue Programme bauen. Den vorhandenen Zahlensystemrechner und den vorhandenen IPv4-Rechner erweitern. Vorher die zwei belegten Rechenfehler schließen. Priorität 2 und 3 nicht vor dem 17.01.2027 versprechen. Die übrigen Ausbildungsbereiche und die offenen Didaktikbefunde bleiben in der Planung.

GLaDOS: eingeschränkt. Das ist keine Freigabe zur Implementierung.

## Logo

Die Wortmarke fehlte in den Navigationsscreenshots, weil der Vorschauserver auf Port 8766 die SVG-Datei ohne `Content-Type` auslieferte. Pfad, Datei und Nutzlastindex stimmen. Der Academy-Protokollweg setzt `image/svg+xml`. Keine neue Logo-Datei, keine Navigationsänderung. Eigener Commit `d3a0645`, Notiz `LOGO-KORREKTUR.md`. Die Vorschau `http://127.0.0.1:8766/` liefert den Typ jetzt korrekt. Die Wortmarke ist dort sichtbar.

## Bestand

SMITH hat 14 Themen gegen die Dateien gelegt: `BESTAND-SMITH.md`.

Vorhanden und wiederverwendbar: Zahlensysteme, Einheiten, IPv4-Rechner, Netzmaske, Subnetting-Lektion, LF3-Anschlussweg, DHCP, DNS, Diagnose-Pilot, Windows-Werkzeugkiste.

Fehlt als eigene Lektion: MAC-Adresse, Gegenüberstellung Switch und Router, TCP/UDP/Ports, OSI-Modell. `netzwerkgrundlagen.html` ist trotz des Namens die IPv4-Lektion, kein Gesamtüberblick.

Drei Lücken, die den Ausbau tragen:

1. Bits, Oktett und Präfix sind nicht durchgängig schaltbar.
2. MAC, Switch, Router und Gateway hängen nicht an einem Fall. Der Mira-01-Anschluss ist die Grundlage.
3. Transport und Schichten fehlen als Einstieg. Diagnosebeispiele ersetzen das nicht.

## Lernweg

TERMINUS: `LERNWEG-TERMINUS.md`. Lernfelder und Reihenfolge bleiben. Fachwissen ergänzt denselben Inhalt, ersetzt ihn nicht. Vermittlung und bewerteter Test bleiben getrennt. LRS sitzt im Text, nicht nur in der Anzeige.

## Werkstatt

TERMINUS: `WERKSTATT-TERMINUS.md`.

- Priorität 1: Bit-Labor im Zahlensystemrechner. IPv4-Explorer, Netzmaske und Subnetting im vorhandenen IPv4-Rechner. Ein Beispiel, vier Ansichten.
- Priorität 2: ein lokales Modell für Netz, DHCP, DNS und Schichten. Nicht vier Simulatoren.
- Priorität 3: den vorhandenen Diagnosepiloten erweitern, nicht neu schreiben. Kein echter Netzgriff, kein Admin-Zugriff, keine externe Infrastruktur.

Bis 17.01.2027, als Planungsannahme und keine Zusage: 8–12 Entwicklungstage plus Prüfung. Schmaler P1-Pilot. Am 10.01. den Umfang schließen. Wenn die Rechenfunktionen nicht isolierbar sind, nur einen Rechner anfassen. Abnahmezeit nicht kürzen.

Parallel offen lassen: LF3-Didaktikbefunde, gelbe Lernseiten, Hüllenfarben, Windows-Abnahme, LF7–9 im bisherigen Freigabestatus. Kein automatisches Freischalten vorbereiteter Inhalte.

## Qualität

GLaDOS: `QA-GLADOS.md`. Urteil eingeschränkt.

Vor der Werkstatt klären, nicht kosmetisch übermalen:

- `/31` und `/32`: der Rechner zeigt das Blockende als Broadcastadresse. Ich habe die Zeile in `ipv4-rechner.js` gelesen. Der Sonderfalltext für den nutzbaren Bereich existiert, die Bezeichnung Broadcast bleibt.
- Führende Nullen: der Rechner nimmt `192.0.2.001` als `192.0.2.1`. Die IPv4-Lektion weist dieselbe Form zurück.
- Der Diagnosepilot beschriftet Ping-Aktionen als Dienstprüfung, ohne eine Anwendungsantwort zu prüfen. Das Konzept trennt das. Der Bestand noch nicht.

GLaDOS hat `node --test tests/knowledge-pilot.test.js` mit 14 bestanden und 0 fehlgeschlagen gesehen. Die volle Suite und ein Windows-Paket hat sie nicht geprüft. Ich habe die Vollsuite in diesem Lauf nicht wiederholt. Der letzte von mir gemeldete Stand der Navigation bleibt 298 bestanden, das ist kein frischer Lauf.

## Bilder

Leonardo, Orientierung an der akzeptierten hellen Kopfleiste, nicht an der verworfenen Seitenleiste:

- `entwuerfe/01-bit-labor.png`
- `entwuerfe/02-ipv4-explorer.png`
- `entwuerfe/03-netzmasken-labor.png`
- `entwuerfe/04-subnetting-labor.png`

Die Bilder sind Konzept, kein Code. Die gezeichnete Wortmarke ist nicht das vorhandene Orbital-Logo. Im Produkt bleibt `logo-orbital-werkstatt.svg`.

## Was dieser Stand nicht ist

Keine Implementierung der Werkstatt. Keine Änderung an Lernständen, Lektions-IDs oder Ausbildungsstruktur. Keine Sicherheitsmission. Keine Freigabe.

Nächster sinnvoller Schritt, wenn du den Plan annimmst: die zwei Rechenfehler als eigenen, kleinen Auftrag schließen, danach das Bit-Labor im vorhandenen Zahlensystemrechner. Nicht vorher.
