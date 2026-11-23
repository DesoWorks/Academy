# OPERATION VISUAL UPGRADE – Sicherheitsprüfung (RoboCop)

**Projekt:** DesoWorks Academy, isolierter Prototyp `prototypes/network-lab-2d`
**Datum:** 2026-11-23
**Prüfer:** RoboCop, Security Officer (unabhängige, lesende Prüfung)
**Prüfstand:** Branch `feature/operation-network-lab-2d`, HEAD `dbe3179`, Arbeitsbaum mit Änderungen (nicht committet)
**Bei dieser Prüfung geändert:** nur diese Datei. Kein Produktcode, kein Push, kein Branchwechsel.

## 1. Urteil

**Sicherheitsempfehlung: POSITIV, ohne Auflagen für die Seite selbst.**
Es gibt keinen kritischen, hohen oder mittleren Befund.
Es gibt **einen niedrigen Befund** (Hilfsskripte) und **zwei informative Beobachtungen**.
Dies ist **kein Stable-Siegel** und keine Produktionsfreigabe. Die Freigabe liegt beim Commander.

| # | Schwere | Kurzbeschreibung | Status |
|---|---------|------------------|--------|
| F-1 | NIEDRIG | Neue Hilfsskripte lassen im Fehlerfall Chrome mit offenem Debug-Port zurück; `--allow-file-access-from-files` | bestätigt im Code, nicht ausgelöst |
| I-1 | INFORMATIV | `spielprotokoll.json`: `netz=[]` bestätigt, aber Beweiskraft begrenzt; veraltete Selektoren, `abgeschnitten: true` | bestätigt |
| I-2 | INFORMATIV | Fail-closed-Wächter in `app.js` und Textinjektion nur über `textContent` | positive Beobachtung |

## 2. Prüfgegenstand und Diff

`git diff --stat` (4 geänderte Dateien, +506/−199):

- `app.js`, `index.html`, `lab.css`, `szene.test.js` (geändert)
- `layout-dump.js`, `visual-check.js` (neu, ungetrackt)
- `szene.js`: **unverändert gegenüber HEAD** (`git diff --stat` leer)
- `modules/it-systemintegration/web/js/lf3-diagnose-kern.js`, `src/renderer/design-tokens.css`, `modules/.../css/styles.css`: **unverändert** (leere Diffs)

Der Arbeitsbaum enthält viele weitere ungetrackte Dokumente anderer Operationen. Sie gehören nicht zu diesem Diff und wurden nicht geprüft.

## 3. Prüfpunkte mit Nachweis

### 3.1 Seite lädt nur lokale Skripte (bestätigt)
`index.html` (vollständig gelesen, 199 Zeilen) bindet genau drei Skripte ein, alle relativ:
`../../modules/it-systemintegration/web/js/lf3-diagnose-kern.js`, `szene.js`, `app.js`.
Stylesheets: `styles.css`, `design-tokens.css`, `lab.css?v=7`, Favicon, alle relativ.
Keine `http(s)://`-Adresse, kein Inline-Skript, keine Inline-Eventhandler, kein `<iframe>`, kein `<form>`.
Zusätzliche Suche in `lf3-diagnose-kern.js`, `design-tokens.css` und `styles.css`: keine Treffer für `http(s)://`, `@import`, `url(`, `fetch`, `XMLHttpRequest`, `WebSocket`, Storage-APIs, `eval`, `new Function`, `child_process`, `innerHTML`, `sendBeacon`, `window.open`, `postMessage`.
`lab.css` (vollständig gelesen): kein `url()`, kein `@import`, nur Academy-Tokens.

### 3.2 Verbotene APIs in den Seitendateien (keine Treffer)
`index.html`, `app.js`, `lab.css`, `szene.js` vollständig gelesen und per Regex durchsucht.
Kein `fetch`, `WebSocket`, `XMLHttpRequest`, `localStorage`/`sessionStorage`/`indexedDB`, `child_process`, PowerShell, keine echten Netzwerkziele.
Die einzigen Treffer sind die Verneinungen in Kommentaren (`app.js` Zeile 1, `szene.js` Zeilen 1–2).
Beachtet: `index.html` enthält die Zieladresse `10.20.30.80` und `D-12` nur als Anzeigetext in SVG. Es ist eine fiktive Adresse, kein Aufruf.

