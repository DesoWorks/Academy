# Operation LEARNING FLOW – Sicherheitsprüfung (ROBOCOP)

Adressaten: Commander, Rick
Datum: 2026-11-29
Projekt: DesoWorks Academy, Modul Fachinformatiker Systemintegration (LF1, Etappe 1) und Host-Shell
Art: unabhängige, lesende Prüfung. Nichts geändert, kein Push, keine Installation, keine Profiländerung.

## 1. Kurzurteil

**Keine neue Schwachstelle durch Learning Flow. Kein Blocker für die lokale QA-Vorschau.**
Berechtigungen, Netzwerkgrenzen und KI-Abgrenzung sind gegenüber dem Fusionsstand unverändert. Der neue Parameter `lernstart` ist eng begrenzt.

**Der iframe-Sandbox-Befund ist OFFEN und gilt nicht als erledigt.** Learning Flow hat ihn weder verursacht noch behoben noch bewiesen. Siehe B-1.

Ich erteile keine Produktions- oder Release-Freigabe. Diese Entscheidung liegt beim Commander.

## 2. Prüfgegenstand

| Punkt | Befund |
|---|---|
| Worktree | `D:\Desoworks\Workspace\Academy-classroom-learning-flow` |
| Branch | `feature/classroom-learning-flow` |
| HEAD | `9a086c3` (Basis `7e804b2`) |
| Arbeitsbaum | Beim Start sauber (`git status --short --branch`). Am Ende ein untrackter Eintrag, siehe B-5. |
| Diff-Umfang | 16 Dateien, 441 Zeilen hinzugefügt, 103 entfernt (`git diff --stat 7e804b2 HEAD`) |
| Manifest | `academy-module.json` ist **nicht** im Diff. `payload-index.json` ändert nur sha256 und size von vier Dateien. |

Geprüft wurden der Diff gegen die Basis sowie der Ist-Stand von `src/window.js`, `src/preload.js`, `src/ipc.js`, `src/protocol.js`, `src/protocol-path.js`, `src/renderer/module.js`, das Modulmanifest, `web/js/app.js`, `web/index.html`, die Werkstattseite `hilfslehrer.html` und beide neuen Skripte.

## 3. Bestätigt (mit Nachweis)

### 3.1 Berechtigungen unverändert

- Manifest: `"permissions": ["content.read", "progress.write"]`. Nicht im Diff.
- `tutor.context` ist nicht vergeben. `src/modules/tutor.js:7` lehnt Module ohne diese Berechtigung ab.
- Preload: `nodeIntegrationInSubFrames` ist in `src/` nicht gesetzt (Standard aus). `academyDesktop` ist damit nur im Hauptframe verfügbar.
- Alle `academy:*`-Kanäle in `src/ipc.js` prüfen `fromApp(event)`, also `senderFrame.url` beginnt mit `academy://app/`. Ein Modulframe (`academy://<id>/`) wird abgewiesen. Gelesen wurden alle Kanäle von `storage-load-all` bis `module-update-install`; jeder zeigt die Prüfung.
- Fensterhärtung unverändert: `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, `webSecurity: true`, `setWindowOpenHandler` verweigert, `will-navigate` nur `academy://app/`, `will-attach-webview` verhindert (`src/window.js` 69–112). `src/main.js:43` lehnt Berechtigungsanfragen pauschal ab.
- Der Repo-Test „Learning Flow darf nur Hilfslehrer, Tokens und den Vorschau-Start anfassen" ist grün (siehe 3.5).

### 3.2 Netzwerk

