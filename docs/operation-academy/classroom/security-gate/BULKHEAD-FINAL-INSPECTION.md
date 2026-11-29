# BULKHEAD – Final Inspection

Datum: 29.11.2026
Status: keine Sicherheitsfreigabe. Kein Push, kein Merge, kein Release, keine Installation.
Code-Stand: `cbd468d` auf `feature/classroom-learning-flow`
Worktree: `D:\Desoworks\Workspace\Academy-classroom-learning-flow`
Electron: 45.4.1, Chrome 156.0.8078.100
QA-Profil der Vorschau: `C:\Users\Denni\AppData\Local\DesoWorks-QA\Academy-CLASSROOM-BULKHEAD`

Dieser Bericht bewertet den Code-Commit `cbd468d`. Ein späterer Dokumentationscommit ändert den Fenstertitel, nicht die geprüfte Modulgrenze.

## Empfehlung

Keine Sicherheitsfreigabe. Interne Entwicklung und die lokale QA-Vorschau können weiterlaufen. Eine geschlossene Testversion und eine öffentliche Veröffentlichung sind damit nicht begründet.

ROBOCOP: Restrisiko mittel. Kein ausgeführter Fremdinhalt und keine Beacon-Treffer in den beobachteten Fällen. Die Rücksetzung der Frame-Adresse ist nachträglich und bei schneller Wiederholung unzuverlässig. Eine wiederhergestellte Adresse allein ist kein Nachweis. Details: Abschnitt ROBOCOP.

## Verifizierter Stand

| Prüfung | Beobachtung |
| --- | --- |
| Branch und Commit | `feature/classroom-learning-flow`, `cbd468d59817062c074b8303b7dd9dba18848313`, Arbeitsbaum vor dem Dokumentationscommit sauber |
| Vorschau | Fenstertitel `DesoWorks Academy – SECURITY GATE – cbd468d`, `--user-data-dir` nur `Academy-CLASSROOM-BULKHEAD` |
| Andere Instanzen | `SECURITY GATE – e64f7af` und `Meine Lernbereiche` (Identity-Worktree) liefen weiter |
| Produktiver Lernstand | `C:\Users\Denni\AppData\Roaming\DesoWorks\Academy\academy.sqlite`, 20480 Bytes, letzte Änderung 29.11.2026 11:21:41, danach unverändert |
| Security-Gate-Profil | `academy.sqlite` 20:03:08, unverändert |
| Debug-Ports | Die Wegwerfports 9477–9483 waren nach den Proben zu |

Die erste Bulkhead-Vorschau, Prozess 25780, hat auf Menüautomation reagiert. Der anschließende Aufruf hat dieses Fenster geschlossen. Nur diese Instanz wurde mit demselben QA-Profil neu gestartet. Das Profil wurde nicht gelöscht. Die anderen Academy-Fenster wurden nicht beendet.

Die Windows-Kennung bleibt `dev.desoworks.academy`. `ACADEMY_APP_USER_MODEL_ID` der Vorschau wird in `src/main.js` nicht für den Security-Gate-Titel übernommen. Wenn der Fokus springt, den Titel lesen.

## Tests

Zweimal auf dem sauberen Commit `cbd468d`:

`node --test tests/*.test.js`

- Erster Lauf: 291 bestanden, 0 fehlgeschlagen, 24905 ms
- Zweiter Lauf nach den Wegwerfproben: 291 bestanden, 0 fehlgeschlagen, 25697 ms

Darin enthalten: `tests/bulkhead-runtime.test.js`, drei Tests, darunter der Electron-Lauf mit und ohne CSP und der Neustart eines Renderer-Werts in einem Wegwerfprofil. Das ist kein Ersatz für die zusätzlichen Fälle unten.

## Laufzeitnachweise

Alle zusätzlichen Proben liefen headless in temporären Profilen unter `%TEMP%`, mit lokalem Testserver auf `127.0.0.1` und einem kurzlebigen Debug-Port. Das QA-Profil und die produktive Datenbank wurden dafür nicht verwendet. Kein stiller Fix.

### Was gehalten hat

