# Operation CLASSROOM – Refinement QA

**Prüfart:** unabhängige statische Quelltextprüfung gegen die übergebenen CLASSROOM-Kriterien  
**Urteil:** **EINGESCHRÄNKT** – mehrere Kriterien sind im Quelltext nachvollziehbar adressiert; Datenpersistenz für Fehlerberichte ist nicht belastbar nachgewiesen. Electron-Laufzeitprüfung und visuelle Abnahme sind offen.  
**Arbeitsstand:** Branch `feature/operation-classroom`, HEAD `06d22f1c3f7e23f12661d8e2112c6efda02a1c1d`. Vorhandene Änderungen sind uncommitted; dieser Bericht wird als weiteres Arbeitsartefakt angelegt. Keine produktiven Dateien geändert.

## Umfang und Methode

Geprüft wurden:
- `modules/fachinformatiker-systemintegration/web/js/app.js`
- `modules/fachinformatiker-systemintegration/web/css/classroom.css`
- `modules/fachinformatiker-systemintegration/web/index.html`
- `modules/fachinformatiker-systemintegration/web/js/classroom-speicher.js`
- `modules/fachinformatiker-systemintegration/web/js/bewertung.js`

Die Bewertung ist eine Code-Inspektion. Laut übergebenem Lead-Kontext wurden `node --test tests/classroom-platform.test.js tests/lf01-identity.test.js` mit 43 bestanden / 0 fehlgeschlagen ausgeführt; das ist hier nicht erneut ausgeführt worden und daher kein eigener Laufzeitnachweis. Electron wurde von mir nicht geöffnet oder bedient. Es gibt keine visuelle Abnahme.

## Kriterienbefunde

| Kriterium | Urteil | Beleg und Einschränkung |
|---|---|---|
| Aktiver Hover bleibt lesbar | Im CSS adressiert, visuell offen | `classroom.css`: Hover-Regel nimmt `[aria-current="true"]` und `[aria-pressed="true"]` aus; separate Aktivregeln gelten auch bei `:hover` und `:active` und setzen Akzent plus Aktivtext. Ob die Host-Tokens in hell/dunkel/kontrastreich tatsächlich ausreichenden Kontrast ergeben, ist ohne Electron-/Theme-Prüfung nicht bestätigt. |
| Karten einspaltig | Bestanden im Stylesheet | `.cr-karten` nutzt `grid-template-columns: minmax(0, 1fr)`. Die Dashboard-Panels `.cr-raster` bleiben absichtlich responsive mehrspaltig; das ist nicht dasselbe wie Lernfeld-/Lektionskarten. |
| Dashboard ohne Entwicklungsnotizen | Eingeschränkt / in sichtbarem Dashboard erfüllt | `app.js` zeigt dort Lernfortschritt, Lernerfolg, Auszeichnungen, Lernprofil und Lehrjahre; keine offensichtlichen Entwicklungsnotizen. Weitere Übersichtsansichten enthalten weiterhin Platzhalter bzw. Hinweise wie „Noch nicht in der Lernplattform“ und „Es gibt noch keine Aufgaben“ (`seiteTools`, `testListe`). Als generelles Versprechen „keine Entwicklungsnotizen irgendwo im Ausbildungsüberblick“ ist es daher nicht vollständig erfüllt. |
| Fortschritt nur aus verfügbaren Pflichtaufgaben | Weitgehend erfüllt; Filterrisiko | `lektionsFortschritt()` nimmt nur `requiredTaskIds`, gefiltert durch `KAT.oeffenbar(...).ok`; `summiere()` überspringt nicht verfügbare Lektionen. Zähler basiert auf vorhandenen Versuchen. Abhängigkeit: Katalog muss Pflichtaufgaben korrekt und verfügbarkeitskonform kennzeichnen. |
| `gehe()` speichert Position | Im Code umgesetzt; Speicherungserfolg nicht geprüft | `gehe()` setzt stabile IDs und ruft `speicher.setzePosition(...)` auf, außerdem `markiereGesehen`. Rückgabepromise/Fehler von `setzePosition` wird ignoriert; sichtbare Navigation bestätigt daher nicht, dass der Schreibvorgang persistiert hat. |
| Mehrfachauswahl je Option mit Symbol und Text | Im Code umgesetzt | `markiereOptionen()` versieht jede `.dw-option` individuell mit Lageklasse und `OPTIONSMARKE` („✓ Richtig gewählt“, „✕ Falsch gewählt“, „! Richtige Aussage nicht gewählt“, „– Zu Recht nicht gewählt“). Wird nur nach Bewertung und unveränderter Auswahl gezeigt. CSS-Farbe ergänzt die textliche Markierung, ersetzt sie nicht. |
| Fallmappe statt wiederholter Auszüge | Teilweise erfüllt | `produktAnsicht()` bietet eine Dokumentliste und einzelne Dokumentansicht; Teilaufgaben verlinken Fundstellen. Die Verständnisfragen rendern weiterhin `frage.auszug` separat über `auszugKnoten()`. Damit ist die Fallmappe für das Handlungsprodukt zentralisiert, aber Auszüge sind nicht im gesamten Lernabschnitt eliminiert. |
| Fehlerdialog ohne mailto | Bestanden im HTML/JS | `index.html` stellt einen Button „Mail-Entwurf kopieren“ bereit, keinen `mailto:`-Link. `app.js` kopiert den Entwurf; Kommentar/Status sagen ausdrücklich, dass kein Mailprogramm geöffnet und nichts gesendet wird. |
| Fehlerkontext beim Öffnen eingefroren | Im Code umgesetzt | `oeffneDialog()` erzeugt `eingefroren = kontextEinfrieren()` einmalig; Vorschau verwendet diese Momentaufnahme. Navigation nach Öffnung ändert die gespeicherte Liste nicht. |
| Hilfslehrer deaktiviert | HTML-seitig deaktiviert; Tastatur-/Interaktionsnachweis offen | `index.html`: Button `#helfer` hat natives `disabled` und keinen Handler in `app.js`. Nach HTML-Standard ist ein natives disabled-Button-Element nicht fokussierbar und löst keine Aktivierung per Tastatur aus. Das ist statischer Befund, keine reale Electron-Tastaturprüfung. Andere gestufte Hilfen deaktivieren spätere Stufen ebenfalls nativ über `.disabled`. |
| Formale Belegprüfung kein Lernerfolg | Erfüllt auf den geprüften Pfaden | `erfolg()` ignoriert `taskType === "composite"`; Dashboard-Hinweis sagt, dass formale Belegprüfung nicht zählt. Handlungsprodukt markiert selbst die Prüfung als formal; `versuch()` speichert composite, das vom Lernerfolg ausgeschlossen wird. |
| `dok.reports` nach Laden erhalten | **Nicht erfüllt / P1 Datenverlust-Risiko** | `classroom-speicher.js` `leeresDokument()` initialisiert kein `reports`. Bei geladenem gültigem Dokument normalisiert `lade()` zwar `attempts`, `progress`, `legacy`, aber nicht `reports`. `app.js` hängt Meldungen an `dok.reports` an und speichert. `JSON.stringify` würde die Property in diesem Lauf mitschreiben, sofern sie angelegt wurde; bei einem später geladenen älteren Dokument ohne `reports` bleibt sie undefiniert und die Oberfläche bietet keinen Wiederaufruf/Anzeige. Schwerer: erfolgreiche Speicherung wird allein über ein Promise-Boolean signalisiert, es gibt keine explizite Schema-Normalisierung/Migrationsgarantie oder Tests für Report-Roundtrip. Bestehende `reports` in einem korrekt geladenen JSON-Objekt bleiben durch die Objektübernahme erhalten, werden aber weder validiert noch sichtbar wiederhergestellt. Damit ist belastbare Erhaltung über Lade-/Neustartzyklen nicht belegt. |
| Theme im Fehlerkontext | Vorhanden, tatsächliche Quelle fraglich | `kontextEinfrieren()` nimmt „Darstellung“ aus `document.documentElement[data-academy-theme]`, zusätzlich Akzent, Skalierung und Schrift. In den geprüften fünf Classroom-Dateien wird dieses Attribut nirgends gesetzt; wenn der Host es nicht setzt, landet im Bericht „nicht gesetzt“. Theme-Erfassung ist damit bedingt, nicht eigenständig abgesichert. |

