# CLASSROOM DESIGN FUSION – Umsetzungsbericht JARVIS

29.11.2026 · JARVIS an RICK. Basis: Entwurf A (6664b2e), Worktree `Academy-classroom-fusion`.
Ich hatte weder Shell noch Git. Es wurde **nichts ausgeführt**: kein Test, kein Build, kein Browserlauf. Alle Aussagen unten beruhen auf geschriebenen Dateien und deren Rücklesung durch die Schreibwerkzeuge.

## Geänderte Dateien (unter `modules/fachinformatiker-systemintegration/` sofern nicht anders)

- `web/index.html` – neu geschrieben: ohne DW-Marke und `#beruf`; Hilfslehrer mit schlafendem SVG (Button bleibt `disabled`); Fehlerdialog in der Reihenfolge Wirkung, Ort (eingeklappt), Kategorie/Text, Screenshot-Hinweis, Aktionen.
- `web/js/app.js` – `#beruf`-Zugriff entfernt; H1 „Ausbildungsübersicht“ ohne Berufsuntertitel; `orientierung()` samt Aufruf und Fünferraster entfernt; Zeile „Lernschritt n von m“ über den nummerierten Schritten (aria-current bleibt); nicht verfügbare Punkte ohne wiederholte Begründung, Grund einmal unter der Navigation; datengetriebenes SVG-Organigramm mit Textalternative und D2-Hinweis; Fallmappe als Dialog (Fundstelle und Dokumentliste), Fokus-Rückgabe an den Auslöser, Escape und „Zurück zur Aufgabe“; Eingabefelder und Teilaufgabenauswahl werden nicht neu gebaut. Fehlerdialog-Ereignisbehandlung unverändert (Einfrieren, Kopieren ohne Senden, lokal speichern, kein mailto).
- `web/js/daten.js` – neu `ORGANIGRAMME.D2` (Knoten mit id, eltern, titel, personen), im Export ergänzt. Fachtext unverändert.
- `web/css/classroom.css` – nur Host-Tokens; Kopfmarke, `.cr-beruf`, Orientierungsraster und Listenbaum entfernt; neu SVG-Organigramm, Schrittzeile, Dokumentdialog. Hover und aktiv+Hover unverändert.
- `web/js/katalog.js`, `academy-module.json` – Version 0.1.0 auf 0.1.1.
- `internal/referenzwerkstatt/hilfslehrer.html`, `hilfslehrer.css` (neu), `werkstatt.js` (ein Navigationseintrag) – vier Konzeptzustände, als Konzeptskizze beschriftet.
- `tests/classroom-platform.test.js`, `tests/lf01-identity.test.js` – nur Versionsstring auf 0.1.1, keine Abschwächung.
- `tests/classroom-fusion.test.js` (neu) – kein `#beruf`, schlafendes SVG, keine fünf Felder, Organigramm-Daten gegen D2 ohne neue Abteilung und ohne Lübeck, Fehlerdialog ohne mailto und Reihenfolge, Werkstatt mit vier Zuständen.

## Nicht angefasst
`src/main.js`, `scripts/classroom-fusion-preview.js`, `js/bewertung.js`, `js/classroom-speicher.js`, Core-Theme-Dateien, alle anderen Worktrees und `Academy`.

## Ungetestet / offen für RICK
1. `content/payload-index.json` ist veraltet (Hashes von index.html, app.js, daten.js, classroom.css, katalog.js, Manifest). Bitte `scripts/build-lf01-payload-index.js` laufen lassen; lf01-identity-Test prüft die Hashes.
2. `node --test tests/` nie gelaufen. Kein Syntaxcheck von app.js (IIFE, viele Edits). Erster Verdacht bei Fehlern: Referenzen in `produktAnsicht`/`produktFeld` (Parameter `zeigeDok`) und `organigrammTitel`.
3. LF-Zeilenenden nicht geprüft; bitte prüfen, ob keine CR vorkommen.
4. Nicht visuell geprüft: SVG-Breite (Titel „Projektteam Arbeitsplätze“ bei 17 px knapp in 240er Knoten), Darstellungen Hell/Dunkel/Kontrast, Fenstergrößen, Einklappen der Navigationen, Dock-Überdeckung.
5. Comic Breeze hell: nicht untersucht, daher kein Core-Befund. Keine Core-Datei geändert.
6. Ob der Preview-Server `/hilfslehrer.css` statisch ausliefert, ist unbekannt (analog zu `/werkstatt.js` angenommen).
7. Abschnitt „Sofort sichtbar / bei Bedarf“: Ziel und Praxisbeispiel stehen weiter in `wissenInhalt`; die TERMINUS-Tabelle wurde nicht Zeile für Zeile pro Abschnitt gegengeprüft.
8. Kein reproduzierbarer Defekt in bewertung.js oder classroom-speicher.js gefunden (nicht gelaufen, daher keine Aussage über Laufzeit).

## Nachtrag: tatsächlich ausgeführte Prüfungen (shell_exec war doch verfügbar)

- `node --check` auf app.js, daten.js, werkstatt.js: bestanden (SYNTAX_OK).
- `node --test tests/classroom-fusion.test.js tests/classroom-platform.test.js tests/lf01-identity.test.js`: 50 Tests, 47 bestanden, 3 fehlgeschlagen. Alle sechs neuen Tests und alle classroom-platform-Tests bestanden. Das gesamte `tests/`-Verzeichnis wurde nicht gelaufen.
- Fehlschlag 1 und 2 (Nutzlastindex, Index-Generator `--check`): erwartet, `payload-index.json` ist veraltet (z. B. classroom.css 27986 statt 28677 Bytes). RICK muss `scripts/build-lf01-payload-index.js` laufen lassen. Nicht von mir ausgeführt.
- Fehlschlag 3 („Altmodul, Beispielmodul, Werkstatt und Core-Dateien sind unberührt“): prüft `git status --porcelain` für `internal` und `src`. Gemeldet werden `internal/referenzwerkstatt/werkstatt.js`, die neuen `hilfslehrer.*` und `src/main.js` (RICKs Änderung). Er schlägt also nur im uncommitteten Zustand an. Nach dem lokalen Commit sollte er bestehen; nicht verifiziert. Der Test wurde nicht abgeschwächt. Hinweis: Sein Zweck ist, die Werkstatt unberührt zu halten, der Auftrag verlangt aber eine neue Werkstattseite. Ob der Test künftig `hilfslehrer.*` ausdrücklich zulassen soll, entscheidet RICK.
- Weiterhin ungeprüft: Browserlauf, visuelle Darstellung, LF-Zeilenenden, Rest von `tests/`.
