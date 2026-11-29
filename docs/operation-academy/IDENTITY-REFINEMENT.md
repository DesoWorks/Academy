# Operation IDENTITY – Refinement

Stand: 26.11.2026. Branch `feature/operation-identity-visual`. Kein Push, kein Merge, keine Veröffentlichung. Phase C bleibt geschlossen.

## Urteil

**BEDINGTES GO** für die persönliche Sichtprüfung. Die Shell bleibt die angenommene Fassung. Die Werkstatt bekommt Schrift, Fläche, Theme und farbige Fragenzustände aus den gemeinsamen Komponenten. Das ist keine visuelle Abnahme und keine WCAG-Freigabe.

## Git

- Ausgangscommit der Mission: `83e636b`.
- Angenommene Shell lokal gesichert, nicht verworfen: `5468a5c` *Keep the accepted Identity shell before the workshop refinement.*
- Das Korrekturpaket liegt uncommitted auf diesem Commit.
- Geändert: `src/protocol.js`, `src/renderer/bridge.js`, `src/renderer/design-tokens.css`, `src/renderer/learn/learn.css`, `src/renderer/learn/render.js`, `src/renderer/module.js`, `src/renderer/shell.css`, `internal/referenzwerkstatt/werkstatt.js`, `tests/identity-foundation.test.js`.
- Berichte: `docs/operation-academy/identity/IDENTITY-REFINEMENT-QA.md`, `docs/operation-academy/identity/IDENTITY-REFINEMENT-SICHERHEIT.md`.

## Ursache

Die Werkstattseiten laden `design-tokens.css` und `learn.css`, nicht `host.css`. `host.css` ist das Blatt, das Schrift, Textfarbe und Hintergrund setzt. Ohne es bleibt die Browser-Standardschrift, der Text schwarz, der Dokumenthintergrund durchsichtig. Der dunkle Shell-Rahmen scheint durch. Das ist die schwarze Schrift auf schwarzem Grund.

Die Theme-Parameter kommen nur in der Adresse der ersten Seite an. Die Werkstattnavigation hat auf `einfach.html` ohne Query verlinkt. `themeFromUrl` fällt dann auf `hell`. Die Fragenflächen werden hell, während die Shell dunkel bleibt.

Die Fragenregel hat nur den Rahmen gefärbt, nicht die Fläche. `show()` hat das Gesamturteil ein zweites Mal unter die Statuszeile geschrieben. `fieldName` ist auf die technische ID zurückgefallen. Der Umschalter „Lernbereich wechseln“ blieb in der Werkstatt leer, weil `fillSwitcher` dort nicht läuft.

Kein Sicherheitsmechanismus wurde dafür gelockert.

## Änderung

- `serveWorkshop` hängt `/__academy/host.css` an, wenn der Link fehlt. Kein Bridge-Skript.
- Werkstattlinks behalten `location.search`. Theme, Akzent, Schriftgröße, Zeilenabstand und Schriftart bleiben auf allen zwölf Seiten.
- Die gesamte `.dw-question` trägt je Zustand Hintergrund, Text, gestrichelten oder durchgezogenen Rahmen, Symbol und Statustext. Tokens: `--dw-grade-*` in Hell, Dunkel und Kontrast. Unabhängig von der Akzentfarbe.
- Nicht beantwortet: grau. Beantwortet und nach Prüfung geändert: blau, ohne Fachfarbe. Richtig: grün. Falsch: rot. Teilweise: amber. Kontrast zusätzlich über Fläche, Strich und Symbol, nicht nur über Farbe.
- Die Statuszeile ist die einzige Gesamtbewertung. Darunter nur Teilerklärungen und der fachliche Hinweis.
- Sichtbare Namen: Auswahl, Antwort, Zahl, IP-Adresse, Zuordnung. Technische IDs werden nicht ausgegeben.
- Gespeicherte Antworten werden wieder in die Felder geschrieben. Der Speicher bleibt `intern.referenzwerkstatt.learn.v1` auf `academy://werkstatt`.
- Der leere Lernbereich-Umschalter ist in der Werkstatt versteckt und bei einem echten Modul wieder da.
- Eingeklappte Navigation: Status als Kurzform plus Tooltip, kein Zeilenumbruch. Aktive Navigationsfläche mischt die gewählte Akzentfarbe. Kontrast bleibt schwarz auf weiß und ignoriert den Akzent.
- Inhaltsbreite der Werkstatt: höchstens 72 rem, Lesetext 70 Zeichen. Tabellen, Infobox und Navigation sind formatiert.

Fachregeln in `machine.js` sind nicht geändert. Theme-Vertrag bleibt `1`.

## Prüfung

`npm test` (`node --test tests/*.test.js`): 200 bestanden, 0 fehlgeschlagen. Danach nur die Beschriftung nachgezogen. `node --test tests/identity-foundation.test.js`: 9 bestanden, 0 fehlgeschlagen.

Eine lokale Probe hat die dunklen Fragenflächen gerendert: graue, blaue, grüne, rote und amber Fläche, helle Schrift, keine Serifen, kein Standardblau beim Link. Das ist kein Electron-Klick und keine Prüfung von Hell, Kontrast oder Steel Blue im Fenster.

Die zwölf Werkstattseiten, Tastatur, Neustart und die Shell-Seiten Katalog, Einstellungen, Daten und Datensicherung sind in Electron nicht durchgeklickt.

## Crew

