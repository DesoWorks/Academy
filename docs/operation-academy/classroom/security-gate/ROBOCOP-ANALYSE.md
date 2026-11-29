# Operation CLASSROOM – SECURITY GATE: Sicherheitsanalyse (ROBOCOP)

Projekt: DesoWorks Academy (IT-Ausbildung / Classroom)
Worktree: `D:\Desoworks\Workspace\Academy-classroom-learning-flow`
Branch: `feature/classroom-learning-flow`, Ausgangscommit `a5561b9` (laut Lead verifiziert, Arbeitsbaum sauber)
Art der Prüfung: rein lesende Quellcodeanalyse (fs_read, fs_search). Keine Shell, keine Laufzeitprüfung, keine Codeänderung, keine Exploit-Payloads.
Datum: 2026-11-29

**Dies ist keine Sicherheitsfreigabe.** Die Freigabe liegt beim Commander.

## 1. Kurzfassung

- Die Kernkonfiguration von Electron ist sauber: `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, `webSecurity: true` (`src/window.js` 69–78). `nodeIntegrationInSubFrames` ist nicht gesetzt, der Preload läuft daher nur im Hauptframe.
- Die iframe-Sandbox `allow-scripts allow-forms allow-same-origin` (`src/renderer/module.js` 127 und 167) hebt die Grenze zu `academy://app` **heute nicht auf**, weil Modul-Frames unter einem anderen Host laufen (`academy://<modul-id>`). Die Isolation ruht dort auf Origin-Trennung, CSP und dem fehlenden Preload im Subframe, nicht auf der Sandbox selbst. Fällt eine dieser Stützen weg, fällt die Grenze (RC-01).
- Die wichtigste offene Lücke: **Navigation von Subframes ist nirgends begrenzt** (RC-02). `will-navigate` in `window.js` 107–109 gilt für den Hauptframe, die Modul-CSP kennt keine Navigationssperre, ein Netzwerkfilter fehlt.
- Community-Module können heute **kein eigenes JavaScript** einbringen: Dateiendungen sind auf `.json .md .png .svg .txt` begrenzt, `hosted-web` ist an Herausgeber `publisher.desoworks`, ID-Präfix `desoworks.`, Vertrauen `private` und einen gebündelten Installationsordner gebunden. Der Befund „exploitable durch Community-Modul" trifft deshalb **nicht** zu. Die Grenze hält aber über Installationsort statt über Signatur (RC-03).
- `content.read` wird im Code nirgends geprüft (RC-04).
- Empfehlung zur Veröffentlichungsfähigkeit: **bedingt**, siehe Abschnitt 8.

## 2. Einstufung

Klassen: `exploitable` (jetzt ausnutzbar), `architectural` (Grenze hält heute, bricht unter benannter Bedingung), `future` (Anforderung, kein heutiger Defekt).
Schwere: critical, high, medium, low.
Ergebnis dieser Analyse: **0 Befunde der Klasse exploitable**, 0 critical. Das ist ein Ergebnis dieser Quellcodeprüfung, kein Beweis der Abwesenheit; es fehlt die Laufzeitprüfung (Abschnitt 7).

## 3. Befunde

