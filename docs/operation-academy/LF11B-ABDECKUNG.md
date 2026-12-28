# LF11b – Abdeckung

Stand: 28.12.2026, Arbeitsbaum `D:\Desoworks\Workspace\Academy-athena-lf11b`, Branch `feature/athena-lf11b`, Basis `4c16907`, nicht committet.

Lernfeld 11b: Betrieb und Sicherheit vernetzter Systeme gewährleisten (Fachrichtung Systemintegration). Alle Fälle sind erfunden: Nordlicht IT-Service, Jonas, die Fährgesellschaft, das Buchungsportal, `SRV-HAFEN-02`. Es gibt keine echten Server, Befehle oder Zugangsdaten. Die Texte sind eigene Formulierungen. Es wurde keine Passage aus dem KMK-Rahmenlehrplan übernommen. Die Seiten enthalten weder „KMK“ noch „Rahmenlehrplan“; das prüft der Test.

## Feldstatus

`status: "verfuegbar"`, `abdeckung: "im-aufbau"`. Das Feld bleibt im Aufbau, weil die Checkliste unten nicht vollständig ist.

## Inhalt des Pakets

| ID | Typ | Thema | Speicherschlüssel |
| --- | --- | --- | --- |
| `lf11b-stoerung` | Lektion (bestand) | Störung einordnen, Beobachtung von Vermutung trennen | `it-ausbildung.lf11b-stoerung.v1` |
| `lf11b-ueberwachung` | Lektion (neu) | Kennzahlen, Warn- und Kritischgrenze, Alarmflut | `it-ausbildung.lf11b-ueberwachung.v1` |
| `lf11b-protokolle` | Lektion (neu) | Protokolle zeitlich ordnen, Uhrzeitabgleich, Hinweis gegen Ursache, Datensparsamkeit | `it-ausbildung.lf11b-protokolle.v1` |
| `lf11b-schutzziele` | Lektion (neu) | Vertraulichkeit, Integrität, Verfügbarkeit; Bedrohung gegen Schwachstelle | `it-ausbildung.lf11b-schutzziele.v1` |
| `lf11b-risiko` | Lektion (neu) | Risikomatrix 3×3, Umgang mit Risiken, technische und organisatorische Maßnahmen, Leitungsentscheidung | `it-ausbildung.lf11b-risiko.v1` |
| `lf11b-zugriff` | Lektion (neu) | Anmeldung gegen Berechtigung, Rollen, geringste Rechte, Rechtewechsel, Nachvollziehbarkeit | `it-ausbildung.lf11b-zugriff.v1` |
| `lf11b-sicherung` | Lektion (neu) | Voll, differenziell, inkrementell, Wiederherstellungskette, 3-2-1, Wiederherstellungstest | `it-ausbildung.lf11b-sicherung.v1` |
| `lf11b-verfuegbarkeit` | Lektion (neu) | Erlaubte Ausfallzeit, Reihe und parallel, einzelne Ausfallpunkte, Wartung in der Vereinbarung | `it-ausbildung.lf11b-verfuegbarkeit.v1` |
| `lf11b-kontrolle` | Lernzielkontrolle (neu) | 24 Fragen, drei je Lektion, neu gestellt | `it-ausbildung.lf11b-kontrolle.v1` |
| `lf11b-betriebswerkstatt` | Werkzeug (neu) | Schwellwert, Risikostufe, Ausfallzeit, Kombination, Sicherungskette | speichert nichts |

Jede neue Lektion hat Lernziele, Theorie, ein Praxisbeispiel am fiktiven Fall, eine Übung mit vier Fragen und einen Merksatz. Antworten werden über feste Options-IDs gespeichert und ausgewertet, nicht über die Beschriftung.

Die Lernzielkontrolle ist von den Lektionsübungen getrennt. Sie enthält keine Frage, die wortgleich in einer Lektion vorkommt; das prüft der Test. Gespeichert wird je Frage-ID die Options-ID. Die Anzeige der Optionen wird gemischt. Die Abgabe sperrt den Versuch. Zurücksetzen geht nur mit dem Passwort der Lernzielkontrolle (gemeinsamer SHA-256-Hash wie LF9, kein neues Passwort). Bestanden ist sie erst mit 24 von 24 richtigen Antworten.

