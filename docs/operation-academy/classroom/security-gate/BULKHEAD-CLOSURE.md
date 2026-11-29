# Operation BULKHEAD – CLOSURE

Keine Sicherheitsfreigabe. Die Veröffentlichung bleibt beim Commander.

## Verifizierter Stand

- Branch: `feature/classroom-learning-flow`
- Code: `69b25779af1690de451d73765cc7e0b1c6a918c5` (`69b2577`)
- Worktree: `D:\Desoworks\Workspace\Academy-classroom-learning-flow`
- Electron: 45.4.1
- Gepackt, nicht installiert: `dist\win-unpacked\DesoWorks Academy.exe`
- Frische Suite in diesem Lauf: `node --test tests/*.test.js`, 291 bestanden, 0 fehlgeschlagen, Exit 0, 63260 ms
- Produktive `academy.sqlite`: 20480 Bytes, Zeitstempel 29.11.2026 11:21, vor und nach den Läufen gleich. `modules.sqlite` unverändert vom 25.11.2026.

## Gepackte Fassung

Die sicherheitsrelevanten Dateien im Archiv `dist\win-unpacked\resources\app.asar` sind bytegleich zum Worktree: `src/protocol-path.js`, `src/protocol.js`, `src/window.js`, `src/ipc.js`, `src/main.js`, `src/preload.js`. Die CSP-Texte sind damit dieselben. Das belegt nicht, dass die gepackte Anwendung die Header so ausliefert oder die Grenze zur Laufzeit durchsetzt.

`npm run dist:dir` hat nur das Verzeichnis gebaut. Es gab keinen Installer-Lauf und keinen Release.

Ein isolierter Start der gepackten Exe ist mit dem heutigen Code nicht möglich. `dataDirFrom` ignoriert `ACADEMY_DATA_DIR`, sobald `app.isPackaged` wahr ist, und nimmt `app.getPath("appData")\DesoWorks\Academy`. Ein gesetztes `APPDATA` hat das bekannte Windows-Verzeichnis nicht umgeleitet. Der Probe-Start hat deshalb das produktive Profil gelesen. Chromium hat dort `Preferences`, `Extension State`, `blob_storage` und `DevToolsActivePort` berührt. Die Lernstandsdateien blieben unangetastet. Der Debug-Port 9337 war danach geschlossen. Die von diesem Lauf geschriebene Datei `DevToolsActivePort` wurde entfernt.

Die gepackte Seite zeigte die bereits installierte IT-Systemintegration 1.0.10 und den Satz „Das Modul ist nicht installiert.“ für das angeforderte Modul. Das ist kein Grenztest.

Nicht an der gepackten Fassung gemessen, und deshalb offen:

- ausgelieferter CSP-Header
- Modulgrenze, Selbstnavigation, verschachtelte Frames
- wiederholte Fremdnavigation
- ausbleibende Skript- und Netztreffer
- F12 und die sichtbare DevTools-Oberfläche
- Bedienung der Lernfläche

Zusätzlicher Befund, nicht behoben: `--remote-debugging-port` hat an der gepackten Exe einen Port geöffnet, obwohl `webPreferences.devTools` bei gepackter App falsch ist. Die Bindeadresse wurde nicht geprüft. Kein stiller Fix.

Die Exe wurde danach nicht erneut gestartet.

## IPC

Getrennt gemessen.

- Unterframe ohne Bridge: Im Harness mit dem echten `preload.js` war `academyDesktop` im `about:blank`-Frame `undefined`.
- Absenderablehnung: Dieselbe `registerIpc`-Funktion hat `status` und `storageLoadAll` von einer `data:`-Adresse mit `ok: false` und `code: forbidden` beantwortet. Das ist nicht der laufende Academy-Prozess und nicht die gepackte Exe.
- Erlaubter Aufruf: Eine ungepackte, kopflose Instanz mit eigenem Temp-Profil hat `academyDesktop.status()` aus `academy://app/module.html` mit `ok: true` und Electron 45.4.1 beantwortet. In dieser Instanz gab es keinen Modulframe. ROBOCOP hat diesen Nachzug nicht gesehen.
- `content.read`: in der Suite als Ablehnung ohne das Recht geprüft, nicht als Klick in der gepackten App.

Die Absenderprüfung im laufenden Modulframe der Academy bleibt offen, weil der Frame die Bridge nicht hat und ein Aufruf von dort deshalb nicht abgesetzt werden konnte.

## Risikoklassen

Nachgewiesene Lücke im Schutzcode: keine neue in diesem Lauf.

Nachgewiesene Grenze des Testaufbaus: die gepackte Exe lässt sich auf diesem Windows-Profil nicht von den produktiven Daten trennen. ROBOCOP führt das als N-1. Das verhindert einen sauberen Pakettest hier. Es ist kein Beleg, dass Lernstände verändert wurden.