## Konkrete QA-Lücken / Risiken

1. **Fehlerberichte ohne garantierte Round-trip-Prüfung:** `app.js` speichert lokal in `dok.reports`, aber `classroom-speicher.js` definiert kein Report-Schema, keine Initialisierung und keine Ladevalidierung. Es gibt keinen erkennbaren UI-Pfad, gespeicherte Meldungen nach einem Reload wieder anzuzeigen oder zu exportieren. Erforderlich ist ein gezielter Test: Meldung lokal speichern → Dokument neu laden → prüfen, dass Anzahl, Kategorie, Zeitstempel und Text unverändert vorliegen; dabei bestehende Versuche und Lernantworten unverändert lassen.
2. **Theme-Kennung kann leer/ungültig sein:** Quelle ist ausschließlich `data-academy-theme` am `documentElement`; in den geprüften Dateien existiert kein Setter. Der Fehlerkontext erfasst Theme nur, wenn ein externer Host es setzt. Electron-Integration muss die tatsächlich aktive Theme-Quelle verifizieren.
3. **Speicherfehler beim Positionssetzen bleibt stumm:** `gehe()` wartet nicht auf `setzePosition`/`markiereGesehen`; kein Status über fehlgeschlagene Positionpersistenz. Das kann die Anforderung „Position wird gespeichert“ im Fehlerfall unerkennbar verletzen.
4. **Kein Electron-Verhaltenstest:** Nicht geprüft sind Tastaturbedienung im laufenden Desktop, visuelle Kontraste aller Themes, tatsächliche IndexedDB-/localStorage-Roundtrips, Fehlerdialogverhalten bei Navigation und Layout bei realer Fenstergröße.

## Abnahmeübersicht

- **Quelltext-Kriterien:** überwiegend umgesetzt; mit den oben genannten Einschränkungen.
- **Lernstand-/Fehlerbericht-Datenintegrität:** nicht vollständig nachgewiesen; `dok.reports` ist der wichtigste offene Punkt.
- **Visuelle Abnahme:** **nicht geprüft**. Keine Screenshots, keine Electron-Sichtprüfung.
- **Electron-Tastatur-/Laufzeitprüfung:** **nicht geprüft** (laut Aufgabenabgrenzung durch Rick auszuführen).
- **Freigabeempfehlung:** keine vollständige Abnahme erteilen, bis Report-Roundtrip und Theme-Quelle im Desktop verifiziert und die offenen Laufzeit-/Visualläufe dokumentiert sind. Keine Aussage über Release- oder Produktionsfreigabe.
