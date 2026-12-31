# DEV.21 – Tutorfenster und Produktoberfläche (Jarvis)

Worktree: `D:\Desoworks\Workspace\Academy-athena-dev21-jarvis`
Branch: `feature/athena-dev21-jarvis`, Ausgangsstand `5c4bd44`
Version unverändert `0.3.1-dev.20` (Anhebung durch Rick im Hauptbaum).

## Status

| Punkt | Stand |
|---|---|
| Implementiert | ja |
| Tests ergänzt | ja, `tests/athena-tutor-ansicht.test.js` |
| Tests ausgeführt | **nein** – in diesem Lauf war Shell ausdrücklich ausgeschlossen |
| Commit / Push | nein |
| Sichtprüfung im Programm | offen |

Der Stand ist damit **implementiert, aber ungeprüft**. Vor jeder Abnahme `node --test` im Worktree und eine Sichtprüfung in Hell- und Dunkelmodus.

## Geänderte Dateien

- `src/renderer/athena-tutor.js` – Fensteroberfläche überarbeitet
- `src/renderer/shell.css` – Abschnitt Lernassistent erweitert
- `src/renderer/shell.js` – zwei Optionen beim Öffnen des Tutors (`pausiert`, `verlaufHolen`)
- `src/renderer/module.js` – Oberflächenpause beim Kontrollsignal des Modulvertrags
- `tests/athena-tutor-ansicht.test.js` – neun DEV.21-Tests angehängt
- `docs/athena/DEV21-UX.md` – dieser Bericht

Nicht berührt: Modulvertrag (`src/core/athena/vertrag.js`), Kern und Sperre, Live-Konto (`athena-live.js`, `live.js`), Datenschutztext, LF-Inhalte, `athena-markdown.js` (gehört TERMINUS), Kaufmann, Classroom, GalaxyNetOS, NIGHTFALL.

## Umgesetzt

### Kopfzeile
- Kompakt: kleine Eule, Titel „Lernassistent“, eine gedämpfte Statuszeile (Modell · Verbindung, nur wenn geliefert).
- Drei Icon-Knöpfe als Inline-SVG (`createElementNS`, keine Bilddateien): **Neuer Chat** (Sprechblase mit Plus), **Minimieren** (Strich, wechselt zu **Wiederherstellen** mit Quadrat), **Schließen** (X). Die bisherigen Zeichen „Neu“, „–“ und das defekte Schließen-Zeichen sind entfernt.
- Namen auf Deutsch über `aria-label` und `title`. Ohne SVG-Unterstützung bleiben die Knöpfe über ihren Namen bedienbar.

### Nachrichten
- Größerer Zeilenabstand (1,5), 0,75 rem zwischen Nachrichten, Absender gedämpft.
- Lernende rechts in Akzentfläche, Tutor links in Hintergrundfläche, beide mit Rahmen. Unterscheidung nicht nur über Farbe.
- Alle Farben über vorhandene Tokens (`--flaeche`, `--hintergrund`, `--rahmen`, `--akzent`, `--primaer-*`, `--text-gedaempft`, `--signet`). Keine festen Farbwerte, damit Hell- und Dunkelmodus folgen.
- Lange Wörter und Links brechen um (`overflow-wrap: anywhere`). Klartext behält Zeilenumbrüche (`pre-wrap` nur noch am Klartext, nicht an der ganzen Blase).
- Codeblöcke: Monospace (`ui-monospace`, Cascadia Mono, Consolas), `white-space: pre`, horizontal scrollbar. Textbasierte Schaubilder behalten so ihre Abstände. Tabellen scrollen horizontal statt das Fenster zu sprengen.
- Schlanke Scrollleisten im Verlauf, in Codeblöcken und in der Eingabe (`scrollbar-width: thin` und WebKit-Regeln für Electron).

### Darstellungshaken
- Existiert eine globale Funktion `rendereTutorMarkdown(text, document)`, wird ihr **DOM-Knoten** eingesetzt.
- Liefert sie eine Zeichenkette oder wirft sie, fällt die Anzeige auf Klartext zurück. Eine Zeichenkette wird nie als HTML eingesetzt.
- Die Datei hat weder `innerHTML` noch `eval`; ein Test prüft das.
- Für TERMINUS: Codeblöcke als `<pre><code>` liefern, dann hängt das Fenster automatisch einen Kopierknopf an.

