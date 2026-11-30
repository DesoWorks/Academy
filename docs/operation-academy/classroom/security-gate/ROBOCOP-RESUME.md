# ROBOCOP – Wiederaufnahme SECURITY GATE

**30.11.2026 · Sicherheitsbewertung · Operation CLASSROOM**
Bezug: `feature/classroom-learning-flow`, Code `69b2577`, Übergabe `385b5af`, Electron 45.4.1.
Art dieser Bewertung: Lesen von Dokumenten, Code und Probe-Dateien. Keine Codeänderung. Die gepackte Exe wurde nicht gestartet. Das ist keine neue Laufzeitprüfung.
Letzter bekannter Teststand 291 bestanden, 0 fehlgeschlagen. Ich habe ihn nicht neu erhoben und behaupte ihn nicht als aktuell bestanden.

## Ergebnis in einer Zeile

**Interne Sicherheitsfreigabe: NEIN.** Gründe in Abschnitt 4.

## 1. N-2 – Ursache des Debug-Ports

**Befund (bestätigt durch Code-Suche):** Im Anwendungscode `src/` kommt `--remote-debugging-port` nicht vor. Die Academy öffnet den Port nicht selbst. Die einzigen Treffer im Repository sind Prüf- und Hilfsskripte (`scripts/phase-m-windows-*.js`, `prototypes/…`, `docs/…/design-harmony-*`), die den Schalter beim Start einer Exe oder von Chrome selbst übergeben.

**Ursache:** Der Port entsteht, wenn der Schalter an die Exe übergeben wird. Es ist ein Chromium-Kommandozeilenschalter. Er wirkt unabhängig von `webPreferences`.

**Warum `devTools:false` nicht schützt:** `src/window.js` Zeile 77 setzt `devTools: app.isPackaged !== true`. Das sperrt F12, Kontextmenü und `openDevTools()` im Fenster. Es regelt nicht, ob der Prozess einen CDP-Server startet. Die Annahme „devTools false heißt kein Debug-Zugang“ ist falsch.

**Aktivierungsbedingung:** Jemand startet die Exe mit dem Schalter. Entwicklung und Produktion unterscheiden sich hier nicht. Die gepackte Exe nimmt den Schalter genauso an. Das hat Rick gemessen (Übergabe 29.11.).

**Bindung:** Die gemessene Electron-45.4.1-Probe band an `127.0.0.1`, nicht an `0.0.0.0`. Ob die gepackte Exe sich genauso verhält, ist nicht eigenständig geprüft. Es liegt kein Grund vor, einen Unterschied anzunehmen.

**Risiko:** HOCH für lokale Angriffsszenarien, nicht aus der Ferne. Wer die Exe mit Argumenten starten kann (lokaler Prozess, manipulierte Verknüpfung, Autostart-Eintrag), kann sich per CDP an die Renderer hängen. Dort ist die Bridge `academyDesktop` erreichbar und Code im Hauptframe ausführbar. Die IPC-Absenderprüfung (`fromApp`, nur `academy://app/`-Hauptframe) hilft dann nicht, weil der Absender legitim wäre. Ein entfernter Angriff ergibt sich allein daraus nicht, weil Loopback-Bindung vorliegt. Wer lokal schon beliebige Prozesse mit Nutzerrechten starten darf, kann ohnehin viel; der Befund ist deshalb eine Härtungslücke gegen Verknüpfungs- und Argument-Manipulation, kein Fernzugriff.
Einstufung bleibt vorläufig **HOCH**, bis die Korrektur gepackt bestätigt ist. Eine Herabstufung auf MITTEL ist vertretbar, wenn der Commander das lokale Bedrohungsmodell so festlegt.

## 2. Bewertung der vorgesehenen Korrektur

Vorgesehen: `removeSwitch` vor `ready`, danach `app.exit(78)`, falls `hasSwitch` noch wahr ist.

