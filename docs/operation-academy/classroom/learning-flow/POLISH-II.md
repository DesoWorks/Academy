# LEARNING FLOW – Final Polish II

**Rick · 29.11.2026 · Branch `feature/classroom-learning-flow`**

Ausgangsstand `ee57623`. Der Abschlusscommit steht im Fenstertitel der Vorschau.

## Umgesetzt

- „Neue Aufgabenrunde“ steht einmal im Kopf des Wissenschecks, nicht mehr an jeder Frage. Die Runde gilt für alle Fragen der aktuellen Etappe. Geeignete Auswahlaufgaben werden unabhängig neu gemischt. Eingaben und Auswertungen werden zurückgesetzt. Hilfetexte werden geschlossen, die gespeicherte Hilfestufe bleibt. Versuche bleiben. Andere Lernschritte, Entwürfe und Etappen bleiben.
- Bei vorhandenen Eingaben erscheint die Bestätigung im Seiteninhalt. `window.confirm` fällt im Modul-iframe ohne `allow-modals` still auf Abbruch. Die Sandbox wurde dafür nicht geöffnet.
- Individuelles Prüfen und Zurücksetzen bleibt. Zurücksetzen mischt nicht.
- Wiederverwendbare Funktion: `src/renderer/learn/round.js`. Der Wissenscheck übergibt die Fragen seiner Etappe, keinen LF1-Sonderfall.
- Musterlösung der Ausbildungsrolle: D2 für Team und Ausbilder, D8 für die Lernorte. „D2 oder D8“ ist weg. Die formale Prüfung bleibt unverändert und liefert weiter belegt.
- Der Satz zur Einzelmarkierung steht nur bei Mehrfachauswahl.

## Prüfungen

- `node --test tests/*.test.js`: 274 bestanden, 0 fehlgeschlagen. Neu: `tests/classroom-round.test.js`.
- TERMINUS: kein Befund zur Wiederverwendbarkeit. Die Wiederherstellung prüft die gespeicherte Ordnung, nicht einen kompletten Academy-Neustart von der Platte.
- SMITH: beide Restbefunde behoben. Keine Live-Sichtprüfung.
- GLADOS: eingeschränkt. Statisch gedeckt, keine eigene Laufzeit- oder Browserprüfung. Der Dialogabbruch ist kein integrierter Klicktest.
- ROBOCOP: kein Blocker für die lokale QA-Vorschau. Keine neuen Rechte, kein Versand, keine Versuchslöschung. iframe-Sandbox bleibt offen und ist nicht angefasst.

## Nicht ausgeführt

- Keine visuelle Prüfung aller 24 Theme- und Akzentkombinationen.
- Kein Desktop-Neustart als Persistenznachweis der Antwortreihenfolge. Die Ordnung wird mit dem Lernstand geschrieben.
- iframe-Sandbox nicht behoben.

## Grenzen

Kein Push, kein Merge, kein Release, keine Installation, keine KI, keine neuen Lernfelder, keine produktiven Lernprofile. Die bisherige Vorschau `ee57623` wurde nicht geschlossen.