Nicht nachgewiesene Eigenschaften: alle offenen Punkte der gepackten Laufzeit oben. Bytegleichheit ist kein Laufzeitnachweis.

Architektur-Restrisiko: die Adresskorrektur setzt erst nach Navigationsbeginn zurück. Sie trägt die Grenze nicht allein. CSP, die Absage von http/https/file/ws für Haupt- und Unterframes, die Hosttrennung und die IPC-Prüfung bleiben die anderen Schichten. CSP und Netzsperre sind im Paket nicht gemessen. `allow-same-origin` ist unverändert. Community-Skripte sind nicht freigegeben.

Bedienung: die gepackte Probe war auf dem falschen Profil nicht die Lernfläche. Die ungepackte Vorschau unten antwortet. Ein Klickpfad in diesem Fenster ist nicht ausgeführt.

Theoretisch, nicht gebaut: reines `preventDefault` ohne nachträgliche Rücksetzung, QA-Datenverzeichnis auch für die gepackte App, Fuse gegen den Debug-Port. Keine davon ist umgesetzt. Eine Änderung daran wäre eine eigene Entscheidung.

ROBOCOP erteilt keine Freigabe. Geschlossene Testversion nur mit isolierter Windows-Umgebung und Auflage zum Debug-Port. Öffentliche Veröffentlichung ist damit nicht belegt.

## GLaDOS

Der Befehl `node --test tests/bulkhead-runtime.test.js` bleibt durch StarNet `[user-control]` blockiert, weil er eine native Laufzeit auf dem Desktop startet. GLaDOS hat ihn nicht erneut ausgeführt. Die Anforderung steht in `GLADOS-FREIGABE.md`. Der Suite-Lauf mit 291 bestandenen Tests ist ein Lauf von Rick, kein Lauf von GLaDOS.

Eine Freigabe, falls gewünscht, wäre auf diesen einen Befehl im Worktree zu begrenzen. Keine allgemeine Shell, kein Produktivprofil, keine Bitdefender-Ausnahme.

## D-1 bis D-4

Nicht entschieden und nicht umgesetzt. Vorlage: `TERMINUS-CLOSURE.md` und die ältere `ENTSCHEIDUNG.md`.

- D-1: `allow-same-origin` behalten, bis eine Speichermigration die Lernstände trägt. Nicht vor einer geschlossenen internen Fassung nötig. Vor einer öffentlichen Fassung weiter prüfen, nicht still streichen.
- D-2: Herkunftsschlüssel vor einem öffentlichen Katalog. Für eine geschlossene DesoWorks-Testfassung nicht die Voraussetzung. Für eine öffentliche Verteilung ja.
- D-3: Skriptausführung bei der Installation anzeigen. Das Recht `script` nicht gewähren. Anzeige ist eine Produktentscheidung, hier nicht gebaut.
- D-4: Installer vor öffentlicher Windows-Auslieferung signieren. `signExecutable` bleibt false. Für die lokale QA-Vorschau nicht nötig.

## Empfehlung

Interne Sichtprüfung der ungepackten Vorschau kann weitergehen. Ein Pakettest auf diesem Profil nicht. Eine öffentliche Veröffentlichung ist nicht belegt und wird nicht empfohlen.

Was eine geschlossene Testversion hier verhindert: der fehlende isolierte Paketlauf und der offene Debug-Port-Befund.

Was eine öffentliche Veröffentlichung zusätzlich verhindert: ungemessene Paketgrenzen, unsignierter Installer, offene Herkunfts- und Skriptanzeige, keine Sicherheitsfreigabe.

## Vorschau

Ungepacktes Electron, nicht die gepackte Exe. Die Exe würde wieder das produktive Profil nehmen.

- Titel: `DesoWorks Academy – BULKHEAD CLOSURE – 69b2577`
- Prozess antwortet, PID 34060
- Profil nur `C:\Users\Denni\AppData\Local\DesoWorks-QA\Academy-CLASSROOM-BULKHEAD-CLOSURE`
- Startadresse: LF1, Etappe 1
- Modul `desoworks.fachinformatiker-systemintegration` vor dem Start in dieses Profil installiert
- Kein Debug-Port an diesem Fenster
- Fenster SECURITY GATE, BULKHEAD und HARD LOCK laufen weiter

Ein Klick in diesem Fenster ist nicht ausgeführt.

## Grenzen dieses Abschlusses

Kein Push, kein Merge, kein Release, keine Installation. Keine Änderung von `allow-same-origin`. Keine Community-Skripte. Keine StarNet-Rechte geändert. Bitdefender nicht angefasst. Kein stiller Fix der beiden neuen Befunde.