**Einordnung: ursächliche Sperre, keine Symptomunterdrückung.** Sie greift im Hauptprozess, bevor das Fenster oder der Debug-Server nach `ready` entsteht. Sie verhindert die Aktivierung. Sie versteckt nicht nur eine Anzeige oder einen Port nach dem Start. Das Fehlerverhalten ist geschlossen: Wird der Schalter nicht entfernt, endet der Prozess.

**Beleg (Ricks Messung, zitiert, nicht von mir erhoben):** Mit Korrektur blieb der Port zu und es gab keine Listening-Zeile. Das ist keine eigene Laufzeitprüfung durch mich und keine Prüfung der gepackten App.

**Was ich in den Probe-Dateien selbst gesehen habe (`tmp-n2-probe/`):**
- `probe-main.js` kennt die Modi `observe`, `strip` und `refuse`. Es prüft sechs Schalter: `remote-debugging-port`, `remote-debugging-pipe`, `inspect`, `inspect-brk`, `inspect-port`, `inspect-publish-uid`.
- `refuse.json`: Schalter erkannt, Beendigung vor `ready` (`quit: before-ready`, Exit 7).
- `strip.json` und `observe.json` zeigen beide `activeText: MISSING` zum Zeitpunkt `ready`. **Diese zwei Dateien unterscheiden den Fall nicht.** Eine fehlende `DevToolsActivePort` zum `ready`-Zeitpunkt beweist nicht, dass der Port später nicht entsteht. Der tragende Beleg ist Ricks Messung des Listening-Zustands. Die Dateien allein tragen die Aussage nicht.
- `afterStrip` ist in `strip.json` weiterhin `["remote-debugging-port"]`. Ursache: `seen()` der Probe prüft zusätzlich `process.argv`. `removeSwitch` ändert `process.argv` nicht.

**Konsequenz für die Umsetzung (Hinweis an Jarvis, keine Änderung durch mich):**
1. Prüft die Bedingung vor `app.exit(78)` auch `process.argv`, endet die App bei übergebenem Schalter immer. Das ist wirksam, aber dann ist `removeSwitch` überflüssig und die Korrektur praktisch ein Ablehnen. Das ist aus Sicherheitssicht gut, sollte aber so benannt sein.
2. Prüft sie nur `app.commandLine.hasSwitch`, hängt die Wirksamkeit davon ab, dass `removeSwitch` den Schalter vor dem Start des Debug-Servers wirksam löscht. Genau das belegt nur die Messung.
3. Empfehlung: **ablehnen statt entfernen** (`app.exit` vor `ready`, wie im Modus `refuse`), mit Test für alle sechs Schalter. Entfernen höchstens als zusätzliche Schicht.
4. Der Test muss auch die Form `--remote-debugging-port` ohne Wert, mit Wert `0` und die Pipe-Variante abdecken.
5. Nebenwirkung: `scripts/phase-m-windows-run.js` und `phase-m-windows-continue.js` starten die Exe mit `--remote-debugging-port=9223`. Sie funktionieren mit der Korrektur in der gepackten App nicht mehr. Das ist gewollt und im Prüfablauf zu berücksichtigen. Ungepackte Diagnose per Schalter bleibt eine Entscheidung (Umgebung, `isPackaged`).

**Offen:** Bestätigung an der **gepackten** Exe. Sie hängt an N-1 (siehe Abschnitt 4). Eine Probe auf der ungepackten Electron-Binärdatei ist ein Hinweis, kein Nachweis für das Paket.
**Weitere Lücke:** Fuses (`EnableNodeCliInspectArguments`) decken den Chromium-Schalter nach Aussage von `ROBOCOP-CLOSURE.md` nicht sicher ab. Nicht verifiziert, nicht als Schutz zu zählen.

## 3. D-1 bis D-4

Quellen: `ENTSCHEIDUNG.md`, `TERMINUS-CLOSURE.md`. Keine Umsetzung. `allow-same-origin` bleibt. Keine neuen Rechte für Community-Module, Phaser oder den KI-Hilfslehrer.

