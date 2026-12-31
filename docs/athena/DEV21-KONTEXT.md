# ATHENA DEV.21 – Lernkontext und passive Antwortdarstellung

Stand 31.12.2026 · Technische Übergabe auf Basis von DEV.20 (`5c4bd44`), keine Produktabnahme.

## Datenfluss

Ein Modul aktualisiert den lokalen Kontext per `postMessage({ typ: "academy-modulvertrag", vertrag }, "academy://app")`. Der bestehende Empfänger `src/renderer/modulvertrag.js` prüft Fenster, Herkunft, Modulkennung und Version. Die Shell vergibt das Tutorrecht. `src/core/athena/vertrag.js` prüft das vollständige Angebot. Fremde Felder und fremde Versionen werden abgelehnt, nicht als ältere Version interpretiert. Ein gültiges Angebot ersetzt das vorige; beim Dokumentwechsel löscht der vorhandene IPC-Pfad den Modulkontext. Die Sitzungsnachrichten bleiben getrennt davon im Speicher.

| v2-Feld | Grenze | Verwendung im Tutor |
| --- | --- | --- |
| `modul`, `seitenId`, `modus` | Kennungen je 80 Zeichen, Modus aus dem Vertrag | Bindung und Einordnung |
| `lernfeld`, `lektion`, `lernziel` | je 120 Zeichen | Thema und Ziel |
| `abschnitt` (neu) | 120 Zeichen | Überschrift des aktuellen Schritts |
| `ausschnitt` oder `inhalt` | je 400 Zeichen | Nur eines, Vorrang für den aktuellen Ausschnitt |
| `beispiele` (neu) | höchstens zwei Texte à 160 Zeichen | Beispiele des Abschnitts |
| `uebungshinweis` (neu) | 240 Zeichen | Nur im Modus `ueben` |

Die Zusatzfelder sind optional. Externe Module verwenden dieselben Felder und senden beim Abschnittswechsel erneut ein vollständiges v2-Angebot. Der Core enthält keine Lernfeldliste und liest keinen Modul-DOM. Für Seiten ohne Angebot bleibt der vorhandene Katalogweg in `src/ipc.js` bestehen.

Im Modul IT-Systemintegration prüft `modules/it-systemintegration/web/js/katalog-hilfe.js` Dateipfad, Seitenkennung, Typ `lektion` und Status `verfuegbar`. Für die Standardabschnitte `start`, `case` und `finish` liest es gezielt Lehrtext und vorhandene Beispielblöcke. Bei `exercise` kommen der allgemeine Hinweis und nach Fokus der Aufgabentext aus der Legende hinzu, nicht Antwortoptionen, Auswahl oder Rückmeldung. Für andere Seitenstrukturen bleiben gegebenenfalls nur Metadaten. Ein Beobachter aktualisiert den lokalen Kontext bei Schrittwechseln; identische Angebote werden innerhalb der Ansicht unterdrückt. Eine Katalog-Kontrollseite bietet keinen Lerntext an. Die Filter prüfen Felder und Typen, nicht die fachliche Wahrheit beliebiger Freitexte eines externen Moduls. Dieses muss kontrollierte Inhalte von Lerntexten trennen.

Erst beim Senden geht über `kiLiveTutor` mit aktuellem Einverständnis, Konto- und Planprüfung nach dem Modellabgleich eine Anfrage an OpenAI Responses. Eingabe: Tutor-Anweisung, bis zu zwölf vorherige Nachrichten à 400 Zeichen, der zugelassene Kontext und die Frage (bis 400 Zeichen). Modell und Reasoning bleiben wählbar, `store: false` bleibt gesetzt. Der Verbindungstest enthält nur die feste Testfrage. Der geänderte Hinweis in `src/core/athena/datenschutz.js` ergibt eine neue Hash-Fassung und verlangt **erneute Zustimmung**. Ein Seitenwechsel allein sendet nichts an OpenAI.

## Kontrolle