- TERMINUS: in diesem Paket kein eigener Bericht. Die Ursache steht oben und ist am Quelltext belegt.
- JARVIS: hat dieses Korrekturpaket nicht gebaut. Die Umsetzung liegt bei Rick, damit nicht zwei Schreiber dieselben Dateien anfassen.
- GLADOS: **EINGESCHRÄNKT**, nicht geklickt, keine WCAG-Freigabe. Bericht `docs/operation-academy/identity/IDENTITY-REFINEMENT-QA.md`. Zwei Codebefunde zur Beschriftung sind danach im Renderer geschlossen. Das ändert ihr Urteil nicht.
- ROBOCOP: keine Beanstandung im Diff, kein Produktzeichen. Sandbox, CSP, Referrer und Paketpfad unverändert. Fortschritts-iframe bleibt offen. Bericht `docs/operation-academy/identity/IDENTITY-REFINEMENT-SICHERHEIT.md`.

## Vorschau

Electron läuft mit dem bestehenden QA-Profil. PID der Prozessgruppe ab `34824`. Kein neues Profil. Das produktive Profil wurde nicht beschrieben.

```powershell
$env:ACADEMY_DATA_DIR = 'D:\Desoworks\01_Kurzzeitgedaechtnis\Crew\Commander\academy-qa'
& 'D:\Desoworks\Workspace\Academy\node_modules\electron\dist\electron.exe' 'D:\Desoworks\Workspace\Academy'
```

Werkstatt: in der Entwicklungsumgebung unter Meine Lernbereiche, Adresse `academy://app/module.html#werkstatt`. Wenn das Fenster schon offen war, einmal neu laden.

## Offen

- Persönliche Sichtprüfung durch den Commander.
- Hell, Kontrast, Steel Blue und mindestens eine weitere Akzentfarbe im echten Fenster.
- Ein- und ausgeklappte Navigation, schmales Fenster.
- Zwölf Seiten, Prüfung, Änderung nach der Bewertung, Zurücksetzen, Neustart im selben QA-Profil.
- Fortschritts-iframe nicht lokalisiert und nicht behoben.
- Phase C geschlossen. Kein Push, kein Merge.


## REFINEMENT FINAL – 29.11.2026

Die angenommene Shell bleibt. Phase C bleibt zu. Kein Push, kein Merge, keine Veröffentlichung.

### A – Darstellung

Ursache: Farbmodus, Akzent und Lesen lagen in einem Entwurf. Gespeichert wurde erst mit „Darstellung speichern“. Verwerfen stellte den alten Stand her.

Jetzt schreibt jede Änderung sofort `academy.theme`, `academy.accent` und `academy.reading`. Die beiden Knöpfe sind weg. „Darstellung auf Standard zurücksetzen“ setzt Hell, DesoWorks Standard, 100 Prozent, normalen Zeilenabstand und Standardschrift. Ein Speicherfehler nennt den betroffenen Teil. Gelingt das Zurückschreiben nicht, sagt die Oberfläche das, statt einen gültigen alten Stand zu behaupten. Lernschlüssel werden nicht geschrieben.

Ein geöffneter Lernbereich übernimmt die Wahl beim nächsten Öffnen über die vorhandene Query. Ein neuer Nachrichtenkanal wurde nicht gebaut. Das ist die Grenze, kein stiller Erfolg.

Nachweis am bestehenden QA-Profil `D:\Desoworks\01_Kurzzeitgedaechtnis\Crew\Commander\academy-qa`: Probe Kontrast / Steel Blue / 150 / weit / Segoe geschrieben, Electron kopflos gestartet und beendet, Probe noch vorhanden, die übrigen Schlüssel `academy.lastArea` und `academy.navCollapsed` unverändert. Danach der vorherige Stand zurückgeschrieben: Dunkel, Steel Blue, 100 / weit / Comic. `modules.sqlite` wurde von dieser Probe nicht beschrieben.

### B – Schaltflächen

Nicht verfügbare Aktionen bleiben sichtbar und tragen `disabled`. Gestrichelter Rahmen, gedämpfter Text, `not-allowed`. Der Grund steht im zugänglichen Namen. Dokumentiert in `docs/operation-academy/IDENTITY-DESIGN-SYSTEM.md`, Nachtrag 29.11.2026. Angewendet auf Updateaktionen, Sicherungswiederherstellung und Modulkarten.

### C – Updatecenter

Die Modulknöpfe hatten keinen `disabled`-Zustand. Die erste Listenzeile wurde als Paket behandelt, auch wenn sie abgelehnt war. Core-Aktionen bleiben an `describeUpdate.actions`. Modul-Download nur bei genau einem verfügbaren Paket. Dieselbe Modul-ID doppelt bleibt aus. Installation nur bei geprüftem `preparedModule` mit 64-stelligem SHA-256. Die Dienstprüfung in `src/ipc.js` ist unverändert. Statuszeile einmal. Zeiten über `de-DE`, leere Größen werden nicht erfunden.

### Prüfung

`npm test` nach der Rollback-Korrektur: 204 bestanden, 0 fehlgeschlagen.

GLADOS: **EINGESCHRÄNKT**. Nicht geklickt, keine WCAG-Freigabe. Bericht `docs/operation-academy/identity/IDENTITY-REFINEMENT-FINAL-QA.md`. Der Rollback-Befund und die doppelte Modul-ID sind danach im Code geschlossen. Das ändert ihr Urteil nicht.

ROBOCOP: keine Beanstandung im Diff. Fortschritts-iframe bleibt offen. Bericht `docs/operation-academy/identity/IDENTITY-REFINEMENT-FINAL-SICHERHEIT.md`.

TERMINUS und JARVIS haben dieses Paket nicht geschrieben. Die Ursache stand im Quelltext.

### Offen

- Persönliche Sichtprüfung.
- Hell, Kontrast und eine zweite Akzentfarbe im echten Fenster.
- Bereits geöffnete Lernbereiche ohne erneutes Öffnen.
- Phase C geschlossen.
