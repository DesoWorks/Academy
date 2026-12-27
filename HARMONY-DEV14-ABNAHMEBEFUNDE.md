# HARMONY – DEV.14 Abnahmebefunde

Stand vor der Korrektur. Keine Produktfreigabe.

- Commit: `ea36eb9`
- Branch: `feature/harmony-geruest`
- Academy: `0.3.1-dev.14`
- IT-Systemintegration: `1.0.14`
- Core: `0.3.0`
- Automatisierte Tests am installierten Kandidaten: 444/444
- NIGHTFALL `75fbb5f` bleibt unangetastet

Kennungen H14-01 bis H14-12 sind verbindlich. Nichts wird umnummeriert. Offen bleibt offen, bis Ursache, Korrektur und Nachweis in dieser Akte stehen.

Die persönliche Teilabnahme hat die überarbeitete Startseite funktional akzeptiert. Lernfeldstruktur, Trennung von Entwicklungsstatus und Lernfortschritt sowie die Ankündigung geplanter Werkstätten entsprechen grundsätzlich den Anforderungen. Das ist keine Produktfreigabe.

## H14-01 – Geplante Werkstätten

- Beobachtung des Commanders: Geplante, noch nicht verfügbare Werkstätten sind nicht neutral ausgegraut.
- Sollzustand: Geplante Werkstätten neutral und gut lesbar. Verfügbare Werkstätten behalten die dynamische Modulakzentfarbe. Keine funktionslosen Links. Keine pauschale Abdunklung verfügbarer Kacheln. Kachelraster bleibt.
- Zuständiger Agent: JARVIS
- Technische Ursache: offen. Vorläufige Spur, kein Abschluss: `.werkzeug-geplant` setzt nur `cursor` und gestrichelten Rand. Die Kachel erbt weiter die Akzentwirkung von `.thema-kachel`.
- Korrektur: offen
- Testnachweis: offen
- Abnahmestatus: offen

## H14-02 – Piktogramme

- Beobachtung des Commanders: Den geplanten Werkstätten fehlen passende Piktogramme.
- Sollzustand: Dieselbe visuelle Sprache wie bei den vorhandenen Werkzeugen. Keine neue Icon-Infrastruktur.
- Zuständiger Agent: JARVIS
- Technische Ursache: offen. Vorläufige Spur: `WERKZEUG` in `bereich-seite.js` hat keine Einträge für `ipv6-erweiterung`, `mac-labor`, `switch-labor`, `router-labor`, `osi-labor` und `programmierwerkstatt`.
- Korrektur: offen
- Testnachweis: offen
- Abnahmestatus: offen

## H14-03 – Antwortfarben

- Beobachtung des Commanders: In der installierten DEV.14 bleiben ausgewählte Antworten nach der Auswertung blau umrandet. Grün und Rot fehlen.
- Sollzustand: Richtig gewählte Antwort grün. Falsch gewählte Antwort rot. Nicht gewählte Antworten neutral. Keine farbliche Offenlegung der richtigen Lösung bei einer falschen Auswahl. Textliche Rückmeldung bleibt. Zurücksetzen entfernt alte Auswertungszustände. Farbe ist nicht das einzige Merkmal. Formative Übungen und Lernzielkontrollen behalten ihre jeweiligen didaktischen Regeln.
- Zuständiger Agent: JARVIS
- Technische Ursache: offen. Vorläufige Spuren, kein Abschluss: `harmony-feedback.css` trifft nur `#questions .opt`. Viele Übungen nutzen `.quiz-option` und `.option-knopf`. Im dunklen Shell-Thema ist `--farbe-fehler` auf `--dw-accent-hover` gelegt. Die tatsächlich gerenderte Regel muss nachgewiesen werden, einschließlich CSS-Priorität und Shell-Theme.
- Korrektur: offen
- Testnachweis: offen. Ein bestandener Skripttest allein schließt den Befund nicht.
- Abnahmestatus: offen

## H14-04 – Positionierung des Meldebuttons

- Beobachtung des Commanders: Der Meldebutton überdeckt Teile der Lernnavigation.
- Sollzustand: Funktion in der globalen Academy-Shell, vorzugsweise unten in der Hauptnavigation oberhalb der Einklappfunktion. Keine Überlagerung von Modulinhalten. Auch bei eingeklappter Navigation erreichbar. Genau ein sichtbarer Meldebutton. Modulübergreifend. Seitenkontext bleibt korrekt.
- Zuständiger Agent: TERMINUS
- Technische Ursache: offen. Vorläufige Spur: `fehlerbericht.js` hängt den Knopf in den Modulrahmen.
- Korrektur: offen
- Testnachweis: offen
- Abnahmestatus: offen

