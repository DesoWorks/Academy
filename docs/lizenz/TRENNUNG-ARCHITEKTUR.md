# Wortgleiche Trennung, Architektur

27.12.2026. Branch `feature/lizenz-trennung`, Ausgang `2de6d11`. Der ATHENA-Arbeitsbaum bleibt unangetastet.

## Schnitt

Lerndaten liegen in eigenen Dateien. Auswertung und Darstellung bleiben im bisherigen Code. Die HTML-Seiten laden die Daten vor dem Code. Es gibt keinen sichtbaren neuen Bedienelement.

| Bisher | Daten | Code |
|---|---|---|
| `web/js/lf3-dhcp.js` | `web/js/lf3-dhcp-fragen.js`, Array `Q` | Auswertung, Fortschritt, Anzeige |
| `web/js/pc-explorer.js` | `web/js/pc-explorer-daten.js`, 22 Datenamen bis `LABELS` | Zeichnung, Interaktion, `aktuelleAnsicht` |

`IO_KLASSE` und `MB` bleiben im Code. Das sind Zeichenkonstanten, keine Lerntexte.

`module-daten.js` bleibt eine Datei. Der KMK-Kommentar ist eine eigene Ausrichtungsaussage, kein übernommener Lehrplantext. Eine Trennung würde hier keine Lizenzgrenze schaffen.

## Nachweis

`tests/lizenz-trennung.test.js` vergleicht die ausgelagerten Daten mit dem Stand vor der Trennung. Erlaubt ist nur die bereits genehmigte BGA-Namenskorrektur auf `Janke at English Wikipedia`. Lizenz der Fotos bleibt CC BY-SA 3.0 beziehungsweise CC BY-SA 4.0.

## Nicht getan

Keine SPDX-Zeile. Keine LICENSE-Datei. Manifeste bleiben `UNLICENSED`. Versionen bleiben `0.3.1-dev.16` und `1.0.16`. Der Nutzlastindex führt die neuen Größen, damit die Installation die Dateien noch prüfen kann. Dieser Branch ist deshalb kein stiller Ersatz für die installierte DEV.16.
