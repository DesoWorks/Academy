# HARMONY – H15-Befunde

Ausgangsstand: Commit `a83bd05`, Academy `0.3.1-dev.15`, Modul `1.0.15`, Core `0.3.0`.
Persönliche Abnahme: 24 von 25 Punkten. Mailprogramm-Test ist ein Beta-Prüfpunkt, keine Testmail.

H14-12 bleibt geschlossen. Scroll, Fading, Ring, Werkstattkacheln, Antwortfarben und die /32-Darstellung wurden nicht umgebaut.

## H15-01 – Programmierwerkstatt

- Beobachtung: Die globale Navigation und das Anwendungsmenü führten die Programmierwerkstatt.
- Sollzustand: Ausbildungswerkzeug, nicht Teil der Academy-Shell. Ankündigung im Werkstattkatalog des Moduls bleibt. Keine IDE.
- Ursache: Eintrag in `shell.js` und `window.js`, dazu derselbe Satz auf Start- und Infoseite.
- Korrektur: Einträge und Sätze entfernt. `WERKSTATT_KATALOG` bleibt geplant und ohne Seite.
- Nachweis: `tests/harmony-h15.test.js`, `tests/harmony-shell-meldung.test.js`.
- Abnahme: Code und Test. Sichtprüfung offen.

## H15-02 – Ausbildungspfade

- Beobachtung: Die Modulstartseite zeigte „Geplante Ausbildungspfade“ einschließlich interner Hinweise.
- Sollzustand: Abschnitt weg. Planung im Projektgedächtnis. Geplante Lernmodule nur als Ankündigung im Modul-Katalog, ohne Installationsbutton.
- Ursache: `bereich-seite.js` hat `AUSBILDUNGSPFADE` gerendert.
- Korrektur: Abschnitt entfernt. Vier geplante Katalogeinträge ohne `localPackage`.
- Nachweis: `tests/harmony-h15.test.js`. Planung: `02_Projektgedaechtnis/Academy/HARMONY-AUSBILDUNGSPFADE.md`.
- Abnahme: Code und Test. Sichtprüfung offen.

## H15-03 – Fortschritt zurücksetzen

- Beobachtung: Der Button wirkte ohne Funktion.
- Ursache, vor der Korrektur reproduziert: Der Modulframe hat `sandbox="allow-scripts allow-forms allow-same-origin"` und kein `allow-modals`. Electron meldet `Ignored call to 'confirm()'`. Der Aufruf liefert in 0 ms `false`. Dieselbe Grenze blockiert `showModal()` der Lernzielkontrollen.
- Sollzustand: Sichtbare Bestätigung, nur der Lernstand dieser Lektion, Oberfläche sofort, anderer Lernstand bleibt.
- Korrektur: Nicht-modale Bestätigung in `navigation.js`. Die vorhandene Rücksetzfunktion läuft danach. Sandbox unverändert. Lernziel-Dialoge fallen auf `dialog.show()` zurück. Passwort bleibt.
- Nachweis: Electron-Probe `CONFIRM:false:0`. Test mit zwei gespeicherten Lernständen: LF2 geleert, LF3 unverändert, erst nach „Zurücksetzen“.
- Abnahme: Laufzeit im isolierten Frame belegt. Persönliche Sichtprüfung der installierten Anwendung offen.

## H15-04 – Pflichtfeld

- Beobachtung: Die Beschreibung war Voraussetzung, aber nicht gekennzeichnet. Die Checkbox war bis zur Eingabe gesperrt.
- Sollzustand: Pflichtfeld sichtbar. Checkbox unabhängig bedienbar. Mailbutton erst mit Beschreibung und Bestätigung. Empfänger `bug@desoworks.dev`.
- Korrektur: Kennzeichnung, Hinweistext, Freigabelogik in `meldung-host.js`. Kein automatischer Versand.
- Nachweis: `tests/harmony-h15.test.js`, bestehende Mailtests.
- Abnahme: Code und Test. Vollständiger Mailprogramm-Test bleibt Beta-Prüfpunkt. Keine Testmail.

## H15-05 – Doppelte Kennzeichnung

- Beobachtung: Lernfeld 2 zeigte „Richtig gewählt“ und „Richtig ausgewählt“. Lernfeld 3 nur eine Kennzeichnung.
- Ursache: `styles.css` setzt den einen Text. `harmony-feedback.js` hat auf denselben Antworten einen zweiten Text eingefügt. Lernfeld 3 lädt dieses Skript nicht.
- Korrektur: Das Skript setzt nur noch den Zustand für die bereits bestätigte Farbe. Der Text bleibt der von Lernfeld 3. Erklärungen unter den Antworten bleiben. Nicht gewählte Lösungen werden nicht markiert.
- Nachweis: `tests/harmony-h15.test.js`, `tests/harmony-geruest.test.js`.
- Abnahme: Code und Test. Sichtprüfung offen.

## Grenzen

Keine Produktfreigabe. Kein Push, kein Merge, keine Installation ohne neue Freigabe.
Rückkehrpunkt: `a83bd05`, DEV.14 bleibt der installierte Vorgänger von DEV.15, DEV.15 bleibt der Vorgänger dieses Kandidaten.
NIGHTFALL `75fbb5f` unangetastet.

## Nachzug nach GLaDOS

Dieselbe stumme `confirm()`-Grenze gilt auch für Subnetting `#subnet-reset-progress`, RAID-Rücksetzen, Beispiel laden und Laufwerk entfernen. Diese Knöpfe nutzen jetzt dieselbe nicht-modale Bestätigung. Die LF3-Abnahme lädt die Navigation nicht; ihr Löschen bestätigt lokal und merkt sich die Lektion schon beim Öffnen.

Die Mailrückmeldung bleibt nach Kopieren, Speichern und Mailöffnen stehen. Ein fehlendes Pflichtfeld überschreibt sie nur, solange die Voraussetzung fehlt.
