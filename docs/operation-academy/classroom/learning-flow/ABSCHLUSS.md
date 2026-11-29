# LEARNING FLOW – Lektionsabschluss

## Stand

- Branch: `feature/classroom-learning-flow`
- Ausgang: `2d554fe`
- Worktree: `D:\Desoworks\Workspace\Academy-classroom-learning-flow`
- Abschluss-Commit: steht im Fenstertitel der Vorschau. Dieser Bericht gehört zu demselben Commit.

Kein Push, kein Merge, kein Release, keine Installation.

## Umgesetzt

Am letzten Lernschritt ersetzt „Etappe abschließen“ den deaktivierten Weiter-Knopf. Die Ansicht zeigt den Etappentitel, den bestehenden Lernfortschritt, den Lernerfolg nur der Verständnisfragen, die formale Praxisprüfung getrennt davon, offene Pflichtaufgaben, die nächste Etappe und die Knöpfe „Zurück zum Lernfeld“ und „Nächste Etappe“.

Die nächste Etappe ist nur aktiv, wenn der Katalog sie freigibt. Etappe 2 bleibt deaktiviert mit dem vorhandenen Grund. Es gibt keine Bescheinigung und keine neuen Punkte.

`abschluss.js` kennt kein Lernfeld und keinen Beruf. Die Zählung bleibt `lektionsFortschritt` und `erfolg`.

Historische Anzeigen ersetzen `belegt`, `teilweise belegt` und `noch nicht belegt` nur im sichtbaren Text. `richtig` und `teilweise` bei Fragen bleiben. Rohwerte in den Versuchen bleiben.

Aggregierte Fortschrittsanzeigen sagen, dass nur verfügbare Lerninhalte zählen. Die Zahlen sind unverändert.

Nach dem Hinweis von SMITH: Der Fortschritt steht nur einmal. Der Fokus geht auf die Abschlussüberschrift. Der Versionshinweis spricht nicht mehr vom Rohwert. Der Knopf „Etappe abschließen“ verschwindet, sobald die Ansicht offen ist.

## Komponenten

- `modules/fachinformatiker-systemintegration/web/js/abschluss.js`
- Verdrahtung in `web/js/app.js`, Stil in `web/css/classroom.css`, Skript in `web/index.html`
- QA-Start `lernstart=e1-abschluss`, exakt, in `src/window.js` und `src/renderer/module.js`

## Prüfung

`node --test tests/*.test.js`: 282 bestanden, 0 fehlgeschlagen. Davon 8 neue Tests in `tests/classroom-abschluss.test.js`.

TERMINUS: kein Befund zur Wiederverwendung und Datenhaltung. Bericht: `TERMINUS-ABSCHLUSS.md`.

SMITH: aus Azubi-Sicht verständlich, kein vorgetäuschtes Bestehen. Bericht: `SMITH-ABSCHLUSS.md`. Die drei Hinweise oben sind danach korrigiert. SMITH hat die Korrektur nicht erneut gelesen.

GLADOS: eingeschränkt. Statisch nachvollzogen, keine eigene Laufzeit-, Theme-, Tastatur- oder Klickprüfung. Bericht: `GLADOS-ABSCHLUSS.md`.

ROBOCOP: kein Blocker für diese lokale Vorschau. Rechte bleiben `content.read` und `progress.write`. Keine neuen Netzziele, keine KI, keine Versuchslöschung. Die iframe-Sandbox ist nicht angefasst und bleibt offen. Bericht: `ROBOCOP-ABSCHLUSS.md`.

Keine visuelle Prüfung aller 24 Theme- und Akzentkombinationen in diesem Lauf.

## Vorschau

Profil nur `Academy-CLASSROOM-LEARNING-FLOW-ABSCHLUSS`. Start auf die Abschlussansicht von Etappe 1. Andere Academy-Fenster werden nicht beendet.

## Offen

- Sichtprüfung durch den Commander.
- iframe-Sandbox vor jeder Veröffentlichung.
- Theme- und Tastaturprüfung in der laufenden Vorschau, nicht durch GLADOS ausgeführt.
