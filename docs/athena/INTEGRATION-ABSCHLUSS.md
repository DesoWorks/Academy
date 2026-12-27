# ATHENA – Integration der Lizenzkennzeichnung

27.12.2026. Keine Produktfreigabe. Kein Push. Keine Installation. Versionen bleiben `0.3.1-dev.16` und `1.0.16`.

## Gesichert vor der Zusammenführung

- `feature/athena` war uncommitted auf `2de6d11`. Lokal gesichert als `a046ff4`. Davor `npm test`: 484 bestanden, 0 fehlgeschlagen.
- `feature/lizenz-trennung` war sauber auf `040c9d0`. Gemeinsame Basis beider Zweige: `2de6d11`.

## Integration

Merge `f569172`, konfliktfrei. Die Lizenzdateien überschneiden sich nicht mit den ATHENA-Quelldateien.

Neue ATHENA-Dateien bleiben GPL-3.0-only über die bestehenden REUSE-Muster `src/**`, `tests/**` und `docs/**`. Apache-2.0 bleibt ausschließlich `docs/lizenz/MODULSPEZIFIKATION.md`. Dort stehen jetzt auch die Nachrichtenfelder von Vertrag v2. Prüfung und Sperre bleiben im Core.

Der Status `lizenz` heißt `zugeordnet` statt `offen`. Die Live-Anmeldung bleibt geschlossen. `verbindungStarten` gibt weiter `nicht-zulaessig` zurück.

## Prüfung

Nach der Statuskorrektur: `npm test`, 486 bestanden, 0 fehlgeschlagen.

TERMINUS: Zuordnung korrekt, Apache-Grenze unverändert. Die zwei gemeldeten Abweichungen, veralteter Lizenzstatus und fehlende Nachrichtenfelder, sind vor diesem Abschluss nachgezogen.

GLADOS: statischer Vergleich `a046ff4` gegen `f569172` ohne Funktionsverlust an Vertrag, Tutor, Kontext, Sperre und Testadapter. Kein eigener Testlauf. Die spätere Statuskorrektur ist durch den erneuten Testlauf von Rick abgedeckt.

ROBOCOP: keine konkreten Brüche. Keine erweiterte Gewährung, kein Codex-Client, kein Geheimnis.

## Nicht geschehen

Push, Installation, Versionswechsel, Live-Aktivierung, GalaxyNetOS, NIGHTFALL.
