# Operation IDENTITY – Phase C / LF01: unabhängiger QA-Bericht

**Prüfer:** GLaDOS · **Stand:** 29.11.2026  
**Prüfumfang:** Neuauflage `modules/fachinformatiker-systemintegration`, Lernfeld 1. Nur lesende Prüfung; keine Quelldateien geändert.  
**Ausgangsbasis laut Übergabe:** Branch `feature/operation-identity-lf01`, Commit `c7c085501ef192c898bbce848300b2f59d5c9b14`. Dieser Git-Stand wurde nicht unabhängig verifiziert, da Git ausdrücklich ausgeschlossen war.

## QA-Urteil

**EINGESCHRÄNKT.** Die fachliche Struktur ist erkennbar an Lernfeld 1 ausgerichtet, und der gezielte automatisierte Testlauf bestand. Die sichtbare Oberfläche, ihre Host-Integration und die Laufzeitpersistenz wurden nicht ausgeführt. Ein verpflichtender Ausschlussnachweis für das Altmodul im Diff von `0d65e19` bis `c7c0855` liegt daher in dieser Prüfung nicht vor. Eine Freigabe lässt sich daraus nicht ableiten.

## Geprüft

- Gelesen: `LF01-BESTANDSANALYSE.md`, `LF01-AUFGABENANALYSE.md`, `LF01-UMSETZUNG.md` sowie Modulmanifest, Kursdaten, HTML-Einstieg, CSS, `daten.js`, `bewertung.js`, `speicher.js` und `app.js`.
- **Automatisiert ausgeführt:** `node --test tests/lf01-identity.test.js` im Projektworkspace. Ergebnis: **31 bestanden, 0 fehlgeschlagen** (Exitcode 0). Der Lauf prüft unter anderem Identität, Daten-/Auszugsverknüpfung, Zustände der Bewertung, Hilfeabstufung, Theme-Token-Nutzung, Genderprüfung, Modultrennung und Speicherlogik mit Test-Storage. Das ist kein Browser- oder Installationsnachweis.
- **Identität und Umfang – bestanden im gelesenen Stand:** Sichtbarer Berufsname und Modul-ID `desoworks.fachinformatiker-systemintegration` stimmen mit dem Auftrag überein. Sechs Etappen, keine weiteren Fachrichtungen. Einstieg bindet Host-Skripte über `/__academy/learn/...`; als nackte Datei ist die Anwendung nicht eigenständig lauffähig. Die Alt-ID wird in der neuen Speicherlogik nicht verwendet.
- **KMK-Lernziel – eingeschränkt bestanden:** Unternehmen, Betrieb, Rechtsform, Marktangebote, Kundenbedarf, Wertschöpfungskette, eigener Beitrag und Entscheidungsgrenzen werden vermittelt. Die Etappe „Unternehmen vorstellen“ verlangt tatsächlich ein Handlungsprodukt mit Prozessbild, Sprechtext und Rückfrage; damit geht der Entwurf über die in der Bestandsanalyse kritisierte bloße Multiple-Choice-Auswahl hinaus. Nicht nachgewiesen ist, dass Lernende eine Präsentation tatsächlich mündlich vortragen oder die Teamleistung unter realen Bedingungen erbringen; Alleinarbeit wird ausdrücklich getrennt behandelt. Die vollständige KMK-Abdeckung ist anhand der gelesenen Inhalte plausibel, aber nicht als ausgeführte Lernhandlung geprüft.
- **Wissen vor Abfrage und Fallauszüge – bestanden im Daten-/DOM-Code:** Die App rendert „Wissen vor der Aufgabe“, Begriffe und den Etappen-Fall vor den zugehörigen Fragen. Jede Frage rendert ihre referenzierten Auszüge direkt davor; der Test prüft die Auflösbarkeit. Fallmappe und Aufträge sind fiktiv. Die Aussagen sind als Lernmaterial, nicht als Beratung zu konkreten Rechtsfällen gekennzeichnet. Die Beschreibung von GmbH/Geschäftsführung und IHK bleibt vereinfacht; bei Übertragung auf reale Einzelfälle ist die Grenze zur Rechtsberatung zu beachten.
- **Bewertungsregeln und Hilfen – überwiegend bestanden, mit Einschränkung:** Wissensfragen unterscheiden richtig, falsch, teilweise (Mehrfachauswahl/Zuordnung) und offen; Produkte verwenden belegt, teilweise belegt, noch nicht belegt und offen. Im Produkt-Test wird ein unbelegtes „Test erfolgreich“ nicht akzeptiert; Wissenstest und Handlungsprodukt sind getrennt. Hinweise werden in drei Stufen freigeschaltet. Das ist durch Quellcode und gezielte Tests gestützt, nicht durch UI-Interaktion.
- **Fallmappe – wesentliche Plausibilitätsprüfung bestanden:** Die dokumentierten Testbefunde unterscheiden erfolgreich geprüfte Anmeldung und Netzwerkzugriff von nicht geprüftem Druckeranschluss. Der Musterbericht macht für den nicht geprüften Schritt keine Erfolgsbehauptung. Angebotsvergleich enthält offene Budgetangabe; die Musterlösung behauptet nicht, das Budget passe.
- **Gendersprache – bestanden im Quelltext-Suchlauf und Test:** Im Modulverzeichnis ergab die Suche nach den geprüften Genderformen keinen Treffer; der gezielte Test meldete ebenfalls keine Gendersprache. Dieser Suchbefund ist auf die verwendeten Suchbegriffe begrenzt.
- **Theme-CSS – technische Prüfung bestanden, visuelle Prüfung nicht ausgeführt:** `lf01.css` verwendet Theme-Variablen mit Fallbacks, keine separat definierte Palette. Der Test bestätigt, dass verwendete Tokens vorhanden sind. **Hell, Dunkel und Kontrast: keines der drei Themes visuell gesehen oder in der Oberfläche geprüft.**
- **Bewertungsrisiko (Codeinspektion):** Freitextprodukte werden über reguläre Ausdrucksmuster, Mindestanzahlen, Pflichtbelege und Reihenfolge bewertet. Das ist nachvollziehbar und erklärt die Fundstellen, kann aber sprachliche Alternativen oder negierte Aussagen je nach Muster übersehen bzw. als Beleg zählen. Der 31er-Test prüft definierte Musterfälle, nicht die Bandbreite natürlicher Schülerantworten. Für diese heuristische Bewertung sollte ein fachlicher Grenzfallkorpus mit alternativen Formulierungen und Negationen ergänzt werden, bevor automatisierte Produkturteile als belastbar gelten.

