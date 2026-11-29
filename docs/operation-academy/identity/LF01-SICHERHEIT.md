# LF01 – Sicherheitsprüfung der neuen Modulidentität

Prüfer: RoboCop (Security Officer)
Projekt: Academy, Worktree `D:\Desoworks\Workspace\Academy-identity-lf01`
Branch: `feature/operation-identity-lf01`
Diff: `0d65e1983f029b1c41afd50b38177bb05a230472..c7c085501ef192c898bbce848300b2f59d5c9b14`
Art: statische, lesende Prüfung. Kein Produktzeichen, keine Freigabe.

## Gesamturteil

**Keine KRITISCHEN, keine HOHEN, keine MITTLEREN Befunde im Diff.** Zwei NIEDRIGE Hinweise, mehrere INFORMATIVE Beobachtungen. Der alte Befund "Fortschritts-iframe" bleibt **OFFEN** und ist nicht behoben.

Das ist eine Aussage über den Diff. Sie ist keine Sicherheitsfreigabe für eine Veröffentlichung. Die Freigabe liegt beim Commander.

## Umfang des Diffs (Fakt)

15 Dateien, 2499 Einfügungen, keine Löschungen (`git diff --stat`). Geändert oder neu:

- `catalog/official.json` (+11 Zeilen)
- `modules/fachinformatiker-systemintegration/` (Manifest, `content/course.json`, `content/payload-index.json`, `web/index.html`, `web/css/lf01.css`, `web/js/app.js`, `bewertung.js`, `daten.js`, `speicher.js`)
- `scripts/build-lf01-payload-index.js`, `tests/lf01-identity.test.js`
- drei Dokumente unter `docs/operation-academy/identity/`

**Nicht im Diff:** alles unter `src/` (also `manager.js`, `spec.js`, `protocol.js`, `protocol-path.js`, `window.js`, `renderer/module.js`), und alles unter `modules/it-systemintegration/`. Das folgt aus der Dateiliste. `manager.js` ist **nicht im Diff**, also nicht geändert.

## Prüfpunkte

### 1. Modul-ID – bestätigt
- Neu: `desoworks.fachinformatiker-systemintegration` (Manifest, Katalog, `speicher.js`).
- Alt: `desoworks.it-systemintegration` im Katalog unverändert. Der Katalog-Diff ist ein reiner Einschub, keine Zeile des alten Eintrags berührt. Das Altmodul-Verzeichnis ist nicht im Diff.
- Die Manifest-Struktur entspricht der des Altmoduls (gleiche Felder, `trust: private`, `signed: false`). Die ID trägt nicht das reservierte Präfix `dev.desoworks.`.

### 2. Lernstandstrennung – bestätigt (statisch)
- Schlüssel: `academy.desoworks.fachinformatiker-systemintegration.lf01` (`speicher.js` Z. 10–11).
- Das Modul läuft laut Kommentar und Protokoll unter einer eigenen Herkunft `academy://<modul-id>`. Damit ist der Speicher doppelt getrennt: durch Herkunft und durch Schlüssel. Die Herkunftstrennung selbst habe ich in `protocol.js` nicht neu geprüft, sie ist nicht im Diff.
- Zurücksetzen: `setzeZurueck()` ruft nur `removeItem(SCHLUESSEL)` auf. Es gibt kein `clear()`. Der Altstand liegt in einer anderen Herkunft und wird nicht erreicht. Der Reset-Knopf fragt vorher per `confirm` nach.
- Lesen und Schreiben laufen über `learn.readDocument` und `learn.acceptWrite` der gemeinsamen Zustandsmaschine. Eine neuere Schemafassung wird laut dieser API nicht überschrieben (Verhalten von `acceptWrite` selbst nicht gelesen, Angabe aus dem Aufruf).
- Beschädigtes JSON fällt auf eine leere Erweiterung zurück, kein Absturz.
- **Nicht bewiesen:** das Verhalten im laufenden Programm. Ich habe keinen Reset ausgeführt und keinen Altstand gegengeprüft.