- `git grep` über `web/`, `src/renderer`, `src/window.js`, `src/preload.js` und `internal/referenzwerkstatt` (Stand HEAD) findet **keine** Treffer für `fetch(`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, `eval(`, `new Function`, `insertAdjacentHTML`, `document.write`, `postMessage`, `window.open`, `mailto:`.
- Die einzigen `http(s)://`-Treffer sind SVG-Namespace-Strings und das lokale Signet (`app.js:595`, `shell.js:7`, `signet.svg`). Das sind Kennungen, keine Aufrufe.
- Einziger `innerHTML`-Treffer: `src/renderer/verwaltung.js:18` (`select.innerHTML = ""`). Bestand, nicht im Diff, setzt nur einen leeren String.
- `el()` in `app.js:22` setzt Text über `textContent`. Neue Texte aus Moduldaten (Abschnittstitel, Kurzbezeichnungen, Unterlagen, Statuswörter) werden daher nicht als HTML interpretiert.
- CSP für Module (`protocol-path.js`): `default-src 'self'`, `script-src 'self'`, `connect-src 'self'`, `frame-src 'none'`, `object-src 'none'`, `base-uri 'none'`, `frame-ancestors academy://app`, `form-action 'self'`. Für die Shell `form-action 'none'`. Learning Flow ändert daran nichts (`protocol*.js` nicht im Diff).
- Das Mailto-Verhalten ist nicht zurückgekehrt. Der Test „Fehlerdialog ohne Mailto" ist grün.

### 3.3 KI und Hilfslehrer

- Im Lernbereich (`web/index.html`) ist der Hilfslehrer-Knopf `disabled`, mit `data-zustand="schlafend"` und zugänglicher Beschreibung „schlafend, nicht angebunden". Das „aus"-Schild ist entfernt.
- Suche nach `helfer|tutor|hilfslehrer` in `web/js/`: ein Treffer, ein erklärender Satz in `app.js:410`. Es gibt keinen Klick-Handler, keine Anfrage, keinen Zustandswechsel.
- Die Zustände wach, nachdenkend und offline kommen nur in `internal/referenzwerkstatt/hilfslehrer.html` vor. Die Werkstatt wird nur ausgeliefert, wenn `options.packaged !== true` (`protocol.js` `serveWorkshop`). Sie enthält nur statische SVGs und Text, kein Skript.
- Der Test „Lernbereich zeigt nur den schlafenden Hilfslehrer" prüft zusätzlich, dass `wach` und `hl-stoerung` nicht in `index.html` stehen.

### 3.4 Parameter `lernstart`

Der Parameter wird an drei Stellen verarbeitet. Jede Stelle lässt nur den exakten Wert `e1` zu.

| Stelle | Verhalten |
|---|---|
| `src/window.js:124` | Start-URL aus `ACADEMY_START_URL` muss `^academy://app/[A-Za-z0-9./_-]+(\?lernstart=e1)?(#[A-Za-z0-9._-]+)?$` entsprechen, sonst gilt `START_URL`. Der Zeichensatz ist enger als vorher: `:` und `#` im Pfad entfallen. |
| `src/renderer/module.js:177–179` | Liest `lernstart` aus der Shell-URL. Nur bei `=== "e1"` wird die **Konstante** `"e1"` an die iframe-URL gehängt. Der Eingabewert wird nie weitergereicht oder ausgegeben. |
| `web/js/app.js` (Init) | Nur bei `=== "e1"` werden Ansicht und Lernfeld aus Konstanten gesetzt. Eine gespeicherte Position wird nur übernommen, wenn sie zur Lektion `e1` gehört und `nach(pos.sectionId)` sie auflöst. |

- Der Parameter setzt nur die Startansicht. Er verändert keine Berechtigung, keinen Laufzeitmodus, keinen Lernstand, keine Prüfung und kein Paket.
- Der Server-Teil (`protocol.js` `applyDisplay`) wertet nur `academy-*`-Parameter über feste Allowlists aus. `lernstart` wird dort ignoriert.
- `ACADEMY_START_URL` ist eine Umgebungsvariable des startenden Prozesses. Wer sie setzen kann, kontrolliert den Prozess bereits.
- Ungültige Werte führen zu einem sicheren Rückfall auf die Übersicht bzw. `START_URL`.

### 3.5 Tests (selbst ausgeführt)

`node --test tests/classroom-learning-flow.test.js tests/classroom-fusion.test.js tests/lf01-identity.test.js` ergab 44 von 44 bestanden, 0 fehlgeschlagen. Enthalten sind der Test „Seite lädt nur Host-Komponenten und eigene Dateien, keine externen Ziele" und die Prüfung, dass `payload-index.json` mit allen Dateien unter `web/` übereinstimmt (`--check` ohne Abweichung).
Die gesamte Testsuite habe ich nicht ausgeführt.

### 3.6 Lernstand-Anzeige

