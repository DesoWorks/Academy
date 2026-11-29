# ROBOCOP – Bewertung der Hard-Lock-Korrektur

Datum: 29.11.2026
Status: keine Sicherheitsfreigabe. Kein Commit, kein Push, kein Merge, kein Release.
Projekt: Academy (Worktree `D:\Desoworks\Workspace\Academy-classroom-learning-flow`)
Branch: `feature/classroom-learning-flow`, HEAD `6ec161e5817fc6fb2d1fa9c10f419de349680758`
Arbeitsbaum: nicht sauber. Geändert, nicht committet: `scripts/bulkhead-nav-probe.js`, `src/bulkhead-probe.js`, `src/renderer/module.js`, `src/window.js`, `tests/bulkhead-runtime.test.js`.
Electron: 45.4.1 (laut Auftrag und Final Inspection)

Bewertet wird der unversionierte Arbeitsstand. Der Vorgänger `cbd468d` ist in `BULKHEAD-FINAL-INSPECTION.md` bewertet. Dieses Dokument ersetzt jenen Bericht nicht.

## Grenzen dieser Prüfung

- Gelesen: `src/window.js`, `src/renderer/module.js`, `src/protocol-path.js`, `src/ipc.js` (Zeilen 1–554 von 570; der Rest wurde nicht gelesen), `BULKHEAD-FINAL-INSPECTION.md`.
- Nicht gelesen: der Diff gegen HEAD, `src/bulkhead-probe.js`, die Probe-Skripte und der geänderte Test. Ich habe keinen Test und keine Probe selbst ausgeführt.
- Die Messwerte unten stammen vom Auftraggeber (Lead), nicht von mir. Sie sind als Angabe übernommen, nicht als eigener Nachweis.
- Der Code wurde nur gelesen. Eine statische Lesung zeigt Absicht und Lücken, sie beweist kein Laufzeitverhalten.

## Gemessene Ursache (Angabe des Auftrags)

Nach 25 Intervall-Zuweisungen war `previous` leer und die `routingId` neu. `iframe.src` blieb 5 Sekunden auf `http`. Nach der Korrektur blieb dieselbe Probe auf der Moduladresse, Beacons 0.

Das passt zur Final Inspection (dort: nach 25 schnellen Zuweisungen blieb die Adresse stehen) und zum Code: Die alte Rücksetzung schlug in der Tabelle `frameUrls` nach Routing-ID nach. Eine neue Routing-ID hat keinen Eintrag.

## Was die Korrektur nach Code-Lesung tut

### 1. Fenster-Anker statt Routing-ID (`src/window.js`)

- `lockedModuleUrl` wird in `did-frame-navigate` gesetzt, wenn ein Unterframe auf einen academy-Host ungleich `app` navigiert (Zeilen 193–201).
- `did-start-navigation` nimmt `previous || lockedModuleUrl` als Ziel (Zeile 161) und ruft `restoreModuleFrame` auf (Zeile 172).
- Bewertung: richtig gegen die gemessene Ursache. Eine neue Routing-ID verliert den Anker nicht mehr.
- Schwäche: Der Anker ist ein einzelner Wert pro Fenster. Er wird bei Modulwechsel durch das nächste `did-frame-navigate` überschrieben und beim Schließen der Modulansicht nicht gelöscht. Die Oberfläche zeigt einen Modulframe zugleich, daher heute kein Fehlverhalten. Bei mehr als einem Modulframe würde zum zuletzt geladenen Modul zurückgesetzt. Das ist Verdacht, nicht beobachtet.
- Schwäche: Der Anker folgt auch Navigationen innerhalb des Moduls (gleicher Host, anderer Pfad oder Query). Die Rücksetzung führt dann auf die zuletzt geladene Seite, nicht zwingend auf die Startseite. Das ist für die Sicherheit unkritisch, für die Bedienung möglicherweise relevant.

### 2. Nachgezogene Prüfung (`scheduleHardLock`, Zeilen 117–134)

