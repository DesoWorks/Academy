# Fassung und Lernfortschritt

Stand 29.12.2026. Gilt für künftige Fragenänderungen im IT-Modul. Keine Migration bestehender Stände. Keine Produktfreigabe.

Zwei Zustände bleiben getrennt.

Ein Prüfungsversuch ist der gespeicherte Antwortsatz mit seiner Fassung. Er wird nur gegen den Fragensatz dieser Fassung angezeigt und bewertet.

Ein zentraler Abschluss ist `abgeschlossen(id)`. Er darf einen alten Versuch nicht als Beantwortung neuer Fragen lesen. Er darf einen bereits erworbenen Abschluss auch nicht still löschen, nur weil sich der Wortlaut geändert hat.

## Wann eine neue Fassung nötig ist

Neue Fassung, wenn sich der Fragentext oder die richtige Sache ändert.

Keine neue Fassung, wenn nur die Länge einer Option geändert wird und Frage, richtige Sache und Buchstabe gleich bleiben. LF8 in `f45db66` ist dieser Fall.

## Wenn sich die Buchstabenfolge ändert

Altfragen bleiben bytegleich als Fassung 1. Neue Versuche schreiben `fassung: 2`. Der zentrale Schlüssel für Fassung 2 gilt nur bei `fassung === 2`. Ein Stand ohne diese Kennung bleibt beim alten Schlüssel. LF1 und LF3 arbeiten so. LF7 soll so arbeiten, sobald die Nachprüfung das belegt. Gespeicherte Antworten werden nicht umgeschrieben.

## Wenn sich der Text ändert, die Buchstaben aber gleich bleiben

Der alte Versuch bleibt an den alten Fragen hängen. Dieselbe Buchstabenfolge ist kein Nachweis, dass die neuen Fragen beantwortet wurden.

Ob der zentrale Abschluss dann erhalten bleibt, ist eine Entscheidung des Commanders je Lernfeld. Sie wird nicht still von einem Feld auf das nächste kopiert.

Bisher im Baum, nicht als allgemeine Regel:

- LF5 verlangt `fassung === 2`, sonst kein zentraler Abschluss. Die Folge ist gleich, die Fragen sind neu.
- LF6 und LF9 behalten den zentralen Abschluss auch ohne Kennung, weil die Folge gleich ist. Die Anzeige trennt die Versuche. Bei LF9 sind Frage 18 und 23 neu, die Buchstaben nicht.

Keine pauschale Umwertung und keine pauschale Entwertung ohne Auftrag.

## Was nicht passiert

Keine stillen Umschlüsselung gespeicherter Stände. Kein Löschen eines Versuchs, weil eine Fassung dazukommt. Keine Katalogöffnung aus dieser Regel.
