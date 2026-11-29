# ROBOCOP – Sicherheitsbewertung Operation BULKHEAD

Projekt: DesoWorks Academy
Branch: `feature/classroom-learning-flow`
Geprüfter Stand: HEAD `eb393fa` plus **nicht committete** Änderungen (`src/main.js`, `src/protocol-path.js`, `src/protocol.js`, `src/window.js`; neu: `src/bulkhead-probe.js`, `scripts/bulkhead-nav-probe.js`, `tests/bulkhead-runtime.test.js`, Probe-Dateien, `BULKHEAD-URSACHE.md`). Die Aufgabe nennt `e64f7af` als Ausgangscommit. Ob `eb393fa` darauf aufbaut, habe ich nicht geprüft.
Electron 45.4.1, Chrome 156.0.8078.100 (laut Probe-Dateien).
Prüfart: lesend. Kein Code geändert, kein Push.

## 1. Ergebnis in Kürze

| Frage | Bewertung |
|---|---|
| Wird die Modulgrenze für https, data und http jetzt durchgesetzt oder nur die Allowlist erweitert? | **Durchgesetzt, mehrschichtig.** Es ist keine bloße Allowlist-Erweiterung. Nicht jede Schicht ist einzeln belegt (siehe 3). |
| Navigation zu Academy-Host, fremdem Modulhost, Hauptframe auf https | Im Lauf blockiert (Fälle `app-host-child`, `foreign-host-child`, `https-main`). |
| Privilegierte IPC-Aufrufe aus Modulframes | Statisch vollständig geschützt. **Zur Laufzeit nicht abgelehnt gezeigt**, weil der Modulframe gar keine Bridge hat. |
| Restrisiko | MITTEL, niedrig bis mittel je nach Punkt (siehe 4). |
| **Sicherheitsfreigabe** | **NICHT erteilt.** Die Navigationsgrenze ist gut belegt. Der Gesamtnachweis trägt noch nicht (siehe 5). |

## 2. Was ich geprüft habe

- `src/window.js`: Guard, Rücksetzung, `installRequestBulkhead`.
- `src/protocol-path.js`, `src/protocol.js`: CSP, `ACADEMY_CSP_OFF`.
- `src/ipc.js`: Absenderprüfung.
- `tests/bulkhead-runtime.test.js`, `src/bulkhead-probe.js`.
- Probe-Rohdaten: `bulkhead-probe-csp.json`, `bulkhead-probe-nocsp.json` und `test-results/bulkhead-probe-raw.json`.
- `git diff -- src/main.js`.

Nicht geprüft: `modules.js`, Preload-Datei, Sandbox-Attribute des iframe, `allow-same-origin`. Die Unverändertheit von `allow-same-origin` übernehme ich aus der Angabe der Leitung. Meine Suche nach den Attributen in Quelldateien lieferte keine Treffer, das ist kein Beleg.

## 3. Bestätigte Beobachtungen

### 3.1 Die Durchsetzung besteht aus vier Schichten

1. **CSP `frame-src academy:`** in der App-CSP. Mit CSP bricht der Inhalt ab: `did-fail-load -30 ERR_BLOCKED_BY_CSP` für https, data und http (alle Fälle in `bulkhead-probe-csp.json`). Das ist die Schicht, die im gepackten Build gilt, denn `ACADEMY_CSP_OFF` wirkt nur bei `app.isPackaged !== true` (`protocol.js`, Zeilen 48 bis 56).
2. **`will-frame-navigate`-Guard** (`allowAcademyNavigation`). Ohne CSP feuert er für https, data und http im Modulframe und bricht mit `preventDefault` ab (`bulkhead-probe-nocsp.json`, Fälle `https-child` Zeile 185 bis 191 und `data-script-child` Zeile 735 bis 741, jeweils `allowed:false`).
3. **Rücksetzung** über `did-start-navigation` und `restoreModuleFrame`. Sie stellt die letzte zulässige Moduladresse wieder her. Alle neun getesteten Fälle enden auf `academy://desoworks.fachinformatiker-systemintegration/`.
4. **`webRequest.onBeforeRequest`** bricht Frame-Anfragen auf http, https, file, ws und wss ab.

Beacon: 0, mit und ohne CSP. Persistenz über Neustart: im Test vorhanden. Eine eigene Ausführung war mir nicht möglich (siehe 6).