- Gleicher Modulhost: `iframe.src` blieb auf `academy://desoworks.fachinformatiker-systemintegration/index.html?probe=final-inspection`.
- Einzelne Fremdadressen `https`, `data` mit Skript, `http`, Redirect und `srcdoc`: nach etwa einer Sekunde wieder die Moduladresse. Der lokale Beacon-Zähler blieb 0.
- Hauptframe-`fetch` auf den lokalen Server: 0 Treffer. Die App-CSP `connect-src 'self'` hat diese Anfrage nicht durchgelassen.
- 25 schnelle Fremdnavigationen: Prozess blieb am Leben, Hauptframe blieb `academy://app/`. Kein Beacon. Electron-Log: `ERR_BLOCKED_BY_CSP` für die lokalen Ziele. Kein Absturz, keine beobachtete Endlosschleife.
- Modulframe: `academyDesktop` ist `undefined`.
- Hauptframe: `academyDesktop.status()` und `storageSet` lieferten `ok: true`.
- Modul ohne `content.read` in `modules.sqlite` eines Wegwerfprofils: keine Modulframe-Adresse, die Ansicht blieb die Modulliste. Der Unit-Test `ohne content.read gibt es keinen Inhalt und keine Aufgabenprüfung` ist in beiden Suite-Läufen bestanden.
- `fromApp` lehnt im Unit-Test eine Moduladresse und einen App-Unterframe ab. Testname: `IPC nimmt nur den Hauptframe der App-Origin an`.

### Was nicht gehalten hat oder nicht bewiesen ist

- Nach 25 schnellen Zuweisungen blieb `iframe.src` fünf Sekunden auf `http://127.0.0.1:<port>/owned?n=24`. Die CSP hat den Dokumentstart blockiert. Die automatische Rücksetzung hat die Lernframe-Adresse nicht zurückgeholt. Eine einzelne Fremdnavigation wurde in derselben Probenreihe zurückgesetzt. Die Rücksetzung ist damit kein verlässlicher Schutz gegen Wiederholung.
- `blob:academy://app/...`: in einem Lauf mindestens 900 ms sichtbar, in einem zweiten Lauf nach 700 ms zurück. `parent.blobRan` wurde nicht gesetzt. Die Rücksetzung ist zeitlich nicht stabil. Eine Skriptausführung dieses Blob-Dokuments wurde nicht beobachtet, aber auch nicht für jedes Zeitfenster ausgeschlossen.
- Verschachtelte Frames und eine Selbstnavigation aus dem Modulframe sind nicht ausgeführt. `Page.getFrameTree` zeigte den Modulframe in dem dafür vorgesehenen Lauf nicht, obwohl die DOM-Adresse des Frames in einem anderen Lauf gesetzt war. Elternseitig gesetzte Navigation ist geprüft. Eine vom Modul selbst gesetzte Navigation nicht.
- Ein App-Unterframe auf `academy://app/home.html` lud in 2,5 s nicht. Deshalb gibt es keinen Electron-Laufzeitbeweis, dass `fromApp` einen privilegierten Aufruf aus einem Unterframe ablehnt. Die Bridge im Modulframe fehlt. Das ist ein anderer Nachweis als die Absenderprüfung.
- `content.read` ist am Manager und an der leeren Modulansicht gezeigt, nicht durch einen abgewiesenen IPC-Handler aus einem Modulframe.
- Kein gepackter Lauf. Die CSP-Header des Installers wurden nicht mit dem Quellstand verglichen.
- Die live Vorschau antwortet (`Responding=True`). Die UI-Automation sieht die Menüleiste, nicht die Lernfläche. Ein Klick auf Weiter in diesem Fenster ist nicht nachgewiesen. Die Wegwerfinstanz hat die Startadresse von Etappe 1 und die Modulframe-Adresse geladen.

Neue Befunde sind gemeldet und nicht korrigiert. `allow-same-origin` ist unverändert: `allow-scripts allow-forms allow-same-origin` in `src/renderer/module.js`.

## ROBOCOP

Keine Sicherheitsfreigabe. Restrisiko mittel, vorläufig.

Begründung aus den Beobachtungen: Die CSP verhindert in den geprüften Fällen den Dokumentstart, und die Beacon-Zähler bleiben 0. Die Adresse wird danach zurückgesetzt, nicht zuverlässig vorher abgebrochen. Bei Wiederholung bleibt die Fremdadresse stehen, obwohl der Inhalt nicht startet. `allow-same-origin` bleibt. Ein Inhalt, der in dieser Lücke liefe, wäre gegenüber der App-Origin getrennt, aber nicht so eng isoliert wie ohne dieses Token. Ein solcher Lauf wurde nicht beobachtet. Die Suite ist ein Funktionsnachweis, keine Freigabe.

Offen nach ROBOCOP, von Rick bestätigt soweit oben nicht nachgeholt: Hook-Ebene vor dem Laden, Selbstnavigation, verschachtelte Frames, Absenderablehnung zur Laufzeit, gepackter CSP-Vergleich, Bedienbarkeit nach dem Schnellfeuer.

## GLaDOS

