# Operation CLASSROOM – Design Duel · Entwurf A (Jarvis)

Branch: `feature/classroom-design-jarvis` · Basis 7572942 plus Infrastruktur-Commit.
Dieses Dokument beschreibt Entscheidungen und Grenzen. Es enthält keine Bewertung gegenüber Entwurf B.

## Geänderte Dateien

- `modules/fachinformatiker-systemintegration/web/index.html`
- `modules/fachinformatiker-systemintegration/web/css/classroom.css` (vollständig neu aufgebaut)
- `modules/fachinformatiker-systemintegration/web/js/app.js` (nur Darstellung und Markup)

## Gestalterische Entscheidungen

**Leitidee.** Ruhige Flächen, ein Akzent als Leitlinie: linke Akzentkante an Überschrift, Karten und Zielkästen, Akzentmarken für Lehrjahr und Lernfeld, Akzent im Fortschrittsring. Alle Farben, Schriften und Abstände kommen aus `--farbe-*` und `--dw-*`. Hex steht nur als Rückfall in `var()`. Hell, Dunkel, Kontrast und alle Akzentfarben schalten über die Host-Tokens um.

**Fläche.** Die Inhaltsfläche ist bis 112 rem breit. Nur Fließtext hat eine Maßlänge von 46 rem. Karten, Tabellen, Organigramm, Begriffsraster, Dokumente und Praxisbereich nutzen die Breite. Rechts bleibt Leerraum für die schwebenden Buttons, damit nichts verdeckt wird.

**Kopf.** Marke „DW“, Titel, Beruf, „Fehler melden“. Darunter die Modulnavigation als Pillen: Übersicht, Lehrjahre, Tools, Nachschlagen. Inhalte und Reihenfolge sind unverändert.

**Lernnavigation.** Zeigt im Lehrjahr die Lernfelder, im Lernfeld die Lektionen. Eingeklappt schrumpft sie per `flex-basis` auf eine schmale Leiste mit Symbol, die Inhaltsfläche wächst mit. Die Modulnavigation hat keinen eigenen Umschalter und bleibt unabhängig. Bei kleinen Fenstern steht die Navigation oben.

**Schwebende Buttons.** Zwei runde Schaltflächen übereinander unten rechts, ohne Spalte: oben Hilfslehrer mit Robotersymbol, unten Zurück nach oben mit Pfeil. Der Hilfslehrer ist `disabled`, hat gestrichelten Rand, ein Abzeichen „aus“ und den Text „Hilfslehrer: noch nicht angebunden. Es wird nichts gesendet.“ in der Statusleiste. Zurück nach oben orientiert sich an der Website (rund, Rand, Pfeil, Fortschrittsring als Scrollanteil). Der Ring wird über SVG-Attribute gesetzt, nicht über Inline-Stil.

**Zustände.** Normal, Hover (Akzentrand, Schein, leichte Hebung), aktiv (Akzentfläche mit Aktivtext), aktiv+Hover (dunklere Akzentfläche mit Innenring in Aktivtextfarbe, bleibt unterscheidbar), Fokus (3 px Ring in Fokusfarbe), deaktiviert (gestrichelter Rand, Geplant-Farben, `not-allowed`). Der Hover-Effekt wurde nirgends entfernt. Bei `prefers-reduced-motion` entfallen die Übergänge.

**Übersicht.** Oben eine breite „Weiterlernen“-Karte mit letzter Position und Hauptschaltfläche. Darunter Lernfortschritt, Lernerfolg, Auszeichnungen (ehrlicher Leerzustand) und Lernprofil als Raster. Dann die Lehrjahre und „Historische Ergebnisse“. Versionsangaben von Inhalt und Bewertung liegen eingeklappt in einem Detailbereich. Das Lernprofil ist ein kleines Feld auf eigener Seite, kein großes Freitextfeld auf der Übersicht.

**Lehrjahr.** Lernfelder als ausführliche Karten untereinander: Marke, voller Name, Verfügbarkeit, Ziele, Fortschritt, Öffnen. Darunter der Lehrjahrestest als nicht verfügbare Karte mit Grund.

**Lernfeld.** Einführungskarte mit Zielen, Fortschritt und Einstieg beziehungsweise Wiedereinstieg. Darunter die Lektionen untereinander mit Status, Zielen und Fortschritt, dann der Lernfeldtest.

