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
