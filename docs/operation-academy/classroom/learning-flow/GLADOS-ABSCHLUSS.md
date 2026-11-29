# GLaDOS – QA-Bericht Etappenabschluss

**Projekt:** Academy / Learning Flow, `Academy-classroom-learning-flow`  
**Prüfumfang:** statische Prüfung der Etappenabschluss-Anforderungen  
**Prüfgrundlage:** gelesene `abschluss.js`, `app.js`, `classroom.css`, `index.html`-Referenz und `tests/classroom-abschluss.test.js`; keine Codeänderungen durch QA.  
**Git-Stand:** nicht unabhängig festgestellt. Der Versuch, Branch/HEAD/Arbeitsbaum via Shell zu lesen, wurde von der Umgebung abgewiesen.  
**Urteil: EINGESCHRÄNKT** – mehrere Anforderungen sind im Quelltext und durch vorhandene Testfälle strukturell abgebildet. Der Testlauf und sämtliche Laufzeit-/Bedienprüfungen wurden in diesem QA-Lauf nicht ausgeführt. Der Erfolgsmeldung „282 bestanden“ wird daher nicht als eigener Nachweis zugerechnet.

## Anforderungsabgleich

| Kriterium | Status | Statischer Befund |
|---|---|---|
| Aktiver Abschlussknopf am letzten Schritt | **EINGESCHRÄNKT** | `app.js` erzeugt bei `idx === abschnitte.length - 1` den Button „Etappe abschließen“ und setzt `ansicht.abschluss = true`; im Test wird dieser Pfad textuell erwartet. Ob der Knopf im tatsächlichen UI aktiv ist und die Ansicht öffnet, wurde nicht geklickt. |
| Abschluss auch bei offenen Aufgaben | **EINGESCHRÄNKT** | `abschluss.js` ermittelt offene Pflichtaufgaben; ein Testfall prüft unvollständige Bearbeitung und unveränderte Versuche. Laufzeitdarstellung und Erreichbarkeit wurden nicht geprüft. |
| Lernfeld-Rückkehr | **EINGESCHRÄNKT** | Test prüft `fieldId`/`yearId`; App-Code/Testquellen enthalten „Zurück zum Lernfeld“. Tatsächliches Navigationsziel wurde nicht ausgelöst. |
| Nächste Etappe nur bei Verfügbarkeit; sonst deaktiviert mit Grund | **EINGESCHRÄNKT** | Modell prüft Katalog-Verfügbarkeit und erzeugt einen Grund bei fehlender bzw. gesperrter Folgeetappe. Tests decken gesperrte Folgeetappe und fehlende Folgeetappe ab. DOM-Zustand `disabled`, zugängliche Begründung und Klicks wurden nicht zur Laufzeit geprüft. |
| Historische Formalbezeichnungen | **EINGESCHRÄNKT** | Anzeige-Mapping ersetzt `belegt`, `teilweise belegt` und `noch nicht belegt`; Tests prüfen Mapping und unveränderten Rohwert. Eine projektweite Prüfung aller historischen Ergebnisansichten wurde nicht vollständig nachgewiesen; die Suche in den untersuchten JS-Quellen ergab keine Treffer für die alten Begriffe. |
| Aggregierter Fortschritt | **EINGESCHRÄNKT** | `app.js` ergänzt bei aggregiertem Fortschritt „Gezählt werden nur die verfügbaren Lerninhalte“; Abschlussanzeige bezeichnet den Etappenbezug ebenfalls. Keine Berechnungsänderung in den gelesenen Stellen erkennbar. Verhalten und Datenpersistenz wurden nicht ausgeführt. |
| Themes / Akzentfarben | **EINGESCHRÄNKT** | `.cr-abschluss` verwendet `var(--farbe-akzent, ...)`, die Vorschau `var(--farbe-rahmen, ...)`. Das ist statische Token-Verwendung, kein Nachweis korrekter Darstellung in den globalen Themes/Akzentfarben. |
| Tests `tests/classroom-abschluss.test.js` | **NICHT AUSGEFÜHRT** | Testdatei vorhanden; statisch gelesen. Keine Tests wurden in diesem QA-Lauf ausgeführt. Die vom Lead gemeldeten 282/0 bleiben dessen Lauf und sind hier nicht unabhängig bestätigt. |

## Laufzeitprüfungen nicht durchgeführt

- Themes und Akzentfarben (Hell/Dunkel/Kontrast bzw. globale Einstellungen)
- Tastaturbedienung und sichtbarer Fokus
- Klicks auf Abschluss, Zurück und Nächste Etappe
- Fenstergrößen / Reflow
- Visuelle Prüfung der Abschlussansicht

Keine Shell- oder Browser-Laufzeitprüfung durchgeführt. Damit sind die oben genannten dynamischen Kriterien nicht bestanden bzw. nicht nachgewiesen; das ist keine Behauptung eines konkreten Laufzeitfehlers.

## Gesamtbewertung

Die gelesenen Quellen enthalten eine wiederverwendbar angelegte Abschlussmodell-Komponente ohne Lernfeld-/Berufsbindung, offene-Aufgaben-Auflistung, getrennte Praxis-Ergebnisse, Folgeetappenmodell und expliziten Hinweis gegen fachliches Bestehen/Bescheinigung. Die statischen Tests decken wesentliche Modellfälle ab. Das genügt nicht für ein Bestehen der Abnahme: Tests wurden nicht ausgeführt, die DOM- und Navigationswirkung ist nicht praktisch geprüft, und Themes, Tastatur sowie Größenanpassung bleiben offen.

**Freigabeempfehlung:** keine vollständige QA-Freigabe aus diesem Prüflauf. Vor einer Freigabe mindestens vollständige Tests frisch ausführen und die genannten Interaktionen sowie Themes und Fenstergrößen im laufenden Preview prüfen. Der separat offene iframe-Sandbox-Befund bleibt außerhalb dieses Prüfungsumfangs und weiterhin offen.
