# ROBOCOP – Abschlussbewertung Operation BULKHEAD – CLOSURE

Projekt: DesoWorks Academy
Branch: `feature/classroom-learning-flow`
Code-Stand: `69b25779af1690de451d73765cc7e0b1c6a918c5` (Angabe des Lead, von mir nicht erneut per git geprüft)
Worktree: `D:\Desoworks\Workspace\Academy-classroom-learning-flow`
Electron: 45.4.1
Datum: 29.11.2026

**Urteil: KEINE Sicherheitsfreigabe.** Dieser Bericht ist eine Bewertung und Empfehlung. Kein Quellcode wurde geändert, kein Push, kein Merge, kein Release, keine Installation. D-1 bis D-4 sind nicht entschieden. Die Freigabe liegt beim Commander.

## 1. Grundlage und Nachweisstufen

Ich habe in diesem Lauf keine eigene Laufzeitmessung gemacht. Ich bewerte die vom Lead gelieferten Messwerte und die vorhandenen Berichte im Ordner `security-gate` (BULKHEAD-FINAL-INSPECTION, BULKHEAD-HARD-LOCK, ROBOCOP-HARD-LOCK, TERMINUS-Berichte).

Stufen: **gemessen** (Laufzeit, vom Lead berichtet) · **Code** (Quelltext) · **Unit** (Testsuite) · **offen**.

Grundlagen vom Lead:
- Testsuite `node --test tests/*.test.js`: 291 bestanden, 0 fehlgeschlagen, exit 0. Das belegt Testabdeckung, keine Laufzeitwirkung.
- `app.asar` enthält `protocol-path.js`, `protocol.js`, `window.js`, `ipc.js`, `main.js`, `preload.js` bytegleich zum Worktree. Das belegt, dass die gepackte Fassung denselben Schutzcode trägt, nicht dass er dort wirkt.
- `MODULE_CSP` und `CSP` stehen in `src/protocol-path.js`. Gleicher Quelltext in Dev und Paket ergibt eine **erwartete** CSP-Gleichheit. Der Vergleich der ausgelieferten Header an der gepackten App ist **nicht gemessen**.
- `devTools` ist in `window.js` Zeile 77 nur bei nicht gepackter App an (Code).
- IPC-Harness mit echtem `preload.js` und `registerIpc`: Aufrufe aus einer data-URL lieferten `ok:false, code:forbidden` für `status` und `storageLoadAll` (gemessen im Harness). Ein `about:blank`-Unterframe hatte `academyDesktop === undefined` (gemessen im Harness).

## 2. Nachgewiesene Sicherheitsbefunde (neu, nicht behoben)

Diese Befunde stammen aus dem gepackten Lauf. Sie sind **gemeldet, nicht korrigiert**.

### N-1 – Gepackte Exe ignoriert `ACADEMY_DATA_DIR` und bindet an das Produktivprofil
- Beobachtung (Lead, gemessen): Die gepackte Exe nutzt `app.getPath('appData')\DesoWorks\Academy`. `ACADEMY_DATA_DIR` wird ignoriert. Ein isolierter `APPDATA`-Override leitete nicht um. Der Start berührte Chromium-Dateien im produktiven Ordner (`Preferences`, `DevToolsActivePort`). `academy.sqlite` (20480 Bytes, mtime 11:21) und `modules.sqlite` blieben unverändert. `DevToolsActivePort` wurde danach entfernt.
- Auswirkung: Ein Prüf- oder Testlauf der gepackten Fassung ist nicht vom produktiven Profil getrennt. Das widerspricht der Mission (keine Veränderung produktiver Stände). Eine Datenschädigung ist nicht beobachtet. Ein Testlauf mit schreibenden Aktionen könnte reale Lernstände verändern.
- Stufe: HOCH für die Testsicherheit (Prozess- und Datenisolation), MITTEL für Endnutzer. Es ist ein Isolationsbefund, kein Fernangriff.
- Hinweis: Der Test-Hook für das Datenverzeichnis wirkt nur ungepackt. Das ist möglicherweise Absicht (Härtung). Dann fehlt ein freigegebener Weg zur isolierten QA des Pakets. Ob das Verhalten gewollt ist, weiß ich nicht und habe es nicht im Quelltext geprüft.
- Empfehlung: Entscheidung durch Commander/Terminus, ob ein eng begrenzter, nur für QA gebauter Profilpfad zulässig ist. Alternativ die gepackte Fassung nur in einer VM oder einem eigenen Windows-Benutzerkonto prüfen, wie in BULKHEAD-FINAL-INSPECTION gefordert.