**Lektion.** Oben eine Stationenleiste (kein Sidebar-Ersatz) und eine Orientierungskarte mit Lernziel, Aufgabe, benötigter Information, Verständnis und nächstem Schritt. Sie fasst nur vorhandene Katalogdaten zusammen. Lernziel und Praxisbeispiel stehen als zwei Kästen nebeneinander. Fachbegriffe im Raster, Organigramm als Baum mit Textalternative. Vorheriger und nächster Abschnitt am Ende.

**Mehrfachauswahl.** Je Option nach der Prüfung vier Zustände mit Symbol, Text und Randform: richtig gewählt, falsch gewählt, fehlende richtige Auswahl, zu Recht nicht gewählt. Farbe allein trägt keine Aussage. Eine geänderte Auswahl blendet die Einzelbewertung aus, weil sie nicht mehr zur geprüften Antwort passt. Die Historie bleibt.

**Praxisbereich.** Zwei Spalten: links Auftrag, Teilaufgaben, Antworten, Hilfen, Gesamtbild; rechts die Fallmappe mit Dokumentliste und einer Dokumentansicht. Fundstellen sind Schaltflächen, die nur die Dokumentansicht wechseln. Eingaben bleiben im DOM. Die Fallmappe lässt sich ausblenden und klebt beim Scrollen. Unter 64 rem stapeln die Spalten. Keine verschachtelten Karten.

**Fehlerdialog.** Kompakter modaler Dialog mit eingefrorenem Kontext in einem eingeklappten Detailbereich. Der Screenshot ist als Hinweis „noch nicht verfügbar“ vorbereitet. Die Mail wird nur als Entwurf an bug@desoworks.dev kopiert. Das Mailprogramm wird nicht geöffnet.

## Bewusst nicht geändert

- Speicheraufrufe, Positions-, Entwurfs- und Versuchslogik, Bewertungsaufrufe, Katalog, Daten, Inhalte, Lernziele.
- Alle stabilen IDs und die Script-Tags einschließlich `/__academy/learn/machine.js` und `render.js`.
- Core-Theme, Host-Tokens, gemeinsames `learn.css`, andere Module, Versionen.
- Fachliche Aussagen. Neue Texte sind Navigations- und Hinweistexte.
- Der Hilfslehrer bleibt ohne Funktion. Es gibt keine KI und keine neuen Verbindungen.

## Bekannte Grenzen

- Nicht im Browser ausgeführt. Dieser Entwurf wurde ohne Shell, Browser und Test-Lauf geschrieben. Geprüft wurde durch Lesen des Codes und Suche nach verbotenen Mustern (kein CR, kein `style=`, keine http-Adressen, kein `url()`, kein `@import` in index.html und CSS; kein CR und kein http in app.js). Lesbarkeit in den drei Darstellungsmodi und den sieben Akzentfarben, Hover-Zustände und Umbrüche sind **ungeprüft** und müssen bei der Abnahme gesehen werden.
- Helle Akzentfarben (zum Beispiel Bernstein oder Salbei) tragen dunklen Aktivtext aus den Host-Tokens. Das wurde nicht gemessen. Falls ein Akzent im gemeinsamen Theme scheitert, ist das eine Core-Ursache und wurde hier nicht angefasst.
- Orientierungssymbole sind Unicode-Zeichen (◎ ✎ ▤ ✓ ➜). Je nach Schrift können sie anders aussehen. Sie sind für Screenreader ausgeblendet, der Text daneben trägt die Aussage.
- `color-mix()` wird für dezente Verläufe und Schatten genutzt und setzt eine aktuelle Chromium-Version voraus.
- Die Stationenleiste der Lektion ersetzt die frühere Abschnittsliste. Sie ist keine permanente Sidebar, braucht bei vielen Abschnitten aber mehrere Zeilen.
- Der Test-Lauf der Repo-Tests und Tests, die Markup oder Klassennamen prüfen, wurde nicht ausgeführt. Mögliche Abweichungen, etwa an Tests, die auf frühere Überschriften („Lernstatistik und historische Ergebnisse“, „Abschnitte“) prüfen, sind ungeprüft.