## H14-05 – Meldedialog

- Beobachtung des Commanders: Der Dialog verwendet teilweise ungestaltete Standard-Steuerelemente.
- Sollzustand: Academy-Design, dynamische Theme-Farben, passende Felder und Buttons, einheitliche Typografie, Tastaturbedienung, verständliche Vorschau der tatsächlich übergebenen Informationen.
- Zuständiger Agent: TERMINUS
- Technische Ursache: offen
- Korrektur: offen
- Testnachweis: offen
- Abnahmestatus: offen

## H14-06 – Mailfunktion

- Beobachtung des Commanders: Das Öffnen des Standard-Mailprogramms ist nicht vollständig wiederhergestellt.
- Sollzustand: Dialog, Erfassung von Version, Modulversion und Seitenkontext, Beschreibung, Vorschau, dann Öffnen des Standard-Mailprogramms mit vorausgefüllter Nachricht an `bug@desoworks.dev`. Versand entscheidet der Benutzer. Kopieren und lokaler Export bleiben. Optionaler Screenshot nur auf ausdrückliche Benutzeraktion. Keine automatische Aufnahme. Wenn ein Anhang nicht zuverlässig an das Mailprogramm geht, eine verständliche manuelle Lösung. Keine Testnachricht. Kein Postfach anlegen. Kein automatischer Versand. Keine Lernantworten, Zugangsdaten oder personenbezogenen Daten. Keine beliebigen URLs aus dem Modulframe. Empfänger und Mailaktion steuert die Shell. IPC-Grenze bleibt.
- Zuständiger Agent: TERMINUS
- Technische Ursache: offen. Vorläufige Spur: vorhanden sind Kopieren und lokales Speichern über `academy:save-report`. Ein gesteuerter `mailto`-Weg fehlt.
- Korrektur: offen
- Testnachweis: offen
- Abnahmestatus: offen

## H14-07 – Programmierwerkstatt

- Beobachtung des Commanders: Die globale Navigation enthält weiterhin „IDE – vorgesehen“.
- Sollzustand: Ankündigung heißt Programmierwerkstatt. Keine zweite, vermeintlich eigenständige IDE. Die Werkstatt bleibt geplant. Keine IDE-Implementierung.
- Zuständiger Agent: JARVIS. Umsetzung in `shell.js` und `ide.html` erfolgt im Shell-Durchgang von TERMINUS, weil dieselbe Datei den Meldebutton aufnimmt. Rick hat die Dateigrenze gezogen. Der Text ist vorgegeben, kein neues Design.
- Technische Ursache: offen. Vorläufige Spur: `shell.js` führt `{ id: "ide", label: "IDE", planned: true }` plus Badge „vorgesehen“. `ide.html` überschreibt „IDE“.
- Korrektur: offen
- Testnachweis: offen
- Abnahmestatus: offen

## H14-08 – Back-to-Top: Scrollbewegung

- Beobachtung des Commanders: In der installierten Electron-Anwendung springt der Button hart nach oben. Die bisherige Korrektur hat das nicht behoben.
- Sollzustand: Ursprüngliches flüssiges Scrollen wiederherstellen. Tatsächlichen Scrollcontainer finden. Fokus prüfen. Reduzierte Bewegung unter Windows und Electron prüfen und weiter respektieren. Button nicht neu gestalten. Laufzeitverhalten nachweisen. Ein JavaScript-Test allein schließt den Befund nicht.
- Zuständiger Agent: JARVIS
- Technische Ursache: offen. Vorläufige Spur, kein Abschluss: `navigation.js` animiert `window` beziehungsweise `document.scrollingElement`. In Electron kann ein anderer Container scrollen. Der Pfad für reduzierte Bewegung setzt die Position sofort.
- Korrektur: offen
- Testnachweis: offen
- Abnahmestatus: offen

## H14-09 – Back-to-Top: Fading

- Beobachtung des Commanders: In der installierten Anwendung gibt es kein sichtbares Ein- oder Ausblenden.
- Sollzustand: Weiches Ein- und Ausblenden wiederherstellen. Reduzierte Bewegung bleibt ohne Animation.
- Zuständiger Agent: JARVIS
- Technische Ursache: offen. Vorläufige Spur: `.nach-oben[hidden] { display: none }` kann den Übergang aus `nav-b.css` abschneiden, wenn `hidden` im selben Takt gesetzt wird.
- Korrektur: offen
- Testnachweis: offen. Ein Skripttest allein schließt den Befund nicht.
- Abnahmestatus: offen

## H14-10 – Back-to-Top: Ringanimation

