# Academy – Architekturprüfung der Lerninhaltstrennung

27.12.2026 · TERMINUS · `Academy-lizenz-trennung`, Branch `feature/lizenz-trennung` · Vergleich mit `2de6d11` und `docs/lizenz/TRENNUNG-ARCHITEKTUR.md`

**Urteil: Bestätigt – die Trennung entspricht der freigegebenen Architektur und bewahrt den Wortlaut der Lerninhalte.**

Unter `modules/it-systemintegration/web/js/` liegen jetzt zwei neue Datendateien:

| Datendatei | Ausgelagert | Im bisherigen Code verblieben |
|---|---|---|
| `lf3-dhcp-fragen.js` | Array `Q` mit vier Fragen, Antwortoptionen, Lösungen und Feedback | `lf3-dhcp.js`: Auswertung, Fortschritt, Speicherung und Anzeige |
| `pc-explorer-daten.js` | 22 Datenfelder von `QUELLEN` bis `LABELS` | `pc-explorer.js`: Zeichnung, Interaktion, `aktuelleAnsicht` und die Zeichenkonstanten `IO_KLASSE` und `MB` |

Beide HTML-Seiten laden die Daten vor dem zugehörigen Code. Der HTML-Vergleich zeigt nur die zusätzlichen Skripteinbindungen.

`module-daten.js` blieb zu Recht ungetrennt und gegenüber `2de6d11` unverändert. Der Kommentar beschreibt die eigene Ausrichtung am KMK-Rahmenlehrplan und nennt die FIAusbV. Er zitiert keine Lehrplanpassage. Eine weitere Aufteilung würde hier keine zusätzliche Lizenzgrenze schaffen.

**Nachweis:** `node --test tests/lizenz-trennung.test.js` ergab 2 bestandene Tests, 0 Fehler (Exit 0). Ein zusätzlicher automatisierter Direktvergleich mit `git show 2de6d11:…` bestätigte die Datenblöcke und die verbleibende Fachlogik. Einzige Textänderung in den ausgelagerten Daten: die genehmigte BGA-Fotoangabe „Janke at English Wikipedia“ in Urheberfeld und Bildunterschrift. Die Fotolizenzen blieben unverändert.

Die Architekturprüfung ersetzt weder die funktionale Gesamtabnahme noch die Rechteklärung oder Veröffentlichungsfreigabe.