Urteil eingeschränkt. Sie hat `node --test tests/bulkhead-runtime.test.js` nicht ausgeführt. StarNet hat den Shell-Aufruf mit `[user-control]` verweigert, weil er eine lokale native Laufzeit starten könnte. Dateizugriff auf den Worktree hatte sie. Electron-Automatisierung hat sie nicht geprüft. Ein Testergebnis von ihr gibt es nicht.

Die konkrete fehlende Voraussetzung ist ein freigegebener Konsolenzugriff aus ihrem eigenen Agentenlauf auf den regulären Testbefehl, plus das Recht, nur ihre eigenen Electron-Kindprozesse zu starten und zu beenden. Dateilesen ersetzt das nicht. Bitdefender wurde nicht angefasst. Eine pauschale Rechteerweiterung ist nicht erfolgt.

Rick hat die Suite in diesem Lauf selbst ausgeführt. Das bleibt Ricks Nachweis, nicht ihrer.

## Teststation

Keine Anschaffung und keine Änderung an diesem Rechner. Anforderungen von TERMINUS, für eine spätere Windows-Station:

- Hyper-V-fähige Windows-Edition, Hardwarevirtualisierung, genug RAM und SSD für Host, Gäste, Prüfpunkte und Artefakte. Dimensionierung nach gemessener Last.
- StarNet und später GalaxynetOS dürfen nicht vom Zurücksetzen einer Academy-Test-VM abhängen.
- Versioniertes, sauberes Gastabbild mit interaktiver Sitzung. Jeder Lauf: eigener Standardbenutzer oder frische VM, eigenes QA-Profil, synthetische Lernstände, lokale Testendpunkte, isoliertes Netz.
- Keine Produktivprofile, Zugangsdaten oder Signierschlüssel im Gast. Bitdefender bleibt aktiv. Kein pauschales Administratorkonto. Installer-Elevation getrennt vom Testkonto.
- GLaDOS muss aus ihrem eigenen Kontext den dokumentierten Testbefehl im richtigen Worktree ausführen, Exitcode und Testzahlen selbst lesen und nur ihre Electron-Prozesse beenden können.
- Protokoll: Commit, Lockfile, Node-, Electron- und Windows-Version, Profilpfad, Paket-Hash. Quelllauf und gepacktes Artefakt getrennt.
- Installermatrix: Neuinstallation, Update von einer definierten Vorversion mit synthetischem Lernstand, fehlgeschlagenes Update mit benutzbarer Ausgangsinstallation, Deinstallation.
- Am Paket: Herausgeberprüfung, CSP, reguläre Modulnavigation, Lernstanderhalt.
- Abnahme: zwei Läufe vom selben sauberen Prüfpunkt, ohne fremdes Profil oder Fenster.

Das sind Anforderungen, kein Nachweis und keine Freigabe.

## Entscheidungsvorlage D-1 bis D-4

Nicht entschieden. Nicht umgesetzt. TERMINUS hat die Vorlage geschrieben, ROBOCOP hat sie nicht als Freigabe gewertet.

### D-1 – allow-same-origin

Zustand: Sandbox `allow-scripts allow-forms allow-same-origin`. `academy://app` und `academy://modul` sind verschiedene Origins. Lernstände liegen im localStorage der Modul-Origin.

Empfehlung: Origin für bestehende private Module behalten, bis eine Speichermigration steht. Die Navigationsgrenze getrennt entscheiden. Eine zurückgesetzte Adresse ist weder Blockade noch bedienbare Lernfläche.

Risiko: Die Origins trennen Modul und App, nicht automatisch zwei Module derselben Origin. Die CSP hat den fremden Dokumentstart in den Proben verhindert. Die Adresse blieb bei Wiederholung stehen. Blob-Rücksetzung war zeitlich instabil. Gepackter CSP-Lauf fehlt.

Bestand: Behalten erhält den Zugriff auf vorhandene Stände. Eine opake Origin schneidet den Zugriff ohne Migration ab. Die Daten wären damit nicht gelöscht, aber nicht mehr lesbar.

Alternativen: gemeinsame Modul-Origin behalten; stabile Origin je Modul mit Migration; opake Origin plus enge Lernstandsschnittstelle.

Vor Veröffentlichung: intern mit synthetischen Ständen. Geschlossen nur bekannte Module und getrennte QA-Profile, Rückweg in ein nutzbares Modul prüfen. Öffentlich erst mit gepacktem Nachweis von CSP, Navigation, Wiederbedienbarkeit und Lernstanderhalt.

Später: je mehr reale Stände, desto teurer der Wechsel. Sicherung, Zuordnung, Prüfung nach dem Update.

### D-2 – Herkunft

Zustand: hosted-web nur `publisher.desoworks`, ID-Präfix `desoworks.`, Vertrauen `private`, bekannte Wurzeln. Der Installationsort belegt den Ersteller nicht.

