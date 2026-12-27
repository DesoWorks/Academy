# DesoWorks Academy

Eigenständige Desktop-Plattform (Electron) mit neutralem Academy Core. Der Core enthält Startseite, Navigation, Modulmanager, Modul-Laufzeit, Datenhaltung mit Sicherung, Update-Verwaltung und Einstellungen. Lernangebote kommen als installierbare Module.

Dieses Repository enthält keine IT-Ausbildungsinhalte und keine Inhalte der Verwaltungs-Ausbildung. Mitgeliefert ist nur das Beispielmodul `modules/wissen-weitergeben`. Die Academy startet immer auf der neutralen Startseite und öffnet nie automatisch ein Modul.

Der KI-Lernassistent und die IDE sind vorgesehen, aber noch nicht verfügbar.

## Entwicklung

```bat
npm install
npm test
npm start
```

Daten liegen unter `%APPDATA%\DesoWorks\Academy`, nicht im Programmordner. Eine Übernahme von Daten der früheren IT-Ausbildung findet nicht automatisch statt.

Der Kanal in `channel.json` ist `dev`. Dieser Stand ist kein Release und nicht signiert. Ein App-Icon im Format `build/icon.ico` fehlt noch, siehe `build/ICON-HINWEIS.txt`.

## Lizenz

Der Anwendungsquellcode steht unter GPL-3.0-only. Es wird keine spätere GPL-Version mitgewährt.
Eigene Lerntexte stehen unter CC BY-SA 4.0, soweit `docs/lizenz/ZUORDNUNG.md` sie nennt.
Die Modulspezifikation in `docs/lizenz/MODULSPEZIFIKATION.md` steht unter Apache-2.0. Die Core-Implementierung nicht.
Die Beispielmodule `modules/wissen-weitergeben` und `module-template` bleiben CC-BY-4.0.
Marken und Logos sind ausgenommen und beschränken die GPL-Rechte am Code nicht.
Die Zuordnung, die Herkunft und die Lizenztexte stehen in `docs/lizenz/`, `NOTICE` und `LICENSES/`.