- Beobachtung des Commanders: Der genaue Fehler der scrollabhängigen Ringanimation ist noch nicht beschrieben.
- Sollzustand: Zuerst gegen die ursprüngliche Implementierung reproduzieren und vergleichen. Nicht blind umbauen. Dieselben Laufzeitregeln wie H14-08 und H14-09.
- Zuständiger Agent: JARVIS
- Technische Ursache: offen
- Korrektur: offen
- Testnachweis: offen
- Abnahmestatus: offen

## H14-11 – Ausgangspräfix /32

- Beobachtung des Commanders: Das falsche Zielpräfix /7 ist weg. Weitere Teilung ist deaktiviert. Die fachliche Erklärung stimmt. Die Anzeige „Neues Präfix: keine“ und das weiterhin sichtbare Präfixschild samt Schieberegler sind der verbleibende Darstellungsfehler.
- Sollzustand: Gedankenstrich oder grammatikalisch korrekte Darstellung statt „Neues Präfix: keine“. Bei /32 Präfixschild und Schieberegler ausblenden. Hinweis auf die unmögliche weitere Teilung behalten. Bei Rückkehr zu einem teilbaren Ausgangspräfix alle Bedienelemente wiederherstellen. Berechnungslogik nicht umbauen.
- Zuständiger Agent: JARVIS
- Technische Ursache: offen. Vorläufige Spur: `ipv4-rechner.js`, Funktion `render` im Teilnetz-Labor, setzt `nachGross.textContent = "keine"` und lässt Regler und Schild sichtbar, nur deaktiviert.
- Korrektur: offen
- Testnachweis: offen
- Abnahmestatus: offen

## H14-12 – Ergebniscontainer

- Beobachtung des Commanders: Der vermeintlich leere Ergebniscontainer enthält reguläre weiterführende Hinweise und Links.
- Sollzustand: Dieser Bereich bleibt vollständig unverändert.
- Zuständiger Agent: keiner. Geschlossen vor Beginn der Korrektur.
- Technische Ursache: kein Fehler vorhanden
- Korrektur: keine
- Testnachweis: persönliche Sichtprüfung des Commanders
- Abnahmestatus: geschlossen. Kein Fehler vorhanden – durch persönliche Sichtprüfung bestätigt.

## Grenzen

Nicht neu gestalten oder umbauen: Startseite und Weiterlernen, Lernfeldstruktur, drei Ausbildungsjahre, geplante Fachrichtungen, Werkstattkatalog als Architektur, Lerninhalte, Fortschrittsspeicherung, KI-Kontextvertrag, Netzwerk-Berechnungslogik.

Keine neuen Werkstätten, keine neuen Lernfelder, keine Live-KI, kein Push, kein Merge, keine Installation ohne erneute Freigabe.


## Stand nach FINAL POLISH

Keine Produktfreigabe. Electron auf dem OptiPlex ist in diesem Lauf nicht geprüft. H14-12 bleibt geschlossen und unverändert.

- H14-01: geplante Kacheln ohne Link, im Hellen neutral. Dunkle und Kontrast-Regeln überschreiben die Akzentfarbe nicht mehr. Sichtprüfung im installierten Thema offen.
- H14-02: sechs Piktogramme in der vorhandenen Strichsprache. Sichtprüfung offen.
- H14-03: LF2-Rückmeldung und die sechs LF3-Übungen mit lokalem `.opt:has(:checked)` markieren nur die gewählte Antwort, mit Text. Lernzielkontrollen bleiben ohne formative Offenlegung. Installierte Electron-Prüfung offen.
- H14-04: ein Shell-Button vor dem Einklappknopf. Sichere Anker wie `#subnetting` bleiben im Seitenkontext, Queries und Freitext nicht. Installierte Prüfung offen.
- H14-05: Dialog im Shell-Design. Installierte Tastaturprüfung offen.
- H14-06: mailto nur an `bug@desoworks.dev`, vom Hauptprozess gebaut. Kein Versand. Windows-Mailprogramm nicht geöffnet.
- H14-07: Bezeichnung Programmierwerkstatt, geplant, keine zweite IDE.
- H14-08: lokale Chromium-Fahrt belegt, Electron-Container offen. Reduzierte Bewegung springt hart.
- H14-09: Deckkraft-Fade auch bei reduzierter Bewegung, ohne Verschiebung. Ausnahme gegenüber „ohne Animation“. Electron offen.
- H14-10: Ring nicht blind umgebaut. Effekt in der installierten Anwendung offen.
- H14-11: bei /32 Gedankenstrich, Schild und Regler aus. Rückkehr stellt die Bedienelemente wieder her.
- H14-12: geschlossen, keine Änderung.

RoboCop: IPC-Grenze hält, keine konkreten Brüche. GLaDOS: nicht abnahmereif, bis die installierte Sichtprüfung erfolgt.
