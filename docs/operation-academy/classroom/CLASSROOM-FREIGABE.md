# Operation CLASSROOM – Architekturprüfung und Freigabe Phase B

Rick · 29.11.2026. Geprüft gegen den Auftrag, [CLASSROOM-ARCHITEKTUR.md](CLASSROOM-ARCHITEKTUR.md) und [CLASSROOM-DATENMODELL.md](CLASSROOM-DATENMODELL.md).

## Urteil

Phase B und die eine Referenzlektion dürfen lokal beginnen. Keine Entscheidung des Commanders ist vorher nötig. Eine Änderung am Academy Core ist für diesen Schnitt nicht erforderlich. Der Sandbox-Befund am Modul-iframe bleibt offen.

## Was geprüft wurde

- Abgrenzung Core, Lernplattform, Komponentenbibliothek, Inhalt. Keine zweite Shell, keine Kopie von AcademyLearn.
- Wiederverwendung von `daten.js`, `bewertung.js` und der Lernmaschine. Die abgelehnte Ansicht in `app.js` / `lf01.css` ist nicht die Vorlage.
- Versioniertes Schema `classroom.content.v1`, getrennter Fortschritt und append-only Versuche, Offline, vorbereitete Schnitte ohne KI und ohne Mailversand.
- Eine Referenz, Etappe `e1`. `e2` bis `e6` und die übrigen Lernfelder nur strukturell, nicht als fertig.

## Festlegungen, falls die Berichte auseinanderlaufen

1. ID-Grammatik von SMITH gilt: `entityId = <moduleId>:<kind>:<slug>`. Die vorläufige Grammatik von TERMINUS gilt nicht.
2. `course.json` bleibt die dünne Core-Projektion. Die Lektion `lf01-start` ist kein zweites Curriculum. Die CLASSROOM-Lektionen sind die Etappen aus `daten.js`.
3. Referenz-IDs, Präfix `desoworks.fachinformatiker-systemintegration`:
   - Lehrjahre `year:1`, `year:2`, `year:3`.
   - Lernfeld `field:lf01`, Lektion `lesson:e1`, Einstiegsabschnitt `section:e1-orientierung`.
   - Aufgaben behalten die vorhandenen Slugs: `task:q-e1-unternehmen`, `task:q-e1-team`, `task:q-e1-ausbildung`, `task:q-e1-luecke`, `task:p1`.
   - Alte Position `e1` mappt auf `lesson:e1` / `section:e1-orientierung`. Keine erfundenen Versuche aus `geprueft` oder `verdict`.
4. Speicher bleibt in der Modulherkunft. Bevorzugt IndexedDB, bei fehlendem IndexedDB ein versioniertes localStorage-Dokument derselben Schemas. Kein Core-SQLite, kein neues IPC, keine neue Berechtigung. Trägt der Herkunftsspeicher im QA-Profil einen Neustart nicht, stoppt JARVIS und meldet das. Dann erst legt Rick eine Core-Entscheidung vor.
5. Keine neuen Punkteschlüssel und keine Bestehensgrenze. Vorhandene Beleg- und Fragenurteile bleiben kategorial. Lehrjahrestest und Lernfeldtest sind sichtbar und nicht verfügbar.
6. Weitere Lernfelder nur mit den offiziellen Titeln aus `docs/operation-academy/KNOWLEDGE-FOUNDATION-CURRICULUM.md`, Status nicht verfügbar, Fortschritt unbekannt, nicht 0 %. Jahr 1: LF1–LF5. Jahr 2: LF6–LF9. Jahr 3: LF10b–LF12b. Das ist Struktur, keine Entwicklung dieser Lernfelder.
7. `tutor.context` wird nicht ins Manifest geschrieben. Hilfslehrer, Gedächtnis, Achievements und Fehlerbericht sind vorbereitete Flächen mit ehrlichem Status. Mailto nur als Entwurf nach Klick, sonst kopierbarer Text und lokales Paket. Kein `allow-popups`, keine Sandbox-Änderung.
8. Modulversion bleibt `0.1.0`. `contentVersion` der Plattformdaten ist `0.1.0`. Payload-Index und `sizeBytes` müssen zum neuen Dateistand passen. Katalog und Altmodul bleiben unangetastet.

## Nicht freigegeben

Push, Merge, Veröffentlichung, Installation, VM, KI-Provider, Postfach, vollständiges Lernfeld 1, Änderung von `src/`, Änderung des Altmoduls, Schließen des iframe-Befunds.