## Bestanden

| Kriterium | Ergebnis und Beleg |
|---|---|
| Neue Modulidentität, getrennte ID und nur LF01 | Im Manifest, Daten und Speicherlogik gelesen; gezielter Test bestanden. |
| Keine Platzhalter-Fachrichtungen | Modulverzeichnis und Katalogänderung laut Umsetzung gelesen; sechs Etappen nur für Systemintegration. Die vollständige Katalog-Diffprüfung war nicht Teil dieser lesenden Quellprüfung. |
| Fallauszüge vor Fragen | Rendering-Reihenfolge in `app.js` und Frage-Referenzen in `daten.js`; Test „alle Auszüge lösen auf“ bestanden. |
| Nachweisregel, Zustände, Produkt/Wissen-Trennung, abgestufte Hilfe | Bewertungslogik und DOM-Code gelesen; passende Tests bestanden. |
| Bestehende Theme-Variablen statt Sonderpalette | CSS gelesen; Variablentest bestanden. |
| Keine Gendersprache | Suchlauf und automatisierter Test ohne Treffer. |

## Nicht ausgeführt / offen

- Keine Oberfläche geöffnet, kein Klicktest. **Tastaturbedienung, Fokusführung, tatsächliche Darstellung bei verschiedenen Fenstergrößen und Screenreader-Verhalten: nicht geprüft.** Vorhandene `:focus-visible`-Regeln sind nur Quellcodebefund.
- **Lernstand nach echtem Neustart und Modulwechsel: nicht ausgeführt.** Geprüft wurde ausschließlich die isolierte Speicherlogik mit Test-Storage. Kein Nachweis für `academy://<modul-id>`, Host-Storage oder Modulmanager-Installation.
- **Hell-, Dunkel- und Kontrastmodus nicht visuell gesehen.** Token-Nutzung beweist nicht, dass alle Komponenten in jedem Modus lesbar sind.
- **Altmodul `desoworks.it-systemintegration` im Diff `0d65e19..c7c0855`: nicht unabhängig geprüft.** Kein Git-Befehl wurde ausgeführt. Der Testlauf bzw. Umsetzungsbericht ersetzt diese geforderte Diff-Kontrolle nicht.
- Der gesamte Testlauf wurde nicht wiederholt; laut Umsetzungsbericht scheitern drei andere Tests beim Laden wegen fehlendem `electron`. Das ist hier nicht unabhängig reproduziert.
- Keine Prüfung eines installierten Pakets, Signatur-/Nutzlastprüfung zur Laufzeit oder produktiven Lernstands.

## Erforderliche Nachweise vor einer vollständigen Abnahme

1. Diff-Prüfung zwischen den genannten Commits, speziell auf Änderungen unter `modules/it-systemintegration`, mit dokumentiertem Ergebnis.
2. Host-/Installationslauf und Browser-Klicktest der sechs Etappen; richtige, falsche, teilweise und leere Eingaben sowie Hilfe bis zur Musterlösung durchspielen.
3. Tastatur- und Fenstergrößentests sowie visuelle Kontrolle in Hell, Dunkel und Kontrast.
4. Speichern, App-Neustart, Wiederaufnahme und Modulwechsel im installierten Academy-Host ausführen.
5. Freitextbewertung mit fachlich korrekten Alternativformulierungen, Negationen, Teilbelegen und unbelegten Erfolgsaussagen prüfen.

**Abgrenzung:** Dieser Bericht ist eine unabhängige Teilprüfung, keine Produktionsfreigabe. Eine nicht ausgeführte Interaktion wird nicht als bestanden gewertet.
