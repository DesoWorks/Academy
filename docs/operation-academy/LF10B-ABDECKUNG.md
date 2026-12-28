# Lernfeld 10b – Fachliche Abdeckung

Stand: 2026-12-28 · Arbeitsbaum `D:\Desoworks\Workspace\Academy-athena-lf10b` · Branch `feature/athena-lf10b` · Basis `4c16907` · nicht committet

Feldstatus im Katalog: **`im-aufbau`** (bewusst nicht geändert, siehe Checkliste).

Bezug: Rahmenlehrplan der KMK für die IT-Berufe (Fachinformatiker/Fachinformatikerin, 2019), nur bibliografisch. Keine Passage wurde übernommen; alle Texte, Fälle und Fragen sind eigenständig formuliert.

## Paketinhalt

| ID | Art | Datei(en) | Fortschritt |
|---|---|---|---|
| `lf10b-dienst` | Lektion (bestehend, unverändert) | `web/module/lf10b-dienst.html`, `web/js/lf10b-dienst.js` | `it-ausbildung.lf10b-dienst.v1` |
| `lf10b-anforderung` | Lektion | `web/module/lf10b-anforderung.html` | `it-ausbildung.lf10b-anforderung.v1` |
| `lf10b-rechte` | Lektion | `web/module/lf10b-rechte.html` | `it-ausbildung.lf10b-rechte.v1` |
| `lf10b-skript` | Lektion | `web/module/lf10b-skript.html` | `it-ausbildung.lf10b-skript.v1` |
| `lf10b-ueberwachung` | Lektion | `web/module/lf10b-ueberwachung.html` | `it-ausbildung.lf10b-ueberwachung.v1` |
| `lf10b-sicherung` | Lektion | `web/module/lf10b-sicherung.html` | `it-ausbildung.lf10b-sicherung.v1` |
| `lf10b-werkstatt` | Werkstatt (Lerninhalt, `fortschritt: "isoliert"`) | `web/module/lf10b-werkstatt.html`, `web/js/lf10b-werkstatt.js` | keiner, speichert nichts |
| `lf10b-kontrolle` | Lernzielkontrolle | `web/module/lf10b-kontrolle.html`, `web/js/lf10b-kontrolle.js` | `it-ausbildung.lf10b-kontrolle.v1` |

Gemeinsame Dateien der neuen Lektionen: `web/js/lf10b-lektionen.js` (Daten), `web/js/lf10b-lektion.js` (Ablauf).

Jede neue Lektion: Überblick, Theorie, Praxisbeispiel (fiktive Spedition Weserkontor, Auszubildende Samira bei Nordlicht IT-Service), Übung mit vier Fragen, Abschluss. Radios tragen Options-IDs; gemischt wird nur die sichtbare Reihenfolge.

Lernzielkontrolle: 18 Fragen, je drei aus jeder der sechs Lektionen, eigenständig formuliert (Test prüft, dass keine Lektionsfrage wiederholt wird). Abgabe sperrt, Zurücksetzen nur über den gemeinsamen Passwort-Hash aus `lernziel-reset.js`. Gespeichert wird Frage-ID → Options-ID; bestanden nur nach Abgabe mit allen richtigen IDs.

## Themenabdeckung

| Thema | Wo | Stand |
|---|---|---|
| Dienstzustand prüfen, lesende Prüfschleife | `lf10b-dienst` | abgedeckt (Bestand) |
| Anforderungen erheben: funktional / nicht-funktional / Rahmenbedingung, Dienstzuordnung, abhängige Dienste (NTP), offene Fragen | `lf10b-anforderung` | abgedeckt |
| Benutzer, Gruppen, minimale Rechte, Freigabe- vs. Dateisystemrecht, getrennte Administratorkonten | `lf10b-rechte`, Werkstatt 1 | abgedeckt |
| Automatisierung: Variable, Schleife, Bedingung, Probelauf, Wiederholbarkeit, Protokoll, keine Kennwörter im Skript | `lf10b-skript` | abgedeckt (Leseschreibweise, nichts wird ausgeführt) |
| Überwachung: Messwerte, Warn-/kritische Schwelle, Richtung, Trend, Ereignisprotokoll-Ebenen, Befund | `lf10b-ueberwachung`, Werkstatt 3 | abgedeckt |
| Sicherung: voll / inkrementell / differenziell, Wiederherstellungskette, Datenverlust, 3-2-1, Probewiederherstellung | `lf10b-sicherung`, Werkstatt 2 | abgedeckt |
| Verzeichnisdienst (zentrale Anmeldung, Organisationseinheiten, Richtlinien) | – | **fehlt** |
| Fernadministration (sichere Fernverbindung, Schlüssel statt Kennwort) | – | **fehlt** |
| Aktualisierung und Härtung (Patchverwaltung, unnötige Dienste abschalten) | – | **fehlt** |
| Virtualisierung als Serverplattform | – | **fehlt** |
| Linux-Seite (Shell-Skript neben PowerShell-Leseschreibweise) | – | **fehlt** |

