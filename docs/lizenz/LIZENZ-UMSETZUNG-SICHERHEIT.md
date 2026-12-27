# Abschlussprüfung – Lizenzumsetzung

27.12.2026. RoboCop. Unabhängige Gegenprüfung der umgesetzten Lizenzierung.
Worktree `D:\Desoworks\Workspace\Academy-lizenz-trennung`, Branch `feature/lizenz-trennung`, HEAD `93132607be50a4da69e27557139717150e12a2df`.
Kein Upstream. Kein Push. Kein Commit durch diese Prüfung. Keine Datei außer diesem Bericht geändert.

**Urteil: freigegeben.**

Freigegeben ist die lokale Lizenzkennzeichnung der rechtegeklärten Bestandteile im Umfang von `docs/lizenz/ZUORDNUNG.md`. Das ist keine Installer-Freigabe, keine Veröffentlichung und keine Produktfreigabe. Die Distributionsprüfung bleibt dem tatsächlichen Lieferstand vorbehalten.

Sperrgründe: keine.

## Prüfgegenstand

Gelesen: `LICENSE`, `NOTICE`, `REUSE.toml`, `docs/lizenz/ZUORDNUNG.md`, `docs/lizenz/MARKEN.md`, `docs/lizenz/HERKUNFT.md`, `docs/lizenz/MODULSPEZIFIKATION.md`, `docs/lizenz/LAUFZEIT.md`, die Texte in `LICENSES/`, die Lizenzfelder in `package.json` und in beiden Produktmanifesten, der Diff gegen `9313260`.

Arbeitsbaum zum Prüfzeitpunkt, zusätzlich zu den neuen Lizenzdateien:

- geändert: `README.md`, `docs/lizenz/MARKENREGEL-ENTWURF.md`, `docs/lizenz/MODULSPEZIFIKATION-ENTWURF.md`, `package.json`, `scripts/package-it-module.js`, beide `academy-module.json`
- neu: `LICENSE`, `NOTICE`, `REUSE.toml`, `LICENSES/`, `docs/lizenz/HERKUNFT.md`, `docs/lizenz/LAUFZEIT.md`, `docs/lizenz/MARKEN.md`, `docs/lizenz/MODULSPEZIFIKATION.md`, `docs/lizenz/ZUORDNUNG.md` sowie die Prüfberichte von TERMINUS und GLaDOS

ATHENA, GalaxyNetOS, Live-Anbindung, Repository-Sichtbarkeit und NIGHTFALL wurden nicht angefasst.

## Bestandene Grenzen

### Keine pauschale Umlizenzierung

`LICENSE` stellt fest, dass das Repository kein einzelnes Werk unter einer Lizenz ist, und verweist auf `ZUORDNUNG.md`. Nicht genannte Dateien werden durch diese Umsetzung nicht neu lizenziert. `node_modules/` und ein späteres Binärpaket sind ausgenommen.

`package.json` trägt `"license": "GPL-3.0-only"` und bleibt `"private": true`, Version `0.3.1-dev.16`. `NOTICE` begrenzt dieses Feld auf den Academy-Anwendungsquellcode. Es lizenziert nicht die über extraResources mitgegebenen Module, nicht die Marken, nicht die Commons-Fotos und nicht die Electron-Laufzeit.

Die Produktmanifeste nennen `GPL-3.0-only; Lerntexte zusaetzlich CC-BY-SA-4.0`. `ZUORDNUNG.md` weist das als Kurzform aus, nicht als Stempel für Marken, Fotos oder Fremdcode. Versionen bleiben `1.0.16` und `0.1.1`. `status` und `trust` bleiben `private`, `review.signed` bleibt `false`. Im Diff dieser drei JSON-Dateien ändert sich nur das Lizenzfeld.

`REUSE.toml` setzt keine Paketlizenz. Abweichende Bestände haben `precedence = "override"`.

### GPL-3.0-only, keine spätere Version

`LICENSE`, `ZUORDNUNG.md` und `README.md` gewähren nur Version 3. Eine automatische Freigabe unter späteren GPL-Versionen ist ausdrücklich nicht enthalten. In den Projektnotizen steht keine „or later“-Anwendungsklausel. `REUSE.toml` verwendet `GPL-3.0-only`, nicht `GPL-3.0-or-later`.

