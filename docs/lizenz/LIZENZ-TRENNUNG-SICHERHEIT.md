# Trennung – unabhängige Lizenz- und Sicherheitsprüfung

27.12.2026. RoboCop. Lesende Gegenprüfung des Worktrees `D:\Desoworks\Workspace\Academy-lizenz-trennung`, Branch `feature/lizenz-trennung`, HEAD `2de6d11b0d83212a52795b355f3c98e6de91c95d`. Keine Rechtsberatung, keine Lizenzerteilung, keine Veröffentlichung, keine Produktabnahme.

## Urteil

**Freigabe der Lizenz- und Sicherheitsgrenzen dieser Trennung.** Keine Sperre.

Die Freigabe deckt nur die unten geprüften Grenzen. Sie ist keine Freigabe zur Lizenzkennzeichnung, kein SPDX-Stempel und keine Veröffentlichung.

## Prüfrahmen

Geprüft wurde der uncommittete Arbeitsstand gegen `git show HEAD` und `git status`. Produktcode, LICENSE-, COPYING- und NOTICE-Dateien wurden nicht geschrieben. Es wurde nicht committed und nicht gepusht.

Änderungsmenge laut `git status`:

- geändert: `academy-module.json`, `payload-index.json`, `lf3-dhcp.js`, `pc-explorer.js`, `lf3-dhcp.html`, `pc-explorer.html`
- neu, nicht versioniert: `docs/lizenz/`, `lf3-dhcp-fragen.js`, `pc-explorer-daten.js`, `tests/lizenz-trennung.test.js`, `tests/fixtures/lizenz-trennung-baseline.json`

`module-daten.js`, `src/modules/spec.js` und `package.json` sind in diesem Arbeitsstand nicht geändert. `spec.js` ist bytegleich mit HEAD.

## Nachweise

### Keine SPDX-Zeile

In den geänderten Dateien und unter `docs/lizenz/` gibt es keine Zeile `SPDX-License-Identifier`. Der Git-Diff der versionierten Dateien enthält das Wort SPDX nicht. Die Entwürfe nennen SPDX nur verneinend: kein Stempel, keine Zeile. Das ist keine Lizenzkennzeichnung.

LICENSE, COPYING und NOTICE fehlen im Worktree-Wurzelverzeichnis, auch als `.md` und `.txt`. Unter `docs/lizenz/` liegen nur die drei Entwürfe.

### Manifeste bleiben UNLICENSED

`modules/it-systemintegration/academy-module.json` bleibt `license: UNLICENSED`, `status: private`, `trust: private`, `review.signed: false`, Version `1.0.16`. Geändert ist dort nur `sizeBytes` von 67233 auf 67552.

`modules/fachinformatiker-systemintegration/academy-module.json` bleibt `UNLICENSED` und ist nicht in der Änderung. `package.json` ist unverändert: `private: true`, Version `0.3.1-dev.16`, kein gesetztes Lizenzfeld.

Die vorbestehenden Angaben `CC-BY-4.0` in `module-template/academy-module.json` und `modules/wissen-weitergeben/academy-module.json` wurden von dieser Trennung nicht angefasst. Sie sind nicht die beiden lokalen Produktmanifeste, die UNLICENSED bleiben sollen.

### Fotolizenzen unverändert, nur der BGA-Name

Eigener Vergleich der ausgelagerten Daten mit dem Datenblock aus HEAD, nicht mit der Fixture der Crew:

- DHCP-Fragen, Antworten und Feedback: 0 Abweichungen.
- PC-Explorer-Daten: genau vier Abweichungen, alle dieselbe bereits genehmigte Namenskorrektur.
  - `SOCKEL` BGA, `urheber`: `Janke` wird `Janke at English Wikipedia`
  - dieselbe Unterschrift: `Foto: Janke,` wird `Foto: Janke at English Wikipedia,`
  - dieselben zwei Felder an `ANSICHTEN.desktop.sockel`, weil die Ansicht dieselben Daten trägt

Fotoangaben im ausgelagerten Stand:

- PGA: Liam McSherry, CC BY-SA 3.0
- LGA: Raimond Spekking, CC BY-SA 4.0
- BGA: Janke at English Wikipedia, CC BY-SA 3.0, Dateiseite unverändert `File:Solder_ball_grid.jpg`

