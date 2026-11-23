# Operation NETWORK LAB 2D – Sicherheitsprüfung (RoboCop)

**Projekt:** DesoWorks Academy / IT-Ausbildung, Prototyp `prototypes/network-lab-2d`
**Datum:** 2026-11-23
**Prüfer:** RoboCop, Security Officer
**Art der Prüfung:** nur lesend, statisch. Keine Änderung an Produktcode, kein Commit, kein Push.

## 1. Ergebnis in Kürze

| | |
|---|---|
| **Gesamtschwere für die Laufzeitdateien** | **keine** |
| Härtungshinweise | 2 × niedrig, 3 × informativ |
| Sicherheitsempfehlung für lokale Übergabe und lokales Spielen | **positiv** |
| Stable / Release | **keine Empfehlung von mir.** Das war nicht Prüfgegenstand. Die Freigabe liegt beim Commander. |

Der Prototyp ist nach Befund der Laufzeitdateien ein rein lokales, zustandsloses Browser-Skript ohne Netzwerk-, Speicher- oder Systemzugriff. Der Diagnosekern wird nur gelesen.

## 2. Prüfgegenstand und Stand

- Branch `feature/operation-network-lab-2d`, HEAD `838e3d3`.
- Der Prototyp (`prototypes/network-lab-2d/`) ist **untracked**. Er ist also noch in keinem Commit.
- Geprüfte Laufzeitdateien: `index.html`, `app.js`, `szene.js`, `lab.css`, `szene.test.js`.
- `play-check.js` wurde bewusst nicht als Produktcode bewertet, siehe Abschnitt 5.
- Zusätzlich gelesen, weil `index.html` sie lädt: `lf3-diagnose-kern.js` (Teilausschnitte plus Mustersuche), `design-tokens.css` und `styles.css` (nur Mustersuche).

## 3. Beantwortung der Prüffragen

| Frage | Befund | Nachweis |
|---|---|---|
| `fetch` / `XMLHttpRequest` | **Nein** | Mustersuche über den Prototyp-Ordner: Treffer nur in `play-check.js` und in der Prüfregex von `szene.test.js` Zeile 127. In `index.html`, `app.js`, `szene.js`, `lab.css` kein Treffer. |
| `localStorage` / `sessionStorage` / `indexedDB` / Cookies | **Nein** | Kein Treffer in den Laufzeitdateien. `app.js` Zeile 1 und `szene.js` Zeile 1–2 erklären „Kein Speicher“. Der Spielstand lebt nur in der Variable `stand` und ist nach dem Neuladen weg. |
| `WebSocket` / `postMessage` / `sendBeacon` | **Nein** | Kein Treffer. Einziger WebSocket-Treffer ist `play-check.js` (Testwerkzeug). |
| Echte Netzwerk- oder Windows-Befehle | **Nein** | Kein `child_process`, `require`, `eval`, `new Function`, `powershell`, `netsh`, `exec`, `spawn`, `process.` in Laufzeitdatei oder Kern. Die Befunde „ping“ und „Link“ sind feste Texte aus dem Kern (`kern.beobachtungen`). |
| Externe URLs | **Nein** | Kein `http(s)://` in `index.html`, `app.js`, `szene.js`, `lab.css`, `design-tokens.css`, `styles.css`, Kern. Alle `src`/`href` sind relative Pfade. Keine Fremd-Fonts, keine CDN. |
| Änderung an Modul, Signatur, Sandbox, Update, Lernnavigation | **Nein** | `git status --short -- modules src package.json` leer. `git diff --name-only` leer, also keine geänderte getrackte Datei. Im Arbeitsbaum sind nur untracked Dateien (`docs/operation-academy/*`, `prototypes/network-lab-2d/`). Der Prototyp enthält weder Code für Update, Signatur noch Sandbox. |
| Diagnosekern nur gelesen? | **Ja** | `szene.js` ruft nur `kern.beobachtungen`, `kern.fallVon(...).erklaerung.falsche` (lesend), `kern.hilfe`, `kern.musterloesung`. Es gibt keine Zuweisung auf Kernobjekte. `app.js` Zeile 6 bricht ab, wenn `kern.simulation !== true` oder `kern.netzwerkzugriff !== false`. Der Kern liefert Kopien (`beobachtungen`) beziehungsweise Lesewerte. |
| `play-check.js` von `index.html` referenziert? | **Nein** | Suche nach „play-check“ im Ordner: kein Treffer. `index.html` lädt nur Kern, `szene.js`, `app.js`. |

## 4. Weitere Beobachtungen am Laufzeitcode

- **Keine HTML-Injektion:** Kein `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`. Ausgaben laufen über `textContent`, `createElement` und `replaceChildren`. Meldungstexte sind feste Kernstrings, es gibt keine Benutzereingabe im Textpfad.
- **Eingabevalidierung:** `waehle()` und `untersuche()` lassen nur Werte der festen Liste `GERAETE` zu. Der Selektor `.hot[data-id="…"]` in `app.js` Zeile 118 erhält nur diese geprüften Werte.
- **Themenwechsel:** `app.js` Zeile 153–155 schreibt den Wert des `<select>` in `data-academy-theme`. Die Werte stammen aus drei festen Optionen. Es gibt keinen Pfad zu Code oder Speicher.
- **Eingaben:** Nur Klick, Pfeiltasten, Pointer-Drag auf dem Stecker. Keine Textfelder, keine Dateiauswahl, keine Zwischenablage, kein Upload.
- **Navigation:** Kein `location`, `window.open`, keine Links aus dem Prototyp heraus außer dem Sprunganker `#raum`.
- **Testlauf:** `node --test prototypes/network-lab-2d/szene.test.js` ergab 10 von 10 bestanden. Das belegt nur die Spiellogik und den Textscan, es ersetzt keine Sicherheitsprüfung. Der Textscan im letzten Test deckt nur vier Dateien und nur die dort genannten Muster ab. Meine Mustersuche war breiter.

