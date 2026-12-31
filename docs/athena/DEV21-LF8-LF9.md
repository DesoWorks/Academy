# DEV.21 – LF8 und LF9: Vom Kundengespräch zum prüfbaren Auftrag

31.12.2026 · GLaDOS · Statische Prüfung im Arbeitsbaum `Academy-athena-dev21-glados`. Grundlage: [Fassungsstrategie](FASSUNG-STRATEGIE.md), [Abdeckungsstand](ABDECKUNG-STAND.md), LF8-/LF9-Seiten, zugehörige Skripte und LF9-Tests. Der Abdeckungsstand beschreibt die historische Inhaltsarbeit, keine Freigabe und keinen aktuellen Zugangstest.

**Hafenblick: Die Vier-Fragen-Sperre besteht im Programm weiter.** Der [Korrekturvorschlag mit Regressionstests](DEV21-HAFENBLICK.patch) ersetzt sie durch die Prüfung der geklärten Themen. Als unabhängige QA habe ich den Vorschlag nicht auf den Programmcode angewandt. Die beiden neuen Dateien sind `docs/athena/DEV21-LF8-LF9.md` und `docs/athena/DEV21-HAFENBLICK.patch`. LF8, gespeicherte Leistungen, Lernzielkontrollen und bestehende Testdateien sind unverändert.

## Befund: Eine sinnvolle Zusatzfrage löscht das Gesprächsergebnis

**NICHT BESTANDEN · mittlerer Schweregrad · statisch belegt.** In LF9 „Anforderungen an das Netzwerk mit dem Kunden klären“ unter „Beispiel“ Ort, gleichzeitige Geräte, Kapazitätsgrenze und interne Zugriffe auswählen. Zusätzlich die Besucherzahl pro Tag erfragen. „Rückfragen stellen“ wählen.

- **Ist:** `modules/it-systemintegration/web/module/lf9-anforderung.html:47–71` verlangt vier Fragen. `modules/it-systemintegration/web/js/lf9-anforderung.js:47–55,96–106` liefert bei `tageszahl` sofort eine leere Antwortliste. Auch drei sinnvolle Fragen führen zu keiner einzigen Kundenaussage. `tests/lf9-gespraech.test.js:20–36` fordert dieses Verhalten ausdrücklich. Die bisherige Grenzfrage bezieht sich auf „diese Zahl“, auch wenn noch niemand eine Zahl genannt hat.
- **Soll:** Eine Tageszahl liefert Kontext, aber weder gleichzeitige Geräte noch eine Sperrvorgabe. Fachlich brauchbare Antworten bleiben sichtbar. Fehlende Informationen werden benannt, nicht als Fehler gewertet. Kaufauftrag, Kabelwahl und Festlegung eines Passworts greifen der Lösung vor; verständlich zurückstellen. Ob der Kunde den Zugang beschränken möchte, ist dagegen eine legitime Bedarfsfrage.
- **Wiederholung:** Beim Gesprächsneustart versteckt `uebungZeigen(false)` auch einen zuvor geladenen Übungsstand. Das löscht die Antworten nicht, erzwingt aber unnötig ein neues Gespräch. Der Vorschlag verwendet hier dieselbe Erkennung wie beim Einstieg.

## Entscheidender Unterschied: vier Kriterien, nicht vier Klicks

Die spätere Prüfung braucht weiterhin **Nutzungsort, gleichzeitige Geräte, Mindestkapazität oder Obergrenze und erlaubte Zugriffe**. Für die Kombination „Wie viele Geräte müssen wir in Stoßzeiten gleichzeitig versorgen? Was soll passieren, wenn noch eines dazukommt?“ kann die Caféleitung zwei dieser Punkte gemeinsam klären. Der Vorschlag trennt Teilantworten von der Bereitschaft für das Protokoll und führt doppelt angesprochene Themen nur einmal auf. Das Protokoll verlangt weiterhin eine Übersetzung in prüfbare Bedingungen. Erst nach dem Vergleich folgt die Erklärung. Weniger Kästchen sind kein Ersatz für einen fehlenden Sachverhalt.

### Abnahmefälle nach Übernahme durch die Entwicklung

