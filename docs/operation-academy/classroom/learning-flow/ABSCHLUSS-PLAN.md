# Etappenabschluss – Plan

Done heißt: Am letzten Lernschritt ist „Etappe abschließen“ aktiv und öffnet eine kataloggetriebene Abschlussansicht. Kein Bestehen, keine neue Zählung, kein Push.

## Befund

- Der Sackgassen-Button steht in `modules/fachinformatiker-systemintegration/web/js/app.js`, `seiteLektion`, letzter Abschnitt ohne Ziel.
- Lektionen sind die Etappen aus `katalog.js`. Nur `e1` ist verfügbar. `e2` trägt den Grund „Noch nicht in der Lernplattform“.
- Lernfortschritt zählt verfügbare Pflichtaufgaben mit mindestens einem Versuch (`lektionsFortschritt`, `summiere`). Das bleibt.
- Lernerfolg zählt nur Verständnisfragen (`erfolg`). Die formale Textprüfung hat schon die sichtbaren Bezeichnungen in `formaleBezeichnung`. Historische Zeilen zeigen noch den Rohwert `a.verdict`.

## Schritte

1. Reine Funktion `abschluss.js`: nächste Etappe, offene Aufgaben, sichtbare Bezeichnungen. Keine Punkte, kein DOM, kein Beruf.
2. `app.js` verdrahtet den Button, die Ansicht und die historischen Bezeichnungen. Rohdaten bleiben.
3. Aggregierte Fortschrittsanzeigen sagen, dass nur verfügbare Lerninhalte zählen. Die Zahlen bleiben.
4. Tests, dann Sichtprüfung durch die Crew, Commit, Vorschau mit `lernstart=e1-abschluss`.

## Nicht

Kein Push, kein Merge, kein Release, keine Installation, keine neuen Lerninhalte, keine KI, keine Sandbox-Änderung, kein „Etappe abgeschlossen“.
