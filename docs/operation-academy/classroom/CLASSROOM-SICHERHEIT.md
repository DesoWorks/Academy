# CLASSROOM-SICHERHEIT

Sicherheitsprüfung der lokalen CLASSROOM-Umsetzung (Lernplattform im Modul fachinformatiker-systemintegration)

An: Rick (Overseer) · Von: RoboCop (Security Officer) · Datum: 2026-11-29
Projekt: Academy (IT-Ausbildung) · Modul: desoworks.fachinformatiker-systemintegration, Version 0.1.0

## 1. Ergebnis in Kürze

- Aus dem gelesenen Code ergibt sich kein neuer, blockierender Befund. Alle geforderten Zusagen sind im Code belegbar, mit den Einschränkungen in Abschnitt 7.
- Es gibt vier Befunde der Stufe MITTEL bis NIEDRIG im Speicheradapter, die nichts an der Netz- und Rechtegrenze ändern. Sie sollten vor einer Ausweitung des Funktionsumfangs behoben werden (Abschnitt 4).
- Der bekannte iframe-Sandbox-Befund ist unverändert offen und wurde nicht angefasst (Abschnitt 5). Er bleibt eine Bedingung für jede Freigabe über die lokale Vorschau hinaus. Die Entscheidung liegt beim Commander.
- Ein Laufzeitnachweis liegt nicht vor. Alle Aussagen stammen aus dem Lesen des Codes. Es wurde keine Shell benutzt, nichts ausgeführt, nichts geändert.

## 2. Prüfgegenstand und Grenzen

Gelesen (vollständig, soweit nicht anders vermerkt):

- modules/fachinformatiker-systemintegration/web/js/app.js (686 Zeilen)
- modules/fachinformatiker-systemintegration/web/js/classroom-speicher.js (230 Zeilen)
- modules/fachinformatiker-systemintegration/web/js/katalog.js (390 Zeilen)
- modules/fachinformatiker-systemintegration/web/index.html (46 Zeilen)
- modules/fachinformatiker-systemintegration/academy-module.json (55 Zeilen)
- scripts/classroom-preview.js (59 Zeilen)
- src/renderer/module.js nur als Grenze: gezielte Suche nach der Sandbox-Zeile, nichts darüber hinaus gelesen

Ergänzend per Textsuche im Verzeichnis web/ und modules/: Netz-, DOM-, Skript- und Style-Muster sowie die Wörter tutor, qualification, permissions.

Nicht gelesen und deshalb nicht beurteilt: daten.js, bewertung.js, classroom.css, content/course.json, /__academy/learn/machine.js und render.js (werden vom Host ausgeliefert), src/config.js, Preload und Main-Prozess. Ein Git-Stand (Branch, HEAD, Arbeitsbaum) konnte ohne Shell nicht ermittelt werden. Ein Vergleich gegen einen früheren Stand ist deshalb nicht möglich.

## 3. Geprüfte Zusagen