`LICENSES/GPL-3.0-only.txt` ist der vollständige GPL-3.0-Text (34 674 Bytes, Anfang „GNU GENERAL PUBLIC LICENSE / Version 3, 29 June 2007“, Schluss der offizielle Hinweis auf die LGPL). Abschnitt 14 dieses Textes beschreibt nur den Fall, dass ein Programm eine spätere Version benennt. Dieses Projekt benennt sie nicht.

### Apache-2.0 nicht auf dem Core

Apache-2.0 liegt auf `docs/lizenz/MODULSPEZIFIKATION.md`, dort mit SPDX-Kopf und Verweis auf `LICENSES/Apache-2.0.txt` (11 358 Bytes). Dieselbe Datei sagt, dass `src/modules/spec.js` und `src/modules/manager.js` nicht dazugehören und der Core unter GPL-3.0-only bleibt. In `src/modules/spec.js` und `src/modules/manager.js` steht kein Apache- und kein SPDX-Stempel. Beide Dateien sind gegenüber HEAD unverändert. Apache-Einträge in `package-lock.json` sind Lizenzen benannter Fremdpakete, nicht eine Core-Umlizenzierung. `package-lock.json` ist nicht Teil des Diffs.

### CC-BY-4.0-Altangaben unangetastet

`modules/wissen-weitergeben/academy-module.json` und `module-template/academy-module.json` nennen weiterhin `CC-BY-4.0`. `git diff HEAD` für beide Bäume ist leer. `REUSE.toml` setzt für `module-template/**` und `modules/wissen-weitergeben/**` Override auf `CC-BY-4.0`, nicht auf CC-BY-SA-4.0. Die GPL-Pfadmuster erfassen diese Bäume nicht.

### Fotolizenzen unangetastet

`pc-explorer-daten.js` ist nicht im Diff. Die drei Hinweise stehen unverändert:

- `Pentium_4_Underside_Demonstrating_PGA_Socket.JPG`: Liam McSherry, CC BY-SA 3.0
- `LGA_1155_socket-6510.jpg`: Raimond Spekking, CC BY-SA 4.0
- `Solder_ball_grid.jpg`: Janke at English Wikipedia, CC BY-SA 3.0

`git diff HEAD` für `modules/it-systemintegration/web/assets/pc-explorer/commons` ist leer. `REUSE.toml` überschreibt genau diese drei Dateien mit denselben Originallizenzen. `ZUORDNUNG.md` stellt klar, dass die Fotohinweise in `pc-explorer-daten.js` die Fotos nicht unter CC BY-SA 4.0 stellen.

### Markenausnahme beschränkt den Code nicht

`LICENSE`, `MARKEN.md` und `LICENSES/LicenseRef-DesoWorks-Markenausnahme.txt` nehmen Namen und genannte Logodateien von GPL-3.0-only, Apache-2.0, CC-BY-4.0 und CC-BY-SA-4.0 aus. Alle drei Texte sagen, dass die Ausnahme kein Recht am Programmcode beschränkt und keine neue Markennutzung erlaubt. Die genannten Markendateien sind gegenüber HEAD unverändert. Unter `src/`, `scripts/`, `tests/`, `internal/` und `.github/` fand diese Prüfung keine Fremd-Copyright-Zeile, die durch die GPL-Zuordnung mit erfasst würde. In den Modulskripten und HTML-Seiten fand sich keine zusätzliche Copyright- oder SPDX-Zeile eines Dritten.

### Keine Installer-Freigabe, keine Veröffentlichung

`LAUFZEIT.md` bezeichnet sich als Hinweis für eine spätere Paketierung und behauptet nicht, ein gebautes Paket sei insgesamt GPL-3.0-only. Electron 45.4.1 bleibt bei seiner eigenen Lizenz. Eine GPL-Pflicht für `ffmpeg.dll` wird nicht behauptet. Im Worktree liegt kein Installer (`exe`, `msi`, `nsis`, `dmg`, `AppImage`, `deb` außerhalb von `node_modules`). `scripts/package-it-module.js` ändert nur den Lizenzwert der Manifestvorlage und wurde nicht ausgeführt. `channel.json` bleibt `dev` und ist nicht im Diff. Der Branch hat keinen Upstream. Die Lizenzdateien sind uncommittet und damit nicht veröffentlicht.

### Herkunft und vollständige Texte

