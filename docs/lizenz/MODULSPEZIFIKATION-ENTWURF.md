# Modulspezifikation, Entwurf

27.12.2026. Abgelöst durch `MODULSPEZIFIKATION.md`, Apache-2.0. Dieser Entwurf bleibt als Nachweis der Grenze. `src/modules/spec.js` bleibt im Core und steht nicht unter Apache-2.0.

Die Spezifikation beschreibt nur die Nachrichtenform. Prüfung, Herkunft und Vertrauen bleiben im Core.

## Grenze

| Teil | Ort | Vorgesehene Lizenz, noch nicht eingetragen |
|---|---|---|
| Diese Beschreibung | `docs/lizenz/MODULSPEZIFIKATION-ENTWURF.md` | Apache-2.0, erst wenn sie kein GPL-Werk enthält und die Veröffentlichung freigegeben ist |
| Validierung und Vertrauensprüfung | `src/modules/spec.js`, `src/modules/manager.js` | GPL-3.0-only, noch nicht eingetragen |
| Lerntexte | getrennte Datendateien | nicht pauschal; bestehende Angaben bleiben |

## Manifest `desoworks.academy.module`, Formatversion 1

Pflichtfelder, wie der Core sie heute verlangt: `format`, `formatVersion`, `id`, `name`, `description`, `publisher`, `version`, `license`, `language`, `core`, `dependencies`, `permissions`, `sizeBytes`, `subject`, `audience`, `status`, `review`, `trust`, `entry`, `files`.

`format` ist `desoworks.academy.module`. `id` besteht aus Kleinbuchstaben, Ziffern, Punkt und Bindestrich, mit mindestens einem Trenner und höchstens zwölf. `trust` ist einer von `private`, `community`, `reviewed`, `official`.

## Nutzlastindex `desoworks.academy.payload-index`, Formatversion 1

Jeder Eintrag nennt `path`, `sha256` und `size`. Der Core prüft Größe und Prüfsumme. Diese Prüfung gehört nicht in die Spezifikation als ausführbarer Code.

## Was dieser Entwurf nicht ist

Er installiert nichts und signiert nichts. Die angewendete Zuordnung steht in `ZUORDNUNG.md`. Die Manifeste nennen die Teilung und bleiben unsigniert.