### Kopieren
- Jede Tutorantwort hat „Kopieren“ (kopiert den Originaltext der Antwort).
- Jeder `<pre>`-Block im gerenderten Inhalt erhält „Code kopieren“ oben rechts.
- Clipboard-API, sonst Rückfall auf die Auswahlkopie. Rückmeldung „Kopiert“ bzw. „Nicht kopiert“ für 1,6 s, ohne Fehlermeldung.

### Eingabe, Laden, Abbruch
- Enter sendet, Shift+Enter neue Zeile, Komposition und Strg/Alt/Meta senden nicht (bestehende Funktion `tasteSendet`, unverändert). Senden-Knopf bleibt.
- Platzhalter nennt die Tastenbelegung.
- Laden: „Antwort wird geladen.“ (Text aus DEV.20, durch Test festgeschrieben). „Abbrechen“ erscheint nur während des Ladens direkt daneben.
- Nach Abbruch: „Antwort abgebrochen. Du kannst die Frage erneut senden.“

### Normale Zustände statt Fehlermeldungen
- Kein Konto, Datenschutz offen, kein Dienst, keine Verbindung, Dienst vorübergehend weg, Sitzungsende, nicht freigeschaltete Ausgabe: **ruhiger Hinweis** in der Statuszeile (`role=status`), ohne Code, ohne technische Meldung, genau eine Zeile, die bei Wiederholung ersetzt wird.
- Echte Fehler bleiben wie in DEV.20 sichtbar (`Fehler: … Code: …`, `role=alert`), damit Diagnose möglich bleibt.
- „Gesperrt“ ist weder Hinweis noch Fehler, sondern schaltet die Pause.

### Fensterzustand und Verlauf
- Unverändert aus DEV.20: Start rechts unten, Ziehen an allen Rändern, Position, Größe und Zustand in `window.name`, Verlauf aus dem Hauptprozess bei jedem Ansichtswechsel, Entwurf bleibt beim Neuaufbau im selben Dokument.

### ATHENA-Eule
- Vorläufiges Inline-SVG (32er Raster): Silhouette mit Ohrbüscheln in `currentColor`, Augen, Schnabel und Brustfeder in der Fensterfläche. Lesbar ab 16 px.
- Schwebende Schaltfläche `#academy-tutor-ruf` mit Klasse `athena-ruf`, enthält das SVG mit `id="athena-eule"`. Erscheint, wenn das Fenster geschlossen ist. Im offenen Fenster steht die Eule klein in der Kopfzeile (ohne id, damit die id eindeutig bleibt).
- Formensprache wie Back-to-top: Kreis 2,9 rem, 2 px Akzentrand, Fläche als Hintergrund, gleicher rechter Abstand.
- Überdeckung: Back-to-top sitzt bei `bottom: 0.9rem` und endet bei 3,8 rem. Die Eule beginnt bei 5 rem. Beide bleiben unabhängig erreichbar. Das Fenster hält zusätzlich die Freizone von 5 rem rechts unten frei.
- Leonardo ersetzt nur den Inhalt der Funktion `eule()` in `athena-tutor.js` oder liefert ein SVG mit derselben id und denselben Klassen (`eule-koerper`, `eule-auge`, `eule-pupille`, `eule-feder`).