### RC-01 – iframe-Sandbox mit allow-scripts und allow-same-origin: Grenze hängt allein an der Origin-Trennung
- Klasse / Schwere: architectural / high
- Komponente: iframe-Einbettung, Protokoll, Fensterkonfiguration
- Fundstelle: `src/renderer/module.js` 127 (Werkstatt) und 167 (Modul); `src/protocol.js` 195–203 (Hostname `app` gegen Modul-Hosts), 233 (Bridge nur für `app`); `src/preload.js` 5; `src/window.js` 69–78; `src/modules/spec.js` 8 (`ID_PATTERN` verlangt mindestens einen Punkt oder Bindestrich).
- Nachweis (Beschreibung): Der Modul-Frame lädt `academy://<modul-id>/<entry>`, das Elterndokument liegt unter `academy://app`. Beide sind eigene Origins (standard scheme, verschiedene Hosts). Damit kann das Modul die Sandbox des eigenen Frames nicht über das Elterndokument entfernen und nicht auf das DOM des Elternfensters zugreifen. `allow-same-origin` bedeutet hier nur, dass der Frame seine eigene Origin behält. Der Preload mit `window.academyDesktop` läuft nur im Hauptframe, der Bridge-Code wird nur für Host `app` eingefügt (`protocol.js` 203, 233). Modul-Seiten bekommen `injectHost`, nicht den Bridge. Die IPC-Prüfung `fromApp` verlangt `academy://app/` (`ipc.js` 7–10).
- Bestehende Kontrolle: Origin-Trennung per Hostname, MODULE_CSP mit `frame-src 'none'` (kein Einbetten weiterer Frames), App-CSP mit `frame-ancestors 'none'` (App-Seiten lassen sich nicht einrahmen), Modul-IDs ohne Punkt (also `app`, `werkstatt`) sind ungültig.
- Lücke: Die Sandbox liefert mit dieser Flag-Kombination praktisch keinen eigenen Schutz. Bricht eine Stütze, ist die Grenze offen: (a) `nodeIntegrationInSubFrames` oder ein Preload für Subframes wird aktiviert, (b) Bridge-Injektion wird auf Modul-Hosts ausgeweitet, (c) eine Modul-ID oder ein Host kann dem Wert `app` entsprechen, (d) Flags wie `allow-top-navigation` oder `allow-popups` kommen hinzu, (e) Module und App teilen künftig eine Origin. Kein Test sichert diese Annahmen laut meiner Sicht ab (nur durch Suche im Testordner nicht ausgeschlossen, nicht vollständig geprüft).
- Empfohlene Korrektur (bounded): Die Flags bleiben unverändert. Ergänzen: Regressionstests, die `nodeIntegrationInSubFrames` ausschließen, den Bridge ausschließlich für Host `app` fordern und die Frame-URL nur aus validierter Modul-ID bauen. `allow-same-origin` zu entfernen ist **nicht** bounded: Module verlören ihren eigenen `localStorage` (opaque Origin), siehe Entscheidungsvorlage D-1.
- boundedFix: true (nur Tests und Assertions) · needsCommanderDecision: false (für die Absicherung); die Entfernung von `allow-same-origin` siehe D-1.

### RC-02 – Navigation von Modul-Frames unbegrenzt, Datenabfluss über Navigation möglich
- Klasse / Schwere: architectural / high
- Komponente: Fenster-Navigationsschutz, Modul-CSP, Session
- Fundstelle: `src/window.js` 106–112 (`setWindowOpenHandler` deny, `will-navigate` nur Hauptframe, `will-attach-webview` deny), kein `will-frame-navigate`, kein `will-redirect`; `src/protocol-path.js` 37–49 (`MODULE_CSP` ohne Navigationsdirektive); `src/main.js` 43–44 (Berechtigungen abgelehnt, aber kein `webRequest`-Filter).
- Nachweis (Beschreibung): `connect-src 'self'`, `img-src 'self' data:`, `form-action 'self'`, `frame-src 'none'` sperren Abrufe, Bilder, Formulare und Rahmen nach außen. Eine **Navigation des eigenen Frames** (Skript, Link, Meta-Refresh) ist durch keine dieser Direktiven abgedeckt. Ein `will-navigate`-Handler für Subframes existiert nicht (im Code gesucht, kein Treffer). Damit kann ein Modul-Frame auf `https://…` oder auf `academy://<anderes-modul>/…` wechseln. Bei externer Adresse können Daten in der URL das Gerät verlassen, und fremde Seiten erscheinen im Rahmen der Academy (Täuschungsrisiko, etwa für Passwortabfragen). Ich habe das nicht zur Laufzeit ausgeführt, die Aussage folgt aus dem Code und ist als Laufzeitprüfung offen (Abschnitt 7).
- Bestehende Kontrolle: Modul-JavaScript kann heute nur aus gebündelten DesoWorks-Modulen kommen (RC-03). `frame-ancestors academy://app` verhindert, dass Modul-Seiten Hauptfenster werden. Eine Navigation auf `academy://app/…` im Frame scheitert an `frame-ancestors 'none'` der App-CSP.
- Lücke: Sobald nicht vertrauenswürdiger Inhalt im Modul-Frame Skript oder Markup einbringt (kompromittiertes gebündeltes Modul, Update-Paket, künftige Community-Laufzeit), gibt es einen offenen Abflusskanal.
- Empfohlene Korrektur (bounded): In `window.js` einen Handler für Subframe-Navigation (`will-frame-navigate`, in Electron 45 vorhanden, gegen Doku prüfen) ergänzen: Navigation nur erlauben, wenn der Zielhost dem Host des Frames entspricht (Navigation innerhalb des eigenen Moduls). Alles andere verwerfen. Zusätzlich `will-redirect` gleich behandeln und als zweite Schicht `session.webRequest.onBeforeRequest` mit Erlaubnis nur für `academy:` (und `devtools:` ungepackt). Keine neuen Rechte, kein Umbau, keine Inhaltsänderung. GLaDOS muss prüfen, dass interne Links der Module und externe Links (falls vorhanden) wie gewünscht reagieren.
- boundedFix: true · needsCommanderDecision: false