### D-1 – `allow-same-origin` behalten
- **Sicherheitsrelevanz:** Die iframe-Flags `allow-scripts allow-forms allow-same-origin` bleiben. `academy://app` und `academy://modul-id` sind verschiedene Origins, daher hebt die Kombination die Sandbox gegenüber dem Core heute nicht auf. Voraussetzung ist, dass Module niemals unter dem Core-Host laufen. Das Flag gewährt selbst keinen Core-Zugriff. Der Lernstand liegt im localStorage der Modul-Origin.
- **Scheitert die interne Testversion daran?** Nein.
- **Scheitert die öffentliche Veröffentlichung daran?** Nicht an der Migration. Nötig ist der Nachweis, dass die Hosttrennung hält. Eine Migration auf opake Origins würde bestehende Lernstände unlesbar machen und ist ohne Migrationskonzept ausgeschlossen.
- **Empfehlung:** Option A, Flags behalten. Später erst Speicherkonzept und getestete Migration an synthetischen Altständen.
- **Restrisiko:** Die Sicherheit hängt an der Origin-Trennung und der CSP. Die Navigationsrücksetzung des Frames ist nachträglich, kein präventiver Schutz. Das Zeitfenster ist ein Restrisiko. Der direkte IPC-Negativnachweis aus dem Modul-Frame und der Paketnachweis fehlen noch.

### D-2 – Herkunftsnachweis vor öffentlichem Katalog
- **Sicherheitsrelevanz:** `hosted-web` ist heute auf `publisher.desoworks`, Präfix `desoworks.`, Vertrauen `private` und bekannte Wurzeln begrenzt. Der Installationsort ist kein kryptografischer Herkunftsnachweis.
- **Intern:** Scheitert nicht, bei kontrolliert bereitgestelltem Bestand.
- **Öffentlich:** Scheitert, sobald ein öffentlicher Community-Katalog geöffnet werden soll. Eine öffentliche App ohne offenen Katalog braucht es nicht.
- **Empfehlung:** Option B vor Katalogöffnung: Herausgeberschlüssel im Core, Widerruf, Übergang für geprüfte Altmodule ohne Bestandsschutz für unsignierte Neuzugänge. Abnahme: gültiges Update angenommen, unbekannter oder widerrufener Schlüssel abgewiesen.
- **Restrisiko:** Bis dahin keine Community-Module und kein Katalog. Nach der Öffnung wären bereits verteilte Pakete rückwirkend nicht authentifiziert.

### D-3 – Skriptfähigkeit nicht als Recht ausgeben
- **Sicherheitsrelevanz:** `script` ist nicht gewährt, die private `hosted-web`-Laufzeit führt mitgelieferte Skripte trotzdem aus. Wer nur die Rechteliste liest, erwartet fälschlich ein skriptfreies Modul. Das ist ein Transparenzproblem, kein Beleg für freigegebene Fremdskripte.
- **Intern:** Scheitert nicht. Ein ausdrücklicher Testhinweis genügt.
- **Öffentlich:** Scheitert nicht, solange es keine öffentliche Selbstinstallation von `hosted-web`-Modulen gibt. Mit einer solchen wird die Anzeige vor der Installation nötig.
- **Empfehlung:** Option A: Fähigkeit vor der Installation anzeigen, kein neues Recht, auch im Detail von Bestandsmodulen. Das ist eine Produktentscheidung des Commanders. Weder Phaser noch der KI-Hilfslehrer bekommt dafür ein Recht.
- **Restrisiko:** Bereits erfolgte Installationen wurden nicht so erläutert.

### D-4 – Installer-Signatur
- **Sicherheitsrelevanz:** `signExecutable` steht auf `false`. Ein Hash identifiziert ein Artefakt, ersetzt aber keine prüfbare Herausgeberidentität. Umgekehrt belegt eine Signatur weder sichere Module noch wirksame IPC-Prüfungen.
- **Intern:** Scheitert nicht. Ein `--dir`-Test braucht keinen Installer und keine Signatur.
- **Öffentlich:** Scheitert. Öffentliche Windows-Auslieferung braucht Authenticode, vorbehaltlich Kosten und Anbieterwahl des Commanders.
- **Empfehlung:** Option B (verwalteter Signierdienst) für die öffentliche Auslieferung. Prüfung des fertigen Installers auf Herausgeber, Signatur und Zeitstempel. Bis dahin nur kontrolliert intern verteilen.
- **Restrisiko:** Frühere unsignierte Downloads erhalten keine rückwirkende Signatur.