### 3.3 Schreibzugriff auf Module oder Lernstände (keiner)
Die Seite speichert nichts: kein Storage, kein Cookie-Zugriff, kein Dateizugriff, kein Netz.
`app.js` hält den Zustand nur im Arbeitsspeicher (`var stand`). Er geht beim Neuladen verloren.
Schreibzugriffe gibt es nur in den Hilfsskripten (siehe F-1): `visual-check.js` schreibt ausschließlich in `docs/operation-academy/visual-upgrade/` (Screenshots und `spielprotokoll.json`) sowie ein Chrome-Profil unter `%TEMP%`. Nichts davon liegt in `modules/` oder in einem Lernstandsbereich.

### 3.4 Diagnoselogik in `szene.js` bleibt erhalten (bestätigt)
- Datei gegenüber HEAD unverändert (leerer Diff).
- Inhalt gelesen: `untersuche`, `nimmKabel`, `stecke`, `falsch`, `verbindungstest`, `hilfeZeigen`, `aufgeben`, `rueckblick` sind vorhanden. Falscher Port 12/14 und `mira` werden weiter abgelehnt, die Kabelaufnahme setzt weiter `gesehen` voraus.
- Der Kern `lf3-diagnose-kern.js` ist unverändert und wird per `kern.beobachtungen`, `kern.fallVon`, `kern.hilfe`, `kern.musterloesung` weiter genutzt.
- `node --test prototypes/network-lab-2d/szene.test.js`: **12 von 12 bestanden**, 0 Fehler (frisch ausgeführt). Darunter der neue Test zu Trefferflächen und „ruft nichts Echtes auf“.
- Hinweis: Der neue Test `Trefferflächen trennen …` prüft das Markup per Regex und Prozentwerte in `lab.css`. Er ist ein Konsistenztest, kein Klicktest.

### 3.5 Spielprotokoll `visual-upgrade/spielprotokoll.json`
- `"netz": []` ist bestätigt (Feld wörtlich gelesen).
- Das Protokoll stammt von `visual-check.js`. Das Schema (`kaesten`, `treffer`, `abgeschnitten`, `protokoll`, `netz`) passt zu Zeile 204.
- Der Ablauf im Protokoll deckt Start, Einstellungen, Dose, Kabel aufnehmen, falschen Port 14, Stecken an D-12, Verbindungstest und Pfeiltaste ab. Die Zustände (`gesehen`, `kabel`, `test`) entsprechen der Logik. Die Anfangsmeldung nennt die Ursache nicht.

## 4. Befunde

### F-1 – NIEDRIG: Hilfsskripte `visual-check.js` und `layout-dump.js`
**Beobachtet (Code, nicht ausgeführt):**
- Beide starten `chrome.exe` mit `--remote-debugging-port=9334` beziehungsweise `9335` und `--allow-file-access-from-files`.
- In `visual-check.js` wird `child.kill()` nur am Ende des Erfolgspfads aufgerufen (Zeile 208). Der Fehlerpfad (`main().catch → process.exit(1)`, Zeilen 211–214) beendet nur Node. Der gestartete Chrome läuft weiter. Das gilt ebenso für den Fehlerpfad in `layout-dump.js` (Zeile 73).
- Das Profilverzeichnis `%TEMP%\nl2d-visual-<ts>` und `nl2d-layout-<ts>` wird nie gelöscht.
- Chrome-Pfad ist fest verdrahtet.

**Auswirkung:** Nach einem Fehlerlauf bliebe ein Chrome mit offenem Debug-Port auf Loopback zurück, solange er läuft. Jeder lokale Prozess könnte sich darüber an den Browser hängen. Mit `--allow-file-access-from-files` wären dabei lokale Dateien von `file://`-Seiten aus lesbar. Der Port bindet standardmäßig nur an 127.0.0.1, und die Seite hat keinen Code, der das ausnutzt. Das senkt das Risiko deutlich.

**Prüfung des aktuellen Zustands:** `netstat -ano -p tcp`: kein lauschender Socket auf 9334 oder 9335. Es gibt nur einen Eintrag `127.0.0.1:9334 → 127.0.0.1:60479 WARTEND` (Verbindungsrest). Es ist aktuell kein verwaister Debug-Chrome nachweisbar. Die Temp-Profile habe ich nicht geprüft.

**Voraussetzungen:** lokal ausgeführtes Entwicklerskript, Fehlerlauf, lokaler Angreifer oder Schadprozess.