### 3. Berechtigungen – bestätigt
- Manifest: `permissions` = `["content.read", "progress.write"]`, sonst nichts. Identisch zum Altmodul.
- Im `web/`-Code kein `fetch`, `XMLHttpRequest`, `WebSocket`, `postMessage`, `eval`, `new Function`, `innerHTML`, `document.write`, `window.open`, `iframe`, `<form>`, `<img>`, Inline-Skript, Inline-Eventhandler, keine `http(s)://`-Adresse, kein `url(`, `@import`, `data:`, `javascript:` (Suche über das ganze Modulverzeichnis, nur die Skript-Einbindungen in `index.html` und das viewport-meta waren Treffer).
- Alle Texte gehen über `textContent` oder `createElement`. Nutzereingaben (Textarea) werden nur als Text wieder angezeigt. Kein DOM-Injection-Pfad gefunden.
- Das Build-Skript nutzt `child_process.execFileSync("git", ["rev-parse","HEAD"])` mit fester Argumentliste, nur zur Ermittlung des Commits. Es liegt in `scripts/`, nicht im Modulpaket. Es schreibt nur zwei Dateien im Modulordner. Nach dem Lesen der Datei: kein Push, kein Commit.

### 4. CSP, Integrität, Signatur, `manager.js` – nicht abgeschwächt
- `src/` ist nicht im Diff. `MODULE_CSP`, die Hostpfad-Allowlist (`/__academy/learn/machine.js`, `render.js` stehen darin), Sandbox und `manager.js` sind unverändert.
- Das Modul bindet nur lokale Skripte und die zwei erlaubten Host-Skripte ein. Es braucht keine neue CSP-Ausnahme.
- Signatur: Das Modul ist wie das Altmodul `private`, `signed: false`. Es gibt keine Signatur, die abgeschwächt werden könnte. Das ist ein Zustand, keine neue Lücke.

### 5. Paket und Installer – lesbar
Gegen die echten Dateien gerechnet (Node, nur lesend):

| Prüfung | Ergebnis |
|---|---|
| `course.json` 1893 + `payload-index.json` 1052 | = **2945**, entspricht `sizeBytes` 2945. Der Installer prüft `manifest.sizeBytes !== size` nur über `manifest.files` (`manager.js` Z. 100). Das passt. |
| Sechs Payload-Dateien: Größe und SHA-256 | alle sechs stimmen mit dem Index überein (`daten.js` 59868, `app.js` 12444, `bewertung.js` 9357, `speicher.js` 2886, `lf01.css` 3400, `index.html` 1194) |
| Einstiegsdatei `web/index.html` im Index | vorhanden |
| Limits | Paketdateien ≤ 512 KiB, Paket ≤ 2 MiB, Payload ≤ 8 MiB je Datei, 6 Dateien gegen 4000. Weit unterschritten. |
| Pfade | nur `web/...`, keine `..`, keine Symlinks beobachtet |

Der bestehende Installer kann das Paket nach dieser Leseprüfung also lesen. `sizeBytes` und Index brechen nicht. **Nicht ausgeführt:** der Installer selbst, `validateManifest` im Detail, eine Probe-Installation.

Hinweis (INFORMATIV): `sourceCommit` im Index steht auf dem Basiscommit `0d65e19`, nicht auf `c7c0855`. Das Skript hält den Wert absichtlich stabil. Es hat keine Sicherheitswirkung, aber der Wert ist keine Herkunftsangabe des Commits.

### 6. Werkstattdateien – keine gefunden
Suche nach `referenzwerkstatt` (ohne Groß-/Kleinschreibung) im neuen Modulverzeichnis: **keine Treffer**. Die Dateiliste enthält ausschließlich die neun oben genannten Dateien. Der Werkstatt-Speicherschlüssel kommt dort nicht vor.

### 7. Offener Befund: Fortschritts-iframe – weiter OFFEN
- Dieser Diff behebt ihn nicht und verneint ihn nicht. `src/` ist nicht im Diff.
- Zuletzt dokumentiert (IDENTITY-PHASE-B, IDENTITY-REFINEMENT-FINAL-SICHERHEIT): In `src/renderer/module.js` gibt es zwei iframe-Erzeugungen (Werkstatt Z. 116, Modul Z. 156), beide mit `sandbox="allow-scripts allow-forms allow-same-origin"` und `no-referrer`. Ein eigener Fortschritts-iframe wurde nicht lokalisiert. `progress-client.js` fehlt im Workspace.
- Heute von mir neu gesehen: die gleichen zwei iframe-Stellen in `module.js` (Z. 116 und 156). Der Fortschritts-iframe ist damit weiterhin **nicht lokalisiert, nicht bestätigt, nicht ausgeschlossen**. Nicht durchsucht: `dist/`, andere Workspaces, die laufende Anwendung.
- Das neue Modul läuft im selben Modulrahmen mit derselben Sandbox. Es erbt dessen Eigenschaften.

