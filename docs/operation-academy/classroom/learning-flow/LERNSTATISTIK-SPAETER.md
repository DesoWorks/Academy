# Lernstatistik später unterscheiden, nicht jetzt rechnen

**TERMINUS / SMITH · Final Polish · 29.11.2026**

Diese Notiz beschreibt nur, wie spätere Lernstatistiken die vier Bearbeitungsarten auseinanderhalten können. Sie führt keine Punkte, keine Auszeichnungen und keine Änderung der bestehenden Lernerfolgszählung ein. Die Bewertungsstrategie für Lernfeld- und Lehrjahrestests bleibt einer eigenen Entscheidung des Commanders vorbehalten.

## Was heute schon liegt

- Gestufte Hilfe speichert in `progress.hints[aufgabenId]` eine Zahl: 0 nicht geöffnet, 1 Denkhinweis, 2 Vertiefung, 3 Musterlösung. Die Stufen werden nur nacheinander freigeschaltet. Quelle: `hilfeBox` in `app.js`.
- Ein Versuch hängt an `attempts` und ist append-only. Er speichert Urteil, Antwort, Aufgaben-ID und Regelversion. Er speichert heute nicht, welche Hilfestufe beim Prüfen offen war. Quelle: `haengeVersuchAn` in `classroom-speicher.js`.
- Lernerfolg zählt nur das letzte Urteil von Verständnisfragen. Die formale Belegprüfung des Handlungsprodukts zählt nicht. Quelle: `erfolg` in `app.js`.
- Antwortreihenfolge liegt getrennt in `progress.orders`. Sie ist keine Bewertung und darf nicht in eine Statistik einfließen.

## Vier Arten, ohne neue Wertung

Eine spätere Auswertung liest die Hilfestufe, die zum Zeitpunkt des Prüfens galt. Sie ändert das Urteil nicht.

| Art | Erkennungsmerkmal | Was sie nicht bedeutet |
| --- | --- | --- |
| Selbstständig gelöst | Beim Prüfen war `hints` für diese Aufgabe 0 oder fehlte, und das Urteil ist richtig. | Nicht automatisch „ohne Nachschlagen in der Fallmappe“. Die Fallmappe ist Arbeitsmaterial, keine Hilfe-Stufe. |
| Mit Denkhilfe gelöst | `hints` war 1, Urteil richtig. | Die Denkhilfe ist ein Impuls, keine Lösung. |
| Mit Vertiefung gelöst | `hints` war 2, Urteil richtig. | Die Vertiefung erklärt das Verfahren, nennt aber nicht die Musterlösung. |
| Nach Aufruf der Musterlösung gelöst | `hints` war 3 oder höher, Urteil richtig. | Das ist kein selbstständiges Lösen. Es darf später sichtbar getrennt werden, zählt aber in dieser Mission nicht anders. |

Teilweise und falsch bleiben eigene Urteile. Sie werden nicht in eine der vier Arten umgedeutet.

## Was eine spätere Umsetzung speichern müsste

Beim Anhängen des Versuchs die damals offene Hilfestufe mitschreiben, zum Beispiel `helpLevel`. Alte Versuche ohne dieses Feld bleiben historische Ergebnisse und werden nicht nachträglich umgerechnet. Ein Zurücksetzen der Eingabe und eine neue Aufgabenrunde löschen die Versuche nicht. Eine neue Runde darf die Stufe nicht still auf 0 setzen, sonst sähe ein Lösen nach der Musterlösung später selbstständig aus.

Keine neue Punkteformel, kein Badge, keine Änderung von `scoringMode`. Der bestehende Wert bleibt `categorical`.