### RC-03 – Vertrauen für hosted-web beruht auf Installationsort, nicht auf Signatur
- Klasse / Schwere: architectural / medium
- Komponente: Modulinstallation, Modulupdate
- Fundstelle: `src/modules/spec.js` 116–144 (`validateRuntime`: Herausgeber `publisher.desoworks`, ID `desoworks.`, Vertrauen `private`); `src/modules/manager.js` 485–495 (`hostedWebRoots`-Prüfung), 365–378 (`verifyTrust`); `src/main.js` 72–75 (`hostedWebRoots` enthält `dataDir\updates\modules\verified`); `src/ipc.js` 513–551 (`academy:module-update-install`).
- Nachweis (Beschreibung): Ein Paket mit Skripten (`hosted-web`) wird nur installiert, wenn der Paketordner unter einem der Wurzelverzeichnisse liegt. Eines davon ist ein beschreibbarer Ordner im Benutzerprofil. Das Paket selbst ist unsigniert (`private`), Herausgeber und ID sind nur behauptete Strings. Wer in diesem Ordner Dateien ablegen kann und den Ordner über „Modulordner wählen" (`ipc.js` 254–290) auswählt, erfüllt die Ortsbedingung. Die Voraussetzung ist lokaler Schreibzugriff plus Nutzeraktion mit Bestätigungsdialog.
- Bestehende Kontrolle: Dateiendungen, Größen, Symlink-Verbot, Hash-Allowlist beim Ausliefern (`resolveHostedFile`, 639–659), Bestätigungsdialog mit Rechten und „Unsignierte Pakete bleiben ungeprüft", Herausgeber- und Vertrauensabgleich bei Ersetzung (508–518), Downgrade-Sperre, Sperre für gleiche Version mit anderem Inhalt.
- Lücke: Autorität liegt im Dateisystem. Ein lokaler Angreifer mit Benutzerrechten kann ohnehin Moduldateien und das Manifest in der SQLite-Datei verändern (außerhalb des Bedrohungsmodells „Community-Modul"), für ein Community-Modul gilt die Grenze nur, solange die Ortsregel unverändert bleibt.
- Empfohlene Korrektur: Ortsregel für den manuellen Dialog auf die gebündelten Ressourcen beschränken (den Ordner `updates\modules\verified` nur für den internen Updatepfad zulassen). Das ist bounded. Eine echte Signaturbindung von hosted-web an einen eingebetteten Schlüssel ändert die Vertrauensarchitektur und gehört in D-2.
- boundedFix: true (Teil Ortsregel) · needsCommanderDecision: true (Signaturbindung)

### RC-04 – content.read wird nicht durchgesetzt, progress.write nur im Hostpfad
- Klasse / Schwere: architectural / medium
- Komponente: Modulrechte
- Fundstelle: `src/modules/spec.js` 33–42 (Rechte gewährt); `src/modules/manager.js` 669 (einzige Prüfung `progress.write` in `progress()` beim Schreiben); `open()` 615–637, `check()` 678–690, `resolveHostedFile()` 639–659 ohne Rechteprüfung. Suche nach `content.read` im Quellordner `src`: nur `spec.js`; sonst nur in Skripten und Tests.
- Nachweis (Beschreibung): Ein Modul ohne `content.read` im Manifest kann geöffnet, ausgeliefert und geprüft werden. `progress.write` wird nur ausgewertet, wenn `check()` den Lernstand über den Hostpfad schreibt (dann scheitert die Prüfung mit `permission-denied`). Ein hosted-web-Modul braucht dieses Recht nicht, weil es im eigenen Frame den nativen `localStorage` seiner Origin nutzt: Der Bridge wird nur für `academy://app` eingefügt (`protocol.js` 203, 233), daher greift die Verbindung zu SQLite bei Modulen nicht. Für `tutor.context`, `notifications.show` und `media.read` habe ich in den gelesenen Dateien keine Durchsetzungsstelle gefunden (nicht vollständig geprüft).
- Bestehende Kontrolle: Rechte werden bei der Installation gegen Vertrauensstufe validiert (`validateManifest` 197–209), verbotene Rechte (`shell`, `filesystem`, `node`, `core-admin`, `native`, `process`) und nicht gewährte Rechte (`network`, `script`, `ide.workspace`) werden abgelehnt. Das Recht `script` ist nicht gewährt, trotzdem führt `hosted-web` JavaScript aus (siehe D-3). Die Rechteliste bildet die Laufzeit damit nicht ehrlich ab.
- Lücke: Zugesagte Rechte sind teils Deklaration ohne Durchsetzung. Das ist ein Vertrauensversprechen ohne Beleg.
- Empfohlene Korrektur (bounded): Prüfung `content.read` in `open()`, `check()` und `resolveHostedFile()` ergänzen, positive und negative Tests. Vorher prüfen, dass alle gebündelten Manifeste das Recht deklarieren, sonst brechen sie. Keine neuen Rechte. Die Darstellung des Rechtemodells für Skripte gehört in D-3.
- boundedFix: true · needsCommanderDecision: false

### RC-05 – IPC-Absenderprüfung nur per URL-Präfix, volle Admin-API in jedem Frame unter academy://app
- Klasse / Schwere: architectural / medium
- Komponente: IPC, Preload
- Fundstelle: `src/ipc.js` 7–10 (`fromApp`: `senderFrame.url` beginnt mit `academy://app/`); `src/preload.js` 5–100 (u. a. `storageClear`, `restore`, `installUpdate`, `moduleInstall`, `importBundle`); `src/main.js` 147–151 (`onInstall` startet über `spawn` einen Prozess).
- Nachweis (Beschreibung): Jeder Handler prüft nur die URL des sendenden Frames. Er prüft nicht, ob der Absender das Hauptfenster-WebContents und der Hauptframe (`senderFrame` ohne Elternframe) ist. Alle Handler mit Seiteneffekt hängen an dieser einen Prüfung. Heute läuft der Preload nur im Hauptframe (RC-01), und die App-CSP verbietet Inline-Skripte (`script-src 'self'`, `protocol-path.js` 23–35). Eine Skriptausführung auf einer App-Seite gäbe volle Kontrolle über Lernstände, Import, Wiederherstellung, Modulinstallation und Update-Installation (jeweils mit Bestätigungsdialog des Hauptprozesses bei Import, Restore, Modulinstallation, aber nicht bei `storage-clear` und `storage-set`).
- Bestehende Kontrolle: URL-Präfix mit abschließendem Schrägstrich (kein Host-Trick mit `app.evil`), Bestätigungsdialoge im Hauptprozess, Eingaben werden im Preload mit `String()` normalisiert, `senderFrame` fehlt nach Navigation und wird dann abgelehnt.
- Lücke: Keine zweite Schicht. Zusätzlich fehlt im gelesenen Code eine Größen- oder Schlüsselbegrenzung für `storage-set` (`database.js` nicht gelesen, nicht geprüft).
- Empfohlene Korrektur (bounded): `fromApp` um zwei Bedingungen erweitern: Absender ist das erwartete Fenster (`event.sender` gegen das gemerkte WebContents) und `senderFrame` ist dessen Hauptframe. `storage-clear` zusätzlich mit Bestätigungsdialog im Hauptprozess absichern (bounded, keine neuen Rechte; Verhalten ändert sich sichtbar, Abstimmung mit GLaDOS und Rick).
- boundedFix: true · needsCommanderDecision: false

### RC-06 – Produktions- und Entwicklungsreste im gepackten Build
- Klasse / Schwere: architectural / low
- Komponente: Build, Start, Umgebungsvariablen
- Fundstelle: `package.json` 27–33 (`files: src/**/*`), 34–47 (`extraResources` gesamter Ordner `modules`); `src/main.js` 24–25 (`ACADEMY_ALLOW_PARALLEL`), 32 (`ACADEMY_APP_USER_MODEL_ID`, per Regex begrenzt), 154 und 158 (Labor und Smoke nur `!app.isPackaged`); `src/window.js` 65–66, 82–83, 123–124 (`ACADEMY_HEADLESS`, `ACADEMY_WINDOW_TITLE`, `ACADEMY_WINDOW_X/Y`, `ACADEMY_START_URL` auch gepackt, Start-URL per Regex auf `academy://app/` begrenzt); `src/preload.js` 96–99 (`ACADEMY_DEV_STAND`, Regex begrenzt); `src/renderer/ide.html`, `ki.html`, `src/lab-run.js`, `src/modules/ide.js`, `tutor.js` liegen unter `src/**` und werden mitgepackt.
- Nachweis (Beschreibung): Bestätigt ausgeschlossen im gepackten Build: Werkstatt (`protocol.js` 143, `main.js` 121 und 146, `internal/` nicht in `files`), Labor und Smoke-Test (`main.js` 154, 158), Updatefeed-Umgebung (`main.js` 86 mit `isPackaged`), Kanal aus Umgebung (`main.js` 46). Menüeinträge IDE und KI sind deaktiviert (`window.js` 44–45). Nicht ausgeschlossen: IDE- und KI-Seiten samt Code im Paket (Erreichbarkeit nicht geprüft), mehrere `ACADEMY_*`-Variablen werden auch gepackt gelesen, DevTools sind nicht per `devTools: false` gesperrt (ein Tastenkürzel oder Kontextmenüeintrag dafür habe ich nicht gefunden).
- Bestehende Kontrolle: siehe oben, jeweils Regex- oder Gating-Schutz.
- Lücke: Unnötige Angriffsfläche und Konfigurationseinfluss durch Umgebungsvariablen. Voraussetzung ist lokaler Einfluss auf die Prozessumgebung, daher nur niedrig.
- Empfohlene Korrektur (bounded): In gepackten Builds `ACADEMY_*`-Variablen außer dem Nötigen ignorieren, `devTools: false` bei `app.isPackaged`, nicht benötigte Dateien (`ide.html`, `ki.html`, `lab-run.js`) per `files`-Ausschluss aus dem Paket nehmen, den Ordner `modules` auf auszuliefernde Module prüfen (Inhalt nicht gelesen, offen).
- boundedFix: true · needsCommanderDecision: false

### RC-07 – Unsicheres Verhalten bei fehlerhaftem Host-Namen im Protokoll-Handler
- Klasse / Schwere: architectural / low
- Komponente: Protokoll `academy:`
- Fundstelle: `src/protocol.js` 171–177 (`decodeURIComponent(url.hostname)` ohne try/catch), 142–153 (`serveWorkshop` fängt Fehler, `serveModule` nicht); `src/protocol-path.js` 51–75 (`resolveAcademyPath` löst keine Symlinks auf).
- Nachweis (Beschreibung): Eine ungültige Prozentkodierung im Host führt in `serveModule` zu einer unbehandelten Ausnahme im Protokoll-Handler. Folge: die einzelne Anfrage schlägt fehl (Stabilität, kein Datenzugriff). Pfadsicherheit selbst ist sauber: Der Pfad wird gegen eine Allowlist aus `payloadHashes` geprüft (`manager.js` 646–657), `..`, Rückwärtsstriche und NUL werden abgelehnt, prozentkodierte Pfade treffen keinen Hash-Eintrag und liefern 404.
- Bestehende Kontrolle: Hash-Allowlist, Integritätsprüfung bei jedem Ausliefern mit Fehlerzustand `faulted` bei Abweichung (654–656), Symlink-Verbot bei der Installation (`manager.js` 90, 140).
- Lücke: Fehlerbehandlung fehlt; `resolveAcademyPath` prüft Symlinks nicht (nur relevant, wenn jemand im Installationsordner schreiben kann, dann ohnehin Vollzugriff).
- Empfohlene Korrektur (bounded): `decodeURIComponent` in try/catch mit 400 als Antwort kapseln.
- boundedFix: true · needsCommanderDecision: false

### RC-08 – Unbestätigter Verdacht: Modulupdate-Zielpfad aus dem Updatedatensatz
- Klasse / Schwere: architectural / medium (Verdacht, nicht bestätigt)
- Komponente: Modulupdate
- Fundstelle: `src/ipc.js` 529–543 (`dest = path.join(dataDir, "updates", "modules", "verified", prepared.id, prepared.version)`, danach `fs.rmSync(dest, { recursive: true, force: true })` vor der Validierung der Manifestfelder); 525 und 538 (Hash wird gelesen, danach extrahiert dieselbe Datei: kleines Zeitfenster).
- Nachweis (Beschreibung): Der Zielpfad und die Löschung beruhen auf `prepared.id` und `prepared.version` aus `updates.status().preparedModule`. Ob `updates/service.js` und `updates/module-manifest.js` diese Felder vor dem Eintrag gegen `ID_PATTERN` und `isSafeVersion` prüfen, habe ich **nicht gelesen**. Ohne diese Prüfung wäre ein Pfadsprung beim rekursiven Löschen denkbar. Ich behaupte das nicht, ich benenne die offene Stelle.
- Bestehende Kontrolle: Updatemanifest ist laut Dateinamen signiert (`manifest-sign.js`, `update-public-key.pem`), nicht geprüft.
- Empfohlene Korrektur (bounded): Vor jedem Pfadaufbau `prepared.id` und `prepared.version` gegen die vorhandenen Muster prüfen und den aufgelösten Zielpfad gegen die Wurzel `updates/modules/verified` begrenzen. Danach unabhängige Nachprüfung durch mich.
- boundedFix: true · needsCommanderDecision: false

### RC-09 – Signaturen von Community-Paketen belegen nur Integrität, nicht Herkunft
- Klasse / Schwere: architectural / low
- Komponente: Vertrauensmodell der Module
- Fundstelle: `src/modules/manager.js` 365–378; `src/main.js` 68–76 (`createModuleManager` ohne `trustedKeys`); `src/modules/manager.js` 296 (`signature: "present"`).
- Nachweis (Beschreibung): Für `official` und `reviewed` muss der Schlüssel in `trustedKeys` stehen. Da `main.js` keine Schlüssel übergibt, ist die Liste leer, solche Pakete werden immer abgelehnt (sicher, aber heute nicht nutzbar). Für `private` und `community` wird eine mitgelieferte Signatur gegen den im Manifest eingebetteten Schlüssel geprüft: das bestätigt nur, dass das Paket zu seinem eigenen Schlüssel passt. Die Anzeige `signature: present` kann als Vertrauenszeichen gelesen werden.
- Lücke: Kein Herkunftsnachweis für Community-Pakete, Anzeige kann täuschen.
- Empfohlene Korrektur: Anzeige so ändern, dass „Signatur vorhanden, Herausgeber unbestätigt" erscheint (bounded, reiner Text). Echte Schlüsselverankerung ist künftige Anforderung, siehe F-1.
- boundedFix: true (Anzeige) · needsCommanderDecision: false

### RC-10 – Installer ohne Authenticode-Signatur
- Klasse / Schwere: future / medium
- Komponente: Installation, Auslieferung
- Fundstelle: `package.json` 54 (`"signExecutable": false`).
- Nachweis (Beschreibung): Die Windows-Datei wird nicht signiert. Folge für die Auslieferung: Windows warnt, die Herkunft des Installers ist nicht prüfbar. Für die Update-Selbstinstallation (`spawn` in `main.js` 148) ist die Vertrauenskette entscheidend, deren Prüfung in `updates/signature.js` ich nicht gelesen habe.
- Empfohlene Korrektur: Vor einer Veröffentlichung Code-Signing festlegen. Das ist eine Entscheidung (Zertifikat, Kosten), keine technische Kleinkorrektur.
- boundedFix: false · needsCommanderDecision: true

### RC-11 – Zusätzliche Härtung der Inhalts-Sicherheitsrichtlinie
- Klasse / Schwere: architectural / low
- Komponente: CSP
- Fundstelle: `src/protocol-path.js` 23–35 (`CSP`), 37–49 (`MODULE_CSP`).
- Nachweis (Beschreibung): Skripte nur `'self'`, Verbindungen `'self'`, Objekte `'none'`, `base-uri 'none'`, Formulare `'none'` (App) bzw. `'self'` (Modul), Rahmenvorfahren begrenzt. Gaps: `style-src 'unsafe-inline'` in beiden Richtlinien (CSS-Injektion möglich, keine Skriptausführung), Modul-CSP erlaubt `data:`-Bilder, keine Navigationsdirektive (siehe RC-02). Die Richtlinie wird auch für Hostdateien `__academy/*` unter jedem Modulhost mitgegeben (harmlos).
- Empfohlene Korrektur: `unsafe-inline` nur entfernen, wenn alle Inline-Styles in Dateien ausgelagert sind. Das berührt Darstellung und Module, daher nicht bounded.
- boundedFix: false · needsCommanderDecision: false

## 4. Geprüft und nicht beanstandet (bestätigt aus dem Code)

- Electron-Webeinstellungen (`window.js` 69–78): Context Isolation an, Node Integration aus, Sandbox an, Web Security an, experimentelle Funktionen aus, Drag-Navigation aus. `will-attach-webview` und `setWindowOpenHandler` sperren Fremdfenster. Berechtigungsanfragen der Seite werden abgelehnt (`main.js` 43–44).
- Zugriff auf fremde Module und Lernstände: Jedes Modul hat eine eigene Origin und damit eigenen Browserspeicher. Es gibt keinen Bridge im Modulframe, `connect-src 'self'` verhindert Lesen von `academy://app` und anderer Module per Abruf, `frame-src 'none'` verhindert Verschachtelung. Hostseitige Lernstände (`module_kv`) sind nur über IPC aus `academy://app` lesbar.
- Lokale Dateien und Betriebssystem: Keine Node-Rechte im Renderer, keine Rechte `filesystem`, `shell`, `node`, `native`, `process` (spec.js 44 verbietet sie). Dateidialoge laufen nur im Hauptprozess mit Nutzerauswahl.
- Pfadmanipulation: `resolveAcademyPath` (Traversal), `assertRelativeFile`, `assertPayloadPath`, Symlink- und Größenprüfung, Hash-Allowlist beim Ausliefern. Modulpakete mit Skripten sind für Community-Pakete nicht zulässig (`spec.js` 11, 125–130).
- Manipulierte Pakete: Manifestgröße, Dateizahl, Gesamtgröße, Prüfsummen, Duplikate, Herausgeberwechsel, Vertrauensänderung, Downgrade, gleiche Version mit anderem Inhalt werden abgelehnt (`manager.js` 63–158, 508–535).
- XSS: Lerninhalte werden mit `sanitizeCourse` entschärft und im Host nur mit `textContent` gerendert (`module.js` 36–59, 185–258; Test `modules.test.js` 356 prüft das Fehlen von `innerHTML`). Die Treffer `innerHTML` in `modules/it-systemintegration/web/js` habe ich geprüft: `ipv4-rechner.js` 64 verwendet `coloredBinary`, aufgebaut aus Bit-Zeichenketten der berechneten Oktette und festen Tags (Zeilen 45–48), `lf3-abnahme.js` 142 und `lernziel-reset.js` 24 verwenden feste Vorlagen ohne Nutzereingabe. Kein XSS-Befund. Freitext wird dort nicht per `innerHTML` ausgegeben (für die übrigen Dateien nicht vollständig geprüft, siehe Grenzen). Selbst bei einer Markup-Injektion blockiert `script-src 'self'` Inline-Skripte.
- Externe Netzwerke: `connect-src 'self'`, `form-action`, `img-src` sperren Abrufe. Das Modulrecht `network` ist nicht gewährt. Ausnahme: Navigation (RC-02) und Update-Netzverkehr des Hauptprozesses (pinned Repository, nicht geprüft).
- Abhängigkeiten: `package.json` listet nur `devDependencies` (`electron` 45.4.1 exakt, `electron-builder` 26.18.0 exakt), keine `dependencies`. Das Ergebnis von `npm audit --omit=dev` (0 Schwachstellen) stammt aus dem Lead-Kontext vom 2026-11-29; ich habe es nicht selbst ausgeführt und die Lockdatei nicht gelesen. Ob Electron 45.4.1 dem aktuellen Patchstand entspricht, habe ich nicht geprüft. Keine CVE genannt, keine erfunden.

## 5. Zukünftige Anforderungen (kein heutiger Defekt)

- F-1 Herkunftsnachweis für Community-Module: eingebetteter, vom Herausgeber unabhängiger Vertrauensanker (Schlüsselliste im Core), widerrufbar, getrennt von der Selbstsignatur. Voraussetzung vor jedem öffentlichen Katalog. Schwere bei Einführung ohne Anker: high.
- F-2 Community-Module mit Skripten: nur mit eigener Laufzeit ohne `allow-same-origin` (opaque Origin), getrenntem Speicher, hostseitig durchgesetzter Rechteprüfung für jede Aktion und Nachrichtenkanal mit Absender- und Schemaprüfung. Bis dahin bleiben Community-Pakete reine Inhaltspakete.
- F-3 Phaser-Labore und KI-Hilfslehrer: Beide dürfen keine vorsorglich höheren Rechte erhalten. Der KI-Hilfslehrer läuft hostseitig, Modulinhalte gehen nur über ein eigenes, begrenztes Recht (`tutor.context`) und ohne direkten Netzzugriff des Moduls. Netzwerkzugriff bleibt gesperrt, solange kein Commander-Beschluss vorliegt.
- F-4 Neue Rechte (`media.read`, `notifications.show`, `tutor.context`) brauchen Durchsetzungsstellen vor ihrer ersten echten Nutzung (siehe RC-04).
- F-5 Fortschrittsabhängiger Wiedereinstieg: bereits dokumentiert in `WIEDEREINSTIEG-ANFORDERUNG.md`, nicht angefasst, nicht implementiert. Sicherheitsbezug nur: vollständige Bearbeitung ist kein fachliches Bestehen, daher darf eine Anzeige oder Freischaltung nicht aus manipulierbaren Browserdaten eines Moduls abgeleitet werden.

## 6. Bounded Fixes (keine neuen Rechte, kein Architekturumbau, keine Inhaltsänderung)

1. RC-02: Subframe-Navigation und Weiterleitungen in `window.js` auf den eigenen Modulhost begrenzen, zweite Schicht per `webRequest`.
2. RC-04: Prüfung `content.read` in `open()`, `check()`, `resolveHostedFile()`; vorher alle gebündelten Manifeste prüfen.
3. RC-05: `fromApp` um Absender-Fenster und Hauptframe erweitern; `storage-clear` im Hauptprozess bestätigen lassen.
4. RC-01: Regressionstests für die Grenzannahmen (kein `nodeIntegrationInSubFrames`, Bridge nur für `app`, Frame-URL nur aus validierter ID).
5. RC-03: Ortsregel für den manuellen Installationsdialog auf gebündelte Ressourcen begrenzen.
6. RC-06: `ACADEMY_*`-Variablen im gepackten Build ignorieren, `devTools: false`, unnötige Dateien aus dem Paket nehmen.
7. RC-07: `decodeURIComponent` im Protokoll-Handler kapseln.
8. RC-08: Pfadbestandteile des Modulupdates validieren, nach Lesen von `updates/service.js` und `module-manifest.js`.
9. RC-09: Anzeigetext der Signatur klarstellen.

Reihenfolge nach Wirkung: RC-02, RC-05, RC-04, RC-08, RC-03, RC-06, RC-01-Tests, RC-07, RC-09.

## 7. Offene Prüfungen und Grenzen

- Keine Laufzeitprüfung. RC-02 (Navigation des Frames nach außen und auf andere Modulhosts) und RC-01 (Origin-Trennung) müssen GLaDOS oder ich in einer isolierten Vorschau mit neuem Profil nachweisen, ohne laufende Academy-Fenster zu beenden. Ein Quellcodebefund ersetzt das nicht.
- Nicht gelesen: `src/store/database.js` (Schlüssel- und Größenbegrenzung, Importvalidierung), `src/updates/*` (Signaturkette, Zip-Entpacker, `installPlan`), `src/config.js` (`contentRootFrom`), `src/modules/registry.js`, `src/modules/signature.js`, `src/modules/catalog.js`, `src/renderer/ide.html`, `ki.html`, `src/modules/ide.js`, `tutor.js`, die Lockdatei, sowie die Modulquellen außer drei Fundstellen. Aussagen zu diesen Teilen sind ausdrücklich offen.
- Inhalt des Ordners `modules/` (alles wird als `academy-modules` ausgeliefert) nicht vollständig geprüft; mögliche Entwicklungs- oder Testmodule im Paket unbekannt.
- Keine Prüfung gespeicherter Lernstände und Freitexte in Moduldaten außerhalb der drei untersuchten `innerHTML`-Stellen.
- Die Aussage, dass Subframes keinen Preload erhalten, folgt aus dem Fehlen von `nodeIntegrationInSubFrames` und dem dokumentierten Electron-Verhalten, nicht aus einem Laufzeitnachweis.
- Historische Berichte wurden nicht als Grundlage verwendet.

## 8. Empfehlung zur Veröffentlichungsfähigkeit

**Bedingt.** Das gilt nur für den heutigen Umfang: ausschließlich gebündelte, von DesoWorks gelieferte Module, Community-Pakete nur als Inhaltspakete ohne Skripte. Bedingungen vor einer Freigabeentscheidung durch den Commander:

1. RC-02 behoben und per Laufzeitprüfung bestätigt.
2. RC-05 und RC-04 behoben und getestet.
3. RC-08 nach Lesen der Updatedateien entkräftet oder behoben.
4. Vollständige Testsuite plus positive und negative Sicherheitstests grün, Modulstart, Learning Flow, Abschlussansicht, Lernstand und Theme-Übernahme durch GLaDOS bestätigt.
5. Entscheidungen D-1 bis D-4 durch den Commander getroffen oder ausdrücklich zurückgestellt.

**Nicht freigegeben** für Community-Module mit eigenem Skript und für einen öffentlichen Modulkatalog (F-1, F-2).

Restrisiko: Die Grenze zwischen Modulen und App beruht auf Origin-Trennung und CSP, nicht auf der iframe-Sandbox. Navigation und Rechtedurchsetzung sind heute lückenhaft. Der Schutz gegen lokale Angreifer mit Benutzerrechten ist nicht Ziel dieses Modells. Installer ohne Signatur bleibt ein Auslieferungsrisiko.

## 9. Entscheidungsvorlagen für den Commander

- D-1 `allow-same-origin` entfernen? Wirkung: Modul-JavaScript läuft in einer opaken Origin, nativer `localStorage` der Module bricht, Lernstände hosted-web-Module müssten über einen hostseitigen Kanal laufen. Das ist ein Architekturumbau. Empfehlung: nicht jetzt, erst mit F-2. Heute genügen RC-01-Tests und RC-02.
- D-2 Soll hosted-web künftig an eine Signatur mit im Core verankertem Schlüssel statt an Installationsort gebunden werden? Das ändert das Vertrauensmodell. Empfehlung: ja, vor Community-Katalog.
- D-3 Rechtemodell ehrlich machen: Das Recht `script` ist nicht gewährt, `hosted-web` führt aber Skripte aus. Entweder eine eigene, benannte Berechtigung nur für gebündelte Module einführen oder die Anzeige im Installationsdialog anpassen. Keine Erweiterung für Dritte.
- D-4 Code-Signing des Windows-Installers (RC-10): Zertifikat und Kosten.

Keine vorsorglichen Rechte für Phaser oder KI: In keiner Korrektur dieses Berichts vorgesehen.