### N-2 – `--remote-debugging-port` öffnet an der gepackten Exe einen Port, obwohl `devTools` false ist
- Beobachtung (Lead, gemessen): Mit dem Schalter öffnete die gepackte Exe einen Debug-Port. Der Port 9337 war nach dem Lauf wieder zu.
- Auswirkung: `devTools:false` schützt vor F12 und Kontextmenü, nicht vor dem Chromium-Kommandozeilenschalter. Wer die Exe mit Argumenten starten kann (lokaler Prozess, manipulierte Verknüpfung), kann sich per CDP an die Renderer hängen, die Bridge `academyDesktop` aufrufen und im Hauptframe Code ausführen. Die IPC-Absenderprüfung hilft dann nicht, weil der Absender legitim wäre.
- Voraussetzung: lokaler Zugriff mit der Berechtigung, den Prozess zu starten. Wer das kann, kann auf dem Gerät ohnehin viel. Für ein Gerät ohne weitere Vertrauensgrenze (Schul-PC, geteiltes Konto, Verknüpfungsmanipulation) ist es dennoch relevant.
- Nicht geprüft: Bindeadresse des Ports (nur Loopback oder mehr), ob ein Origin-Schutz greift.
- Stufe: MITTEL, bei nachgewiesener Nicht-Loopback-Bindung HOCH.
- Empfehlung (Vorschlag, nicht umgesetzt): im Hauptprozess Debug-Schalter in gepackten Builds früh verwerfen, Prüfung mit einem Test. Zusätzlich die Electron-Fuses für das Paket prüfen (etwa `EnableNodeCliInspectArguments`; `--remote-debugging-port` ist allerdings ein Chromium-Schalter und wird dadurch nicht sicher abgedeckt, das ist von mir nicht verifiziert). Terminus und Jarvis sollen die richtige Maßnahme bestimmen.

Beide Befunde sind nicht behoben. Sie gelten ab sofort als offen und blockieren die Bewertung der Schutzwirkung der gepackten Fassung (siehe Abschnitt 4).

## 3. Nicht nachgewiesene Eigenschaften (offen)

Nicht gemessen heißt nicht: nicht vorhanden. Es heißt: nicht bewiesen.

| Eigenschaft | Stand |
|---|---|
| CSP-Header der gepackten App gleich Dev-Fassung | Code gleich (asar bytegleich), Header nicht gemessen |
| Modulgrenze in der gepackten App wirksam | nicht gemessen (Lauf hat das produktive Profil gelesen, Modul dort nicht installiert) |
| Blockierung von Skript und Netz (Beacon) in der gepackten App | nicht gemessen |
| 25er-Schleife wiederholter Fremdnavigation, Selbstnavigation, verschachtelte Frames am Paket | nicht gemessen |
| F12 / DevTools in der gepackten App deaktiviert | Code (`window.js:77`), F12 nicht gemessen. Remote-Debugging-Port ist offen (N-2) |
| Bedienbarkeit der Lernfläche im Paket | nicht gemessen |
| IPC: erlaubter Aufruf aus `academy://app` | im Harness nicht enthalten, nicht gemessen |
| IPC-Ablehnung zur Laufzeit in der echten App | nur im Harness gemessen, nicht in der laufenden App |
| Unterframe ohne Bridge | gemessen für `about:blank` im Harness. Für einen echten Modulframe (`academy://<modul>`) und für den Frame nach Fremdnavigation nicht gemessen |

Keine zweite Startwiederholung, weil die Voraussetzung (produktives Profil) unverändert ist. Ein zweiter Lauf würde das Produktivprofil erneut berühren.