**Empfehlung:** In beiden Skripten `child.kill()` in `finally` verlegen, Profilordner nach dem Lauf löschen (`fs.rmSync(userDir, {recursive:true})`), `--allow-file-access-from-files` durch einen lokalen Loopback-Server oder `--remote-allow-origins` ersetzen, und Chrome-Pfad per Umgebungsvariable lesen. Die Skripte sollten klar als Entwicklungswerkzeug bleiben und nicht in ein Release-Paket gelangen.
**Offen:** Ob `prototypes/` in Build oder Installer gepackt wird, habe ich nicht geprüft (siehe Grenzen).

### I-1 – INFORMATIV: Beweiskraft des Spielprotokolls
- `netz=[]` stützt sich auf `performance.getEntriesByType("resource")` mit Filter auf `http(s)` ohne `file:`. Das sieht nur Ressourcen, die die Seite lädt, und keine WebSocket-Verbindungen oder Beacons. Gestützt wird die Aussage deshalb erst durch die statische Suche in Abschnitt 3.1/3.2, nicht allein durch das Protokoll.
- Acht von zwölf Überlappungsprüfungen im Protokoll haben `kreuz: null`. Die Selektoren `.schild-mira`, `.schild-dose`, `.schild-p12`, `.schild-p14`, `.schild-dienst` existieren im aktuellen `index.html` nicht mehr (Beschriftungen sind jetzt `.name`-Texte). Das Protokoll ist für die Frage „Auswahlrahmen verdecken Beschriftungen“ nur teilweise aussagekräftig und stammt möglicherweise von einer Zwischenfassung. Ob es zum jetzigen Stand gelaufen ist, kann ich nicht belegen.
- `"abgeschnitten": true` bei 780 px Breite. Die Ursache ist aus dem Protokoll nicht ersichtlich (die Prüflogik meldet auch Schaltflächen unterhalb des sichtbaren Bereichs). Das ist ein Bedien-/QA-Thema und kein Sicherheitsthema. Ich leite es an GLaDOS weiter.
- Kein Sicherheitsrisiko, aber ein Hinweis für den Abschluss: Das Protokoll sollte nach der letzten Änderung neu erzeugt werden.

### I-2 – INFORMATIV (positiv)
- `app.js` bricht ab, wenn der Kern nicht `simulation === true` und `netzwerkzugriff === false` meldet (Zeile 6). Das ist ein fail-closed-Wächter.
- Dynamische Inhalte entstehen ausschließlich über `textContent`, `createElement` und `replaceChildren`. Kein `innerHTML`. Die einzige Selektor-Verkettung (`'.hot[data-id="' + stand.gewaehlt + '"]'`, Zeile 181) nutzt einen Wert aus der festen Liste `GERAETE`, ist also nicht von außen beeinflussbar.
- `getComputedStyle`/Pointer-Capture werden nur lokal verwendet. `setPointerCapture` ist per `try/catch` abgesichert.

## 5. Grenzen der Prüfung
- Statische Prüfung plus ein Testlauf (`node --test`). Ich habe den Prototyp nicht selbst in einem Browser gestartet und keine Interaktion ausgeführt. Die Bedien- und Barrierefreiheitsprüfung (Fokus, Treffergrößen, Themes, Fenstergrößen, reduzierte Bewegung) gehört zu GLaDOS.
- `play-check.js` (bereits in HEAD) habe ich nur per Mustersuche gesehen, nicht vollständig gelesen. Es nutzt dieselbe Technik (Chrome-Debug-Port, `fetch` auf 127.0.0.1, `fs.writeFileSync`). F-1 dürfte dort ebenfalls zutreffen, ist aber nicht belegt.
- Nicht geprüft: Packaging/Installer (ob `prototypes/` ausgeliefert wird), Inhalt der Temp-Profile, Abhängigkeiten außerhalb des Prototyps, Git-Historie.
- `lf3-diagnose-kern.js` wurde nur per Mustersuche und Diff gegen HEAD geprüft, nicht vollständig gelesen.
- Historische Prüfberichte wurden nicht als Beleg verwendet.

## 6. Empfohlene nächste Schritte
1. Jarvis: F-1 beheben (`finally`-Aufräumen, Profil löschen, Datei-Flag ersetzen). Aufwand gering, nicht blockierend für die Seite.
2. GLaDOS: Spielprotokoll nach dem letzten Stand neu erzeugen und die `abgeschnitten`-Meldung bei 780 px klären.
3. Rick/Commander: vor einer Veröffentlichung prüfen lassen, dass `prototypes/` nicht im Release-Paket landet.
4. Nach den Korrekturen führe ich auf Auftrag eine Nachprüfung durch.

**Schutzmaßnahmen gegen sofortige Gefahr:** nicht nötig, es gibt keinen kritischen Befund.
