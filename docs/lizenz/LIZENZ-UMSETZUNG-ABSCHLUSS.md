# Lizenzumsetzung, Abschluss

27.12.2026. Rick. Lokale Kennzeichnung, keine Produktfreigabe, kein Push, keine Installation, keine Versionsänderung.

Branch `feature/lizenz-trennung`. Ausgang `9313260`.

## Umgesetzt

- GPL-3.0-only für den rechtegeklärten eigenen Programmcode. Nur Version 3.
- CC BY-SA 4.0 für die in `ZUORDNUNG.md` genannten eigenen Lernmaterialien.
- Lerntexte in GPL-Dateien zusätzlich unter CC BY-SA 4.0, ohne den Programmcode umzulizenzieren.
- Apache-2.0 nur für `docs/lizenz/MODULSPEZIFIKATION.md`. `src/modules/spec.js` bleibt GPL.
- Volltexte in `LICENSES/`. Zuordnung in `docs/lizenz/ZUORDNUNG.md` und `REUSE.toml`.
- Herkunft in `docs/lizenz/HERKUNFT.md`. Markenausnahme in `docs/lizenz/MARKEN.md`.
- CC-BY-4.0 von `modules/wissen-weitergeben` und `module-template` unverändert.
- Drei Commons-Fotos mit Originallizenz. Electron-Hinweis nur als spätere Paketpflicht.

`package.json` trägt `GPL-3.0-only` für den Anwendungsquellcode. Die Produktmanifeste nennen die Teilung. Versionen bleiben `0.3.1-dev.16`, `1.0.16` und `0.1.1`.

## Prüfung

TERMINUS fand fünf Abweichungen zwischen der ersten Zuordnung und `REUSE.toml`. Sie sind vor dem Commit in `ZUORDNUNG.md` bereinigt. Die Zusatzgestattung für eingebettete Lerntexte bleibt absichtlich nur in der Zuordnung.

GLaDOS: keine Regression. 292 Nutzlastdateien unverändert in Größe und SHA-256. Der eine Testfehler vor dem Commit kam vom noch schmutzigen Arbeitsbaum, nicht von einem Lerntext.

ROBOCOP: freigegeben für diese Kennzeichnung, keine Sperre. Das ist keine Installer- und keine Veröffentlichungsfreigabe. Bericht: `LIZENZ-UMSETZUNG-SICHERHEIT.md`. Die Freigabe lag vor der letzten Angleichung der fünf Abweichungen. Die Angleichung hat die Gewährung nicht erweitert.

## Nicht geschehen

Kein Push. Keine Installation. Keine Versionsnummer. Keine Zusammenführung mit ATHENA. GalaxyNetOS, Live-Anbindung, Repository-Sichtbarkeit und NIGHTFALL unangetastet. Distributionsprüfung am Lieferstand steht aus.