Die Phase B bleibt **teilweise offen**: Ablehnung unzulässiger Absender (Harness: ja), Nichtverfügbarkeit der Bridge im `about:blank`-Frame (Harness: ja), erlaubter Aufruf und Berechtigungsdurchsetzung an der laufenden App (nein).

## 4. Nachträgliche Adresskorrektur im Zusammenspiel

Gegenstand: Das Fenster merkt sich die letzte zulässige Moduladresse und setzt die Frame-Adresse nach einer fremden Navigation zurück (`window.js`, BULKHEAD-HARD-LOCK). Die Korrektur kommt **nach** dem Start der Navigation. Sie verhindert die Navigation nicht.

Bewertung nach Schichten:

1. **Adresskorrektur allein.** Kein Schutz. Sie stellt die Bedienbarkeit wieder her und ist ein Indiz, nicht Beweis. Ein schnelleres Dokument oder eine andere Electron-Version kann das Skript vor der Rücksetzung starten (BULKHEAD-URSACHE: in 45.4.1 nicht beobachtet, nicht für alle Zeiten ausgeschlossen). `stop()` ist keine Alternative (Absturz).
2. **CSP (`MODULE_CSP`, `frame-src 'none'`, `connect-src`).** Wichtigste Schicht gegen Skriptstart und Datenabfluss. In Dev-Proben hat sie den Fremdstart verhindert. Sie gilt für Dokumente, die über `academy://` geladen werden. Für ein fremdes Ziel `https://…` gilt die CSP des Modulframes **nicht** auf dem neuen Dokument. Das neue Dokument bringt seine eigene Richtlinie mit. Hier trägt die Absicherung also vor allem die Netzwerksperre und die Navigationsprüfung. Ein gepackter CSP-Nachweis fehlt.
3. **Netzwerksperre (Request-Filter).** Blockiert Anfragen auf Sitzungsebene. Sie wirkt unabhängig von der Rücksetzung. In Dev gemessen, im Paket nicht gemessen. Sie ist die Schicht, die den Datenabfluss real verhindert, wenn die Navigation zu spät abgebrochen wird. Eine Lücke in der Sperre würde die Adresskorrektur nicht auffangen.
4. **Hosttrennung (`academy://app` und `academy://<modul>`).** Trennt Elterndokument und Modul. Die gemeinsame Modul-Origin trennt Module untereinander nicht. Das ist unter `allow-same-origin` (D-1) ein Restrisiko, sie ist keine Grenze zwischen zwei Modulen.
5. **IPC-Absenderprüfung (`fromApp`).** Verhindert privilegierte Aufrufe aus nicht zugelassenen Frames. Im Harness bewiesen. Der Schutz hängt zusätzlich daran, dass Unterframes keine Bridge erhalten (`about:blank` im Harness gemessen). Die Prüfung schützt nicht gegen einen Angreifer, der im Hauptframe läuft oder sich per Debug-Port anhängt (N-2).

Zusammenfassung: Die Schichten sind sinnvoll verschachtelt, aber die Adresskorrektur ist die schwächste. Die Gesamtwirkung hängt an CSP und Netzwerksperre. Beide sind im Paket **nicht gemessen**. Solange das so ist, bleibt der Wert der Verteidigung im Paket unbewiesen. Die Rücksetzung darf in keinem Bericht als Schutz geführt werden.

## 5. Architektur-Restrisiken

