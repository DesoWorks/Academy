# QA – Trennung von Lerninhalten und Programmcode

**BESTANDEN für DHCP und PC-Explorer.** Die ausgelagerten Lerninhalte stimmen mit dem Ausgangsstand überein. Fragen, Antwortoptionen, Lösungsschlüssel und Feedback sind wortgleich. Nur der genehmigte BGA-Fotonachweis weicht ab. Die beiden Seiten laden ihre Daten vor dem zugehörigen Programmcode.

27.12.2026 · GLaDOS · `D:\Desoworks\Workspace\Academy-lizenz-trennung` · `feature/lizenz-trennung` · Arbeitsstand vor Commit, Basis `2de6d11b0d83212a52795b355f3c98e6de91c95d`.

## Eigene Prüfungen

- **Vergleichstest:** `node --test tests/lizenz-trennung.test.js` – 2 bestanden, 0 fehlgeschlagen, 0 übersprungen, Exit 0. Die Referenz `tests/fixtures/lizenz-trennung-baseline.json` wurde zusätzlich gegen die ursprünglichen Daten aus `git show 2de6d11:modules/it-systemintegration/web/js/<Datei>` geprüft, nicht nur gegen die neuen Dateien.
- **DHCP:** Alle vier Fragen mit insgesamt zwölf Optionen und zugehörigen Rückmeldungen stimmen überein. In einer Node-VM mit `window` ohne CommonJS und ohne DOM wurden Alt- und Neufassung verglichen. Je Frage drei Optionen, unbeantwortet oder ungültige ID ergeben 625 Kombinationen. Alle Auswertungsergebnisse einschließlich Feedback waren identisch. Für die vier Kombinationen von `checked` und `finish` stimmten zudem Fortschritt und Anzeigetext in allen 2.500 Fällen überein.
- **PC-Explorer:** Alle 22 ausgelagerten Datenfelder sowie die öffentlich bereitgestellten Daten stimmen nach der genehmigten Korrektur überein. Beim BGA-Foto steht in `urheber` und im Fotohinweis der `unterschrift` jetzt „Janke at English Wikipedia“ statt „Janke“. Lizenz bleibt CC BY-SA 3.0. `SOCKEL` und `ANSICHTEN.desktop.sockel` verweisen auf dasselbe Array. Die JSON-Referenz bildet es zweimal ab. Eine erste Zusatzprobe berücksichtigte nur einen Pfad; der Nachlauf mit der gemeinsamen Originalreferenz bestand. Keine fachliche Änderung.
- **Einbindung:** `git diff 2de6d11 -- modules/it-systemintegration/web/module` zeigt ausschließlich je ein zusätzliches synchrones Script, keine neuen Bedienelemente. `lf3-dhcp.html:116–117` lädt `lf3-dhcp-fragen.js` vor `lf3-dhcp.js`; `pc-explorer.html:75` lädt `pc-explorer-daten.js` vor `pc-explorer.js`. Ab `function evaluate` bzw. `function svgForm` ist der restliche Code bei vereinheitlichten Zeilenenden identisch. Größe und SHA-256 aller sechs betroffenen HTML- und JS-Dateien stimmen mit `content/payload-index.json` überein.

## Grenze des Urteils

Die Prüfung belegt die Gleichwertigkeit der beiden Umstellungen auf Daten-, Logik- und Einbindungsebene. Kein visueller Browservergleich, kein Neubau und keine Freigabe zur Lizenzkennzeichnung oder Veröffentlichung.

**Gesamtsuite laut Rick:** 461 bestanden, 4 fehlgeschlagen. Drei Electron-Fehler (`spawn EBUSY`); isolierter Nachlauf 9/9 bestanden. `tests/lf01-identity.test.js:115–117` verlangt einen leeren Git-Status für zwei Modulpfade. Die noch nicht eingecheckte Trennung unter `modules/it-systemintegration` verletzt diese Voraussetzung. Das ist kein Nachweis einer Lerninhaltsabweichung. Die Gesamtsuite nach dem Commit im sauberen Arbeitsbaum erneut ausführen; ein vollständig erfolgreicher Gesamtlauf ist für diesen Prüfstand nicht belegt.
