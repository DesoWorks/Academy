# Lernfeld 10b – Fachliche Abdeckung

Stand: 2026-12-28 · Arbeitsbaum `D:\Desoworks\Workspace\Academy-athena-lf10b-luecken` · Branch `feature/athena-lf10b-luecken` · Basis `cde8238` · nicht committet

Feldstatus im Katalog: **`im-aufbau`** (bewusst nicht geändert, siehe Checkliste).

Bezug: Rahmenlehrplan der KMK für die IT-Berufe (Fachinformatiker/Fachinformatikerin, 2019), nur bibliografisch. Keine Passage wurde übernommen. Alle Texte, Fälle und Fragen sind eigenständig formuliert.

## Paketinhalt

| ID | Art | Datei(en) | Fortschritt |
|---|---|---|---|
| `lf10b-dienst` | Lektion (bestehend, unverändert) | `web/module/lf10b-dienst.html`, `web/js/lf10b-dienst.js` | `it-ausbildung.lf10b-dienst.v1` |
| `lf10b-anforderung` | Lektion | `web/module/lf10b-anforderung.html` | `it-ausbildung.lf10b-anforderung.v1` |
| `lf10b-rechte` | Lektion | `web/module/lf10b-rechte.html` | `it-ausbildung.lf10b-rechte.v1` |
| `lf10b-skript` | Lektion | `web/module/lf10b-skript.html` | `it-ausbildung.lf10b-skript.v1` |
| `lf10b-ueberwachung` | Lektion | `web/module/lf10b-ueberwachung.html` | `it-ausbildung.lf10b-ueberwachung.v1` |
| `lf10b-sicherung` | Lektion | `web/module/lf10b-sicherung.html` (nur Weiter-Link ergänzt) | `it-ausbildung.lf10b-sicherung.v1` |
| `lf10b-verzeichnis` | Lektion (Lückenpaket) | `web/module/lf10b-verzeichnis.html` | `it-ausbildung.lf10b-verzeichnis.v1` |
| `lf10b-fernwartung` | Lektion (Lückenpaket) | `web/module/lf10b-fernwartung.html` | `it-ausbildung.lf10b-fernwartung.v1` |
| `lf10b-haertung` | Lektion (Lückenpaket) | `web/module/lf10b-haertung.html` | `it-ausbildung.lf10b-haertung.v1` |
| `lf10b-virtualisierung` | Lektion (Lückenpaket) | `web/module/lf10b-virtualisierung.html` | `it-ausbildung.lf10b-virtualisierung.v1` |
| `lf10b-shell` | Lektion (Lückenpaket) | `web/module/lf10b-shell.html` | `it-ausbildung.lf10b-shell.v1` |
| `lf10b-werkstatt` | Werkstatt (Lerninhalt, `fortschritt: "isoliert"`) | `web/module/lf10b-werkstatt.html`, `web/js/lf10b-werkstatt.js` | keiner, speichert nichts |
| `lf10b-kontrolle` | Lernzielkontrolle | `web/module/lf10b-kontrolle.html`, `web/js/lf10b-kontrolle.js` | `it-ausbildung.lf10b-kontrolle.v1` |

Gemeinsame Dateien der Lektionen: `web/js/lf10b-lektionen.js` (Daten, jetzt zehn Lektionen) und `web/js/lf10b-lektion.js` (Ablauf, unverändert).

Jede Lektion hat Überblick, Theorie, Praxisbeispiel, Übung mit vier Fragen und Abschluss. Das Praxisbeispiel ist fiktiv: die Spedition Weserkontor und die Auszubildende Samira bei Nordlicht IT-Service. Radios tragen Options-IDs. Gemischt wird nur die sichtbare Reihenfolge.

Lernzielkontrolle: 33 Fragen, je drei aus jeder der elf Lektionen.
- `k1` bis `k18` sind unverändert.
- `k19` bis `k33` sind neu und stammen aus den fünf Lückenlektionen.
- Alle Fragen sind eigenständig formuliert. Ein Test prüft, dass keine Lektionsfrage wiederholt wird.
- Die Abgabe sperrt die Kontrolle. Zurücksetzen geht nur über den gemeinsamen Passwort-Hash aus `lernziel-reset.js`.

Lesepfad: `lf10b-sicherung` → `lf10b-verzeichnis` → `lf10b-fernwartung` → `lf10b-haertung` → `lf10b-virtualisierung` → `lf10b-shell` → Werkstatt und Lernzielkontrolle.

## Themenabdeckung