`schrittStand()` trennt „gesehen", „bearbeitet" und „Aufgabe bestanden". „Bestanden" setzt eine nicht zusammengesetzte Aufgabe, eine gleiche `contentVersion` und das Urteil „richtig" voraus. Es gibt keinen Etappen-Abschluss-Text (Test grün). Das ist eine Anzeige der Lernlogik, keine Sicherheitsgrenze. Der Lernstand liegt lokal im Speicher der Modulherkunft und ist für den Nutzer selbst veränderbar. Er taugt daher nicht als Nachweis gegenüber Dritten.

## 4. Befunde

### B-1 – iframe-Sandbox `allow-scripts` + `allow-same-origin` – OFFEN (bestehend, nicht neu)

- **Stufe:** NIEDRIG (Härtung). Die Vorberichte führen den Befund teils als INFORMATIV. Ich stufe einen Grad höher, weil bis heute kein Laufzeitnachweis der Origin-Trennung vorliegt (so schon in `CLASSROOM-SICHERHEIT.md`, Abschnitt 5).
- **Status: OFFEN. Nicht erledigt, nicht akzeptiert, nicht abgeschwächt.**
- **Fundstellen am HEAD `9a086c3`:** `src/renderer/module.js:127` (Komponentenwerkstatt) und `:167` (Modul-iframe). Beide: `allow-scripts allow-forms allow-same-origin`, dazu `referrerPolicy = "no-referrer"`.
- **Zusammenhang mit Learning Flow:** Die Sandbox-Zeilen liegen in keinem Diff-Hunk. Der Diff von `module.js` fügt nur den `lernstart`-Block bei Zeile 177–179 hinzu. Learning Flow hat die Lage weder verschlechtert noch verbessert. Die Zeilennummern in Altberichten (96, 117, 159, 94) sind durch Umbauten verschoben, der Befund ist derselbe.
- **Warum es relevant bleibt:** `allow-scripts` zusammen mit `allow-same-origin` hebt die Sandbox-Wirkung für Inhalte auf, die denselben Origin wie ihre Hülle haben. Hier ist die Hülle `academy://app`, das Modul `academy://<modul-id>`.
- **Was dagegen spricht (statisch belegt):**
  - Das Schema `academy` ist `standard: true` (`protocol.js` `declareScheme`). Der Host ist damit Teil des Origins.
  - Alle `academy:*`-IPC-Kanäle lehnen Frames außerhalb von `academy://app/` ab.
  - Der Preload läuft nicht in Unterframes.
  - Die Modul-CSP erlaubt nur `connect-src 'self'` und `frame-ancestors academy://app`.
  - Es gibt keinen `postMessage`-Kanal.
- **Was nicht bewiesen ist:** Ich habe zur Laufzeit nichts getestet. Dass `window.parent.document` im Modulframe tatsächlich mit einem SecurityError scheitert und `window.academyDesktop` dort fehlt, ist aus dem Code gefolgert, nicht beobachtet.
- **Auswirkung, falls die Trennung versagt:** Ein Modulskript könnte die Shell-Seite lesen oder verändern und über sie `academyDesktop` mit allen IPC-Kanälen erreichen (Sicherungen, Import, Updates, Modulinstallation). Heute enthält der Frame nur eigenes, mitgeliefertes Modul-JavaScript. Das Risiko wächst, sobald Module aus anderen Quellen laufen. Der Manifest-Stand `signed: false`, `trust: private` ist dafür kein Schutz.
- **Empfehlung:**
  1. Laufzeitnachweis mit ausdrücklicher Freigabe: Aus dem Modulframe prüfen, dass der Zugriff auf `window.parent.document` verweigert wird und `window.academyDesktop` fehlt. Nur lesend, in der isolierten QA-Vorschau.
  2. Die beiden Sandbox-Strings per Test festschreiben, damit jede Änderung sichtbar wird (wie in `IDENTITY-REFINEMENT-FINAL-SICHERHEIT.md` beschrieben).
  3. Für Release und für Module fremder Herkunft: `allow-same-origin` entfernen. Dann muss die Speicherung über den Host laufen, weil localStorage und IndexedDB im opaken Origin entfallen. Das ist eine Architekturentscheidung für Terminus und den Commander.
  4. Bis dahin gilt: Keine Ausweitung des Modulumfangs ohne erneute Bewertung.