### 3.2 Der Ursachenbericht ist an einer Stelle zu pauschal

`BULKHEAD-URSACHE.md` sagt, für https, http und data im Modulframe feuere `will-frame-navigate` nicht. Das stimmt nur **mit** CSP. In `bulkhead-probe-nocsp.json` feuert der Guard für dieselben Fälle und blockiert. Plausible Erklärung: Mit CSP bricht Chromium die Navigation schon vor diesem Ereignis ab. Das ist eine Deutung, kein Nachweis.

Folgen für die Bewertung:

- Das Ausgangsproblem war mit CSP vermutlich eine **falsch angezeigte Frame-Adresse** (`webFrameMain.url`) bei geblocktem Inhalt. Die Rohdaten zeigen `-30`, das Laden eines fremden Dokuments zeigen sie nicht. Das ist trotzdem relevant, weil die IPC-Prüfung auf `senderFrame.url` beruht. Ich habe `e64f7af` nicht selbst gestartet.
- Die Aussage "Beacon 0 hängt nur am Timing der Rücksetzung" wäre zu pessimistisch. Ohne CSP stoppt der Guard den Data-Frame vor dem Laden.

### 3.3 IPC

- `src/ipc.js` hat 29 `ipcMain.on/handle`-Registrierungen und 29 Zeilen `if (!fromApp(event))` (Zählung per Suche). `fromApp` verlangt `senderFrame.url` mit Präfix `academy://app/`. Eine Adresse wie `academy://app.evil/` besteht das nicht.
- Laufzeit: `ipc = { top: "object", child: "undefined", childCall: null }` (`test-results/bulkhead-probe-raw.json`). Der Modulframe hat keine `academyDesktop`-Bridge. Ein Aufruf aus dem Modulframe wurde **nie abgesetzt**. Die Ablehnung durch `fromApp` ist zur Laufzeit also nicht gezeigt.
- Die Testzeile `assert.equal(... childCall.ok === true, false)` schlägt nur an, wenn ein Aufruf **erfolgreich** war. Bei `child === "undefined"` ist sie immer grün. Sie ist keine Prüfung der Absenderablehnung.
- Die gespeicherten Beweisdateien `bulkhead-probe-csp.json` und `bulkhead-probe-nocsp.json` im Docs-Ordner enthalten keinen `ipc`-Block. Sie stammen von einer älteren Probe-Version. Nur `test-results/` enthält ihn.

## 4. Befunde

| Nr. | Stufe | Befund | Beleg |
|---|---|---|---|
| B1 | MITTEL | IPC-Ablehnung aus dem Modulframe ist zur Laufzeit nicht nachgewiesen. Der Test belegt nur "keine Bridge", nicht "Absender abgewiesen". Die Anforderung der Operation lautet ausdrücklich Ablehnung. | 3.3 |
| B2 | MITTEL | Nachweis bezieht sich auf einen **nicht committeten** Arbeitsbaum (`eb393fa` plus Änderungen). Auf diesem Stand ist eine Freigabe nicht reproduzierbar festzumachen. | `git status` |
| B3 | NIEDRIG | `navigate-to 'self'` wurde in beide CSPs eingefügt. Nach meinem Kenntnisstand setzt Chromium diese Direktive nicht durch. Nicht in diesem Lauf verifiziert. Kein Schutzargument. Schaden entsteht nicht, aber die Dokumentation sollte die Direktive nicht als Kontrolle führen. In den Daten blockiert `frame-src` (Fehler `-30`). | 3.1 |
| B4 | NIEDRIG | `webRequest`-Schicht ist nicht einzeln belegt. In keinem Lauf kam ein Abbruch durch sie an: mit CSP greift CSP zuerst (`-30`), ohne CSP der Guard. Sie deckt `data:` und `blob:` nicht ab. Nur Frame-Typen werden abgebrochen, Unterressourcen laufen durch (`callback({})`). Dort schützt allein `connect-src`/`img-src` der CSP. Nur die Default-Session ist abgedeckt. | `window.js` Zeilen 222 bis 241 |
| B5 | NIEDRIG | `restoreModuleFrame` setzt **alle** `iframe.modul-frame` zurück, nicht nur den betroffenen. Es gibt aktuell nur einen Modulframe. | `window.js` Zeile 218 |
| B6 | NIEDRIG | Rücksetzung greift nur, wenn für die `routingId` eine zuvor zulässige Adresse gespeichert ist (`if (previous && parent)`). Beim allerersten Laden eines Frames gibt es keine. Dann bleibt nur Guard bzw. CSP. Ein Modulskript kann außerdem Rücksetzschleifen auslösen. Das ist ein Störproblem, kein Ausbruch. | `window.js` Zeilen 138 bis 141 |
| B7 | NIEDRIG | `traceNav` schreibt bei gesetztem `ACADEMY_NAV_TRACE_FILE` auch in gepackten Builds besuchte URLs in eine Datei. Die Umgebungsvariable setzt nur ein lokaler Nutzer. Ein Gate über `isPackaged` fehlt. | `window.js` Zeilen 243 bis 251 |
| B8 | INFORMATIV | Probe-Hook in `main.js` ist mit `!app.isPackaged` und `ACADEMY_BULKHEAD_PROBE === "1"` abgesichert. `src/bulkhead-probe.js` liegt im `src`-Ordner. Ob es in den Installer gelangt, habe ich nicht geprüft. | `main.js` Diff |
| B9 | INFORMATIV | `javascript:` und `file:` starteten keine Navigation. Das ist kein Beleg für den Guard, wie der Ursachenbericht selbst festhält. `window-open-child` ist in der Probe enthalten, aber kein Testfall im Test. | Probe-JSON |

