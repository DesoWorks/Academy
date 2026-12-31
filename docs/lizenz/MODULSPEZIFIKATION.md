# Modulspezifikation

SPDX-FileCopyrightText: 2026 Dennis Sobotta
SPDX-License-Identifier: Apache-2.0

Copyright 2026 Dennis Sobotta

Licensed under the Apache License, Version 2.0. The full text is in `LICENSES/Apache-2.0.txt`.
You may not use this file except in compliance with the License.

Dieses Dokument beschreibt nur die Nachrichtenform des Modulvertrags.
Es ist kein SDK und keine Distributionsplattform.
Prüfung, Herkunft, Vertrauen und Sicherheitsgrenzen bleiben im Academy-Core und stehen unter GPL-3.0-only.
`src/modules/spec.js` und `src/modules/manager.js` gehören nicht zu diesem Dokument.

## Manifest `desoworks.academy.module`, Formatversion 1

Pflichtfelder: `format`, `formatVersion`, `id`, `name`, `description`, `publisher`, `version`, `license`, `language`, `core`, `dependencies`, `permissions`, `sizeBytes`, `subject`, `audience`, `status`, `review`, `trust`, `entry`, `files`.

`format` ist `desoworks.academy.module`.
`trust` ist einer von `private`, `community`, `reviewed`, `official`.

## Nutzlastindex `desoworks.academy.payload-index`, Formatversion 1

Jeder Eintrag nennt `path`, `sha256` und `size`.
Die Prüfung von Größe und Prüfsumme gehört zur Core-Implementierung, nicht in dieses Dokument.

## Grenze

Wer nur diese Beschreibung nutzt, erhält keine Rechte an der Core-Implementierung.
Wer den Core nutzt, bleibt an GPL-3.0-only gebunden.
Die Apache-2.0-Lizenz dieses Textes ändert daran nichts.

## Nachricht Vertrag v2

Dieses Dokument beschreibt nur die Felder. Prüfung, Herkunft, Sperre und Ausführung bleiben im Academy-Core unter GPL-3.0-only.

Pflicht: `version` ist `v2`. `modul` und `seitenId` nennen die beobachtete Installation. `modus` ist `lernen`, `ueben` oder `pruefung`.

Optional: Lernfeld, Lektion, Lernziel, Inhalt, Ausschnitt, Begriffe, Aufgabe, Fortschritt von 0 bis 100, Ort `theorie`, `werkstatt` oder `kontrolle`, Kontrollzustand `keine`, `vorbereitung`, `laufend` oder `abgeschlossen`, Ergebnis nach Abschluss als `{ richtig, von: 10 }`, Fachrahmen mit Zielen, Quellen und Hinweis, deklarative Werkstattfelder, lesende Fähigkeiten mit Kennung, Version `1` und Verfügbarkeit.

Für den aktuellen Lernschritt: `lektion`, `lernziel` und optional `abschnitt` (je höchstens 120 Zeichen), `ausschnitt` oder `inhalt` (je höchstens 400 Zeichen), `beispiele` (Liste mit bis zu zwei Texten von je höchstens 160 Zeichen) und `uebungshinweis` (höchstens 240 Zeichen, für `ueben`). Keine Lösungsdaten. Bei Wechsel des Lernschritts ersetzt ein vollständiges v2-Angebot das vorige.

`aktionen` ist leer. Diese Beschreibung führt keine Aktion aus und vergibt kein Recht.
