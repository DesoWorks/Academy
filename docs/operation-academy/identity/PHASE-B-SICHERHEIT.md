# Operation IDENTITY Phase B – Sicherheitsprüfung (RoboCop)

Datum: 2026-11-26
Projekt: Academy (DesoWorks), Workspace D:\Desoworks\Workspace\Academy
Art: rein lesende Prüfung. Keine Datei geändert (außer diesem Bericht), kein Commit, keine Shell.
Prüfgegenstand: Arbeitsbaum zum Prüfzeitpunkt. Branch, HEAD und Arbeitsbaumstatus wurden NICHT geprüft, weil keine Shell erlaubt war. Es gibt keinen Diff gegen einen Referenzstand.

## Urteil: EINGESCHRÄNKT

Kein Produktzeichen. Die Freigabe bleibt beim Commander.
Grund der Einschränkung: Der beanstandete Fortschritts-iframe ist nicht lokalisiert (Befund F-1, offen). Die übrigen Prüfpunkte sind belegt erfüllt.

## Prüfpunkte

| Nr | Prüfpunkt | Ergebnis | Nachweis |
|----|-----------|----------|----------|
| 1 | Werkstatt nur wenn nicht packaged und Pfad internal/referenzwerkstatt | ERFÜLLT | main.js:117-118: `packaged: app.isPackaged === true`, `workshopRoot: app.isPackaged === true ? null : path.join(__dirname, "..", "internal", "referenzwerkstatt")`. protocol.js:133 liefert 404, wenn `packaged === true` oder kein workshopRoot gesetzt ist. Zugriff über resolveAcademyPath (Traversal-Schutz). |
| 2 | iframe-Sandbox und Referrer unverändert | ERFÜLLT | module.js:99-100 (Werkstatt) und :135-136 (Module): `allow-scripts allow-forms allow-same-origin`, `referrerPolicy = "no-referrer"`. Beide Stellen gleich. |
| 3 | Kein neuer IPC-Kanal für progress | ERFÜLLT | ipc.js enthält alle Kanäle sichtbar. Keiner trägt progress im Namen. Fortschritt läuft nur über das vorhandene `academy:modules-check` und `academy:modules-open`. Die Werkstatt hat keinen IPC-Zugang (siehe F-3). |
| 4 | module_kv progress() ohne Renderer-Pfad | ERFÜLLT | manager.js:660-677. Der Schreibzugriff verlangt die Berechtigung `progress.write`. Größenlimit 200000 Zeichen. Aufrufer sind nur open() (lesend) und check() (Host-seitig bewertet). `solution: null` wird zurückgegeben. |
| 5 | CSP script-src 'self' nicht gelockert | ERFÜLLT, mit Vorbehalt | protocol-path.js:23-49. CSP und MODULE_CSP haben `script-src 'self'`. Kein unsafe-eval und kein unsafe-inline bei scripts. `style-src 'self' 'unsafe-inline'` ist vorhanden. Ob das vor Phase B schon so war, ist ohne Git-Diff nicht belegt (siehe F-5). |
| 6 | package.json ohne internal | ERFÜLLT | `files`: src/**/*, package.json, channel.json, build/icon.png, build/build-info.json. `extraResources`: modules, catalog, module-template. `internal/` kommt in keiner der Listen vor. Das ist eine Positivliste. Sie schützt nur, solange `internal` nicht ergänzt wird. |
| 7 | Theme-Vertrag bleibt 1 | ERFÜLLT | spec.js:21 `THEME_CONTRACT_SUPPORTED = 1`. manager.js:261 weist jeden anderen Wert ab. Der Zusatzvertrag academy.accent läuft rein additiv über den Query-Parameter `academy-accent`. Allowlist ACCENTS, Fallback "standard". Der Theme-Parameter bleibt unverändert. |

## Fortschritts-iframe

Befund F-1 – OFFEN, Stufe MITTEL (Verfahrensrisiko, keine Schwachstelle)
- `progress-client.js` existiert nicht (fs_search: keine Treffer).
- In src/ gibt es nur zwei iframe-Stellen, beide in module.js (Zeile 96 Werkstatt, Zeile 132 Modulrahmen). Der Modulrahmen ist nicht zu einem Fortschritts-iframe umgebaut. Es gibt auch keinen separaten Fortschritts-iframe.
- Historische DUTY-ROSTER-Stände habe ich nicht eingesehen. Der Befund bleibt offen, bis der beanstandete iframe lokalisiert oder als nicht vorhanden bestätigt ist.
- Das ist offen, nicht widerlegt. Ein Fortschritts-iframe ist nach dieser Prüfung weder nachgewiesen noch ausgeschlossen.