## Befunde

| Nr. | Stufe | Befund | Art |
|---|---|---|---|
| F1 | NIEDRIG | Sandbox-Kombination `allow-scripts` + `allow-same-origin` im Modulrahmen. Bestand, nicht durch den Diff verursacht. Schutz hängt an der Herkunftstrennung `academy://<id>` gegen `academy://app`. Das neue Modul ändert nichts daran, nutzt sie aber. | bestätigt (Code), Bestand |
| F2 | NIEDRIG | Offener Fortschritts-iframe-Befund, siehe Punkt 7. | offen, nicht lokalisiert |
| F3 | INFORMATIV | Freitexte der Lernenden liegen unverschlüsselt in `localStorage` der Modulherkunft (`texte`, `geprueft`). Das ist für ein lokales Lernprogramm üblich. Datenschutzrelevant nur, wenn Lernende echte Betriebsdaten eintragen. Die Fallmappe ist fiktiv. | Beobachtung |
| F4 | INFORMATIV | Die Textarea setzt `style.width` per Script (`app.js` Z. 155). Das ist eine CSS-Sonderlösung, kein Sicherheitsproblem. Hinweis für GLaDOS/Design. `style-src 'unsafe-inline'` im CSP bleibt Bestand. | Beobachtung |
| F5 | INFORMATIV | `course.json` nutzt `area.id: "it"`, `path.id: "ausbildung"`. Ob das mit dem Altmodul kollidiert (Fortschritts- oder Katalogschlüssel), habe ich nicht geprüft. Der Lernstand läuft laut Code über die Modul-ID, nicht über `area.id`. | nicht geprüft |
| F6 | INFORMATIV | `sourceCommit` im Index zeigt auf den Basiscommit. | Beobachtung |

Kein Secret, kein Token, kein Zugangsdatum in den geprüften Dateien gefunden (Suche nach URLs und Netzaufrufen leer; kein gezielter Secret-Scanner eingesetzt). Der Bericht enthält keine Secrets.

## Was ich NICHT ausgeführt habe

- Keine Tests. `tests/lf01-identity.test.js` (Rick meldet 31 grüne Tests) habe ich weder gelesen noch gestartet. Rick-Meldung ersetzt meine Prüfung nicht, und ich ersetze damit auch seinen Lauf nicht.
- Kein `build-lf01-payload-index.js --check`, keine Probe-Installation, kein Installer-Lauf, kein Start der Anwendung.
- Keine Prüfung des Reset-Verhaltens und der Speichertrennung im laufenden Programm.
- Keine Prüfung von `daten.js` und `bewertung.js` auf Inhalt über die Mustersuche hinaus. Fachliche und didaktische Korrektheit sind nicht mein Prüfgegenstand.
- Keine Netzwerkzugriffe, keine Portscans, keine Dateiänderung außerhalb dieses Berichts.
- Kein Branchwechsel, kein Commit, kein Push, kein Merge, kein Reset.

Ausgeführte Befehle (alle nur lesend): `git status --short --branch`, `git diff --stat`, `git diff -- catalog/official.json` sowie ein Node-Einzeiler, der nur Dateigröße und SHA-256 im Modulordner ausgibt. Die Anweisung "kein Git" habe ich als "kein verändernder Git-Befehl" gelesen, weil der Diff sonst nicht prüfbar wäre.

## Empfehlung

1. Keine Beanstandung am Diff. Kein Produktzeichen.
2. Vor einer Veröffentlichung: Testlauf und Probe-Installation durch Rick/GLaDOS, Prüfung des Resets mit vorhandenem Altstand im laufenden Programm, und Lokalisierung oder Verneinung des Fortschritts-iframes. Bis dahin bleibt F2 offen.
3. Härtung (optional, nicht blockierend): Regressionstest, dass Modulinhalt nie vom Host `app` ausgeliefert wird. `style-src 'unsafe-inline'` und die Sandbox-Kombination mittelfristig prüfen.

Die endgültige Freigabe liegt beim Commander.