| Auswahl oder Handlung | Erwartung |
| --- | --- |
| Keine Rückfrage, danach nur Ort | Erst keine Kundenaussage, dann nur der Nutzungsort. Die übrigen Themen bleiben offen. Kein vorweggenommenes Protokoll. |
| Ort + kombinierte Spitzenfrage + Zugriff | Drei Fragen ergeben dieselben vier fachlichen Aussagen wie der bisherige Viererweg. |
| Viererweg + Tageszahl | Protokoll möglich. Die fiktive Tageszahl (40 bis 80 Gäste) ist Zusatzinformation, kein Fehler und kein Beleg für die gleichzeitige Last. |
| Tageszahl statt gleichzeitiger Geräte | Last bleibt offen. Die Anzahl der Besucher wird nicht in gleichzeitige Geräte umgedeutet. |
| Viererweg + Kauf, Kabelwahl oder Passwort | Gesprächserkenntnisse bleiben erhalten. Den Vorgriff begründet zurückstellen, dann weiter. |
| Protokoll lückenhaft, anschließend korrigiert | Fehlende Einträge konkret nennen. Sollvergleich und Richtig-/Falsch-Rückmeldung der anschließenden Übung erhalten. |
| Abgeschlossene Übung laden, Gespräch wiederholen | Vier gesetzte Antworten und Ergebnis bleiben zugänglich, kein neuer Abschluss erforderlich. |

## Was aus beiden Lernfeldern bleiben soll

Alle folgenden Seiten und Skripte liegen unter `modules/it-systemintegration/web/`. Der Vergleich betrifft Aufbau, Rückmeldung und Bedienlogik im Quelltext, keine visuelle Bildschirmabnahme.

| Aspekt | LF8 | LF9 |
| --- | --- | --- |
| Gestaltung | `module/lf8-aufbereiten.html`: beide Quellen, Datumsauswahl und Tagesergebnis nebeneinander im Arbeitsablauf; Ergebnistabelle und CSV erfüllen unterschiedliche Aufgaben. | `module/lf9-infrastruktur.html`: Anschlussplan und fehlerhafte Notiz vor der Konfiguration. Die Tabelle gibt dem Auftrag einen sichtbaren Bezugspunkt. |
| Didaktik | `module/lf8-struktur.html`, `js/lf8-praxis.js`: technischen Weg, wirksames Recht und Entscheidung trennen. In der Datenwerkstatt Nullumsatz von fehlendem Wert unterscheiden, eine Änderung vorhersagen und das Ergebnis der zweiten Rolle übergeben. | `js/lf9-anschluss.js`, `js/lf9-praxis.js`: Zuordnung begründen, dann Last, Mindestkapazität und Zugriffsgrenze getrennt beurteilen. Neun versorgte Geräte beweisen keine Kapazität für zehn; ohne Adresse ist keine Sperre nachgewiesen. `module/lf9-standard.html` fordert zusätzlich selbst begründete Urteile zu Paketdaten. |
| Bedienung | `module/lf8-aufbereiten.html`, `js/lf8-praxis.js`: Beispiel wiederherstellen, Eingabe verändern, Ergebnis neu erzeugen, CSV weitergeben. | `module/lf9-infrastruktur.html`, `js/lf9-praxis.js`: Änderungen machen alte Resultate ungültig. Anzeige und kopierbares Protokoll verwenden dieselben Befunde. |

Gemeinsam erhalten: `js/lf8-lektion.js` und `js/lf9-lektion.js` trennen richtige, falsche und unbeantwortete Aufgaben mit Zeichen, Text und Begründung. Beschriftete Auswahlfelder, Fokusführung, erneutes Prüfen und stabile Antwortwerte sind wichtiger als eine Vereinheitlichung der unterschiedlichen Werkstätten. Für LF8 ergab sich aus dem Vergleich kein Anlass, die bewerteten Aufgaben umzuschreiben.

## Übernahmegrenze und Prüfnachweis

Der Diff betrifft nur `modules/it-systemintegration/web/module/lf9-anforderung.html`, `modules/it-systemintegration/web/js/lf9-anforderung.js` und `tests/lf9-gespraech.test.js`. Die zusätzliche Rückfrage gehört ausschließlich zum nicht gespeicherten Beispiel. Keine Änderung an q1–q4, Lösungen, `it-ausbildung.lf9-anforderung.v1`, LF8-/LF9-Kontrollfassungen oder zentraler Abschlusslogik. Keinen Altstand umschreiben. Die Entwicklung muss nach der Übernahme den gemeinsamen `modules/it-systemintegration/content/payload-index.json` aktualisieren: `tests/lf9-anschluss.test.js:117–129` prüft für beide Nutzlastdateien LF-Zeilenenden, Größe und SHA-256.

**Patch-Anwendbarkeit BESTANDEN:** `git apply --check docs/athena/DEV21-HAFENBLICK.patch` über das Prüfwerkzeug im zugewiesenen Arbeitsbaum: Exit 0, keine Ausgabe. Der Diff passt zum geprüften Stand. Er wurde nicht angewandt.

**Funktion EINGESCHRÄNKT geprüft:** Statischer Quelltextvergleich, keine Testausführung, keine Browser- oder Live-Prüfung. Nach Übernahme die genannten LF9-Tests einschließlich Browserfall und `tests/lf9-inhalt.test.js` ausführen. Kein Freigabeurteil.
