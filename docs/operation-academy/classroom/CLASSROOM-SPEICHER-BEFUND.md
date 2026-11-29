# Operation CLASSROOM – Visual Refinement: Speicherbefund und Lernstandsregeln

**Stand:** 29.11.2026. **Grundlage:** Commanders Praxistest der ersten Etappe und Ricks Code-, Profil- und Testbefund vom selben Tag. Rick prüfte im Academy-Workspace auf `feature/operation-classroom`, HEAD `06d22f1`, mit uncommitteten CLASSROOM-Dateien.

## 1. Beobachtung im Praxistest

Der Commander bearbeitete die Verständnisfragen und das Handlungsprodukt der ersten Etappe. Die Antworten blieben aus seiner Sicht erhalten. Die Ansicht zeigte jedoch keinen Lernfortschritt. Die Versuchshistorie blieb leer, und die Lernstatistik meldete keine Versuche. Die Anwendung meldete:

- „Der gespeicherte Lernstand ist nicht lesbar. Er wird nicht überschrieben.“
- „Versuch konnte nicht gespeichert werden.“

Der fehlgeschlagene lokale Export eines Fehlerberichts, die schwarze Seite nach dem Mailto-Link und der wechselnde Kontext im Fehlerdialog sind getrennte Befunde. Die Reparatur des Lernstandsspeichers behebt sie nicht.

## 2. Belegte Ursache im Code

In `modules/fachinformatiker-systemintegration/web/js/classroom-speicher.js` lieferte ein IndexedDB-`get` für einen fehlenden Schlüssel `undefined`. Die Funktion `mit()` ersetzte dieses gültige Ergebnis fälschlich durch `true`. `lade()` erkannte `true` nicht als Lernstandsdokument mit `schema`, meldete einen unlesbaren Lernstand und sperrte weitere Schreibvorgänge. Ein fehlender Eintrag wurde damit wie ein vorhandener, unlesbarer Eintrag behandelt.

`setzeEntwurf()` aktualisierte das Dokument im Arbeitsspeicher, aber `sichere()` brach wegen der Schreibsperre ab. Auf diesem Codepfad konnten Antworten im offenen Fenster sichtbar bleiben, ohne dauerhaft gespeichert zu sein. Für Versuche lieferte `haengeVersuchAn()` `null`. Daraufhin zeigte `app.js` die zweite Fehlermeldung. Lernfortschritt und Versuchshistorie lasen nur `dok.attempts`, das in diesem Zustand leer blieb. Unabhängig davon rief `gehe()` beim Navigieren `setzePosition()` nicht auf.

Ricks gesicherter [Log-Auszug](evidence-2026-11-29/) aus dem QA-Profil enthielt im IndexedDB-Log den Datenbanknamen, aber kein JSON-Lernstandsdokument. Das Local-Storage-Log enthielt nur Metadaten. Die Ursache ist im Code belegt. Das Verhalten im damals offenen Electron-Fenster wurde für diesen Bericht nicht geprüft.

## 3. Reparatur und Schutz vorhandener Daten

`mit()` gibt `r.result` unverändert zurück, auch wenn der Wert `undefined` ist. `lade()` behandelt den fehlenden Schlüssel dadurch als leeren, beschreibbaren Lernstand. Die Änderung stellt keine Entwürfe oder Versuche wieder her, die nie dauerhaft gespeichert wurden. Sie ändert auch nicht den fehlenden Aufruf von `setzePosition()` in `gehe()`.

Unlesbare JSON-Texte werden weiterhin nicht überschrieben. Lernstände mit nicht unterstütztem Schema (`v9` im Test) bleiben ebenfalls schreibgeschützt. Die Reparatur setzt weder das Löschen noch das Zurücksetzen des vorhandenen QA-Profils voraus. Die Untersuchung tastete das produktive Profil laut Ricks Befund nicht an.

Rick dokumentierte für `tests/classroom-platform.test.js` den bestandenen Regressionstest „Fehlender IndexedDB-Schlüssel ist leer und beschreibbar“. Der dokumentierte Lauf dieser Datei ergab 12 bestandene und 0 fehlgeschlagene Tests. Das ist ein Testbeleg, keine Abnahme im Electron-Desktopbetrieb.

## 4. Verbindliche Regeln für den Lernstand

| Kennzahl oder Datenbestand | Regel |
| --- | --- |
| Lernfortschritt | Anzahl bearbeiteter Pflichtaufgaben verfügbarer Inhalte geteilt durch die Gesamtzahl der Pflichtaufgaben verfügbarer Inhalte. Jede Aufgabe zählt höchstens einmal, auch bei Wiederholung. Das fachliche Urteil ändert nicht, ob eine Aufgabe bearbeitet wurde. Nicht verfügbare Lektionen und Lernfelder zählen weder als abgeschlossen noch zum Nenner. Ohne Pflichtaufgaben gibt es keine berechenbare Quote. |
| Lernerfolg | Pro Aufgabe gilt das letzte vergleichbare Urteil. Vergleichbar sind nur Urteile zur gleichen Inhalts- und Bewertungsversion. Fehlt ein vergleichbares Urteil, liegt kein auswertbares Ergebnis vor. Ohne definierten Punkteschlüssel wird kein Prozentwert ausgewiesen. |
| Versuchshistorie | Die Historie ist append-only: Neue Versuche werden angehängt, vorhandene Einträge weder geändert noch gelöscht. Eine geänderte Antwort macht nur die aktuelle Bewertung der Antwort ungültig. Das historische Urteil des Versuchs bleibt erhalten. |
| Lernposition | Die Lernposition besteht aus der zuletzt geöffneten Lektion und ihrem zuletzt geöffneten Abschnitt. Sie hängt von der Navigation ab, nicht vom Versuchszähler. |

## 5. Offene Prüfung im echten Electron

Der Neustarttest im echten Electron steht aus. Er muss mit einem separaten Testprofil belegen, dass Entwurf, gespeicherter Versuch, Historie, Statistik und Lernfortschritt nach einem vollständigen Neustart erhalten bleiben. Die Wiederaufnahme muss außerdem zur zuletzt geöffneten Lektion und zum zuletzt geöffneten Abschnitt führen, auch nach Navigation ohne neuen Versuch. Das vorhandene QA-Profil und das produktive Profil bleiben dabei unverändert.
