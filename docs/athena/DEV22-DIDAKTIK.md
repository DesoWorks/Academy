# DEV.22 – QA der Antwortpositionen und Rückmeldungen

31.12.2026 · FISI · `feature/athena-dev22-didaktik` · Basis `d89fbd3` laut Auftrag, Git-Status nicht separat geprüft.

## Befunde zur Anzeige

[Einzelzählung und Sollfolgen](DEV22-POSITIONEN.md)

- **LF6:** `lf6-kontrolle.js` hat in der aktuellen Fassung den Block `acbbaccba` zweimal und dessen erste sechs Zeichen ein weiteres Mal. Das sind 8/8/8 richtige Positionen. `lf6-kontrolle-rest.js:93–103` läuft direkt durch `frage.optionen` und nutzt `optionIndex` für die Buchstaben. Der wiederkehrende Block erreicht also die Anzeige. Nachweis: Fragen 1–9 mit 10–18 und 1–6 mit 19–24 vergleichen.
- **LF8 und LF9:** je 8/8/8, durchgehend `abc`. Der Schlüssel rotiert, die Anzeige aber wird bereits je Seitenbesuch zufällig gemischt (`lf8-kontrolle.js:48–58`, `lf9-kontrolle.js:70–80`). Das ist keine nachgewiesene sichtbare ABC-Rotation. Die neue Anforderung ist eine reproduzierbare Reihenfolge auch nach dem Neuladen.
- **LF7:** In der alten Fassung achtmal `abc`, im aktuellen Satz 8/8/8 ohne starre Periode. `lf7-kontrolle.js:76–91,105–113` mischt vor der Auswahl der Fassung. Nur Altversuche benötigen eine stabile Anordnung wegen einer starren Folge. Beim Zurücksetzen die Fassung erneut berücksichtigen.
- **LF1–5:** Keine starre Gesamtfolge in den aktuellen Sätzen. Insbesondere LF2 trotz 8/8/8 nicht ändern. Kein Nachweis für eine notwendige Korrektur allein durch Häufungen.

## Prüfkriterien für die Umsetzung

Die Anzeige darf nur eine frische Liste von Originalindizes verwenden. Je Kontrolle und Frage wird eine stabile Kennung aus der bisherigen Kontroll-ID und dem unveränderten Frageindex bzw. der vorhandenen ID benötigt. Keine Abhängigkeit von der Antwort, vom Zeitpunkt, von der Besuchsnummer oder von einem zusätzlichen Speicherwert. In LF6 den Originalindex für `buchstabe`, `value`, ID und Vergleich verwenden. In LF8/9 nur die Erzeugung von `anordnung` austauschen. Bestehende Auswertung, Schlüssel, Inhalt, Anforderungen an die Abgabe und Sperren beibehalten.

Prüfablauf: Für jede betroffene Fassung die korrekten sichtbaren Indizes aus den Permutationen ableiten und auf Periodizität prüfen. Wiederholte Aufrufe müssen die gleiche Folge ergeben. Jede Option muss genau einmal vorkommen. Eine absichtlich falsche und eine richtige Auswahl vor und nach erneutem Laden vergleichen; bei Abgabe müssen die bisherigen Originalwerte zählen. Begonnene und gesperrte Altstände getrennt prüfen. Keine Erfolgsquote als Korrekturziel vorgeben.