| Thema | Wo | Stand |
|---|---|---|
| Dienstzustand prüfen, lesende Prüfschleife | `lf10b-dienst` | abgedeckt (Bestand) |
| Anforderungen erheben: funktional, nicht-funktional, Rahmenbedingung, Dienstzuordnung, abhängige Dienste (NTP), offene Fragen | `lf10b-anforderung` | abgedeckt |
| Benutzer, Gruppen, minimale Rechte, Freigabe- und Dateisystemrecht, getrennte Administratorkonten | `lf10b-rechte`, Werkstatt 1 | abgedeckt |
| Automatisierung: Variable, Schleife, Bedingung, Probelauf, Wiederholbarkeit, Protokoll, keine Kennwörter im Skript | `lf10b-skript` | abgedeckt (Leseschreibweise, nichts wird ausgeführt) |
| Überwachung: Messwerte, Warnschwelle und kritische Schwelle, Richtung, Trend, Ebenen im Ereignisprotokoll, Befund | `lf10b-ueberwachung`, Werkstatt 3 | abgedeckt |
| Sicherung: voll, inkrementell, differenziell, Wiederherstellungskette, Datenverlust, 3-2-1, Probewiederherstellung | `lf10b-sicherung`, Werkstatt 2 | abgedeckt |
| Verzeichnisdienst: zentrale Konten statt lokaler Konten, Organisationseinheiten und vererbte Richtlinien, Abhängigkeit von Namensauflösung und gleicher Uhrzeit, Konten beim Austritt deaktivieren | `lf10b-verzeichnis` | **neu abgedeckt** |
| Fernadministration: verschlüsselte Fernverbindung, Schlüssel statt Kennwort, Fingerabdruck vergleichen, kein offener Verwaltungszugang, Zugang über VPN | `lf10b-fernwartung` | **neu abgedeckt** (ohne echte Verbindung, Adresse oder Schlüssel) |
| Aktualisierung und Härtung: Sicherheitsupdates geordnet einspielen und vorher testen, unnötige Dienste abschalten, Angriffsfläche, Neustartplanung | `lf10b-haertung` | **neu abgedeckt** |
| Virtualisierung als Serverplattform: Hypervisor Typ 1 und 2, Ressourcenplanung mit Host-Reserve, Snapshot ist keine Sicherung, Host als gemeinsamer Ausfallpunkt | `lf10b-virtualisierung` | **neu abgedeckt** (Rechenbeispiel 56 GB − 48 GB = 8 GB) |
| Linux-Shell als Leseschreibweise: Umleitung `>` und `>>`, Rückgabewert (0 = Erfolg), Variablen mit `$`, Interpreterzeile | `lf10b-shell` | **neu abgedeckt** (nur lesen, nichts wird ausgeführt) |

## Vollständigkeits-Checkliste

| # | Kriterium | Erfüllt |
|---|---|---|
| 1 | Bestehende Lektionen erhalten | ja. `lf10b-sicherung` erhielt nur einen Weiter-Link, die anderen Lektionsseiten blieben unverändert. |
| 2 | Jede Lektion mit Theorie, Praxisbeispiel und Übung | ja (11/11) |
| 3 | Lokale Werkstatt ohne Server, getrennt vom Fortschritt | ja (unverändert) |
| 4 | Lernzielkontrolle getrennt von den Lektionen, mit Sperre und Passwort-Reset | ja. 33 Fragen, alte Fragen unverändert. |
| 5 | Fortschrittsschlüssel und Abschlussregeln über Options-IDs | ja (`fortschritt.js`: fünf neue Schlüssel, `lf10bSoll` und `lf10b_kSoll` ergänzt) |
| 6 | Katalogeinträge in `module-daten.js` | ja (fünf Einträge nach `lf10b-sicherung`) |
| 7 | Nutzlastindex und `sizeBytes` aus echten Bytes | ja. Der Index wurde aus den **Arbeitskopie-Bytes** geschrieben, siehe unten. |
| 8 | Kerninhalte des Lernfelds (Tabelle oben) | inhaltlich ja, fachlich nicht abgenommen |
| 9 | Einträge in `content/course.json` | **nein**. Die Datei ist unverändert und gehört Terminus. |
| 10 | Browser- und Sichtprüfung (Fensterprüfung) | **nein**, nicht durchgeführt |
| 11 | Unabhängige QA (GLaDOS) und fachliche Abnahme | **nein** |
| 12 | ATHENA-Lektionskontext | **nein**, bleibt offen (siehe unten) |

Solange die Punkte 9 bis 12 offen sind, bleibt `abdeckung: "im-aufbau"`.

