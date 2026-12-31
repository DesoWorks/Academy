# DEV.22 – sichtbarer Modulkatalog

31.12.2026. Lokale Entscheidung für den DEV.22-Kandidaten. Keine Produktfreigabe.

## Sichtbarer Katalog

`catalog/official.json` enthält genau diese fünf Einträge:

1. Fachinformatiker – Fachrichtung Systemintegration
2. Fachinformatiker – Fachrichtung Anwendungsentwicklung
3. Fachinformatiker – Fachrichtung Daten- und Prozessanalyse
4. Fachinformatiker – Fachrichtung Digitale Vernetzung
5. Verwaltungsfachangestellte

„Wissen weitergeben“ ist aus dem Katalog. Die Beispieldateien unter `modules/wissen-weitergeben` bleiben, weil die Modulverwalter-Tests sie brauchen. Es wird nichts gelöscht.

## Wohin der aktuelle FISI-Stand geht

Der aktuelle Lernstand bleibt im Paket `modules/it-systemintegration`. Sichtbarer Name und Angebotstitel sind jetzt „Fachinformatiker – Fachrichtung Systemintegration“. Die Modulkennung `desoworks.it-systemintegration` bleibt.

Grund: der Lernstand liegt im Ursprung `academy://desoworks.it-systemintegration`. Eine neue Kennung würde vorhandene Lernstände beim Update leer erscheinen lassen. Die Dateien des kleinen LF1-Schnitts unter `modules/fachinformatiker-systemintegration` bleiben auf der Platte, weil Classroom sie von dort liest. Dieser Schnitt ist nicht im Katalog und wird in „Meine Lernbereiche“ nicht als zweites Modul gezeigt.

Das ist keine Dateiverschiebung in den LF1-Schnitt und keine Löschung des bisherigen Pakets. Wer die Kennung trotzdem wechseln will, muss das ausdrücklich freigeben. Dann braucht es eine Kopie der Lernstände, bevor der Ursprung wechselt.

## Noch nicht entwickelt

Die drei weiteren Fachrichtungen und Verwaltungsfachangestellte sind angekündigt, ohne Installationspaket. Das blockiert den DEV-Kandidaten nicht.
