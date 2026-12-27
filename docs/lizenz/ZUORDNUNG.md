# Lizenzzuordnung

27.12.2026. Angewendet auf `feature/lizenz-trennung`. Keine Rechtsberatung.
Keine Produktfreigabe, kein Push, keine Installation, keine Versionsänderung.

Maßgeblich ist diese Datei. `REUSE.toml` trägt die dateiweise SPDX-Kennzeichnung.
Die Zusatzgestattung für Lerntexte innerhalb von GPL-Dateien steht nur hier.
Sie ist absichtlich kein zweites SPDX-Kennzeichen auf der Programmdatei, weil das den Code als CC-Werk erscheinen ließe.

## Rechteinhaber

Eigene Werke: Dennis Sobotta, geführt unter der Projektbezeichnung DesoWorks.
Siehe `HERKUNFT.md`.

## GPL-3.0-only

Nur Version 3. Keine spätere Version.

- `src/`, außer `src/renderer/brand/signet.svg`
- `scripts/`
- `tests/`
- `internal/`
- `package.json`, `package-lock.json`, `channel.json`, `README.md`, `NOTICE`, `LICENSE`
- `build/ICON-HINWEIS.txt`, `build/build-info.json`
- `.github/`
- `docs/`, außer `docs/lizenz/MODULSPEZIFIKATION.md` und `docs/lizenz/MARKEN.md`
- `HARMONY-DEV14-ABNAHMEBEFUNDE.md` und `HARMONY-H15-ABNAHMEBEFUNDE.md`
- Prototyp-Programmdateien unter `prototypes/`, nicht `prototypes/network-lab-next/assets/`
- Programmdateien der Produktmodule: CSS, Nutzlastindizes und JavaScript, das nicht in der CC-BY-SA-Liste steht
- `modules/it-systemintegration/academy-module.json` und `modules/fachinformatiker-systemintegration/academy-module.json` als Programm-Metadaten

`package-lock.json` bleibt eine Abhängigkeitsliste. Die darin genannten Fremdpakete behalten die dort eingetragene Lizenz. Dieser Eintrag lizenziert Electron nicht.

Lektionsskripte `lf*.js` und die übrigen nicht ausgelagerten Unterrichtsdateien bleiben Programmdateien unter GPL-3.0-only. Die darin stehenden eigenen Lerntexte, Fragen, Antworten und Rückmeldungen dürfen zusätzlich unter CC BY-SA 4.0 genutzt werden. Diese Zusatzgestattung ersetzt die GPL am Programmcode nicht. Sie erfasst keine Marken, keine Commons-Fotos und keine bloßen Quellenzeilen.

## CC BY-SA 4.0

Eigene Lernmaterialien:

- `modules/it-systemintegration/web/js/lf3-dhcp-fragen.js`
- `modules/it-systemintegration/web/js/pc-explorer-daten.js`
- `modules/it-systemintegration/web/js/windows-labor-daten.js`
- `modules/it-systemintegration/web/js/windows-werkzeugkiste-daten.js`
- `modules/it-systemintegration/web/js/glossar-daten.js`
- `modules/fachinformatiker-systemintegration/web/js/daten.js`
- `modules/it-systemintegration/content/course.json`
- `modules/fachinformatiker-systemintegration/content/course.json`
- HTML-Seiten unter `modules/it-systemintegration/web/` und `modules/fachinformatiker-systemintegration/web/`

`pc-explorer-daten.js` steht als eigener Text unter CC BY-SA 4.0. Die drei Fotohinweise darin bleiben Quellenangaben. Sie stellen die Fotos nicht unter CC BY-SA 4.0.

Quellenzeilen zu KMK und FIAusbV bleiben bibliografisch. Sie sind keine Übernahme und keine Weiterlizenz dieser Texte. Interne Analyseakten liegen in diesem Worktree nicht als eigene Lizenzwerke vor.

## Apache-2.0

Nur `docs/lizenz/MODULSPEZIFIKATION.md`.

Nicht Apache-2.0: `src/modules/spec.js`, `src/modules/manager.js` und jede übrige Core-Implementierung. Die bleiben GPL-3.0-only.

## Unverändert bestehende Angaben

- `modules/wissen-weitergeben/`: CC-BY-4.0
- `module-template/`: CC-BY-4.0

Diese Altgewährung wird nicht auf CC BY-SA 4.0 angehoben.

## Fremdwerke, Originallizenz

- `modules/it-systemintegration/web/assets/pc-explorer/commons/Pentium_4_Underside_Demonstrating_PGA_Socket.JPG`: Liam McSherry, CC BY-SA 3.0
- `modules/it-systemintegration/web/assets/pc-explorer/commons/Solder_ball_grid.jpg`: Janke at English Wikipedia, CC BY-SA 3.0
- `modules/it-systemintegration/web/assets/pc-explorer/commons/LGA_1155_socket-6510.jpg`: Raimond Spekking, CC BY-SA 4.0

## Nicht lizenziert

- Marken und Logos, siehe `MARKEN.md`. Diese Datei selbst trägt `LicenseRef-DesoWorks-Markenausnahme`, nicht GPL-3.0-only.
- Der Ordner `prototypes/network-lab-next/assets/`, einschließlich `LIZENZ.txt` und der PNG-Grafiken. Es gilt die dortige `LIZENZ.txt`. Keine neue öffentliche Lizenz.
- `node_modules/` und ein später gebautes Paket. Die Laufzeitprüfung erfolgt am Lieferstand.

## Manifeste

Die beiden Produktmanifeste nennen `GPL-3.0-only; Lerntexte zusaetzlich CC-BY-SA-4.0`.
Das ist die Kurzform dieser Zuordnung, kein einzelner Stempel für Marken, Fotos oder Fremdcode.
`status`, `trust` und `review.signed` bleiben privat und unsigniert.
Versionen bleiben `0.3.1-dev.16`, `1.0.16` und `0.1.1`.


## ATHENA seit 2de6d11

Angewendet mit der Integration in `feature/athena`. Keine neue Gewährung.

Die bestehenden REUSE-Muster `src/**`, `tests/**` und `docs/**` erfassen diese Dateien bereits als GPL-3.0-only:

- `src/core/athena/`, `src/renderer/athena-tutor.js`, `src/renderer/modulvertrag.js` und die geänderten Dateien `src/ipc.js`, `src/preload.js`, `src/renderer/module.js`, `src/renderer/module.html`, `src/renderer/shell.js`, `src/renderer/shell.css`: Core-Implementierung, GPL-3.0-only.
- `tests/athena-foundation.test.js` und `tests/athena-modulvertrag.test.js`: Prüfung, GPL-3.0-only.
- `docs/athena/ELIGIBILITY.md` und `docs/athena/MODULVERTRAG.md`: Betriebsnotizen der Implementierung, GPL-3.0-only. Das ist nicht die eigenständige Spezifikation.

Nicht Apache-2.0: `src/core/athena/vertrag.js` und `docs/athena/MODULVERTRAG.md`. Die Apache-2.0-Grenze bleibt ausschließlich `docs/lizenz/MODULSPEZIFIKATION.md`.

Live-Anbindung, Codex-Client und Distributionsprüfung bleiben draußen.