### Lernzielkontrolle
- `module.js`: Meldet der Modulvertrag `modus: pruefung`, `ort: kontrolle` oder `kontrolle: vorbereitung|laufend`, pausiert die Oberfläche **sofort** (vor der IPC-Antwort). Aufgehoben wird die Pause nur, wenn der Kern auf `kiAngebot` ausdrücklich `gesperrt: false` meldet.
- `shell.js`: Beim Aufbau wird `status.gesperrt` übergeben. Ein ausdrücklich gelieferter Wert hat Vorrang vor einer geerbten Pause.
- Sperrantwort des Kerns beim Senden: die unbeantwortete Frage verschwindet aus dem Chat, kommt zurück ins Eingabefeld, die Pause beginnt. Keine Fehlermeldung.
- Während der Pause: Eingabe und Senden deaktiviert, Neuer Chat deaktiviert (damit der Verlauf nicht während der Kontrolle gelöscht wird), laufende Anfrage abgebrochen, Verlauf `hidden` und `aria-hidden`, Hinweis „Pause während der Lernzielkontrolle“.
- Nach der Pause: vorheriger Fensterzustand (offen/minimiert) wird wiederhergestellt, Verlauf wieder angezeigt, ggf. aus dem Hauptprozess nachgeladen.
- Auch ein geschlossenes Fenster (nur Eule sichtbar) merkt sich die Pause, damit ein Wiederöffnen sie kennt.

## Prüfungssperre

Die technische Sperre ist **unverändert**. `src/core/athena/kern.js` prüft weiterhin `gesperrt()` vor jedem Senden (`anfragen`, `tutor`, `gesperrtDurchModul`), `ipc.js` lehnt Prüfungsrahmen ab. Die Oberflächenpause ist eine zusätzliche Schicht: sie verhindert, dass eine Frage den Renderer verlässt, entscheidet aber nichts. Ein Test liest `kern.js` und prüft, dass die Sperrzeile vor dem Senden erhalten ist.

## Ergänzte Tests (nicht ausgeführt)

1. Enter sendet, Shift+Enter nicht, leere Eingabe nicht.
2. Pause blendet Verlauf aus, deaktiviert Eingabe, Senden und Neuer Chat, behält den Verlauf und stellt Fensterzustand und Chat wieder her.
3. Minimiertes Fenster bleibt nach der Kontrolle minimiert.
4. Pause beim Aufbau, Pause über den Wiederaufruf, Vorrang des Kernstatus.
5. Sperrantwort des Kerns pausiert ohne Fehlermeldung.
6. Normale Zustände als ein ruhiger Hinweis ohne Code.
7. Kopierknopf an Antworten, Clipboard-Aufruf, Darstellungshaken mit DOM-Knoten und Zeichenkettenrückfall.
8. Kopfzeilenknöpfe benannt und ohne Ersatzzeichen, Eule mit `id="athena-eule"` und Klasse `athena-ruf`.
9. Quelltextprüfung: Kernsperre vorhanden, keine HTML-Einspeisung, Haken optional.

Bestehende DEV.20-Erwartungen („Senden“, „Abbrechen“, „Antwort wird geladen.“, „Fehler: … Code: …“, Klassennamen, Fensterstand) sind beim Schreiben berücksichtigt, aber ebenfalls nicht ausgeführt.

## Bekannte Einschränkungen und Risiken

- **Keine Testausführung** in diesem Lauf. Syntaxfehler sind nicht ausgeschlossen, bis `node --test` gelaufen ist.
- Die `:has()`-Regel der Ladezeile ist nur Kosmetik; ohne Unterstützung bleibt eine leere Zeile.
- Ob `academy:ki-status` das Feld `gesperrt` immer mitliefert, ist aus `kern.js` (Statusobjekt) abgeleitet, nicht im laufenden Programm gemessen. Fehlt es, greift die Pause erst über `module.js` oder die Sperrantwort beim Senden.
- Die Vorschau-Kontrollfläche (`athena-kontrolle.js`) ruft beim Öffnen nur `athenaAbbrechen` auf, nicht die Pause. Dort wurde bewusst nichts geändert; die Kernsperre greift, die Oberfläche pausiert spätestens beim ersten Sendeversuch.
- Kopf-Eule im offenen Fenster trägt keine id; nur der Wiederaufruf trägt `athena-eule`.
- Sichtprüfung der Kontraste in Hell und Dunkel steht aus.

## Offene Aufgaben

- `node --test` im Worktree ausführen (Rick oder GLaDOS).
- Sichtprüfung im Desktop-Programm: Kopfzeile, Codeblock-Scrollen, Eule neben Back-to-top, Pause während einer Kontrolle.
- Integration mit TERMINUS' `athena-markdown.js` prüfen (Rückgabe muss ein DOM-Knoten sein).
- Endgültige Eule von Leonardo einsetzen.