Die Werkstatt läuft vollständig im Browser. Sie hat keinen Server, keinen Speicher und keine Netzverbindung.

## Checkliste des Felds

| Punkt | Stand |
| --- | --- |
| Störungen erkennen, einordnen, melden | abgedeckt (`lf11b-stoerung`) |
| Systeme überwachen, Schwellwerte | abgedeckt |
| Protokolle auswerten | abgedeckt |
| Schutzziele, Bedrohungen, Schwachstellen | abgedeckt |
| Risiken bewerten, Maßnahmen zuordnen | abgedeckt |
| Zugriffsschutz, Rechte, Rollen | abgedeckt |
| Datensicherung und Wiederherstellung | abgedeckt |
| Verfügbarkeit, Redundanz, Ausfallpunkte | abgedeckt |
| Lernzielkontrolle getrennt von Lektionen | abgedeckt |
| Werkzeug ohne Server | abgedeckt |
| Netzsicherheit: Segmentierung, Paketfilter, VPN | **offen** |
| Aktualisierungen und Schwachstellenbehandlung (Patchablauf) | **offen** |
| Notfallvorsorge: Wiederanlaufplan, Eskalation, Übung | **offen** |
| Betriebsdokumentation und Übergabe an den Betrieb | **offen** |
| Fachliche Prüfung durch eine Ausbildungsperson | **offen** |
| Unabhängige QA (GLaDOS) und Sicherheitsblick (RoboCop) | **offen** |

Zehn von sechzehn Punkten sind abgedeckt. Deshalb bleibt `abdeckung: "im-aufbau"`.

## Technische Einbindung

- `module-daten.js`: 7 Lektionen und die Kontrolle im Feld `lf11b`, die Werkstatt in `MODULE_TOOLS` und `WERKSTATT_KATALOG`.
- `fortschritt.js`: 8 Schlüssel in `SCHLUESSEL`, Abschlussregeln je Lektion (Frage-ID auf Options-ID, `checked` und `finish`) und für die Kontrolle (alle 24 richtig, `finish`).
- `bereich-seite.js`: Symbol für die Werkstatt.
- `payload-index.json`: 12 neue und 3 geänderte Einträge, SHA-256 und Größe aus den LF-Bytes der Arbeitskopie. 304 Einträge für 304 Webdateien, 0 Abweichungen. Das Skript `scripts/regenerate-payload-index.js` wurde bewusst nicht benutzt.
- `academy-module.json`: nur `sizeBytes` von 69163 auf 71150, gleich der gemessenen Summe.
- `course.json`: unverändert. `src/core/athena`: unverändert.

## Tests

- `tests/lf11b-paket.test.js` (neu, 11 Tests), zusammen mit `lf11b-stoerung` und `knowledge-pilot`: 32 von 32 bestanden.
- Volle Suite `node --test --test-reporter=tap tests/*.test.js`: 532 Tests, 523 bestanden, **8 fehlgeschlagen**, 1 übersprungen. Die Suite ist **nicht grün**.
  - 7 Fehlschläge bestanden schon vor der Änderung (gleiche Tests in der Ausgangslinie: bulkhead-runtime, design-harmony-2b-theme, H15-03, harmony-meldung-seite, identity-foundation, phase-l-host, security-gate).
  - 1 neuer Fehlschlag: `lf01-identity.test.js:115` „Altmodul und Beispielmodul bleiben unberührt“. Der Test verlangt einen leeren `git status` für `modules/it-systemintegration`. Er wird rot, weil das Paket nicht committet ist. Die Vorgängercommits `94441c5` und `4c16907` ändern dieselben Dateien. Erwartung: Der Test wird nach einem Commit grün. Das ist nicht ausgeführt, weil im Auftrag kein Commit erlaubt war.

## Grenzen

- Keine Prüfung im Browser oder in der App. Die Seiten wurden nur über Node und Quelltextprüfungen getestet.
- Kein Commit. Nach einem Commit muss der Index erneut gegen die Git-Blobs geprüft werden.
- Keine fachliche Freigabe.
