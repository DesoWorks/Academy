# Strukturprüfung der Lizenzzuordnung

**Urteil: nicht zugeordnet**

27.12.2026 · TERMINUS · `feature/lizenz-trennung` · Arbeitsstand auf `9313260`. Geprüfte Git-Blobs: `ZUORDNUNG.md` (`e897ad2`), `REUSE.toml` (`e612e8a`).

## Abweichungen

1. **`HARMONY-DEV14-ABNAHMEBEFUNDE.md`**: `REUSE.toml` Z. 21 und 37 weist der Datei im Projektstamm GPL-3.0-only zu. Sie fehlt in `ZUORDNUNG.md` Z. 18–28 und erhält nach Z. 6–7 keine neue Lizenz.
2. **`HARMONY-H15-ABNAHMEBEFUNDE.md`**: derselbe Widerspruch für den zweiten Bericht im Projektstamm (`REUSE.toml` Z. 22 und 37; `ZUORDNUNG.md` Z. 6–7, 18–28).
3. **`docs/lizenz/MARKEN.md`**: `ZUORDNUNG.md` Z. 25 nimmt nur die Modulspezifikation von GPL-3.0-only unter `docs/` aus. Die Markenregel selbst trägt in Z. 4 und in `REUSE.toml` Z. 91–95 stattdessen `LicenseRef-DesoWorks-Markenausnahme`. Der Widerspruch betrifft das Dokument, nicht die ausgenommenen Logos.
4. **`prototypes/network-lab-next/assets/LIZENZ.txt`**: `REUSE.toml` Z. 98–101 erfasst mit `assets/**` neben 18 PNG-Dateien auch den Herkunftshinweis. `ZUORDNUNG.md` Z. 74 und `LICENSES/LicenseRef-DesoWorks-Prototyp-Grafik.txt` beziehen den Vorbehalt nur auf die PNG-Dateien. Der zusätzliche Treffer erteilt keine öffentliche Lizenz.
5. **Eingebettete Lerntexte**: Anders als `ZUORDNUNG.md` Z. 6 nahelegt, bildet `REUSE.toml` die Zusatzgestattung aus Z. 32 nicht maschinenlesbar ab. Beispiel: `modules/it-systemintegration/web/js/lf1-ausbildungsbetrieb.js` Z. 7–10 enthält Frage, Antworten und Rückmeldungen. Die Datei ist zutreffend GPL-3.0-only; die zusätzliche Nutzung der Texte unter CC BY-SA 4.0 ergibt sich aus der Dokumentation und der Manifestkurzform, nicht aus der Dateiregel. Sie gilt nicht für den Code.

## Prüfnachweis

`git ls-files -co --exclude-standard -z` und Python `tomllib`/`PurePosixPath.full_match` zum Abgleich der Pfadmuster mit dem Worktree. Bei mehreren Treffern in derselben Datei zählt die letzte passende Tabelle gemäß [REUSE 3.3](https://reuse.software/spec-3.3/). Nur `docs/lizenz/MODULSPEZIFIKATION.md` erhält Apache-2.0; `src/modules/spec.js` und `src/modules/manager.js` bleiben GPL-3.0-only. Die sechs Lernskripte, zwei Kursdateien und 123 HTML-Seiten, beide CC-BY-4.0-Altbestände und die drei Originallizenzen der Fotos stimmen mit der Pfadliste überein.

`git diff` gegen `9313260` und Abgleich mit `ZUORDNUNG.md` Z. 77–82: In `package.json` und beiden Produktmanifesten unter `modules/{it-systemintegration,fachinformatiker-systemintegration}/academy-module.json` änderte sich nur das Lizenzfeld. Versionen `0.3.1-dev.16`, `1.0.16` und `0.1.1`, privater Status und fehlende Signaturen blieben unverändert.