**Zurückgestellt (übernommen):** Bestätigungsdialog für `storage-clear` im Hauptprozess. Kein globaler Netzwerkfilter, keine pauschale Sperre von `ACADEMY_`-Variablen, keine Dateiausschlüsse im Paket. Der fortschrittsabhängige Wiedereinstieg ist nicht Teil dieser Mission.

## 4. Interne Sicherheitsfreigabe

**NEIN.**

Die Linie ist durch den Beweisstand begründet, nicht durch Vorsicht aus Gewohnheit. Offen sind:

1. **Gepackte Laufzeit nicht geprüft (N-1).** Die gepackte Exe ignoriert `ACADEMY_DATA_DIR` und bindet an `%APPDATA%\DesoWorks\Academy`. Auf diesem Konto wird sie nicht gestartet. Ohne getrennte Testumgebung bleiben Paketverhalten, IPC-Negativnachweis aus dem Modul-Frame, Navigations-Restfenster und die N-2-Korrektur am Paket unbestätigt.
2. **N-2 nicht korrigiert und nicht am Paket bestätigt.** Die Korrektur ist vorgesehen und ursächlich gedacht. Die einzige Messung liegt an der ungepackten Probe, und Ricks Listening-Messung wurde nicht von mir erhoben.
3. **D-1 bis D-4 offen**, die Entscheidungen liegen beim Commander. Für eine rein interne Testversion blockieren D-1 bis D-3 nicht. D-2 bis D-4 blockieren eine öffentliche Veröffentlichung.
4. **Testbestand nicht neu erhoben.** 291/0 ist der Stand von `69b2577` und gilt nicht als aktueller Nachweis.

**Bedingungen für ein späteres JA (intern, geschlossene Testversion):**
- N-2-Korrektur umgesetzt und mit Test belegt: alle sechs Schalter führen zum Abbruch vor `ready`, normaler Start ohne Schalter bleibt unberührt.
- Paketprüfung in getrennter Umgebung (bereits vorhandene Test-VM oder separates Standardkonto, nur synthetische Lernstände, Artefakt-Hash vorab). Ergebnis: kein Listen-Port ohne Schalter, Schalter abgewiesen, IPC aus Modul-Frame abgelehnt.
- Unabhängige Abnahme durch GLaDOS nach der Korrektur.
- Commander nimmt Kenntnis von D-1 bis D-3 als internen Testhinweis.

**Für eine öffentliche Veröffentlichung zusätzlich:** D-2 (Herkunftsnachweis, falls Katalog), D-3 (Anzeige, falls Selbstinstallation), D-4 (Authenticode). Ohne Paketnachweis und direkten IPC-Negativnachweis keine Empfehlung.

## Grenzen dieser Bewertung
- Gelesen: `ENTSCHEIDUNG.md`, `TERMINUS-CLOSURE.md`, `ROBOCOP-CLOSURE.md`, `UEBERGABE-2026-11-29.md`, `tmp-n2-probe/*` und Treffer der Code-Suche. Nicht neu geprüft: Git-Stand, laufende Prozesse und QA-Profile in dieser Teilaufgabe.
- Keine Ausführung, kein Start einer Exe, kein Portscan, keine Änderung an Code, Konfiguration oder Profil.
- Die Codesuche war ein Textsuchlauf. Eine vollständige Quellprüfung auf weitere Wege, den Schalter zu setzen (zum Beispiel über Umgebungsvariablen wie `ELECTRON_*`), ist nicht erfolgt.
- Historische Berichte ersetzen keine aktuelle Prüfung.
