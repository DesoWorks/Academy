# Operation IDENTITY – Phase B

**26.11.2026. Lokales Gerüst. Keine Veröffentlichung.**

**Urteil: BEDINGTES GO** für die persönliche Sichtprüfung. Kein GO für Phase C, kein DEV-Update, kein Push.

## Was steht

Branch `feature/operation-identity-phase-b`. Ausbildungsinhalte unter `modules/` sind nicht geändert. `package.json` listet `internal/` nicht. Theme-Vertrag bleibt `1`. Zusatzvertrag `academy.accent` ist additiv.

Die Lernbibliothek liegt in `src/renderer/learn/`. Die Werkstatt liegt in `internal/referenzwerkstatt/` und wird nur ungepackt unter `academy://werkstatt` ausgeliefert. Im Paket liefert der Host 404. Der Navigationspunkt erscheint nur, wenn der Status `workshop: true` meldet. Der Hash `#werkstatt` öffnet den Rahmen erst nach derselben Prüfung.

## Persistenz

`progress()` in `src/modules/manager.js` speichert JSON unter `module_kv`, bis 200000 Zeichen. Es gibt dafür keinen Renderer-Kanal. Ein neuer Kanal wurde nicht angelegt.

Die Werkstatt speichert Beispieldaten in `localStorage` der Herkunft `academy://werkstatt`, Schlüssel `intern.referenzwerkstatt.learn.v1`. Das ist nicht der Ausbildungsspeicher und nicht im Export. Eine neuere Schemafassung wird nicht überschrieben. `check()` bleibt für reguläre Werkstattaufgaben unbenutzt.

## Fortschritts-iframe

`progress-client.js` ist im Workspace nicht vorhanden. In `src/` gibt es den Modulrahmen und den Werkstattrahmen, beide mit derselben Sandbox `allow-scripts allow-forms allow-same-origin` und `no-referrer`. Ein separater Fortschritts-iframe ist nicht lokalisiert. Der alte Befund bleibt offen.

## Prüfung

`node --test tests/*.test.js`: 198 bestanden, 0 fehlgeschlagen. Das ist ein automatisierter Lauf, keine Electron-Sichtprüfung.

GLADOS: **EINGESCHRÄNKT**, nicht geklickt. Bericht `docs/operation-academy/identity/PHASE-B-QA.md`. Keine WCAG-Freigabe. Sie hat zwei Dateien in ihrem Lauf nicht gesehen. Die Dateien liegen im Arbeitsbaum.

ROBOCOP: **EINGESCHRÄNKT**. Kein Produktzeichen. Bericht `docs/operation-academy/identity/PHASE-B-SICHERHEIT.md`. Kein neuer Progress-Kanal, CSP `script-src 'self'` unverändert gelockert, Sandbox unverändert. `style-src 'unsafe-inline'` war schon vorher die Host-CSP. Das Build-Artefakt ist nicht geprüft.

JARVIS hat in diesem Lauf nicht implementiert. Der Schreibweg musste am lebenden Quelltext feststehen, bevor Dateien geändert wurden.

## Start

Festes QA-Profil, leer angelegt, nicht das produktive Profil:

```powershell
$env:ACADEMY_DATA_DIR = 'D:\Desoworks\01_Kurzzeitgedaechtnis\Crew\Commander\academy-qa'
& 'D:\Desoworks\Workspace\Academy\node_modules\electron\dist\electron.exe' 'D:\Desoworks\Workspace\Academy'
```

Electron-Datei geprüft. Profilordner angelegt. Die Werkstatt steht in der Navigation nur in diesem ungepackten Lauf.

## Nicht freigegeben

Phase C, DUTY ROSTER Phase D, Inhaltsübernahme, produktive Migration, Push, Merge, Veröffentlichung. Der DEV-Kanal der installierten Academy ist vorbereitet nur als Absicht. Ein Updateerhalt des Lernstands ist nicht nachgewiesen.
