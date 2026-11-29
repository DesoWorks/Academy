# GLADOS – QA-Bericht: Operation LEARNING FLOW

**Projekt:** DesoWorks Academy / IT-Ausbildung  
**Stand:** Branch `feature/classroom-learning-flow`, Commit `9a086c336553919f259c885792ac09c9c3efb312`  
**Basis:** `7e804b2` (laut Aufgaben-/Lead-Kontext)  
**Arbeitsbaum:** nicht sauber: einziges beobachtetes untracked Artefakt `docs/operation-academy/classroom/learning-flow/shot-preview.png`; keine getrackten Änderungen angezeigt.  
**Prüfart:** statische Code- und Testquellenprüfung. Keine produktiven Dateien geändert; dieser Bericht ist neu erstellt.

## Urteil: EINGESCHRÄNKT

Die statische Implementierungsprüfung stützt wesentliche Anforderungen: sechs Abschnitte werden datengetrieben gerendert; Statuskennzeichnungen unterscheiden gesehen/bearbeitet/bestanden; Abschnittstitel, Navigationszählung, direkte Auswahl und Zurück/Weiter sind im Code vorgesehen. Tests sind vorhanden und Lead-Kontext meldet deren Ausführung als grün. Es fehlen jedoch hier unabhängige Laufzeitausführung und Browser-/Tastatur-/Theme-/Responsive-Prüfung. Daher ist eine vollständige Abnahme nicht belegt.

## Geprüfte Befunde

### Lernschrittnavigation

- `modules/fachinformatiker-systemintegration/web/js/katalog.js`: sechs E1-Abschnitte erhalten kurze Anzeige-Namen aus `kurz`; ausführliche Titel bleiben separat in `titel` und werden im Katalog als `title` ausgegeben.
- `modules/fachinformatiker-systemintegration/web/js/app.js`: Navigation wird aus den katalogisierten Abschnitten aufgebaut, zeigt „Lernschritt X von Y“, nummerierte Kreise, zugängliche Beschriftungen und `aria-current="step"`; andere Schritte erhalten Klickhandler. Eine `<select>`-Alternative wird zusätzlich aus denselben Daten aufgebaut. Am Inhaltsende stehen „Zurück“ und „Weiter“, am Rand deaktiviert.
- Der Abschnittstitel wird in `abschnittInhalt()` als h2 oberhalb des Abschnittsinhalts ausgegeben.
- `schrittStand()` trennt Sichtung, Bearbeitung und bestandene Einzelaufgabe. Composite-Aufgaben werden nicht als bestanden gewertet. Es gibt keine Formulierung „Etappe abgeschlossen“ in diesem Pfad. Der Aufgabenstatus bleibt somit vom bloßen Besuch unterscheidbar.
- `classroom.css` enthält Fokusdarstellung (`:focus-visible`), Schrittverbindungen, aktive Akzentmarkierung und eine kompakte Select-Darstellung bei max. 42rem. CSS allein beweist allerdings nicht, dass alle Layouts ohne Overflow funktionieren.

### Hilfslehrer

- Der Lead-Kontext berichtet: im Lernbereich nur schlafend und deaktiviert; alle vier Zustände nur in `internal/referenzwerkstatt/hilfslehrer.html`. Die Testquelle prüft diese Bedingungen ebenfalls. Ich habe die Zustandsdarstellung nicht visuell gerendert; der Quelltextinhalt der Werkstatt wurde nur teilweise lesbar abgerufen.
- Keine Prüfung einer KI-Anbindung oder Netzwerkkommunikation ausgeführt. Die geforderte Nicht-Anbindung ist hier nicht dynamisch verifiziert.

### Aufgabenführung, Bewertung, Organigramm

- Die testdefinierte sprachliche Oberfläche verwendet „Antwort prüfen“ und azubi-orientierte Formulierungen. Bestehende `bewertung.bewerteFeld` und `bewertung.bewerteProdukt` bleiben Aufrufziele; die Texte stellen klar, dass Schlüsselwort-/Belegprüfung keine fachliche Bewertung bzw. keinen Lernerfolg darstellt.
- D2 wird über `daten.ORGANIGRAMME.D2` in eine SVG-Struktur und optionale Textalternative gerendert. Das ist als dynamische Datenquelle angelegt. Unveränderte Originaldaten wurden in dieser QA nicht separat gegen den Basis-Commit gehasht oder vollständig verglichen.
- Sicherheitsgrenzen, lokale Speicherwirkung und konkrete Antwortprüfung wurden nicht zur Laufzeit ausgeführt.