Kein Befund der Stufe KRITISCH oder HOCH.

## 5. Freigabeentscheidung

**Keine Sicherheitsfreigabe.** Begründung:

- Die Navigationsgrenze für https, data und http ist mit CSP **und** ohne CSP in der Electron-Laufzeit gut belegt. Dieser Teil trägt eine positive Einschätzung.
- Zwei Punkte tragen die Freigabe nicht: B1 (IPC-Ablehnung aus dem Modulframe nur statisch, nicht zur Laufzeit) und B2 (kein Commit als fester Prüfstand). Die Aufgabe verlangt beides ausdrücklich.
- Ich habe den Laufzeittest nicht selbst ausgeführt (siehe 6). Die Nachweise sind Ricks Lauf plus gespeicherte Rohdaten.

Bedingungen, bei denen ich nachprüfe und nach heutigem Kenntnisstand freigeben würde:

1. Lokaler Commit der Korrektur. Prüfung auf diesem Commit.
2. Laufzeit-Negativtest für IPC: Eine Probe, die aus dem Modulframe aktiv `ipcRenderer`-Nachrichten absetzt oder einen Frame-Aufruf erzwingt, und belegt, dass `fromApp` mit `reject` antwortet. Der bestehende Test darf nicht als Beleg gelten.
3. Test-Assertion für IPC so ändern, dass sie ohne Bridge nicht grün bleibt, oder durch den Negativtest ersetzen.
4. Ein Lauf mit gepackter oder nahe am Paket liegender Konfiguration (`isPackaged` wahr, CSP aktiv). Alle bisherigen Läufe waren ungepackt.
5. Ursachenbericht korrigieren (3.2). B3 in der Doku nicht als Schutz führen.

D-1 bis D-4 sind nicht berührt und nicht entschieden. Community-Skripte sind nicht freigegeben.

## 6. Grenzen der Prüfung

- Meine Station hat den Start von Electron verweigert (`shell.exec` mit `node --test tests/bulkhead-runtime.test.js`, Meldung user-control: GUI/native Runtime). Ich konnte die Läufe daher nicht eigenständig wiederholen. Meine Aussagen stützen sich auf den Quelltext und die vorliegenden Rohdaten.
- Der Zustand vor der Korrektur (`e64f7af`) wurde nicht von mir reproduziert.
- Keine Prüfung von Preload, Modulinstallation, Updatepfaden und Lernstandspeicher über die Persistenzprobe hinaus.
- Electron-Verhalten gilt für 45.4.1. Eine andere Version kann andere Ereignisreihenfolgen haben. Der Ursachenbericht weist darauf selbst hin. Ein Versionsupdate erfordert Wiederholung der Probe.
- Historische Berichte ersetzen keine aktuelle Prüfung. Diese Bewertung gilt nur für den oben genannten Stand.
