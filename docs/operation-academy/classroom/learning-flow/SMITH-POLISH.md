# LEARNING FLOW – Final Polish aus Azubi-Sicht

**SMITH · 29.11.2026 · `feature/classroom-learning-flow` · Arbeitsstand auf Basis `247da06`**

**Fazit:** Die Prüfung verrät bei einer unvollständigen Mehrfachauswahl keine fehlende richtige Aussage einzeln. Der Praxisauftrag verlangt ausdrücklich eine Fundstelle je Angabe. Die Rückmeldung beschreibt eine formale Textprüfung, keine fachliche Bewertung. Ein Praxisbeispiel bleibt bei der Zuordnung der Fundstellen unklar.

| Prüfpunkt | Befund aus Azubi-Sicht | Beleg |
| --- | --- | --- |
| Teilweise richtige Mehrfachauswahl | Wähle ich nur eine richtige Aussage, wird nur diese als richtig markiert. „Deine Auswahl ist noch nicht vollständig“ sagt mir, was ich als Nächstes tun kann, aber nicht, welche Aussage fehlt. Wähle ich auch eine falsche Aussage, werden nur gewählte Aussagen markiert; zusätzliche Korrekturtexte beziehen sich auf die gewählten falschen Aussagen. Nicht gewählte richtige und falsche Aussagen bleiben ohne Einzelurteil. Ändere ich die Auswahl, verschwindet die bisherige Prüfrückmeldung. Die vollständige Lösung bleibt über Denkhinweis → Vertiefung → Musterlösung erreichbar. | `app.js` Z. 710–731, 772–854; `bewertung.js` Z. 60–85, 193–205; `daten.js` Z. 214–231 |
| Fundstelle je Angabe | Ja. Im Praxisauftrag steht: „Jede geforderte Angabe braucht eine passende Fundstelle aus der Fallmappe. Schreibe die Fundstelle mit in das Antwortfeld, zum Beispiel ‚Fundstelle: D1‘.“ Damit ist klar, was ich angeben soll und wo. | `app.js` Z. 975–987 |
| Sichtbare Bezeichnungen | `k1` und `k3` erscheinen in der Praxisansicht und ihrer Gesamtprüfung nicht als Bezeichnungen. Stattdessen sehe ich die Nummer und den Wortlaut der Teilaufgabe. In der Fallmappe wird der Lesetext angezeigt, nicht der interne Zeilenschlüssel. | `app.js` Z. 859–865, 951–958, 1026–1036; `daten.js` Z. 73–79, 476–504 |
| „Angaben im Text erkannt“ | Mit dem direkt folgenden Satz ist das als formale Textprüfung verständlich. Einzel- und Gesamtprüfung sagen ausdrücklich, dass sie keine fachliche Bewertung ersetzen und nicht als Lernerfolg zählen. Das Häkchen allein könnte weiterhin wie „richtig“ wirken; der Text ordnet es ein. Der Check bestätigt weder, dass jede Angabe stimmt, noch, dass die genannte Fundstelle sie trägt. | `app.js` Z. 777–781, 884–909, 1021–1036; `bewertung.js` Z. 104–190 |
| Positionsabhängige Musterlösungen | In den 17 Verständnisfragen steht weder „Antwort a“ noch „Richtig sind a und b“. Hinweise, Rückmeldungen und Lösungen beziehen sich auf Inhalte. „Angebot A“ und „Satz 1“ bezeichnen feste Elemente der Fallmappe; „Version 1“ bezeichnet den vorgegebenen Text der Aufgabe. Das sind keine Positionen gemischter Optionen. | `daten.js` Z. 184–471, insbesondere Z. 252–280, 370–379, 400–413 |

## Redaktionelle Restpunkte

1. **Praxis, Ausbildungsrolle:** Die Musterlösung nennt am Ende „Fundstelle: D2 oder D8“. Das lässt offen, welcher Teil der Antwort durch welche Unterlage belegt ist, obwohl die Anleitung eine passende Fundstelle je Angabe verlangt. Die bereits in der Vertiefung/den Unterlagen vorhandenen Quellen im Beispiel den jeweiligen Angaben direkt zuordnen, statt sie als Alternative anzuhängen. Keine Änderung der Prüfregel. (`daten.js` Z. 18–22, 60–67, 488–496)
2. **Wissenscheck:** „Die Prüfung markiert nur ausgewählte Aussagen“ steht auch über Einfachauswahl und Zuordnung. Die Einzelmarkierung gibt es hier aber nur bei Mehrfachauswahl. Diesen Satz bei Gelegenheit nur dort anzeigen. (`app.js` Z. 805–831)

## Prüfmethode und Grenze

Quellprüfung von [`app.js`](../../../../modules/fachinformatiker-systemintegration/web/js/app.js), [`bewertung.js`](../../../../modules/fachinformatiker-systemintegration/web/js/bewertung.js) und [`daten.js`](../../../../modules/fachinformatiker-systemintegration/web/js/daten.js), abgeglichen mit [SMITH-AZUBI.md](./SMITH-AZUBI.md). `node --test tests/classroom-final-polish.test.js`: 9 bestanden, 0 fehlgeschlagen. Ein separater Node-Aufruf hat für die einzige Mehrfachfrage alle 16 Teilmengen der vier Optionen geprüft (`2⁴`, einschließlich leerer Auswahl): Nicht gewählte Optionen waren durchgehend neutral. Zusätzlich wurden 51 Hilfestufen in 17 Fragen ausgelesen und die Rückmeldungen bei unvollständiger Auswahl mit mindestens einem Treffer geprüft. Keine visuelle Laufzeitprüfung durch SMITH; keine Code- oder Fachänderung.
