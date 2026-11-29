# Operation CLASSROOM – Visual Refinement

Stand 29.11.2026. Lokale Nachbesserung. Kein Push, kein Merge, keine Installation.

## Ergebnis

Die Speicherursache ist behoben und mit Tests belegt. Die Lernoberfläche ist im Code umgebaut. Die visuelle Abnahme ist nicht erfolgt. Das QA-Fenster läuft, der Klickpfad in die Referenzlektion ist in dieser Prüfung nicht abgeschlossen.

## Ursache der Speicherfehler

Beobachtet im QA-Profil `C:\Users\Denni\AppData\Local\DesoWorks-QA\Academy-CLASSROOM`. IndexedDB enthielt den Datenbanknamen, kein JSON-Dokument. Local Storage war leer. Eine Kopie der Logs liegt in `docs/operation-academy/classroom/evidence-2026-11-29/`.

`classroom-speicher.js` hat bei einem fehlenden IndexedDB-Schlüssel `true` zurückgegeben. `lade()` hat das als unlesbaren Lernstand gewertet und die Schreibsperre gesetzt. Deshalb die Meldungen „Der gespeicherte Lernstand ist nicht lesbar“ und „Versuch konnte nicht gespeichert werden“. Antworten blieben nur im offenen Fenster. Fortschritt und Historie lesen Versuche, deshalb blieben sie leer. `gehe()` hat die Position nicht geschrieben.

Unlesbares JSON und ein neueres Schema bleiben schreibgeschützt. Das QA-Profil wurde nicht gelöscht.

## Reparatur

- Fehlender IndexedDB-Schlüssel ist leer und beschreibbar.
- Position wird beim Öffnen eines Abschnitts geschrieben. Ein Fehlschlag wird gemeldet.
- Fehlerberichte liegen in `dok.reports`, überstehen das Neuladen und erscheinen im Lernprofil. Sie enthalten keine Lernantworten.
- Kein `mailto`-Link. Die Mail-Schaltfläche kopiert den Entwurf an `bug@desoworks.dev` und öffnet das Mailprogramm nicht. Dafür fehlt eine freigegebene Core-Schnittstelle.
- Fehlerkontext wird beim Öffnen eingefroren, einschließlich Darstellung, Akzent und Schrift, sofern der Host die Attribute setzt.
- Hover auf aktiv und gedrückt behält Akzentfläche und Aktivtext.
- Lernfeld- und Lektionskarten stehen untereinander.
- Mehrfachauswahl wird nach der Prüfung je Option mit Symbol und Text markiert.
- Das Handlungsprodukt nutzt eine Fallmappe. Die Prüfung heißt formale Belegprüfung. Schlüsselwörter zählen nicht als Lernerfolg.
- Hilfslehrer ist deaktiviert. Zurück nach oben sitzt darunter, außerhalb des Scrollbereichs.

## Regeln

Lernfortschritt zählt verfügbare Pflichtaufgaben mit mindestens einem Versuch, jede Aufgabe einmal. Nicht verfügbare Inhalte zählen nicht. Lernerfolg ist die Anzahl der letzten vergleichbaren Urteile, kein Prozent. Die formale Belegprüfung zählt nicht als Lernerfolg. Versuche werden nur angehängt.

## Prüfungen

`node --test tests/classroom-platform.test.js tests/lf01-identity.test.js`: 44 bestanden, 0 fehlgeschlagen.

GLADOS: `CLASSROOM-REFINEMENT-QA.md`, Urteil eingeschränkt, keine visuelle Abnahme. Die gemeldete Report-Lücke ist danach mit Test und Anzeige im Lernprofil geschlossen. Theme-Quelle und Electron-Tastatur bleiben offen.

ROBOCOP: `CLASSROOM-REFINEMENT-SICHERHEIT.md`, kein Verstoß gegen die gesetzten Grenzen, keine Freigabe für Push oder Installation. Der iframe-Sandbox-Befund bleibt offen. Core ist unangetastet.

Electron: Vorschau mit `--disable-gpu` und dem QA-Profil gestartet. Die Shell zeigte den Modul-Katalog mit Fachinformatiker 0.1.0. Ein Fehlklick landete auf IDE. Der weitere Klickpfad in die Lektion ist nicht belegt. Keine Screenshots der Lernansichten.

## Git

Branch `feature/operation-classroom`. Ausgang `06d22f1`. Kein Push. `main` bleibt `2e704e3`.

## Nächster Schritt

Im offenen QA-Fenster Startseite, dann den Lernbereich Fachinformatiker öffnen. Referenzlektion Etappe 1 prüfen: Hover, Karten, Versuch, Neustart, Fehlerdialog. Die Abnahme bleibt beim Commander.