- AR-1: Rücksetzung der Frame-Adresse ist nachträglich, Fenster der Ausführung nicht ausgeschlossen. MITTEL.
- AR-2: `allow-same-origin` plus gemeinsame Modul-Origin. Module teilen den localStorage und können einander lesen, sofern sie auf dieselbe Origin laufen. MITTEL. Modulpakete sind derzeit privat und gebündelt.
- AR-3: Schutz hängt an Annahmen (`nodeIntegrationInSubFrames` aus, Bridge nur für Host `app`). Regressionstests decken Teile ab (Unit), nicht die Laufzeit des Pakets.
- AR-4: Herkunft von hosted-web-Modulen beruht auf Installationsort und ID-Präfix (D-2). Ein ausgetauschtes Paket am selben Pfad wäre nicht erkannt. MITTEL bis HOCH, sobald Dritte Pakete liefern können.
- AR-5: Das Recht `script` ist nicht gewährt, hosted-web führt aber Skripte aus (D-3). Fehlleitende Anzeige, kein technischer Bruch. NIEDRIG bis MITTEL.
- AR-6: Kein Code-Signing (D-4). Fehlender Herkunftsnachweis der Installationsdatei. Öffentlich relevant.

## 6. Bedienbarkeitsprobleme

- Bedienprobleme liegen getrennt von den Sicherheitsbefunden. Frühere Berichte (BEDIENBARKEIT, GLADOS-BEDIENBARKEIT) belegen, dass eine zurückgesetzte Adresse ein neues Laden des Moduls auslöst. Ungespeicherte Eingaben im Modul können verloren gehen (TERMINUS-HARD-LOCK).
- Bedienbarkeit der Lernfläche im gepackten Paket: **nicht gemessen**.
- Positiver Bedienbarkeitsnachweis durch den Commander steht aus.
- Volle Bearbeitung ist kein fachliches Bestehen. Wiedereinstieg bei 100 Prozent ist nicht gebaut (WIEDEREINSTIEG-ANFORDERUNG).

## 7. Theoretische Verbesserungen (keine Befunde)

- Navigationsabbruch vor dem Start (`will-frame-navigate` o. ä.) prüfen, falls die Electron-Version ihn für Unterframes zulässt. Von mir nicht verifiziert.
- Stabile Origin je Modul mit Speichermigration (D-1, Variante 2).
- Signierte Manifeste mit festem Herausgeberschlüssel (D-2).
- Eigenes, durchgesetztes Ausführungsrecht statt Umdeutung von `script` (D-3).
- Ein QA-fähiger, gepackter Testlauf in VM oder eigenem Windows-Konto mit Protokoll (Commit, Lockfile, Versionen, Profilpfad, Paket-Hash).

## 8. Was verhindert was

### Eine geschlossene Testversion verhindern
Eine geschlossene Testversion ist ein begrenzter, bekannter Kreis mit authentisiertem Bezug und synthetischen Ständen. Sie wird nach meiner Bewertung verhindert durch:
1. **N-1**, solange Tester produktive Profile der Entwickler oder reale Lernstände auf demselben Konto haben. Lösung durch Betrieb: eigenes Windows-Konto oder VM je Tester. Dann ist N-1 kein Blocker, aber eine Auflage.
2. Fehlender Nachweis, dass die gepackte App die Modulgrenze, CSP und Netzwerksperre tatsächlich durchsetzt. Ohne einen einzigen sauberen Lauf am Paket würde ich nicht verteilen. Eine isolierte Messung ist Voraussetzung (GLaDOS-Anforderung unten).
3. Fehlende Bedienbarkeitsabnahme durch den Commander.

Nicht blockierend für einen geschlossenen Kreis: kein Code-Signing, `allow-same-origin`, fehlende Signaturkette, sofern Pakete über exakte Hashes ausgegeben werden (D-2 Empfehlung) und Bitdefender nicht umgangen wird.

N-2 blockiert eine geschlossene Testversion **nicht** allein, wenn der Kreis vertrauenswürdig und die Geräte kontrolliert sind. Ich verlange aber, dass die Tester den Schalter nicht verwenden und der Befund dokumentiert bleibt.

### Eine öffentliche Veröffentlichung verhindern
Öffentlich verhindern:
1. N-1 und N-2 offen (nicht behoben, nicht nachgeprüft).
2. Kein gemessener gepackter Nachweis für CSP, Netzwerksperre, Navigationsgrenze, DevTools, IPC.
3. Adresskorrektur als einzige Schicht, die zeitlich nicht stabil ist (AR-1), ohne Navigationsabbruch.
4. D-2: keine prüfbare Herkunft für hosted-web.
5. D-3: Anzeige und Laufzeit nicht deckungsgleich.
6. D-4: kein Signierweg.
7. Community-Skripte und Modulkatalog bleiben ausgeschlossen (F-1, F-2).
8. Fehlender Update-Test von der Vorversion mit Lernstanderhalt.

