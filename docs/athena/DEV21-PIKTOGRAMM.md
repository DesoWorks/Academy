# DEV.21 – ATHENA-Piktogramm

Vorläufige Entscheidung, nicht die des Commanders.

Leonardo ist an der Abrechnung gestoppt. Die drei Zeichen sind deshalb hier als SVG gezeichnet, nicht als generiertes Bild.

## Vorläufig eingebaut

`src/renderer/brand/athena-eule.svg`

Stilisierte Athene-Eule, Fläche in `currentColor`, Augen und Schnabel über `--bg`. Bei 24 px bleiben Ohren, zwei Augen und der Schnabel unterscheidbar. Hell- und Dunkelmodus folgen der Schriftfarbe des Knopfes.

Die endgültige Wahl bleibt beim Commander.

## Alternativen, nicht eingebaut

- `src/renderer/brand/athena-buch.svg` – aufgeschlagenes Lernbuch.
- `src/renderer/brand/athena-ki.svg` – zwei Sterne, kein Gehirn.

## Sitz

Die schwebende Schaltfläche trägt die id `athena-eule`. Sie bleibt vom Back-to-top getrennt. Keine externe Bilddatei im Knopf, das SVG wird inline eingesetzt.