- Nach 80 ms, danach bis zu fünfmal im Abstand von 120 ms (rund 680 ms), prüft ein Timer die direkten Kinder des Hauptframes auf Adressen ohne academy-Host und setzt zurück.
- Bewertung: schließt die Lücke, wenn `did-start-navigation` ein Ereignis liefert, aber die erste Rücksetzung zu früh oder wirkungslos war.
- Schwäche: Das Fenster ist begrenzt. Wer nach Ablauf der sechs Versuche eine fremde Adresse setzt und kein weiteres `did-start-navigation` auslöst, wird vom Timer nicht mehr erfasst. Ob jede Zuweisung dieses Ereignis auslöst, ist nach der Ursachenmessung (CSP blockiert den Dokumentstart) nicht belegt.
- Schwäche: Die Prüfung sieht nur direkte Kinder des Hauptframes (`main.frames`). Tiefer verschachtelte Frames erfasst der Timer nicht.
- Schwäche: `subframeLeftAcademy` behandelt `about:blank` und jeden academy-Host als zulässig. Ein Unterframe auf `academy://app/...` oder auf einen anderen Modulhost gilt hier nicht als „fremd“. Die Verhinderung liegt dann allein bei `will-frame-navigate` (`allowAcademyNavigation`). Das Final-Inspection-Ergebnis „App-Unterframe lud nicht“ ist kein Beleg für Sperrung.

### 3. Eltern-Setter für fremde `iframe.src` (`src/renderer/module.js`, `lockModuleFrame`, Zeilen 113–157)

- Der Elternseite definiert auf dem iframe-Element eine eigene `src`-Eigenschaft. Fremde Werte werden verworfen, der letzte academy-Wert bleibt. Ein `MutationObserver` auf das Attribut `src` setzt bei Verstoß zurück.
- Bewertung: sinnvolle zusätzliche Schicht gegen Zuweisungen aus dem Elternkontext, vor dem Start der Navigation.
- Grenze: Die Schicht greift nur für Code im Elternkontext (App-Origin). Ein Modulframe ist eine andere Origin und kommt an das Element nicht heran. Die Schicht schützt also vor Fehlern und Fremdskripten der App-Seite, nicht vor einem Modul, das sich selbst navigiert.
- Grenze: Der eigene Setter lässt sich über den Prototyp-Setter oder `setAttribute` umgehen. `setAttribute` fängt der Observer nachträglich, der Prototyp-Setter ebenfalls (Attributänderung). Das ist wieder eine Rücksetzung nach dem Start, kein Abbruch davor. Gerade diese nachträgliche Rücksetzung war die gemessene Schwachstelle.
- Hinweis: Der Observer wird als Mikrotask ausgeführt. Die Rücksetzung läuft vor dem nächsten Rendering, aber nach der Zuweisung. Wie weit die Navigation zu diesem Zeitpunkt ist, hängt von Electron ab und wurde nicht von mir gemessen.

### 4. Entfernen fremder verschachtelter Frames (`restoreModuleFrame`, Zweig ohne App-Elternseite, Zeile 259)

- Hat der Elternframe keine `academy://app/`-Adresse, entfernt das Skript alle `iframe`-Elemente, deren `src` nicht mit `academy://` beginnt.
- Bewertung: richtige Absicht. Die Modul-CSP verbietet Unterframes ohnehin (`frame-src 'none'`).
- Schwäche: Die Bedingung entfernt nur Nicht-academy-Adressen. Ein verschachtelter Frame auf `academy://…` bleibt stehen. `executeJavaScript` im Modulframe-Kontext läuft in dem Dokument, das gerade geprüft wird. Ein Modul, das `iframe`-Elemente per Skript neu erzeugt, wird ab dem nächsten Ereignis oder Timer-Tick erneut erfasst, nicht davor.
- Offen: Dieser Zweig ist im Final-Inspection-Bericht als nicht ausgeführt benannt (Selbstnavigation und verschachtelte Frames). Ob die Probe jetzt einen verschachtelten Frame tatsächlich erzeugt und entfernt, habe ich nicht gesehen.

## Was unverändert und nach Code gesichert ist

- `allow-same-origin`: `allow-scripts allow-forms allow-same-origin` steht unverändert in `module.js` (Zeilen 173 und 214).
- CSP: `src/protocol-path.js` enthält `frame-src academy:` für die App und `frame-src 'none'` sowie `frame-ancestors academy://app` für Module. `navigate-to 'self'` ist in beiden gesetzt. Gegenüber der Beschreibung im Auftrag keine Abweichung sichtbar. Ob Electron 45 `navigate-to` überhaupt erzwingt, ist nicht belegt und wird hier nicht angenommen.
- `webRequest`: `installRequestBulkhead` bricht `http`, `https`, `file`, `ws`, `wss` für `mainFrame` und `subFrame` ab. Es bricht Netzlasten ab und ändert nicht die Frame-Adresse. Das passt zur Aussage im Auftrag.

## IPC

