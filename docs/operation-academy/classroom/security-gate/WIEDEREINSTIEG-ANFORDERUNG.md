# Anforderung: fortschrittsabhängiger Wiedereinstieg

Status: dokumentiert, nicht implementiert.
Auftrag: Operation CLASSROOM – SECURITY GATE, Abschnitt 6.
Stand der Beschreibung: Commit `a5561b9` auf `feature/classroom-learning-flow`.
Diese Sicherheitsmission ändert den Button nicht.

## Wunsch des Commanders

Wenn eine Etappe zu 100 Prozent bearbeitet wurde und die nächste Etappe verfügbar ist, soll der bisherige Weiterlernen-Button stattdessen die nächste Etappe anbieten.

Das soll einheitlich auf der Lernfeldübersicht und auf der Ausbildungsübersicht funktionieren.

Vollständige Bearbeitung ist kein fachliches Bestehen.

## Ist-Stand im Referenzmodul

Datei: `modules/fachinformatiker-systemintegration/web/js/app.js`.

Ausbildungsübersicht, `seiteUebersicht`, etwa Zeile 346:

- Ohne gespeicherte Position: Button „Etappe 1 beginnen“.
- Mit gespeicherter Position: Überschrift „Weiterlernen“, Button „Weiterlernen“.
- Ziel ist die letzte Lernposition, also Etappe und Abschnitt aus `dok.progress.position`.
- Der Button prüft nicht, ob diese Etappe vollständig bearbeitet ist.

Lernfeldübersicht, `seiteJahr` mit gesetztem `fieldId`, etwa Zeile 508:

- Liegt die letzte Position in diesem Lernfeld: Hinweis „Wiedereinstieg“ und Button „Dort weiterlernen“.
- Sonst, wenn eine Etappe verfügbar ist: Button „Einstieg“ auf die erste verfügbare Etappe.
- Auch hier kein Wechsel auf die nächste Etappe bei voller Bearbeitung.

Die Lehrjahresübersicht hat keinen Weiterlernen-Button. Der Auftrag nennt Lernfeld und Ausbildungsübersicht, nicht die Lehrjahresübersicht.

## Was 100 Prozent hier heißt

`lektionsFortschritt` zählt verfügbare Pflichtaufgaben mit mindestens einem Versuch. `bearbeitet === gesamt` und `gesamt > 0` ist die vorhandene 100-Prozent-Grenze.

Das ist Lernfortschritt, kein Lernerfolg. Die formale Praxisprüfung und die Verständnisfragen bleiben getrennte Ergebnisse. Eine volle Bearbeitung darf nicht als bestanden, zertifiziert oder fachlich bewertet erscheinen.

Die Berechnungsgrundlage bleibt die bestehende. Keine neue Punktezahl, keine neue Auszeichnung.

## Verhalten, das eine spätere Umsetzung erfüllen muss

1. Dieselbe Regel auf Ausbildungsübersicht und Lernfeldübersicht.
2. Nur die Etappe betrachten, auf die der bisherige Button zeigen würde, nicht ein fremdes Lernfeld.
3. Ist diese Etappe nicht zu 100 Prozent bearbeitet, bleibt das heutige Verhalten: letzte Position beziehungsweise Einstieg.
4. Ist sie zu 100 Prozent bearbeitet und die nächste Etappe im selben Lernfeld ist verfügbar, bietet der Button diese nächste Etappe an. Der Text muss sagen, dass die bisherige Etappe bearbeitet ist und die nächste beginnt. Er darf kein Bestehen behaupten.
5. Ist keine nächste Etappe verfügbar, bleibt der Wiedereinstieg in der bearbeiteten Etappe. Der Grund der Nichtverfügbarkeit bleibt zugänglich, wie bei den übrigen gesperrten Inhalten.
6. „Verfügbar“ bleibt `KAT.oeffenbar` beziehungsweise `verfuegbar`. Keine Etappe öffnen, die der Katalog sperrt.
7. Historische Versuche, Entwürfe und die gespeicherte Position bleiben erhalten. Der Button ändert den Lernstand nicht, er navigiert nur.
8. Die Komponente muss für andere Ausbildungsmodule taugen. Keine fest verdrahtete LF1-Sonderregel und keine neuen Abteilungen oder Lerninhalte.

## Nicht Bestandteil dieser Anforderung

- Keine Änderung der Bewertungsstrategie.
- Keine Gleichsetzung von Bearbeitung und Bestehen.
- Keine Umsetzung in der Sicherheitsmission.
- Keine neue Berechtigung.
