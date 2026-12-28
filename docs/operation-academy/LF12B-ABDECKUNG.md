# LF12b – Abdeckung

Stand: 28.12.2026, Arbeitsbaum `D:\Desoworks\Workspace\Academy-athena-lf12b`, Branch `feature/athena-lf12b`, Basis `41d7233`. Lokal gesichert in diesem Commit. Nicht gemergt, kein Push.

Lernfeld 12b: Kundenspezifische Systemintegration (Fachrichtung Systemintegration). Alle Fälle sind erfunden: Nordlicht IT-Service, die Auszubildende Mira, die Fahrradwerkstatt Kettenblatt, alle Preise, Termine und Geräte. Es gibt keine echten Server, Befehle, Kundendaten oder Zugangsdaten. Die Texte sind eigene Formulierungen. Es wurde keine Passage aus dem KMK-Rahmenlehrplan übernommen. Die Seiten und Skripte enthalten weder „KMK“ noch „Rahmenlehrplan“; das prüft der Test.

## Feldstatus

`status: "verfuegbar"`, `abdeckung: "im-aufbau"`. Das Feld bleibt im Aufbau, weil die Checkliste unten nicht vollständig ist.

## Inhalt des Pakets

| ID | Typ | Thema | Speicherschlüssel |
| --- | --- | --- | --- |
| `lf12b-reihenfolge` | Lektion (bestand) | Projektschritte nach Voraussetzungen ordnen und begründen | `it-ausbildung.lf12b-reihenfolge.v1` |
| `lf12b-anforderungen` | Lektion (neu) | Lastenheft gegen Pflichtenheft, funktional gegen nicht-funktional, Muss/Soll/Kann, prüfbare Formulierung | `it-ausbildung.lf12b-anforderungen.v1` |
| `lf12b-varianten` | Lektion (neu) | Muss-Prüfung vor Bewertung, Gewichtung, Nutzwertanalyse, Empfehlung statt Entscheidung | `it-ausbildung.lf12b-varianten.v1` |
| `lf12b-kalkulation` | Lektion (neu) | Material- und Arbeitskosten, Zuschlag, Umsatzsteuer, netto/brutto, Bestandteile eines Angebots | `it-ausbildung.lf12b-kalkulation.v1` |
| `lf12b-zeitplan` | Lektion (neu) | Vorgänge, Vorgänger, früheste Anfänge, Puffer, kritischer Pfad, Wirkung einer Verzögerung | `it-ausbildung.lf12b-zeitplan.v1` |
| `lf12b-aenderung` | Lektion (neu) | Änderungswunsch aufnehmen, Auswirkung auf Leistung/Zeit/Kosten/Risiko, Freigabe, Statusampel | `it-ausbildung.lf12b-aenderung.v1` |
| `lf12b-test` | Lektion (neu) | Testfälle aus Anforderungen, erwartet gegen tatsächlich, Abweichung dokumentieren, Nachtest | `it-ausbildung.lf12b-test.v1` |
| `lf12b-uebergabe` | Lektion (neu) | Betriebsdokumentation, Einweisung, Zugangsdaten getrennt, wesentliche und unwesentliche Mängel, Abnahmeprotokoll | `it-ausbildung.lf12b-uebergabe.v1` |
| `lf12b-kontrolle` | Lernzielkontrolle (neu) | 24 Fragen, drei je Lektion, neu gestellt | `it-ausbildung.lf12b-kontrolle.v1` |
| `lf12b-projektwerkstatt` | Werkzeug (neu) | Angebotskalkulation, Nutzwertanalyse, Netzplan mit kritischem Pfad | speichert nichts |

Jede neue Lektion hat Lernziele, Theorie, ein Praxisbeispiel am fiktiven Fall mit Tabelle, eine Übung mit vier Fragen und Merksätze. Antworten werden über feste Options-IDs gespeichert und ausgewertet, nicht über die Beschriftung. Alle sieben Lektionen nutzen eine gemeinsame Laufzeit (`lf12b-lektionen.js`); die Seite wählt ihre Lektion über `data-page`. Titel, Ziele und Merksätze der Seiten stammen aus denselben Daten.

Die Zahlen der Lektionen stimmen mit der Werkstatt überein: Kalkulation brutto 3 966,27 €, Nutzwert der empfohlenen Variante 7,55, Projektdauer 14 Arbeitstage. Das prüft der Test.

Die Lernzielkontrolle ist von den Lektionsübungen getrennt. Sie enthält keine Frage, die wortgleich in einer der acht Lektionen vorkommt, auch nicht in `lf12b-reihenfolge`; das prüft der Test. Gespeichert wird je Frage-ID die Options-ID. Die Anzeige der Optionen wird gemischt. Die Abgabe sperrt den Versuch. Zurücksetzen geht nur mit dem Passwort der Lernzielkontrolle (gemeinsamer SHA-256-Hash wie LF9 und LF11b, kein neues Passwort). Bestanden ist sie erst mit 24 von 24 richtigen Antworten.

