# DEV.20 – Lernassistent UX und Lernfeldstatus (Jarvis)

Worktree: `D:\Desoworks\Workspace\Academy-athena-dev20-jarvis`. Ohne Shell gearbeitet: kein Git, kein Testlauf, kein Paket. **Alles unten ist implementiert, aber ungetestet.**

## Lernassistent (`src/renderer/athena-tutor.js`, Tutor-Block in `src/renderer/shell.css`)

- Startposition rechts unten. Breite 22,5 rem, Höhe bis 30 rem, gekürzt, wenn die Seitenleiste `.kopf` sonst verdeckt würde.
- Freizone 5 rem rechts unten für Back-to-top. Das Fenster bleibt im Viewport, auch nach `resize` und Zoom.
- Verschieben am Kopf. Größe an allen vier Rändern und vier Ecken, Mindestmaß 280 × 240 px. Pointer-Capture; während des Ziehens `pointer-events: none` auf iframes (wahrscheinliche Ursache für „kaum verschiebbar“).
- Tastatur: Eckgriff ist ein Knopf. Pfeiltasten ändern die Größe, Shift+Pfeiltasten verschieben.
- Zustand über Seitenwechsel: Position, Größe und `offen|minimiert|geschlossen` in `window.name` mit Präfix `academy-tutor:v1:`. Nur Geometrie und Zustand, kein Chattext. Fremder Inhalt in `window.name` wird weder gelesen noch überschrieben. Kein Storage, kein IPC.
- Geschlossen bleibt geschlossen, minimiert bleibt minimiert. Navigation öffnet nichts. Es bleibt nur der Wiederaufruf-Knopf oberhalb der Back-to-top-Zone. Bewusstes Öffnen über `oeffnen: true`.
- Neuaufbau im selben Dokument (neuer Lernkontext) behält Entwurf und Fensterzustand.
- Kopf: „Neu“ (Neuer Chat), „–“/„▢“ (Minimieren/Wiederherstellen), „×“ (Schließen), jeweils mit `aria-label` und `title`.
- Eingabe: Enter sendet. Shift+Enter, Strg/Alt/Meta+Enter und IME-Komposition senden nicht. Senden-Knopf heißt jetzt „Senden“ statt „Fragen“. Fokus kehrt nach Senden, Abbrechen und Neuer Chat in die Eingabe zurück.
- Verlauf: scrollbar, springt ans Ende. Nutzer rechts mit Primärfläche und „Du:“, Tutor links mit „Tutor:“ (im Test „Testadapter:“). Unterscheidung nicht nur über Farbe.
- Laden: „Antwort wird geladen.“ plus Abbrechen-Knopf. Abbruch: Textmeldung. Fehler: „Fehler: … Code: <code>“, dazu eine vom Dienst gelieferte `meldung` (max. 200 Zeichen), sonst nichts erfunden.
- Modell und Verbindung: nur bei `optionen.modell` / `optionen.verbindung` oder `api.setzeStatus({modell, verbindung})`. Ohne Angabe ausgeblendet.
- Testadapter-Hinweis nur bei `modus: "test"`. Modi bleiben `test` und `echt`; andere Werte öffnen nichts.
- API erhalten: `oeffneTutor(document, {modus, texte, fragen, abbrechen, neuerChat})`. Neu und optional: `oeffnen`, `modell`, `verbindung`; Rückgabe ergänzt um `fokus()`, `fensterstand()`, `setzeStatus()`. Export ergänzt um `tasteSendet`, `liesFensterstand`.
- CSS nur mit vorhandenen Rollenvariablen und rem. Keine Farbwerte.

## Lernfeldstatus

- `modules/it-systemintegration/web/js/module-daten.js`: zwölf Felder lf1 bis lf12b auf `abdeckung: "inhaltlich"`. Neuer Eintrag `inhaltlich`: Label „Inhaltlich fertig“, Hinweis „… fachlich abgeschlossen und bearbeitbar. Das ist keine Produktfreigabe.“ Alte Schlüssel bleiben. Fallback bei `status: verfuegbar` liefert jetzt `verfuegbar` statt `im-aufbau`.
- `modules/it-systemintegration/content/course.json`: `coverage` und Titelsuffix der zwölf Felder von Hand nachgezogen (entspricht der Ausgabe von `scripts/sync-it-course.js`, nicht maschinell geprüft).
- `src/modules/manager.js` `sanitizeCourse`: `inhaltlich` in die Allowlist für `coverage` aufgenommen. Ohne das würde der Wert verworfen.

## Tests angepasst

`athena-tutor-zustand.test.js` (Knopfname, acht neue DEV.20-Tests), `knowledge-pilot.test.js`, `lf5-inhalt`, `lf5-abfrage`, `lf6-inhalt`, `lf10b-dienst`, `lf10b-paket`, `lf11b-paket`, `lf11b-stoerung`, `lf12b-paket`, `lf12b-reihenfolge`. `athena-tutor-ansicht.test.js` brauchte keine Änderung.

## Offen und abhängig

1. **TERMINUS, `src/ipc.js` Zeile 81:** akzeptiert nur `im-aufbau` und `verfuegbar`. Ohne `inhaltlich` dort entfällt die Lernziel-Kontrolle; `tests/athena-kursabgleich.test.js` „Hosted-Kontrolle“ schlägt dann fehl.
2. **Nutzlastindex:** `content/payload-index.json` führt `web/js/module-daten.js` mit SHA-256 und Größe. Neu berechnen (`regenerate-payload-index.js`) und `sizeBytes` in `academy-module.json` nachziehen. Ohne Shell nicht möglich.
3. **Abgleich prüfen:** `node scripts/sync-it-course.js --check`.
4. **Lektionstexte:** `web/module/lf11b-kontrolle.html` und `lf12b-kontrolle.html` Zeile 35 sagen „bleibt im Katalog ‚Im Aufbau‘“. Nicht geändert (Auftrag: keine Lektionstexte). Entscheidung durch Rick; Änderung löst ebenfalls Indexpflege aus.
5. **`shell.js`:** übergibt derzeit weder `modell` noch `verbindung`. Die Anzeige bleibt deshalb leer, bis der Aufrufer sie liefert (Terminus).
6. Gesamtsuite, Electron-Sichtprüfung, Hell/Dunkel/200 % und Screenreader: nicht ausgeführt. GLaDOS.