## 5. Befunde und Härtungshinweise

Alle sind bestätigt durch Lesen des Codes. Keiner ist eine ausnutzbare Schwachstelle.

### F1 – NIEDRIG – `play-check.js` liegt im Prototyp-Ordner

- **Beobachtung:** Die Datei enthält `child_process`, `fetch` und `WebSocket` auf `127.0.0.1` (Zeilen 3, 9, 28, 34, laut Mustersuche). Sie ist ein lokales Testskript und wird von `index.html` nicht geladen.
- **Grenze:** Ich habe `play-check.js` nicht Zeile für Zeile als Produktcode geprüft (nach Auftrag). Hier gilt nur das, was die Mustersuche zeigt: Start eines lokalen Prozesses plus Zugriff auf einen lokalen Debug-Port.
- **Auswirkung:** Nur, wenn der Ordner später in ein Paket oder ein Modul kopiert würde, läge ein Skript mit Prozess- und Socket-Zugriff im ausgelieferten Bestand.
- **Empfehlung:** Bei einer Übernahme des Prototyps in die Produktion `play-check.js` und `szene.test.js` ausschließen (Verpackungsliste prüfen) oder nach `tools/` beziehungsweise `docs/…/network-lab-2d/` verschieben. Das ist eine Entscheidung für Jarvis und den Commander, ich ändere nichts.

### F2 – NIEDRIG – Kern gibt interne Objekte ohne Schreibschutz zurück

- **Beobachtung:** `fallVon()` liefert die interne Fallstruktur selbst. `musterloesung()` liefert `eintrag.erklaerung.tragfaehig` als Referenz. Es gibt kein `Object.freeze` (Suche ohne Treffer).
- **Auswirkung heute:** Keine. `szene.js` liest nur. Der Prototyp verändert den Kern nicht.
- **Risiko später:** Eine künftige Änderung könnte den gemeinsam genutzten Kern aus Versehen verändern, und das wirkt dann auf andere LF3-Seiten.
- **Empfehlung:** Bei Übernahme in die Produktion Kerndaten tief einfrieren oder Kopien zurückgeben. Eine Änderung am Kern ist nicht Teil dieses Auftrags.

### F3 – INFORMATIV – Keine Content-Security-Policy im Prototyp

- `index.html` hat kein `<meta http-equiv="Content-Security-Policy">`. Alle Skripte sind extern und lokal, es gibt keine Inline-Skripte.
- Die fünf Bedienflächen tragen `style="left:…"`-Attribute. Eine strenge `style-src`-Policy würde dort Inline-Styles blockieren. Falls die produktive Academy-CSP das erzwingt, muss das bei der Übernahme umgestellt werden (CSS-Klassen statt Inline-Style).
- Ich habe die produktive CSP der Academy für diesen Auftrag nicht geprüft.

### F4 – INFORMATIV – Abhängigkeit von Produktdateien (nur lesend)

- Der Prototyp lädt per relativem Pfad `../../modules/it-systemintegration/web/css/styles.css`, `…/assets/desoworks/favicon.svg`, `…/js/lf3-diagnose-kern.js` und `../../src/renderer/design-tokens.css`.
- Das sind reine Lesezugriffe über den Browser. Der Prototyp schreibt dort nichts. Wer die Dateien an anderer Stelle bereitstellt, muss die Ordnerstruktur erhalten, sonst fehlt der Kern und `app.js` beendet sich still (Zeile 6).

### F5 – INFORMATIV – Keine Persistenz, keine Lernstandsanbindung

- Es gibt weder Lernstand-Schreibzugriff noch Telemetrie. Das erfüllt die Vorgabe „keine Änderung der installierten Lernstände“. Gleichzeitig bedeutet es: Ein erfolgreicher Durchlauf wird nirgends festgehalten. Das ist für den Prototyp gewollt, bei einer Produktivübernahme wäre die Speicherung neu zu prüfen (Datenschutz, Integrität).

## 6. Grenzen der Prüfung

- Rein statische Prüfung der genannten Dateien plus ein Testlauf der vorhandenen Unit-Tests. Keine dynamische Analyse, kein Netzwerkmitschnitt, kein Start der Seite im Browser oder in Electron durch mich.
- Ob der Prototyp in der produktiven Electron-Hülle (Sandbox, Preload, CSP) geladen würde, habe ich nicht untersucht. Dort gilt weiterhin die bestehende Academy-Sicherheitslage, die nicht Teil dieses Befunds ist.
- `lf3-diagnose-kern.js` wurde nicht vollständig gelesen (nur die Funktionen `fallVon`, `beobachtungen`, `hilfe`, `musterloesung` und eine Mustersuche über die ganze Datei). Die Mustersuche war ohne Treffer für Netzwerk-, Speicher- und Prozessaufrufe.
- Sicherheitsrelevantes Verhalten des Browsers bei `file://` gegenüber lokalem HTTP-Server wurde nicht verglichen.
- Historische Prüfberichte ersetzen diese Prüfung nicht und wurden nicht herangezogen.

## 7. Empfehlung

1. Für **lokales Spielen und die Übergabe als Prototyp**: aus Sicherheitssicht kein Einwand.
2. Vor einer **Übernahme in Modul oder Release**: F1 klären (Testskript aus dem Auslieferungsumfang), F2 und F3 gegen die produktive Umgebung prüfen, Persistenz (F5) neu bewerten. Danach unabhängige Nachprüfung durch mich.
3. Keine Sicherheitsfreigabe für Stable von meiner Seite. Die endgültige Entscheidung liegt beim Commander.