## Weitere Befunde

F-2 – NIEDRIG: Der Hash `#werkstatt` ruft in module.js:273 `openWorkshop()` ohne Prüfung des Status-Flags `workshop` auf. In einem Paket-Build bleibt der iframe leer (Host 404). Es ist kein Zugriff möglich, aber eine verwirrende Leere. Empfehlung: im Renderer auf `status.workshop === true` prüfen.

F-3 – INFORMATIV (positiv): Die Werkstatt hat keine Bridge. serveWorkshop injiziert kein bridge.js, und `fromApp()` in ipc.js verlangt `academy://app/`. Die Werkstatt (Ursprung academy://werkstatt) erreicht damit keinen Hauptprozess-Kanal. MODULE_CSP setzt `connect-src 'self'` und `frame-src 'none'`.

F-4 – NIEDRIG: Die Werkstattdaten liegen in `localStorage` (werkstatt.js:25-31, Löschen in :198). Das ist vom Lernstandspeicher getrennt, wie gefordert. Sie sind aber nicht im Export und nicht in den Backups des Stores enthalten. Das ist gewollt, sollte aber dokumentiert sein. Der Schlüssel (KEY) und die Datenstruktur wurden nicht geprüft.

F-5 – NIEDRIG (Härtung): `style-src 'unsafe-inline'` ist in beiden CSP gesetzt. Es gilt für Stile, nicht für Skripte. Ohne Git-Diff kann ich nicht sagen, ob es neu ist. Empfehlung: GLaDOS/Jarvis bestätigen per Diff, dass die CSP-Datei in Phase B unverändert ist.

F-6 – NIEDRIG (Härtung): resolveAcademyPath prüft lexikalisch, nicht per realpath. Ein Symlink in internal/referenzwerkstatt könnte aus dem Verzeichnis zeigen. Das ist nur im Entwicklungsbetrieb erreichbar (Paket-Build liefert 404). Ein Angriffsweg besteht nur bei schreibendem Zugriff auf den Quellbaum.

F-7 – INFORMATIV: protocol.js:192 reserviert den Host `werkstatt` vor serveModule. Ob die Modul-ID-Regeln (spec.js) eine Modul-ID `werkstatt` ausschließen, habe ich nicht geprüft. Die geplante ID `intern.referenzwerkstatt` kollidiert nicht.

F-8 – INFORMATIV: Die Sandbox mit `allow-scripts` plus `allow-same-origin` ist bei Modulen und Werkstatt gleich. Sie ist wirksam, weil jeder Ursprung ein eigener Host ist. Sie ist keine Isolation gegen Inhalte desselben Hosts.

## Grenzen der Prüfung

- Nur Lesen. Keine Tests, keine Ausführung, kein Git-Stand.
- Gelesen: protocol.js, protocol-path.js, ipc.js, renderer/module.js, package.json, manager.js (progress, open, check, Theme-Vertrag), spec.js (Zeilen zum Theme-Vertrag), main.js (nur Fundstellen), Dateiliste internal/referenzwerkstatt, werkstatt.js (nur Fundstellen). Die Werkstatt-HTML-Seiten wurden nicht inhaltlich geprüft.
- Nicht geprüft: Paket-Build (ob internal tatsächlich fehlt, ist nur aus der Konfiguration abgeleitet), learn/*.js, design-tokens.css, historische DUTY-ROSTER-Stände.
- Die Aussage gilt für diesen Arbeitsstand. Vor einer Freigabe ist eine Nachprüfung am Build-Artefakt nötig.

## Empfohlene Maßnahmen

1. F-1: Jarvis/Terminus lokalisieren den beanstandeten Fortschritts-iframe (DUTY-ROSTER-Historie) oder bestätigen schriftlich, dass er nicht existiert.
2. Nach dem Build: `dist` prüfen, dass weder `internal/` noch `referenzwerkstatt` im Paket enthalten sind (asar-Liste und resources).
3. CSP-Diff gegen den Stand vor Phase B (F-5).
4. F-2 beheben (Renderer-Prüfung des Flags).
