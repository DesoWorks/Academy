# QA – Funktionale Prüfung der Lizenzumsetzung

27.12.2026 · GLaDOS · `feature/lizenz-trennung` · Vergleich des Arbeitsbaums vor dem Lizenzierungscommit mit `93132607be50a4da69e27557139717150e12a2df`.

**Urteil: unverändert.** Die Diff- und Nutzlastprüfung ist bestanden. Keine fachliche oder funktionale Regression festgestellt. Ausschließlich die Lizenzmetadaten ändern sich in den Programmdaten. Der Testlauf im nicht sauberen Arbeitsbaum war nicht vollständig grün.

## Prüfnachweise

- `git diff 9313260 --` und `git status --short --untracked-files=all`: Außerhalb der Dokumentation und Lizenzdateien ändern sich ausschließlich vier `license`-Felder. `git diff --check 9313260 --` ergab keinen Befund. Keine Änderungen an Core, Tests, Abhängigkeiten, Katalog, Kursdaten, Lerntexten oder Bildern.
- JSON-Vergleich mit `git show 9313260:<Pfad>`: Nach Auslassen von `license` sind `package.json` und beide geänderten Modulmanifeste jeweils identisch mit ihrem Ausgangsstand. Academy bleibt `0.3.1-dev.16`, IT-Systemintegration `1.0.16`, Fachinformatiker-Systemintegration `0.1.1`. Beide Modulmanifeste bestehen `validateManifest` aus `src/modules/spec.js`.
- In `scripts/package-it-module.js` ändert sich ausschließlich der Lizenzwert der Manifestvorlage. Die Paketierungslogik bleibt unverändert. Das Skript wurde nicht ausgeführt.
- Beide `content/payload-index.json` sind bytegleich zum Ausgangsstand. Größe und SHA-256 aller indizierten Dateien wurden lokal neu berechnet und verglichen: Fachinformatiker-Systemintegration 10/10, IT-Systemintegration 282/282, darunter neun Bilddateien. Keine Abweichung.

## Einordnung des Testlaufs

Rick meldete für `npm test` vor dem Commit **465 bestanden, 1 fehlgeschlagen**. Der Test „Altmodul und Beispielmodul bleiben unberührt“ in `tests/lf01-identity.test.js:115–117` erwartet eine leere Ausgabe von `git status --porcelain -- modules/it-systemintegration modules/wissen-weitergeben`. Die unabhängige Statusabfrage ergab ausschließlich `M modules/it-systemintegration/academy-module.json`. Der Diff zeigt dort nur das noch nicht committete Lizenzfeld. Ursache ist der nicht saubere Arbeitsbaum, keine Änderung am Lerntext oder an der Programmlogik. Den Test nach dem Commit im sauberen Arbeitsbaum erneut prüfen. Ein solcher Nachlauf ist hier nicht belegt.

## Dateiliste zum Prüfzeitpunkt

Geänderte Bestandsdateien:

- `README.md`
- `docs/lizenz/MARKENREGEL-ENTWURF.md`
- `docs/lizenz/MODULSPEZIFIKATION-ENTWURF.md`
- `modules/fachinformatiker-systemintegration/academy-module.json`
- `modules/it-systemintegration/academy-module.json`
- `package.json`
- `scripts/package-it-module.js`

Neue Dateien einschließlich dieses Prüfberichts:

- `LICENSE`
- `LICENSES/Apache-2.0.txt`
- `LICENSES/CC-BY-4.0.txt`
- `LICENSES/CC-BY-SA-3.0.txt`
- `LICENSES/CC-BY-SA-4.0.txt`
- `LICENSES/GPL-3.0-only.txt`
- `LICENSES/LicenseRef-DesoWorks-Markenausnahme.txt`
- `LICENSES/LicenseRef-DesoWorks-Prototyp-Grafik.txt`
- `NOTICE`
- `REUSE.toml`
- `docs/lizenz/HERKUNFT.md`
- `docs/lizenz/LAUFZEIT.md`
- `docs/lizenz/LIZENZ-UMSETZUNG-QA.md`
- `docs/lizenz/MARKEN.md`
- `docs/lizenz/MODULSPEZIFIKATION.md`
- `docs/lizenz/ZUORDNUNG.md`

Prüfgrenze: Diff, Manifeste und Nutzlast. Keine eigene Wiederholung der Testsuite, keine UI-, Distributions- oder Rechteprüfung und keine Produktfreigabe.