## 9. Konkrete Anforderung an GLaDOS (Phase C, Sicht der Sicherheit)

Die genaue Beschreibung der durch `[user-control]` blockierten Ausführung liefert GLaDOS in ihrem eigenen Bericht. Aus Sicht der Sicherheit gilt:
- Nötig ist eine eng begrenzte Berechtigung: Befehl `node --test tests/*.test.js` mit `cwd` im Worktree, Exitcode und Testzahlen lesen, nur eigene Prozesse beenden.
- Nicht freizugeben: allgemeine Shell, Administratorrechte, Zugriff auf das Produktivprofil, Eingriff in Bitdefender, Änderung der StarNet-Konfiguration.
- Für die gepackte Prüfung zusätzlich: eigenes Konto oder VM, ein Profilpfad, der nicht `DesoWorks\Academy` im produktiven Konto ist (N-1), Protokoll mit Paket-Hash.
- Ich habe keine Berechtigung geändert und keine Sperre umgangen.

## 10. Empfehlung zu D-1 bis D-4 (Empfehlung, kein Beschluss)

| ID | Empfehlung | Begründung |
|---|---|---|
| D-1 | `allow-same-origin` vorerst behalten. Navigationsgrenze getrennt entscheiden. | Entfernen macht vorhandene Lernstände unlesbar. Die Nachweise für CSP und Netzsperre im Paket fehlen, daher keine Lockerung, aber auch keine Schlussfolgerung auf Sicherheit. |
| D-2 | Geschlossener Katalog mit Hash je exakter Version. Signiertes Manifest erst vor öffentlichem Katalog. | Installationsort belegt keine Herkunft. |
| D-3 | Die Skriptausführung benennen, `script` nicht umdeuten. | Ehrliche Anzeige statt falscher Sperre. |
| D-4 | Intern unsigniert vertretbar. Vor öffentlicher Verteilung Signierweg und Kosten festlegen. | Signatur ersetzt weder D-2 noch Modulprüfung. |

Alle vier bleiben **unentschieden**. Nichts davon ist umgesetzt.

## 11. Empfehlung

- **Interne Tests:** weiter zulässig mit der bisherigen QA-Vorschau und synthetischen Ständen, mit Hinweis auf N-1 und N-2.
- **Geschlossene Testversion:** nur bedingt. Voraussetzung: ein einziger sauberer gepackter Lauf in isolierter Umgebung (Modulgrenze, CSP-Header, Netzsperre, Fremdnavigation wiederholt, Selbstnavigation, verschachtelter Frame, F12, Bedienbarkeit), Klärung von N-1 und eine Auflage zu N-2, plus Bedienabnahme des Commanders. Das ist eine Empfehlung, keine Freigabe.
- **Öffentliche Veröffentlichung:** nicht empfohlen. Negative Sicherheitsempfehlung, solange Abschnitt 8 (öffentlich) offen ist.

## 12. Grenzen der Prüfung

- Keine eigene Laufzeitmessung durch RoboCop. Messwerte vom Lead.
- Commit-Hash und Dateiidentität nicht erneut von mir geprüft.
- Bindeadresse des Debug-Ports nicht geprüft.
- Kein Zugriff auf die laufende gepackte App mit korrektem, isoliertem Profil.
- Keine Prüfung von Updatepfaden, Installer, Signatur, Bitdefender.
- Frühere Berichte ersetzen keine aktuelle Prüfung. Sie sind nur als Kontext genutzt.

Quellen im selben Ordner: `BULKHEAD-FINAL-INSPECTION.md`, `BULKHEAD-HARD-LOCK.md`, `BULKHEAD-URSACHE.md`, `ROBOCOP-HARD-LOCK.md`, `ROBOCOP-BULKHEAD.md`, `TERMINUS-D1-D4.md`.