- Im Modulframe existiert keine Bridge (`academyDesktop` war `undefined`, siehe Final Inspection). Ein direkter IPC-Aufruf aus dem Unterframe ist damit aus dem Modulframe nicht möglich.
- Der Unit-Test `IPC nimmt nur den Hauptframe der App-Origin an` lehnt Moduladresse und Unterframe ab. Das ist ein Test mit Attrappen, kein Elektron-Laufzeitnachweis.
- `fromApp` in `src/ipc.js` verlangt `senderFrame.url` mit Präfix `academy://app/` und lehnt ein vorhandenes `parent` ab. Fehlt `parent`, gilt der Frame als Hauptframe. Das ist im Code ausdrücklich für Testattrappen so entschieden. In echten Electron-Läufen hat ein Hauptframe `parent === null`, ein Unterframe nicht. Wenn `senderFrame` selbst fehlt, wird abgelehnt. Das ist robust.
- Bewertung: Die IPC-Schicht ist die zweite, unabhängige Grenze. Sie hängt nicht von der Rücksetzung ab. Sie ist deshalb der Grund, warum eine zeitweise stehende Fremdadresse nicht automatisch zur Rechteausweitung führt. Sie ersetzt keine Nachweise für die Frame-Grenze.
- Nicht gelesen: Zeilen 555–570 von `ipc.js`. Eine dort liegende Registrierung ohne `fromApp` kann ich weder bestätigen noch ausschließen.

## Restrisiko

Stufe: MITTEL, vorläufig. Gegenüber `cbd468d` eher sinkend, nicht aufgehoben.

Begründung:

1. Der gemessene Fehler (stehende Fremdadresse nach Wiederholung) ist laut Auftrag in der wiederholten Probe behoben. Das ist eine Messung in einem Szenario. Ein anderer Zeitablauf, eine andere Navigationsart oder eine Selbstnavigation sind damit nicht abgedeckt.
2. Die Verhinderung bleibt eine Rücksetzung nach dem Start. Der Abbruch vor dem Start hängt weiter an `will-frame-navigate`, das Electron 45 für `https`, `http` und `data` nicht zuverlässig abbrechend auslöst. Der eigentliche Schutz gegen ausgeführten Fremdinhalt ist die CSP, nicht der Hook.
3. `allow-same-origin` bleibt. Ein Inhalt, der in einer Lücke läge, wäre von der App-Origin getrennt, aber nicht maximal isoliert. Ausgeführter Fremdinhalt wurde nicht beobachtet. Ausgeschlossen ist er nicht für jedes Zeitfenster.
4. Die Timer-Prüfung ist zeitlich begrenzt und auf direkte Kinder beschränkt.
5. Es gibt weiterhin keinen gepackten Lauf. Die CSP-Header des Installers sind nicht mit dem Quellstand verglichen.
6. Der Stand ist nicht committet. Eine Prüfung gegen einen Hash ist erst nach dem Commit möglich.

Gegenstimmen, die das Risiko senken: Beacon-Zähler 0 in den Proben; keine Bridge im Modulframe; `fromApp` lehnt Unterframes ab; Netzlasten bricht `webRequest` ab; CSP, Rechte und `allow-same-origin` sind nicht abgeschwächt.

## Empfehlung

Keine Sicherheitsfreigabe. Interne Entwicklung und die lokale QA-Vorschau können weiterlaufen. Keine geschlossene Testversion und keine Veröffentlichung auf dieser Grundlage.

Vor einer erneuten Bewertung nachzuweisen:

1. Commit des Arbeitsstands, dann Prüfung gegen den Hash. Diff gegen `cbd468d` von RoboCop lesen.
2. Wiederholung der 25-Zuweisungs-Probe mit variierten Abständen, mit `setAttribute`, mit dem Prototyp-Setter und mit `location` aus dem Modulframe. Die Selbstnavigation ist bisher nicht ausgeführt.
3. Verschachtelter Frame mit `academy://`-Adresse und mit fremder Adresse, auch in Tiefe 2.
4. Verhalten nach Ablauf der sechs Timer-Versuche: eine Zuweisung nach mehr als einer Sekunde.
5. Laufzeitnachweis für die Absenderablehnung aus einem echten Unterframe. Der bisher geladene App-Unterframe lud nicht.
6. Gepackter Lauf mit CSP-Vergleich.
7. Bedienbarkeit nach dem Schnellfeuer: Weiter und Modulwechsel funktionieren.
8. Rest von `src/ipc.js` (ab Zeile 555) auf fehlende `fromApp`-Prüfung lesen.

## Nicht entschieden

D-1 bis D-4 bleiben offen. Diese Bewertung setzt keine Entscheidung voraus und trifft keine. Insbesondere ist `allow-same-origin` nicht Gegenstand einer Änderung.

Die Freigabe liegt beim Commander.