## Testbelege

Der Testquelltext `tests/classroom-learning-flow.test.js` enthält sieben statische Assertions zu Abschnittsnamen/-titeln, Zustandsunterscheidung, deaktiviertem Hilfslehrer, Werkstattzuständen, Antwortprüfung/Bewertungsfunktionen, Fortschrittsbalken und Organigramm-Rendering.

Laut Lead-Kontext führte Rick vor dem letzten `app.js`-Feinschliff aus:

```text
node --test tests/classroom-learning-flow.test.js tests/classroom-fusion.test.js tests/classroom-platform.test.js tests/lf01-identity.test.js
```

mit 0 Fehlern; danach wurden Learning-flow-, Fusion- und Identity-Tests erneut grün beobachtet. Diese Ausführung ist ein übermittelter Beleg, keine von mir unabhängig erneut ausgeführte Prüfung. Der von mir verfügbare Shell-Aufruf wurde durch die Host-Kontrolle abgelehnt; ich habe ihn nicht umgangen. Ein erfolgreicher Testlauf beweist keine visuelle oder fachliche Laufzeitkorrektheit.

## Nicht ausgeführte Prüfungen (vollständige Liste)

1. Erneute Ausführung der Node-Test-Suite durch mich.
2. Browserstart und Laufzeitprüfung der Lernplattform; Klickpfad durch alle sechs Schritte.
3. Tastaturprüfung (Tab-Reihenfolge, Enter/Space, Fokus-Sichtbarkeit, Select-Verhalten und Rückkehrfokus).
4. Responsive Prüfung bei kleinen, mittleren und großen Viewports; tatsächlicher Ausschluss horizontalen Scrollens, einschließlich Organigramm.
5. Visuelle Prüfung der vier Hilfslehrer-Zustände in der Komponentenwerkstatt, einschließlich Augen, Zz, Umrandung, Aktivitätspunkten, Offline-Symbol, Größe und Position.
6. Prüfung der Darstellung in allen verfügbaren Themes und Akzentfarben.
7. Reduced-motion-Prüfung der Werkstatt-Animation.
8. Dynamischer Nachweis, dass im echten Lernbereich der Hilfslehrer nicht aktivierbar ist und keinerlei KI-/Netzwerkfunktion auslöst.
9. Fachliche Durchführung einer Beispielaufgabe und Vergleich der Rückmeldung/Bewertung mit den Sollkriterien; keine Bewertungslogik geändert, aber Verhaltensgleichheit nicht ausgeführt.
10. Laufzeitvergleich der D2-Organigrammdaten mit dem Basisstand (statische Umsetzung geprüft, Dateninvarianz nicht unabhängig verifiziert).
11. Windows-Endanwenderstart/Installation. Nicht autorisiert und ausdrücklich nicht ausgeführt.

## Abweichungen und Risiken

- Arbeitsbaum enthält das untracked `shot-preview.png` im QA-Berichtsverzeichnis. Ursache und Erzeuger sind nicht belegt; nicht gelöscht oder verändert.
- Die Tests sind überwiegend strukturelle String-/Markup-Assertions. Sie können fehlerhafte Interaktion, Layout-Overflow, Theme-Kontrast oder Browserfehler übersehen.
- In statischer Sicht auf `organigrammSvg()` wird für den Baum eine einzige Wurzelvariable gesetzt; ungültige/mehrwurzelige Daten werden nicht sichtbar abgefangen. Für das bekannte D2-Dataset ist daraus ohne Datenvalidierung kein reproduzierter Fehler abzuleiten; als Robustheitsgrenze nicht funktional getestet.
- Die Katalog- und CSS-Quellen zeigen eine nachvollziehbare Implementierung, aber kein Beweis, dass beim tatsächlichen Renderer keine abgeschnittenen Beschriftungen oder Überlagerungen entstehen.

## Empfehlung

Keine uneingeschränkte QA-Freigabe auf Basis dieses statischen Durchgangs. Für eine belastbare Abnahme sind die oben gelisteten Browser-, Tastatur-, Responsive-, Theme- und Laufzeitprüfungen auszuführen. Kein Push, Merge, Installationslauf oder Profilwechsel wurde vorgenommen.
