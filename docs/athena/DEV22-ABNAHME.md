# DEV.22 – Abnahmehinweis

31.12.2026. Lokaler Kandidat für eine öffentliche Testfassung. Keine Produktfreigabe. Nichts gepusht. OptiPlex nicht angefasst.

## Stand

- Quellcommit des Pakets: `db806b4` auf `feature/athena`
- Paket: `0.3.1-dev.22`
- Modul: `1.0.22`, Kennung bleibt `desoworks.it-systemintegration`
- Installer: `dist/DesoWorks-Academy-Setup-0.3.1-dev.22.exe`
- Größe: 134126143 Bytes
- SHA-256: `0e3e4ed07b358947eac6e67e89f6b63a749ae4241fe4c38d2ffcfec5dad28f44`
- Suite vor dem Lizenznachzug: 902 von 902, Exit 0. Der Nachzug legt nur `LICENSE` und `LICENSES/` ins Paket.

Der lokale Build-Stempel in `build/build-info.json` trägt absichtlich keinen Release-Commit. Das ist die Kennzeichnung „kein Release“, kein Beweis für den Quellcommit.

## Was im Paket geprüft wurde

- Katalog im gepackten Stand: genau die fünf Namen. „IT-Systemintegration“ und „Wissen weitergeben“ stehen nicht im Katalog.
- Modulname im gepackten Manifest: Fachinformatiker – Fachrichtung Systemintegration, Version 1.0.22.
- Lizenzdateien im Paket: `resources/LICENSE`, `resources/LICENSES/GPL-3.0-only.txt`, `resources/LICENSES/CC-BY-SA-4.0.txt`.
- Laufzeit, unverändert aus Electron 45.4.1: `LICENSE.electron.txt`, `LICENSES.chromium.html`, `ffmpeg.dll`.
- Installer ist nicht signiert. Das war auch bei den bisherigen DEV-Paketen so.

## Entscheidung zur Modulkennung

Der Lernstand bleibt an `academy://desoworks.it-systemintegration`. Die Dateien wurden nicht in den kleinen LF1-Schnitt verschoben. Der Schnitt bleibt auf der Platte für Classroom und erscheint nicht als zweites Modul. Begründung: `docs/athena/DEV22-KATALOG.md`.

## Offen, blockiert die DEV-Fassung nicht

- Drei weitere Fachrichtungen und Verwaltungsfachangestellte haben noch kein Lernpaket.
- Keine Live-Frage mit dem Konto des Commanders.
- Kein frischer Klickweg durch das laufende Fenster in diesem Lauf. Die DEV.22-Tests für Übersicht, Eule und Tutor sind in der Suite grün.
- Push und GitHub-Pre-Release warten auf Freigabe.

## Nicht angefasst

Kaufmann, Classroom-Inhalte, GalaxyNetOS, NIGHTFALL, OptiPlex.
