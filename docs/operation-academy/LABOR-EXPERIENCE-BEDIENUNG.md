# Labor Experience – Bedienung des Prototyps

Lokale Datei, nicht in der installierten Academy:

`D:\Desoworks\Workspace\Academy\prototypes\labor-experience\index.html`

Im Browser öffnen. Darstellung oben rechts: Hell, Dunkel, Kontrast. Das sind die vorhandenen Academy-Themes, keine neue Palette.

## Ablauf

1. Auftrag lesen. Mira meldet nur, dass der Dienst nicht erreichbar ist.
2. Im Plan ein Element wählen. Pfeiltasten bewegen die Auswahl. Eingabe oder Klick untersucht das Element, wenn es genau eine Prüfung hat.
3. Switch und Dienst haben mehrere Prüfungen. Die Knöpfe stehen direkt unter dem Plan.
4. Der Befund erscheint am Element und im Text darunter. Vor der Prüfung sieht jede Leitung gleich aus: gestrichelt, „Noch nicht geprüft“.
5. „Ursache festlegen“ bleibt zu, bis mindestens eine Prüfung gelaufen ist.
6. Eine Beobachtung ankreuzen, die den Fehler bestätigt. Dann Ursache und Behebung wählen. „Diagnose prüfen“ erklärt die Entscheidung an derselben Stelle.
7. Hilfe: zuerst „Kleiner Tipp“, dann „Nächster Schritt“, dann „Erklärung“. Es ist immer nur eine Hilfe sichtbar.
8. „Fall aufgeben und Lösung ansehen“ zeigt die Musterlösung. Vorher nicht.
9. „Von vorn“ setzt nur diesen Prototyp zurück. Es schreibt keinen Lernstand.

Der erste Prototyp enthält einen interaktiven Fall. IP-Konfiguration und DNS bleiben fachlich im bestehenden Kern und kommen erst nach der Sichtprüfung in diese Fläche.

## Prüfung hier

`node --test prototypes/labor-experience/labor-flaeche.test.js`

Das ist kein Fensterklick. Der Fensterlauf ist getrennt zu dokumentieren.