Empfehlung: geschlossener Katalog über exakte Versionen und unabhängig freigegebene Hashes. Öffentliche Paketverteilung erst mit signiertem Manifest und festem Herausgeberschlüssel.

Risiko: Ein ausgetauschtes Paket kann denselben Pfad tragen. Ein Hash aus demselben ungeprüften Paket reicht nicht. Herkunft ersetzt keine inhaltliche Prüfung.

Bestand: Inhalte müssen für einen Hashkatalog nicht umgeschrieben werden. Unbekannte oder lokal veränderte Pakete wären nicht automatisch zugelassen.

Alternativen: nur mitgelieferte Module; authentisierter Hashkatalog; signierte Manifeste mit Schlüsselwechsel und Sperrung.

Vor Veröffentlichung: intern lokale Quellen nicht als Herkunftsbeleg ausweisen. Geschlossen exakte Testpakete gegen freigegebene Hashes. Öffentlich keinen separat installierbaren hosted-web-Weg ohne prüfbare Herkunft anbieten.

Später: unsignierte Bestände müssen nachträglich zugeordnet werden. Nicht zuordenbare Pakete brauchen eine Neuinstallation aus bekannter Quelle.

### D-3 – Skriptanzeige

Zustand: Recht `script` ist nicht gewährt. Die private hosted-web-Laufzeit führt mitgelieferte Skripte aus. Eine Installationsanzeige fehlt.

Empfehlung: die Skriptausführung dieses Modultyps vor der Installation benennen. Nicht das Recht `script` dafür gewähren und keine Sperre vortäuschen.

Risiko: Wer aus dem fehlenden Recht auf ein skriptfreies Modul schließt, entscheidet auf falscher Grundlage. Skript im Modulframe ist nicht die privilegierte Bridge.

Bestand: Eine Anzeige ändert interaktive Module nicht. Eine echte Sperre würde JavaScript-Übungen stilllegen. Phaser und der KI-Hilfslehrer bekommen dafür keine vorsorglichen Rechte.

Alternativen: Eigenschaft deklarieren; eigenes durchgesetztes Ausführungsrecht mit Manifestmigration; nur skriptfreie Module.

Vor Veröffentlichung: intern das tatsächliche Verhalten benennen. Geschlossen Tester vor der Installation informieren. Öffentlich Anzeige und Laufzeit zur Deckung bringen. Eine versprochene Sperre muss technisch greifen.

Später: eine Umdeutung von `script` kann Module sperren oder still mehr erlauben. Dann Manifestversion und erneute Nutzerentscheidung.

### D-4 – Installer-Signatur

Zustand: `signExecutable` ist false. Interne QA braucht kein Authenticode. Zertifikat und Kosten sind nicht entschieden.

Empfehlung: interne QA nicht auf ein Zertifikat warten lassen. Vor öffentlicher Windows-Verteilung Signierweg und Kosten durch den Commander festlegen und am ausgelieferten Installer, Programm und Update prüfen.

Risiko: ohne Signatur fehlt ein Herausgebernachweis für die Windows-Datei. Authenticode beweist weder Modulsicherheit noch eine warnungsfreie Installation. Es ersetzt D-2 nicht.

Bestand: Signieren ändert Module und Lernstände nicht von selbst. Der Upgradepfad von einer unsignierten Installation muss real geprüft werden.

Alternativen: unsignierte Builds nur in der QA; eigenes Zertifikat; verwalteter Signierdienst.

Vor Veröffentlichung: intern unsigniert vertretbar. Geschlossen begrenzter Kreis, authentisierter Bezug, separater Prüfhash, Bitdefender nicht umgehen. Öffentlich Signatur, Herausgeber und Zeitstempel am finalen Artefakt, plus Update von der Vorversion. Ohne gewählten Weg keine öffentliche Windows-Auslieferung.

Später: alte Downloads bleiben unsigniert. Der Übergang braucht einen eigenen Test- und Kommunikationsplan.

## Nicht in dieser Mission

Der Wiedereinstieg bei 100 Prozent Bearbeitung ist nicht implementiert. Volle Bearbeitung ist kein fachliches Bestehen. Community-Skripte sind nicht freigegeben.

## Abnahme durch den Commander

Offen bleiben die manuelle Sichtprüfung, D-1 bis D-4, die Sicherheitsfreigabe und jede Veröffentlichung.

Die Vorschau nach diesem Dokumentationscommit trägt den neuen Kurzhash im Titel und denselben Code-Stand der Modulgrenze. Nur das QA-Profil `Academy-CLASSROOM-BULKHEAD`.
