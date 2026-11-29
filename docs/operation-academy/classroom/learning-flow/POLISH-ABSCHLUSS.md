# LEARNING FLOW – Final Polish

**Rick · 29.11.2026 · Branch `feature/classroom-learning-flow`**

Ausgangsstand `247da06`. Commit der Korrekturen: `ee57623`.

Das QA-Profil hatte noch das Paket von `247da06`. Dieselbe Version `0.1.1` mit neuem Inhalt darf die Installation nicht überschreiben. Deshalb wurden im Profil `Academy-CLASSROOM-LEARNING-FLOW` nur die Moduldateien entfernt und das Workspace-Paket neu eingespielt. Lernstände in der Moduldatenbank blieben laut Manager erhalten (`progressKept: 0`, keine module_kv-Einträge). Das Nutzerprofil wurde nicht angefasst. Geladenes `app.js` und `bewertung.js` haben dieselbe SHA-256 wie der Workspace.

## Umgesetzt

- Mehrfachauswahl markiert nur gewählte Aussagen. Fehlende richtige und nicht gewählte falsche Aussagen bleiben neutral. Die allgemeine Rückmeldung darf Unvollständigkeit nennen. Urteil richtig, teilweise, falsch ist unverändert.
- Antwortreihenfolge für Einfach- und Mehrfachauswahl über Fisher-Yates in `src/renderer/learn/order.js`. Bewertung an stabilen IDs. Ordnung in `progress.orders`, übersteht Zurücksetzen und Neustart des gespeicherten Lernstands. Neue Aufgabenrunde mischt neu. `reihenfolgeFest` nimmt eine Aufgabe aus. Beschädigte Ordnungen mit Doppel-IDs werden nicht übernommen.
- Praxistext verlangt je Angabe eine Fundstelle. `k1` und `k3` erscheinen nicht in der Prüfung. Angezeigt wird „Angaben im Text erkannt“, ausdrücklich als formale Textprüfung, nicht als fachliche Bewertung.
- Musterlösungen nennen keine Antwortposition mehr.
- Prüfknopf nutzt `--farbe-aktiv-tekst` auf `--farbe-akzent`. Hover behält dieses Paar. Kontrastmodus bleibt weiß auf schwarz.
- Lernstatistik nur dokumentiert: `LERNSTATISTIK-SPAETER.md`. Keine neue Punkteformel.
- Vorschau startet mit `lernstart=e1-verstaendnis`. Die Shell lässt nur exakt `e1` und `e1-verstaendnis` zu.

## Prüfungen

- `node --test tests/*.test.js`: 270 bestanden, 0 fehlgeschlagen. Darin die bisherigen Fälle und die neuen Fälle in `tests/classroom-final-polish.test.js`.
- GLADOS: eingeschränkt. Keine eigene Laufzeit-, Tastatur- oder Themefensterprüfung. Bericht: `GLADOS-POLISH.md`.
- ROBOCOP: kein Blocker für die lokale QA-Vorschau. Der Startwert `e1-verstaendnis` war zuerst an `window.js` und `module.js` gesperrt und ist danach als zweiter fester Wert ergänzt. iframe-Sandbox bleibt offen. Bericht: `ROBOCOP-POLISH.md`.
- TERMINUS: Sortierung wiederverwendbar, Versuche bleiben. Bericht: `TERMINUS-DATEN.md`.
- SMITH: Leak, Fundstelle und Kriterienkürzel geprüft. Zwei redaktionelle Restpunkte, nicht nachgezogen. Bericht: `SMITH-POLISH.md`.

## Nicht ausgeführt

- Keine visuelle Prüfung aller 24 Theme- und Akzentkombinationen im Fenster.
- Kein Desktop-Neustart als Persistenznachweis. Die Ordnung wird mit dem Lernstand geschrieben. Ob Electron sie nach einem echten Neustart lädt, sieht der Commander in der Vorschau.
- iframe-Sandbox nicht behoben.

## Grenzen

Kein Push, kein Merge, kein Release, keine Installation, keine KI, keine neuen Lernfelder, keine produktiven Lernprofile.