| Nr. | Zusage | Urteil | Beleg |
|---|---|---|---|
| 1 | Keine neue Berechtigung, kein tutor.context | Im Code bestätigt, Vergleich zum Vorstand nicht möglich | academy-module.json Zeilen 16 bis 19: nur content.read und progress.write. Die Suche nach tutor im web-Verzeichnis findet nichts. Das Wort tutor.context steht nur im Manifest des Moduls wissen-weitergeben (Zeile 13), nicht in diesem Modul. Ob progress.write schon vorher bestand, ist ohne Git nicht prüfbar. |
| 2a | Kein neues IPC | Im gelesenen Code bestätigt | Keine Treffer für postMessage, ipc, window.parent, window.top, parent. in web/. app.js nutzt nur DOM und den Speicheradapter. |
| 2b | Kein Core-SQLite | Im gelesenen Code bestätigt | Speicher ist ausschließlich indexedDB, localStorage oder Arbeitsspeicher (classroom-speicher.js Zeilen 41 bis 84). Kein Zugriff auf Core-Schnittstellen. |
| 2c | Vorschau-Script schreibt nicht ins Nutzerprofil | Im Code bestätigt, Laufzeit offen | classroom-preview.js importiert nur path und child_process, kein fs. Zeilen 22 bis 30 brechen ab, wenn der angeforderte Pfad nicht exakt %LOCALAPPDATA%\DesoWorks-QA\Academy-CLASSROOM entspricht, und lehnen den Pfad %APPDATA%\DesoWorks\Academy ausdrücklich ab. Zeile 53 übergibt den Pfad zusätzlich als --user-data-dir. Zeilen 45 bis 51 entfernen Feed- und Kanalvariablen. |
| 3a | Versuche append-only | Im Code bestätigt, mit Einschränkung F2 | classroom-speicher.js Zeile 173: haengeVersuchAn ist die einzige Funktion, die attempts verändert (Zeile 187, push). Es gibt keine Änderungs- oder Löschfunktion. app.js liest attempts nur (filter, slice, length, gruppiere). |
| 3b | Reset löscht Versuche nicht | Bestätigt | Zeilen 191 bis 197: setzeFortschrittZurueck ersetzt nur dok.progress. attempts, legacy und reports bleiben. Im Code gibt es keinen Aufruf dieser Funktion in app.js. Es existiert also keine Bedienoberfläche dafür. |
| 3c | Fremdes oder neueres Schema wird nicht überschrieben | Bestätigt für das Wurzelschema, mit Einschränkung F3 | Zeilen 135 bis 149: höherer oder unbekannter Rang sowie unlesbarer oder schemaloser Inhalt setzen schreibgeschuetzt. sichere() (Zeile 163) und haengeVersuchAn (Zeile 175) schreiben dann nichts. Der Grund wird in app.js Zeile 202 angezeigt. |
| 4a | Fehlerbericht sendet nichts | Im Code bestätigt | app.js Zeilen 640 bis 649: Der Bericht wird mit sent:false in dok.reports gelegt und lokal gesichert. Die Suche nach fetch, XMLHttpRequest, sendBeacon, WebSocket, postMessage im web-Verzeichnis liefert keine Treffer. Der Hinweistext in index.html Zeile 24 stimmt mit dem Verhalten überein. |
| 4b | Hilfslehrer sendet nichts | Im Code bestätigt | app.js Zeilen 632 bis 634: Der Handler setzt nur einen Statustext. In index.html steht aria-disabled auf dem Knopf. Das ist nur eine Anzeige und sperrt den Klick nicht, der Klick bleibt aber folgenlos. |
| 4c | Keine Zugangsdaten, keine volle Lernstandsdatenbank im Paket | In den gelesenen Dateien bestätigt | In den gelesenen Dateien kommen keine Zugangsdaten vor. Es gibt keine Export- oder Paketfunktion für den Lernstand. Das Manifest listet nur content/course.json und content/payload-index.json (Zeilen 30 bis 33). Nicht gelesen sind daten.js, bewertung.js und die Paketbau-Werkzeuge. |
| 5a | Keine externen Skripte | Bestätigt | index.html Zeilen 38 bis 44: sieben Skripte, alle relativ oder vom Host unter /__academy/learn/. Keine Treffer für http:// oder https:// im web-Verzeichnis. Die beiden Host-Skripte gelten als Grenze und sind nicht geprüft. |
| 5b | Keine Inline-Styles | Bestätigt für die gelesenen Dateien | Keine Treffer für style=, style-Element, @import, url( im web-Verzeichnis. app.js setzt nur className, hidden und aria-Attribute. Die Datei classroom.css wurde nicht gelesen. Es gibt keine Content-Security-Policy im Dokumentkopf (siehe F6). |
| 5c | Modulherkunft bleibt die iframe-Grenze | Nur teilweise belegbar | Die Isolation hängt am iframe aus module.js und an der Herkunft des Hosts. Der Kommentar in classroom-speicher.js Zeile 5 sagt selbst, dass der Nachweis der echten Herkunft im Desktop offen ist. Ein Nachweis kann nur zur Laufzeit erbracht werden. |
| 6 | DEV-Überschreibung nicht aus Modulmetadaten | Im Code bestätigt | app.js Zeile 672 übergibt qualification: null fest. Der Speicher schreibt dann "unbekannt" (classroom-speicher.js Zeile 185). katalog.js Zeile 26 verbietet qualification, dev, devMode, isDev in Katalogeinträgen (Prüfung Zeile 300). Das Manifest enthält keinen dieser Schlüssel. Die Suche in modules/ findet qualification nur in app.js, classroom-speicher.js und katalog.js. Woher der Host eine echte DEV-Einstufung nimmt, liegt außerhalb der Prüfung. |
| 7 | Sandbox-Befund unverändert offen | Bestätigt | Siehe Abschnitt 5. |

## 4. Befunde

Alle Befunde sind aus dem Code gelesen. Keiner wurde ausgenutzt oder zur Laufzeit nachgestellt.

### F1 · MITTEL · Erfolgsmeldung „Versuch gespeichert" ohne Prüfung der Speicherung (bestätigt)

- Ort: classroom-speicher.js Zeilen 162 bis 165 und 188; app.js Zeilen 385 bis 390.
- Beobachtung: sichere() fängt Schreibfehler ab und liefert false. haengeVersuchAn gibt trotzdem den Satz zurück (Zeile 188, Ergebnis von sichere() wird verworfen). app.js zeigt daraufhin „Versuch gespeichert." an.
- Auswirkung: Bei vollem oder gesperrtem Speicher sieht der Lernende eine Erfolgsmeldung, der Versuch ist nach einem Neustart weg. Das untergräbt die Aussage der Lernstatistik („nur aus echten Versuchen").
- Empfehlung: Rückgabewert von sichere() auswerten und im Fehlerfall eine ehrliche Meldung zeigen.

### F2 · MITTEL · Append-only gilt nur auf API-Ebene, kein Schutz gegen veraltete Schreiber (bestätigt)

- Ort: classroom-speicher.js Zeilen 162 bis 165 und 203.
- Beobachtung: Gespeichert wird immer das gesamte Dokument (JSON.stringify(dok)). Es gibt keine Revisionsnummer und keinen Abgleich beim Schreiben. Das Dokument ist über den Getter dokument veränderbar.
- Auswirkung: Öffnen zwei Fenster oder Instanzen dasselbe Modul, überschreibt der zuletzt Schreibende die Versuche des anderen. Das widerspricht „append-only" im Speicher, auch wenn die API keine Löschung anbietet. Eintreten setzt zwei gleichzeitige Instanzen voraus. Ob die Host-Anwendung das erlaubt, ist nicht geprüft.
- Empfehlung: Vor dem Schreiben neu laden und Versuche anhand der id zusammenführen, oder eine Revisionsprüfung einführen. Alternativ jeden Versuch als eigenen Datensatz speichern.

### F3 · NIEDRIG bis MITTEL · Schutz vor Überschreiben prüft nur das Wurzelschema (bestätigt)

- Ort: classroom-speicher.js Zeilen 135 bis 154.
- Beobachtung: Mit schema classroom.store.v1 aber fehlerhaftem Inhalt wird attempts (kein Array), progress (kein Objekt) oder legacy stillschweigend durch einen leeren Wert ersetzt (Zeilen 152 bis 154). Der nächste Schreibvorgang überschreibt die ursprünglichen Daten. progress.schema und attempts[].schema werden nicht geprüft.
- Auswirkung: Beschädigte oder von anderer Software veränderte Daten innerhalb von v1 gehen beim nächsten Speichern verloren, ohne Warnung. Das widerspricht der Absicht aus Zeile 144.
- Empfehlung: Bei strukturell ungültigem attempts oder progress ebenfalls in den Schreibschutz wechseln.

### F4 · NIEDRIG · Altimport übernimmt Schlüssel ohne Eigenschaftsprüfung (Verdacht aus Code, nicht ausgeführt)

- Ort: classroom-speicher.js Zeilen 111 bis 125.
- Beobachtung: felder und fragen sind normale Objekte, die Prüfung lautet felder[id] bzw. fragen[id]. Schlüssel wie __proto__ oder constructor aus dem Altstand ergeben dadurch einen wahren Wert. Beim Eintragen in d.progress.tasks kann der Prototyp dieses lokalen Objekts gesetzt werden.
- Auswirkung: Begrenzt auf ein lokales Objekt, kein globaler Effekt erkennbar. Die Daten stammen aus dem eigenen Altspeicher des Moduls. Darum nur NIEDRIG.
- Empfehlung: Object.create(null) oder Object.prototype.hasOwnProperty.call verwenden.

### F5 · NIEDRIG · Fehlerberichte liegen im selben Dokument wie die Versuche (bestätigt)

- Ort: app.js Zeilen 643 bis 645.
- Beobachtung: dok.reports wird im Wurzeldokument neben attempts gespeichert, ohne Größen- oder Längenbegrenzung. Der Reset berührt die Berichte nicht.
- Auswirkung: Freitext der Lernenden liegt zusammen mit dem Lernstand. Wird später ein Export oder Paket aus dem Dokument gebaut, würde der Freitext mitgehen. Heute gibt es keinen solchen Code in den gelesenen Dateien.
- Empfehlung: Berichte getrennt halten oder bei jedem künftigen Export ausdrücklich ausschließen. Länge begrenzen.

### F6 · NIEDRIG · Keine Content-Security-Policy im Dokument (Beobachtung)

- Ort: index.html Zeilen 3 bis 8.
- Beobachtung: Kein CSP-Meta-Element. Ob der Host einen CSP-Header setzt, ist nicht geprüft.
- Auswirkung: Die Zusage „keine externen Skripte, keine Inline-Styles" beruht auf dem Code und nicht auf einer technischen Sperre. Sie wird gebrochen, sobald jemand sie versehentlich verletzt.
- Empfehlung: CSP per Host-Header setzen (script-src und style-src auf self) und prüfen.

### F7 · NIEDRIG · Pfadwächter der Vorschau löst Verknüpfungen nicht auf (Verdacht)

- Ort: classroom-preview.js Zeilen 18 bis 20.
- Beobachtung: Der Vergleich nutzt path.resolve und Kleinschreibung, aber kein realpath. Eine Junction oder ein Symlink am QA-Pfad auf das Nutzerprofil würde die Prüfung bestehen.
- Auswirkung: Setzt vorherige Manipulation des QA-Ordners voraus. Gering.
- Empfehlung: Mit fs.realpathSync auflösen, falls der Ordner existiert.

### Hinweis I1 · INFORMATIV · Rückfall zwischen Speicherarten

- classroom-speicher.js Zeilen 81 bis 83: Wird IndexedDB später unlesbar, wird aus dem localStorage gelesen. Beide Speicher können unterschiedliche Stände enthalten. Kein Sicherheitsproblem, aber ein Konsistenzrisiko.

## 5. Offener Sandbox-Befund (unverändert, nicht geschlossen)

Zitat aus src/renderer/module.js, nicht verändert:

- Zeile 119: `frame.setAttribute("sandbox", "allow-scripts allow-forms allow-same-origin");` (Komponentenwerkstatt)
- Zeile 159: `frame.setAttribute("sandbox", "allow-scripts allow-forms allow-same-origin");` (Modul-iframe, auch für dieses Modul)

Bewertung unverändert: allow-scripts zusammen mit allow-same-origin hebt die Wirkung der Sandbox für Inhalte auf, die dieselbe Herkunft wie ihr Einbettungskontext haben. Ob die Modulherkunft sich tatsächlich von der Herkunft der Hülle unterscheidet, ist hier nicht bewiesen und nur zur Laufzeit prüfbar. Es wurde in diesem Lauf nichts geändert und nichts getestet. Die Stufe bleibt wie zuvor festgelegt. Der Befund bleibt offen.

Die CLASSROOM-Zusagen aus Abschnitt 3 hängen für die Isolation (Zeile 5c) von diesem Befund ab.

## 6. Empfehlungen in Reihenfolge

1. F1 beheben (Erfolgsmeldung nur bei erfolgreichem Schreiben). Klein und wirksam.
2. F3 und F2 beheben, bevor mehrere Lernfelder oder Instanzen dazukommen.
3. Sandbox-Befund durch den Commander einplanen. Danach Nachprüfung durch mich.
4. Nach jeder Korrektur eine unabhängige Nachprüfung anfordern.
5. Zur Laufzeit prüfen, was dieser Bericht nicht belegen kann: tatsächliche Modulherkunft, Datenablage der Vorschau (`--dry-run` des Scripts und Prüfung, dass das Nutzerprofil unverändert bleibt), Header des Hosts.

## 7. Grenzen der Prüfung

- Nur Code gelesen. Kein Start, kein Test, keine Shell, kein Git-Befehl.
- Ein Nachweis, dass src/ und der Core gegenüber einem früheren Stand unverändert sind, konnte ohne Git nicht geführt werden. Gesichert ist nur, dass dieser Lauf keine Datei außer diesem Bericht geschrieben hat.
- Vollständigkeit der Netzsuche: nur das web-Verzeichnis des Moduls. Die Host-Dateien machine.js und render.js blieben ungelesen.
- Keine Aussage über daten.js und bewertung.js jenseits der Textsuche.
- Historische Berichte ersetzen diese Prüfung nicht und umgekehrt.

## 8. Freigabeempfehlung

Für die lokale Vorschau im isolierten QA-Profil: keine neuen Sicherheitsbedenken, die eine Sperre rechtfertigen. Für alles darüber hinaus: keine Sicherheitsfreigabe, solange der Sandbox-Befund offen ist. Die endgültige Entscheidung liegt beim Commander.