## course.json

Unverändert. `course.json` enthält weiterhin keinen LF10b-Eintrag. Die Kursstruktur und der Abgleich mit dem Webkatalog liegen bei Terminus.

## ATHENA-Kontext

Nicht ergänzt. Im Modul gibt es kein lokales Muster für ATHENA-Lektionskontexte. Ein Kontext wurde deshalb nicht erfunden und bleibt offen.

## Nutzlastindex

Das Skript `scripts/regenerate-payload-index.js` liest nur Git-Blobs und nimmt nicht erfasste Dateien nicht auf. Der Index wurde deshalb mit einem Hilfsskript außerhalb des Baums aus den Arbeitskopie-Bytes geschrieben: `%TEMP%\jarvis-index\rebuild-index.js`. Es lief ohne Fehler. Die Textdateien enthalten nur LF, Binäreinträge blieben unverändert.

Ergebnis:
- Der Index hat jetzt 308 Einträge, vorher 303.
- Neu im Index sind die fünf Lückenseiten.
- Geändert sind die Einträge für `fortschritt.js`, `lf10b-kontrolle.js`, `lf10b-lektionen.js`, `module-daten.js`, `lf10b-kontrolle.html` und `lf10b-sicherung.html`.
- `sizeBytes` stieg von 70954 auf 71788. Das ist `course.json` plus der neue Index mit 49670 Bytes.

`node scripts/regenerate-payload-index.js --check` liefert Exit 0. Das Skript liest aber den alten Index-Blob mit 303 Einträgen. Es belegt die neuen Einträge daher erst nach dem Commit.

## Prüfnachweise

- `node --test tests/lf10b-paket.test.js tests/lf10b-dienst.test.js tests/lf10b-luecken.test.js`: 22 von 22 bestanden. `lf10b-luecken.test.js` ist neu, `lf10b-paket.test.js` wurde auf zehn Lektionen und 33 Fragen erweitert.
- Volle Suite `node --test tests`: 537 Tests, 528 bestanden, 8 fehlgeschlagen, 1 übersprungen. Die acht Fehler:
  - 6 Fehler mit `Cannot find module 'electron'`. Im Arbeitsbaum gibt es keine `node_modules`. Die Fehler bestanden schon vorher.
  - `H15-03`: vorbestehend, benötigt ebenfalls Electron.
  - `lf01-identity.test.js:115` „Altmodul und Beispielmodul bleiben unberührt“: Der Test verlangt einen leeren `git status` unter `modules/it-systemintegration` und scheitert an den nicht committeten Änderungen. Er wurde nicht angepasst.
- Die vorherigen Nutzlastfehler sind nach dem Indexschreiben behoben. Das betrifft vier Fehler „Nutzlastdatei hat die falsche Größe“ in den Modulupdate-Tests.

## QA-Korrekturen (GLaDOS) im Lückenbaum

- Werkstatt, Schwellwerte: Ein leerer Messwert wird nicht mehr zu 0 und löst keinen Alarm aus, er ergibt einen eigenen Hinweis. 0 % ist bei freiem Speicher keine zulässige kritische Grenze. Die Regel „unter 10 %“ bleibt streng, genau 10 % ist eine Warnung. Eine Prognose, die rechnerisch unter 0 % führen würde, wird erklärt. Eine Grenze bei 0 % liefert keine Prognose.
- Werkstatt und `lf10b-sicherung`: Der Verlust zählt ab dem letzten gesicherten Stand. Der Kettenhinweis lautet jetzt „Zielstand nicht mehr vollständig rekonstruierbar“. Als zweite Medienart steht neben der Platte das Band, die Wechselplatte gilt nicht als andere Medienart. Die Antwortoption `q2/morgen` wurde im Wortlaut angepasst, die Options-ID blieb.
- `lf10b-skript`: Der Fall trennt Probelauf, bestätigte Ausführung und Fehler. Nach der geänderten Liste folgt ein erneuter Probelauf.
- Die Regressionstests stehen in `tests/lf10b-luecken.test.js`. Volle Suite danach: 540 Tests, 531 bestanden, 8 fehlgeschlagen, 1 übersprungen. Die acht Fehler sind dieselben wie oben.

## Weiter offen

- Fensterprüfung und Sichtprüfung der fünf neuen Seiten
- fachliche Abnahme und QA durch GLaDOS
- Aufnahme in `course.json` (Terminus)
- ATHENA-Lektionskontext
- Commit durch Rick, danach `regenerate-payload-index.js --check` und `lf01-identity` erneut prüfen
