# Test-Temp – Ursache und Spur

Gemessen am 31.12.2026, vor der Bereinigung: 1.549 `scoped_dir*`-Ordner, 7,53 GiB, plus 109 `h15-reset-*`. Die gemeldeten 16.213 Ordner und 28,65 GiB waren zu diesem Zeitpunkt nicht mehr vollstaendig vorhanden. C: hatte 30,07 GiB frei.

## Ursache

Tests legen Ordner mit `fs.mkdtempSync(os.tmpdir())` an. `os.tmpdir()` folgt TMP, dann TEMP. Viele Laeufe, darunter H15, loeschen den Ordner nicht. Chrome und Electron werden mit `kill` beziehungsweise `taskkill /F` beendet. Chromium legt `scoped_dir<pid>_*` in der Prozess-Temp ab und raeumt das bei einem harten Abbruch nicht auf. Der Browser-Helfer hat nur das Profil geloescht und eine Sperre verschluckt.

## Verhalten

`tests/temp-spur.js` merkt nur Ordner des eigenen Prozesses. Ein lebender Nachbarlauf bleibt. Nach Erfolg und nach einem Fehler loescht der Exit-Haken die eigenen Ordner. `npm test` laedt `tests/temp-spur-preload.js`: neue `mkdtemp`-Ordner werden gemerkt, Chrome, Edge und Electron bekommen TMP und TEMP auf das eigene Profil. Verwaiste Register toter Prozesse raeumt der naechste Lauf.

Nicht angefasst: StarNet-Updater, Codex, Claude, Adobe, Lernfortschritt unter AppData und Ordner ausserhalb von `os.tmpdir()`.

## Nachweis

`node --test tests/temp-spur.test.js`: 8 bestanden, Exit 0. Dieselbe Pruefung mit abgeschaltetem Aufraeumen: 1 fehlgeschlagen. Danach wieder 8 bestanden.

Nach der Bereinigung: etwa 7,5 GiB zurueck, C: 37,53 GiB frei. 20 `scoped_dir` gehoeren laufenden Programmen (Brave, ChatGPT, Codex, Mailspring, Edge WebView) und bleiben. Fuenf Profile (`datapacket-ux-chrome`, vier `glados-datapacket-*`) sind gesperrt, Zugriff verweigert.