Die Werkstatt läuft vollständig im Browser. Sie hat keinen Server, keinen Speicher und keine Netzverbindung. Eingaben in deutscher Schreibweise (Komma, Leerzeichen als Tausendertrennung) werden angenommen. Ungültige Eingaben, Gewichte ungleich 100, Punkte außerhalb 1 bis 10, doppelte oder fehlende Vorgänge und Kreise im Netzplan werden mit Meldung abgewiesen.

## Checkliste des Felds

| Punkt | Stand |
| --- | --- |
| Projektablauf und Reihenfolge begründen | abgedeckt (`lf12b-reihenfolge`) |
| Kundenanforderungen aufnehmen, Lasten- und Pflichtenheft | abgedeckt |
| Lösungsvarianten vergleichen, Nutzwertanalyse | abgedeckt |
| Kosten kalkulieren, Angebot erstellen | abgedeckt |
| Zeitplanung, Netzplan, kritischer Pfad | abgedeckt |
| Änderungen steuern, Projektstand berichten | abgedeckt |
| Testen gegen Anforderungen | abgedeckt |
| Übergabe, Einweisung, Abnahme | abgedeckt |
| Lernzielkontrolle getrennt von Lektionen | abgedeckt |
| Werkzeug ohne Server | abgedeckt |
| Ist-Aufnahme beim Kunden und Wirtschaftlichkeit (z. B. Amortisation) | **offen** |
| Beschaffung: Angebotsvergleich, Liefer- und Vertragsbedingungen | **offen** |
| Datenschutz und Lizenzen im Kundenprojekt | **offen** |
| Projektabschluss: Nachkalkulation, Rückblick | **offen** |
| Fachliche Prüfung durch eine Ausbildungsperson | **offen** |
| Unabhängige QA (GLaDOS) und Sicherheitsblick (RoboCop) | **offen** |

Zehn von sechzehn Punkten sind abgedeckt. Deshalb bleibt `abdeckung: "im-aufbau"`.

## Technische Einbindung

- `module-daten.js`: 7 Lektionen und die Kontrolle im Feld `lf12b` hinter `lf12b-reihenfolge`, die Werkstatt in `MODULE_TOOLS` und `WERKSTATT_KATALOG`. LF11b-Einträge unverändert.
- `fortschritt.js`: 8 Schlüssel in `SCHLUESSEL`, Abschlussregeln je Lektion (Frage-ID auf Options-ID, `checked` und `finish`) und für die Kontrolle (alle 24 richtig, `finish`).
- `bereich-seite.js`: Symbol für die Werkstatt.
- `payload-index.json`: vor dem lokalen Commit aus den Git-Blobs mit `scripts/regenerate-payload-index.js` neu geschrieben, danach `--check`. Die Arbeitskopie-Hashes aus der Paketerstellung sind damit ersetzt.
- `academy-module.json`: nur `sizeBytes` von 71150 auf 73129, gleich der gemessenen Summe von `course.json` und `payload-index.json`.
- `tests/knowledge-pilot.test.js`: Die Zeile, die LF12b auf genau eine Lektion festschrieb, erwartet jetzt 9 Einträge mit der Lernzielkontrolle am Ende. Die Prüfung „im Aufbau“ bleibt.
- `course.json`: unverändert. `src/core/athena`: unverändert. LF11b-Lektionsdateien: unverändert.

## Tests

- `tests/lf12b-paket.test.js` (neu, 14 Tests), zusammen mit `lf12b-reihenfolge`, `lf11b-paket` und `knowledge-pilot`: 48 von 48 bestanden.
- Volle Suite `node --test --test-reporter=tap tests/*.test.js`: 546 Tests, 537 bestanden, **8 fehlgeschlagen**, 1 übersprungen. Die Suite ist **nicht grün**.
  - 7 Fehlschläge bestanden schon vor der Änderung (Ausgangslinie 532 Tests, 7 rot: bulkhead-runtime, design-harmony-2b-theme, H15-03, harmony-meldung-seite, identity-foundation, phase-l-host, security-gate; fünf davon scheitern an fehlendem Modul `electron`).
  - 1 neuer Fehlschlag: `lf01-identity.test.js:115` „Altmodul und Beispielmodul bleiben unberührt“. Der Test verlangt einen leeren `git status` für `modules/it-systemintegration`. Er wird rot, weil das Paket nicht committet ist. Gleiches Bild wie bei LF11b vor dessen Commit. Erwartung: grün nach einem Commit; nicht ausgeführt, weil im Auftrag kein Commit erlaubt war.

## Grenzen

- Keine Prüfung im Browser oder in der App. Seiten, Werkstatt und Kontrolle wurden über Node und Quelltextprüfungen getestet.
- Kein Commit. Nach einem Commit muss der Index erneut gegen die Git-Blobs geprüft werden.
- Keine fachliche Freigabe. Die Kalkulationsregel (Zuschlag auf die Zwischensumme, dann Umsatzsteuer) ist eine vereinfachte Lernregel.