Prüfungsmodus, Kontrollort, Vorbereitung oder laufende Kontrolle sperren den Tutor. Bestehende Frame- und Sitzungssperren, Abbruch, Verlaufssperre und der separate Verbindungstest bleiben im IPC-Weg wirksam. Die Inferenzvorbereitung lehnt gesperrten Kontext zusätzlich vor dem Netzaufruf ab. Auch ein ungültiges Prüfungsangebot mit eingeschmuggeltem Schlüssel stoppt eine laufende Anfrage und hält den Tutor bis zur nächsten gültigen Meldung oder dem Verlassen der Seite gesperrt. Eine unabhängige Frame- oder Sitzungssperre wird dadurch nicht aufgehoben.

Keine Übertragung von Prüfungsfragen, Lösungsschlüsseln oder Musterlösungen aus der Kontrolle. Der Live-Prompt übernimmt auch außerhalb der Kontrolle weder `aufgabe` noch `ergebnis`, `fortschritt`, Werkstattwerte oder fremde Schlüssel. Nach `abgeschlossen` bleiben nur bisherige Metadaten zugelassen. Die lokale Kontrollvorbereitung erhält die neuen Textfelder und Lektionsauszüge ebenfalls nicht.

## Markdown und Integration

`src/renderer/shell.js` lädt `athena-markdown.js` vor `athena-tutor.js`. Der einzige Darstellungshaken im Tutor ruft für Tutorantworten `window.rendereTutorMarkdown(text)` auf und hängt den zurückgegebenen DOM-Knoten an. Bei Ladefehler und für eigene Nachrichten bleibt die Textdarstellung erhalten. Bei der Integration mit der Fensterarbeit diesen Haken und die Ladereihenfolge zusammenführen, nicht die Fensterdateien überschreiben.

Der Renderer erzeugt feste DOM-Elemente und Textknoten: Überschriften ab h3, fett/kursiv, einfache Listen, Tabellen mit 2 bis 16 Spalten, Inline-Code und `pre > code` mit Monospace und horizontalem Scrollen. `schema` kennzeichnet nur ein vorformatiertes Textschaubild (`pre.athena-schema`). Keine Ausführung, kein HTML-Parser, keine aktiven Links, externen Bilder, Diagramm-Engines oder Skripte. Script-/Iframe-Blöcke, gängige aktive Tags, Eventattribute und JavaScript-URLs werden gefiltert; verbleibende Zeichen sind stets Text. Kein vollständiger CommonMark-Parser. Für die Kopierfunktion stehen die Codeblöcke als `pre > code` bereit.

## Geänderte Dateien und Prüfung

- Core: `src/core/athena/vertrag.js`, `kern.js`, `inferenz.js`, `datenschutz.js`.
- Renderer: `src/renderer/athena-markdown.js` (neu), `athena-tutor.js`, `shell.js`.
- Modul: `modules/it-systemintegration/web/js/katalog-hilfe.js` und zugehöriger Eintrag in `modules/it-systemintegration/content/payload-index.json`. Bei Zusammenführung mit weiteren Moduländerungen Index und Manifest gemeinsam prüfen.
- Vertrag: `docs/athena/MODULVERTRAG.md`, `docs/lizenz/MODULSPEZIFIKATION.md`, dieser Bericht.
- Neu: `tests/athena-dev21-kontext.test.js` mit fünf Fällen zu externem v2-Angebot, Datenminimierung, Kontrollsperre, Navigation und passivem Markdown einschließlich Script-Tag.

Dateien statisch rückgelesen; Größe und SHA-256 des geänderten Modulskripts für den Index berechnet. Gezielter Testlauf über den Testprüfer mit absoluten Pfaden: `node --test tests/athena-dev21-kontext.test.js tests/athena-liveweg.test.js tests/athena-modulvertrag.test.js tests/athena-tutor-ansicht.test.js` – 25 bestanden, 0 fehlgeschlagen, 0 übersprungen, Exit 0. Der Liveweg wurde mit Fake-Transport geprüft, ohne echten Kontozugriff. Ausstehend im Integrationsbaum: `node --test tests/*.test.js` und visuelle Prüfung. Im Desktop zusätzlich einen Schrittwechsel, Aufgabenfokus, Prüfungspause und ein mehrzeiliges `schema` mit dem lokalen Testweg prüfen.