Der Diff der versionierten Dateien enthält weder `CC-BY-4.0` noch `creativecommons.org/licenses/by/4.0`. Altangaben dieser Form wurden nicht umgeschrieben.

### Markenentwurf beschränkt den Code nicht

`docs/lizenz/MARKENREGEL-ENTWURF.md` nimmt Markennamen und Signet-Dateien von einer späteren Codelizenz aus. Der Entwurf sagt ausdrücklich, dass die Ausnahme niemandem ein Recht am Programmcode entzieht. Sie steht nicht in einer Root-Lizenz. Keine der genannten Markendateien wurde verschoben, umbenannt oder in diesem Diff mit einer Lizenz belegt.

### Modulspezifikation stellt spec.js nicht auf Apache

`docs/lizenz/MODULSPEZIFIKATION-ENTWURF.md` lässt `src/modules/spec.js` im Core. Apache-2.0 ist dort nur als noch nicht eingetragene, an Bedingungen gebundene Aussicht für das Beschreibungsdokument selbst genannt. Für `spec.js` und `manager.js` nennt der Entwurf GPL-3.0-only, ebenfalls noch nicht eingetragen. `spec.js` hat weder Apache- noch SPDX-Kennzeichnung und ist gegenüber HEAD unverändert. Kein SDK, keine Distributionsplattform, keine Lizenzdatei.

### Keine Veröffentlichung

Die Trennung ist nicht committed. HEAD bleibt `2de6d11`. Der Branch hat kein Upstream. Modulstatus, Trust und Signatur bleiben privat und unsigniert. Versionen bleiben `0.3.1-dev.16` und `1.0.16`. Die endgültige Lizenzkennzeichnung bleibt zurückgestellt.

### Weitere Grenzen der Trennung

Die HTML-Diffs fügen nur die Datenskripte vor dem bisherigen Code ein. Sichtbarer Seitentext ist darin nicht geändert. Die Ladezeilen sind lokale relative Pfade, kein Netzabruf. Fehlen die Daten, werfen die Loader einen Fehler. Das ist ein geschlossenes Fehlverhalten, kein stilles Weiterlaufen mit fremdem Inhalt.

Die sechs angefassten Webdateien stehen mit passender SHA-256 und Größe im Nutzlastindex. Die neuen Datendateien sind damit von der bestehenden Prüfsumme erfasst, nicht daneben.

GalaxyNetOS, ATHENA-Quelldateien, Live-Anbindung, Repository-Sichtbarkeit und NIGHTFALL kommen in diesem Änderungsstand nicht vor. `dist/` wurde nicht verändert.

## Nicht freigegeben

- keine Veröffentlichung
- keine LICENSE-, COPYING- oder NOTICE-Datei
- kein SPDX-Stempel
- keine Umstellung eines Manifests von UNLICENSED auf GPL oder Apache
- keine Aussage, dass `sizeBytes` 67552 der Paketformel entspricht; nur die sechs Web-Prüfsummen wurden gegen die Dateien gelesen
- keine funktionale Abnahme; die Auswertung wurde nicht ausgeführt
- `tests/lizenz-trennung.test.js` wurde gelesen, nicht gestartet. Der Inhaltsnachweis dieser Prüfung ist der eigene Vergleich gegen HEAD

## Grenze der Prüfung

Lesend, ein Worktree, ein Commit als Bezug. Kein Portscan, kein Exploitversuch, kein Lauf des Crew-Tests, keine Remote-Abfrage, ob der Branchname irgendwo sonst existiert. Uncommittete Dateien können von diesem HEAD aus nicht veröffentlicht worden sein.

Im älteren Ablagebaum `D:\Desoworks\Workspace\Academy` auf `feature/operation-classroom` war zu Prüfbeginn `modules/it-systemintegration/web/js/pc-explorer.js` bereits geändert. Das liegt außerhalb dieses Worktrees, wurde hier nicht bewertet und nicht angefasst.

## Ergebnis

Die Trennung hält die gesetzten Lizenz- und Sicherheitsgrenzen. Freigabe für diesen Prüfgegenstand. Veröffentlichung und Lizenzkennzeichnung bleiben gesperrt, bis Rechteklärung und Abschlussprüfung vorliegen.