`HERKUNFT.md` dokumentiert die Erklärung: theMisteryDE, DesoWorks und die genannten KI-Crewmitglieder begründen keine Übertragung an andere Personen. Rechteinhaber der eigenen Werke ist Dennis Sobotta. Die Lizenzierung reicht nur so weit.

Vollständige Texte liegen vor für GPL-3.0-only, Apache-2.0, CC-BY-4.0 (18 657 Bytes), CC-BY-SA-4.0 (20 138 Bytes) und CC-BY-SA-3.0 (22 240 Bytes), dazu die beiden LicenseRef-Texte.

## Nicht sperrend

Diese Punkte sind echte Abweichungen zwischen den Instrumenten. Sie verletzen keine der geprüften Grenzen und lizenzieren kein Fremdwerk um. Sie blockieren die übrigen rechtegeklärten Bestandteile nicht. Maßgeblich bleibt `ZUORDNUNG.md`, nicht die jeweils weitergehende Lesart.

1. `HARMONY-DEV14-ABNAHMEBEFUNDE.md` und `HARMONY-H15-ABNAHMEBEFUNDE.md` stehen in `REUSE.toml` unter GPL-3.0-only, fehlen aber in der GPL-Liste von `ZUORDNUNG.md`. Nach `ZUORDNUNG.md` sind sie nicht neu lizenziert. Es sind eigene Berichte, keine Fremdwerke.
2. `docs/lizenz/MARKEN.md` fällt nach dem `docs/`-Satz in `ZUORDNUNG.md` unter GPL-3.0-only, trägt aber selbst und in `REUSE.toml` `LicenseRef-DesoWorks-Markenausnahme`. Betroffen ist das Dokument, nicht die Logos. Keine der beiden Lesarten beschränkt den Code oder lizenziert die Marken.
3. `prototypes/network-lab-next/assets/LIZENZ.txt` wird vom Muster `assets/**` in `REUSE.toml` erfasst. `ZUORDNUNG.md` und der LicenseRef-Text beziehen den Vorbehalt auf die PNG-Dateien und erteilen keine neue öffentliche Lizenz.
4. Die Zusatzgestattung für eigene Lerntexte in weiterhin GPL-lizenzierten `lf*.js` steht in `ZUORDNUNG.md`, nicht als eigene REUSE-Dateiregel. Die Dateien bleiben GPL-3.0-only. Die Zusatzgestattung ersetzt die GPL nicht.
5. `MARKENREGEL-ENTWURF.md` und `MODULSPEZIFIKATION-ENTWURF.md` enthalten Sätze aus dem Entwurfsstand, die hinter `MARKEN.md` und `MODULSPEZIFIKATION.md` zurückbleiben. Operativ sind die angewendeten Dateien. Die Entwürfe geben keine Veröffentlichung frei und stellen den Core nicht unter Apache-2.0.
6. Die Manifestkurzform ist kein SPDX-Ausdruck. Die SPDX-Kennzeichnung der unterschiedlich lizenzierten Bestände steht in `REUSE.toml` und in den SPDX-Köpfen der neuen Lizenzdokumente.

GLaDOS hat einen Testfehler im nicht sauberen Arbeitsbaum berichtet (`tests/lf01-identity.test.js`, Erwartung eines leeren `git status` für `modules/it-systemintegration`). Ursache ist das noch nicht committete Lizenzfeld, keine Änderung an Lerntext oder Programmlogik. Diese Prüfung hat die Suite nicht erneut ausgeführt. Das ist kein Sperrgrund für die Lizenzkennzeichnung.

## Grenzen dieser Prüfung

Lesend, außer diesem Bericht. Kein Portscan, kein Exploit, keine Paketausführung, kein Commit, kein Push. Nicht geprüft wurde ein gebautes Paket, die GitHub-Lizenzerkennung nach einem späteren Push und die rechtliche Wirksamkeit der Herkunftserklärung über den dokumentierten Wortlaut hinaus. Ein fehlender Installer sperrt die Quelllizenz nicht.

## Empfehlung

Der autorisierte lokale Lizenzierungscommit auf `feature/lizenz-trennung` kann erfolgen. Nicht mit aufnehmen: Installer, Versionsänderung, Push, Produktfreigabe. Nach dem Commit den von GLaDOS genannten Test im sauberen Baum erneut laufen lassen. Die vier Zuordnungsabweichungen oben können im selben Commit bereinigt werden, müssen es für diese Freigabe nicht.