## Vollständigkeits-Checkliste

| # | Kriterium | Erfüllt |
|---|---|---|
| 1 | Bestehende Lektion erhalten | ja |
| 2 | Jede Lektion mit Theorie, Praxisbeispiel, Übung | ja (6/6) |
| 3 | Lokale Werkstatt ohne Server, getrennt vom Fortschritt | ja |
| 4 | Lernzielkontrolle getrennt von Lektionen, Sperre, Passwort-Reset | ja |
| 5 | Fortschrittsschlüssel und Abschlussregeln über Options-IDs | ja |
| 6 | Katalogeinträge in `module-daten.js`, Werkstatt in `REINE_LERNINHALTE` | ja |
| 7 | Nutzlastindex und `sizeBytes` aus echten Bytes | ja (Arbeitskopie: 303 Einträge, 0 Abweichungen, `sizeBytes` 70954 = Summe) |
| 8 | Kerninhalte des Lernfelds vollständig (Tabelle oben) | **nein**, fünf Themen fehlen |
| 9 | Einträge in `content/course.json` | **nein**, siehe unten |
| 10 | Browser- und Sichtprüfung | **nein**, nicht durchgeführt |
| 11 | Unabhängige QA (GLaDOS) und fachliche Abnahme | **nein** |

Solange 8 bis 11 offen sind, bleibt `abdeckung: "im-aufbau"`.

## Einordnung der nicht in course.json genannten Dateien (nur LF10b)

`course.json` enthält keinen einzigen LF10b-Eintrag, auch nicht für den Bestand `lf10b-dienst.html`. Alle acht LF10b-Seiten sind Lerninhalte bzw. eine Lernzielkontrolle:

- Lerninhalt mit Übung: `lf10b-dienst`, `lf10b-anforderung`, `lf10b-rechte`, `lf10b-skript`, `lf10b-ueberwachung`, `lf10b-sicherung`
- Lerninhalt ohne Übung (Werkstatt): `lf10b-werkstatt`
- Lernzielkontrolle: `lf10b-kontrolle`

`course.json` wurde nicht geändert. Begründung: Die Zählung „14“ des Auftrags weicht von den 19 tatsächlich fehlenden Seiten ab, und LF11b/LF12b fehlen dort ebenso. Die Aufnahme sollte für alle drei Felder einheitlich beschlossen werden (Änderung von `course.json` ändert auch `sizeBytes`).

## ATHENA-Kontext

Nicht ergänzt. Im Modul existiert kein lokales Muster für ATHENA-Lektionskontexte; ein neuer Kanal wurde nicht erfunden.

## Prüfnachweise

- `node --test tests/lf10b-paket.test.js tests/lf10b-dienst.test.js`: 18 / 18 bestanden (12 neu, 6 Bestand).
- Volle Suite `node --test tests/*.test.js`: 533 Tests, 524 bestanden, 8 fehlgeschlagen, 1 übersprungen.
  - Basis vor der Arbeit: 521 / 513 / 7 / 1.
  - Unverändert: 6× `Cannot find module 'electron'` (keine node_modules im Arbeitsbaum), 1× `H15-03` (vorbestehend).
  - **Neu:** `lf01-identity.test.js:115` „Altmodul und Beispielmodul bleiben unberührt“. Der Test verlangt einen leeren `git status` unter `modules/it-systemintegration`. Er schlägt wegen der nicht committeten Änderungen fehl, nicht wegen des Inhalts. Er wurde nicht angepasst. Ob er nach einem Commit grün wird, ist ungeprüft.
- `node scripts/regenerate-payload-index.js --check`: Exit 0, liest aber die Git-Blobs (292 Einträge, alter Stand). Er belegt die neuen Indexeinträge daher **nicht**; das gelingt erst nach dem Staging/Commit. Belegt ist nur der eigene Abgleich gegen die Arbeitskopie (alle Dateien LF, 0 Abweichungen).