### B-2 – QA-Skript schreibt Prüfsummen um – INFORMATIV

- **Fundstelle:** `scripts/sync-learning-flow-qa.js`.
- **Beobachtung:** Das Skript kopiert das Fusions-QA-Paket und die Workspace-Dateien in das Profil `Academy-CLASSROOM-LEARNING-FLOW`. Danach setzt es `payloadHashes` und `fileHashes` im Manifest auf die Workspace-Dateien und `state = 'active'`, `fault_reason = NULL`. Es liest `modules.sqlite` aus dem Fusionsprofil und schreibt nur ins neue Profil. `main()` läuft beim bloßen `require` (kein `require.main`-Schutz).
- **Bewertung:** Die Pfade sind fest auf `%LOCALAPPDATA%\DesoWorks-QA\...` verdrahtet. Das Nutzerprofil wird nicht berührt. Der Zweck, die Integritätsprüfung für QA zu überbrücken, ist legitim und im Kopfkommentar benannt. Es bleibt ein Werkzeug, das die Manipulationserkennung bewusst umgeht.
- **Empfehlung:** Prüfen, dass `scripts/` nicht in das Installationspaket gelangt (nicht von mir geprüft). Optional `if (require.main === module)` ergänzen.

### B-3 – Pfadzeichensatz der Start-URL – INFORMATIV

- `window.js:124` erlaubt im Pfad `.` und `/`, also auch `..`. Der Schutz liegt in `resolveAcademyPath` (`protocol-path.js`), das Pfade außerhalb des Wurzelverzeichnisses mit `traversal` ablehnt. Das ist gelesen, nicht gegen die Regex getestet.
- Die Regex ist gegenüber vorher enger. Start-URLs mit `:` fallen auf `START_URL` zurück, also ein sicherer Fehlschlag.

### B-4 – CSP erlaubt `style-src 'unsafe-inline'` – INFORMATIV (bestehend)

- Bestand in `MODULE_CSP` und `CSP`, nicht im Diff. Skripte bleiben auf `'self'` beschränkt. Die neue Fortschrittsanzeige setzt die Breite über die Eigenschaft `style.width`, nicht über ein Inline-Attribut im HTML. Härtung möglich, kein Zusammenhang mit Learning Flow.

### B-5 – Untrackte Screenshot-Datei – INFORMATIV

- `git status` zeigt am Ende `?? docs/operation-academy/classroom/learning-flow/shot-preview.png`. Die Datei stammt nicht von mir. Ihren Inhalt habe ich nicht geöffnet.
- **Empfehlung:** Vor einem Commit ansehen und sicherstellen, dass keine persönlichen Daten, Pfade oder Tokens sichtbar sind.

## 5. Grenzen der Prüfung

- Keine Laufzeitprüfung. Die App wurde nicht gestartet, kein iframe-Zugriff, keine IPC-Aufrufe, kein Netzwerkmitschnitt.
- Die Regex in `window.js` wurde gelesen, aber nicht gegen Eingaben ausgeführt.
- Die Bewertung der Origin-Trennung stützt sich auf Code und Schema-Deklaration, nicht auf Beobachtung.
- Abhängigkeitsprüfung (`npm audit`) nicht durchgeführt, nicht Teil dieses Auftrags.
- Packaging nicht geprüft (ob `scripts/` oder `internal/` ausgeliefert werden).
- `dev`-Zweig, Release-Pipeline und Update-Feed sind unberührt und nicht bewertet.
- Historische Berichte (`SECURITY-PHASE-*`, `DESIGN-HARMONY-*`, `CLASSROOM-SICHERHEIT.md`) dienten nur der Einordnung des Sandbox-Befunds und ersetzen keine aktuelle Prüfung.

## 6. Empfehlung

| Frage | Empfehlung |
|---|---|
| Lokale QA-Vorschau von Learning Flow | Aus Sicherheitssicht unbedenklich |
| Weitergabe, Push, Release | Keine Sicherheitsfreigabe durch ROBOCOP. Entscheidung beim Commander. |
| Sandbox-Befund B-1 | Offen halten. Laufzeitnachweis beantragen. Vor Release oder fremden Modulen neu bewerten. |
| B-2, B-5 | Vor dem Commit kurz klären |

Schützen, prüfen, dokumentieren.
