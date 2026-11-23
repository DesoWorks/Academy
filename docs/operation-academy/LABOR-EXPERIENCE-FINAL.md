# Labor Experience – Abschluss

Stand: 2026-11-23. Lokaler Prototyp. Keine Veröffentlichung.

## Was du öffnest

`D:\Desoworks\Workspace\Academy\prototypes\labor-experience\index.html`

Im Browser öffnen. Oben rechts Hell, Dunkel oder Kontrast. Das sind die Academy-Themes. Der Prototyp steht nicht in der Lernnavigation und schreibt keinen Lernstand.

Bedienung: `docs/operation-academy/LABOR-EXPERIENCE-BEDIENUNG.md`

Vorschau, Headless-Chrome 1400×1100, kein Klick in der installierten Academy:

- `docs/operation-academy/labor-experience/auftrag.png`
- `docs/operation-academy/labor-experience/nach-pruefung.png`
- `docs/operation-academy/labor-experience/dunkel.png`

`#nach-pruefung` führt nur die Prüfungen aus, die ein Klick auf Kabel und Dienst auch ausführt. Die Lösung zeigt er nicht.

## Ablauf

1. Auftrag. Dieselbe Meldung wie im bestehenden Labor. Die Ursache steht nicht im Titel.
2. Untersuchen. Sechs Elemente: Mira-01, Patchkabel, Dose D-12, Gebäudeverkabelung (auf der Karte: Gebäude / Verkabelung), Switch SW-EG, Dienst Auftragskarte. Vor der Prüfung ist jede Leitung gestrichelt und mit „Noch nicht geprüft“ beschriftet.
3. Diagnose. Der Block bleibt zu, bis mindestens eine Prüfung gelaufen ist. Eine Beobachtung muss den Fehler bestätigen.
4. Beheben. Die Maßnahme erscheint erst nach einer Ursache.
5. Rückblick. Die Musterlösung kommt nur nach voller Wertung oder nach „Fall aufgeben“.

Die Bewertung ist `lf3-diagnose-kern.js`, unverändert. Raten ohne Untersuchung wird nicht vollständig. Ein DNS-Verdacht im physischen Fall wird abgelehnt. Hilfe: Kleiner Tipp, dann Nächster Schritt, dann Erklärung. Immer nur eine.

Interaktiv ist nur der physische Fall. IP und DNS bleiben im Kern und kommen nach deiner Sichtprüfung in diese Fläche.

## Prüfung hier

`node --test prototypes/labor-experience/labor-flaeche.test.js` endete mit 10 bestanden, 0 fehlgeschlagen.

`git diff --stat HEAD -- modules src` war leer, bevor dieser Bericht geschrieben wurde. Modulversion unverändert.

## Crew

TERMINUS: eingeschränkt. Der Fall ist zur Sichtprüfung geeignet. Ein Satz in der Kurzübung behauptete, ein aktiver Link schließe einen Kabeldefekt aus. Der Satz ist danach ersetzt: eine erkannte Verbindung beweist weder einen Defekt noch ein heiles Kabel. Sein Bericht beschreibt den alten Satz und die Ersatzformulierung. `docs/operation-academy/LABOR-EXPERIENCE-TERMINUS.md`

GLADOS: eingeschränkt. Ursache vor der Untersuchung nicht sichtbar. Hilfen und Bewertung im Test grün. Die Fläche liest sich noch als Kartenreihe, nicht als Raumplan. „Gebäudeverkabelung“ lief in ihrem Screenshot in die Nachbarkarte. Die Karte heißt danach „Gebäude“, die Rolle „Verkabelung“. Kein Fensterklick, Diagnose-Feedback im Browser nicht geprüft. `docs/operation-academy/LABOR-EXPERIENCE-QA.md`

ROBOCOP: Freigabe für die lokale Sichtprüfung, Schwere keine, kein Stable. Kein Netzwerk, kein Windows, kein Speicher, kein Schreibzugriff aufs Modul. CSP fehlt in dieser Einzeldatei. Vor einem Release muss `prototypes/` aus dem Paket bleiben. `docs/operation-academy/LABOR-EXPERIENCE-SECURITY.md`

## Übertragbarkeit

`docs/operation-academy/ACADEMY-LEARNING-EXPERIENCE-1.md`

Kurzer Lernschritt und Praxislabor sind zwei Formate. Andere Lernfelder sind nicht umgebaut.

## Git

Branch `feature/operation-labor-experience`, Basis `96cf324e8448b648f37e8f3861cd86be5b1e3018`, Prototyp-Commit `30708977c3c31c707fdc088be000309141fdc43c`. `main` und `dev` sind nicht angefasst. Kein Push, kein Merge, kein Release.

## Offen

Deine Sichtprüfung. Danach erst IP und DNS in dieselbe Fläche, nicht vorher. Die Grafik ist ein Plan aus Karten und Leitungsstücken, kein gezeichneter Raum. Auf kurzen Fenstern steht der Auftrag noch über dem Plan.
