# Operation CLASSROOM – unabhängiger QA-Bericht

**An:** Rick – Overseer  
**Projekt:** IT-Ausbildung / Academy, lokaler Schnitt Operation CLASSROOM  
**Prüfbasis:** Branch `feature/operation-classroom`, HEAD `06d22f1`; laut Lead Änderungen uncommitted. Quelltexte der im Auftrag genannten Dateien gelesen.  
**Urteil:** **EINGESCHRÄNKT** – mehrere Struktur- und Speicheranforderungen sind im Quelltext nachvollziehbar umgesetzt; vorbereitete Integrationen fehlen erwartungsgemäß als Funktion, und die visuelle Akzeptanz sowie Laufzeitverhalten sind nicht geprüft.

## Prüfumfang und Grenzen

Ich habe `web/index.html`, `web/js/app.js`, `web/js/katalog.js`, `web/js/classroom-speicher.js`, `web/css/classroom.css`, `academy-module.json`, `tests/classroom-platform.test.js`, `scripts/classroom-preview.js` und `CLASSROOM-FREIGABE.md` gelesen. Die von Rick gemeldeten Testergebnisse (classroom-platform.test.js und lf01-identity.test.js: 39 bestanden, 0 fehlgeschlagen) sind als sein Nachweis übernommen, nicht von mir ausgeführt. Keine Shell- oder Electron-Ausführung, keine Browser-/Sichtprüfung. Git-Status und tatsächlicher HEAD wurden in dieser Prüfung nicht unabhängig erneut bestätigt; die Versionsangaben stammen aus dem Lead-Kontext. `src/` und das Altmodul wurden nicht angefasst.

Bewertungen bedeuten: **bestanden** = durch den gelesenen Quelltext bzw. den benannten Testnachweis belegt; **lückenhaft** = teilweise umgesetzt oder mit relevanter Lücke; **nicht belegt** = Quelltextprüfung reicht für die Aussage nicht aus.

## Kriterien

| Kriterium | Bewertung | Datei und Beleg |
|---|---|---|
| Nur Etappe e1 verfügbar; e2–e6 und andere Lernfelder sichtbar, aber gesperrt | **bestanden** | `web/js/katalog.js`: nur `e.id === "e1"` erhält `ja(lektion)`, übrige Etappen `nein`; LF01 und 1. Lehrjahr verfügbar, übrige Lernfelder/Jahre `nein`. `oeffenbar()` verweigert nicht verfügbare Einheiten einschließlich Vorfahren. Test `tests/classroom-platform.test.js` deckt e2–e6, LF02, Jahr 2 und Tests ab. |
| Offizielle Titel, kein erfundener Fortschritt | **bestanden** | `web/js/katalog.js`: Liste `LERNFELDER` enthält offizielle Titel und Referenz auf `KNOWLEDGE-FOUNDATION-CURRICULUM.md`; Fortschritt in `app.js` wird aus protokollierten Versuchen abgeleitet. Für gesperrte Karten wird `KAT.GRUND`/Verfügbarkeitsgrund statt eines Null-Prozent-Fortschritts gezeigt. |
| Horizontale Modulnavigation | **bestanden** | `web/index.html` enthält `nav#modulnav`; `app.js` füllt es mit Übersicht, Lehrjahren, Tools und Nachschlagen; `classroom.css` setzt `.cr-modulnav { display:flex; flex-wrap:wrap; }`. |
| Einklappbare Seitennavigation | **bestanden** | `web/index.html`: Umschalter mit `aria-controls`/`aria-expanded`; `app.js` schaltet Klasse `eingeklappt`, speichert `navCollapsed`; `classroom.css` blendet darin die Navigation aus. |
| Übersichten und Abschnitte | **bestanden** | `web/js/app.js`: `seiteUebersicht()`, `seiteJahr()`, `seiteLektion()`; Abschnittsbuttons, vorheriger/nächster Abschnitt. |
| Geteilte Arbeitsansicht ohne Eingabeverlust | **bestanden** | `web/js/app.js`: Kommentar zur Ansicht; Wissen wird per `hidden` im DOM ausgeblendet, Produktfelder werden beim Erzeugen aus gespeicherten Entwürfen befüllt. Echte Bedienung/DOM-Erhalt im Laufzeitbetrieb wurde nicht separat reproduziert. |
| Zurück nach oben | **bestanden** | `web/index.html` enthält `#nachoben`; `app.js` scrollt `#scroll` zum Anfang und setzt Fokus. |
| AcademyLearn für Fragen, keine zweite Eingabekomponente | **bestanden** | `web/index.html` lädt Host-Skripte `machine.js` und `render.js`; `app.js` verwendet `AcademyLearnRender.mount(host, spec, store)` für Verständnisfragen. Produktantworten sind eigene Arbeitsfelder, nicht eine zweite Fragenkomponente. |
| Host-Tokens statt eigener Palette | **bestanden** | `web/css/classroom.css` dokumentiert und verwendet `var(--farbe-...)` sowie `var(--dw-...)`; kein eigener Farbwert als Palette in der gelesenen CSS-Datei. |
| Fortschritt und Versuche getrennt | **bestanden** | `web/js/classroom-speicher.js`: `progress` und `attempts` sind getrennte Dokumentfelder; Versuche erhalten `classroom.attempt.v1`. |
| Append-only-Versuche | **bestanden** | `haengeVersuchAn()` hängt an `dok.attempts`; es gibt keine Änderungs-/Löschfunktion. Test belegt zwei separate Versuche. Persistenzfehler können jedoch dazu führen, dass der Rückgabewert des Schreibens `false` ist, ohne dass der Aufrufer den Versuch als nicht gespeichert behandelt – siehe Hinweis unten. |
| Reset löscht Versuche nicht | **bestanden** | `setzeFortschrittZurueck()` ersetzt nur `dok.progress`; Test prüft erhaltene Versuchszahl. |
| Altimport erfindet keine Historie | **bestanden** | `importiereAlt()` übernimmt Position/Entwürfe und Antworten ohne Urteil/Prüfstand; keine Versuche werden erzeugt. Test prüft `attempts.length === 0`. |
| Hilfslehrer, Gedächtnis und Achievements | **lückenhaft** | `web/index.html` kennzeichnet Hilfslehrer als nicht angebunden; `app.js` meldet beim Klick, dass nichts gesendet wird. In den gelesenen Dateien existiert keine funktionale Gedächtnis- oder Achievement-Integration. Flächen/Anbindung sind nicht implementiert. |
| Fehlerbericht mit Kategorie, Diagnose, Vorschau, Mailto-Entwurf und Kopier-Rückfall | **lückenhaft** | `web/index.html` bietet nur Freitext und lokales Speichern. `app.js` speichert `{at, position, text, sent:false}` in `dok.reports`; kein Kategorieauswahl, keine Diagnose-/Vorschaufläche, kein `mailto:`-Entwurf und kein Kopier-Fallback. Es wird korrekt als lokal und nicht gesendet bezeichnet. |
| DEV ohne Abschluss-Sperre | **nicht belegt** | `katalog.js` verbietet Laufzeitmodus-Schlüssel in Metadaten; der Test prüft dieses Verhalten. Aus den gelesenen Dateien ist jedoch nicht belastbar ableitbar, dass DEV-Laufzeitmodus keinen Abschluss sperrt; kein expliziter DEV-Abschluss-/Sperrpfad in den angeforderten Belegen. |
| Deklarative Regeln nur vorbereitet | **bestanden** | `katalog.js` definiert `completionRules` und Pflichtaufgaben als Katalogdaten; UI-Fortschritt zählt Aufgaben mit mindestens einem protokollierten Versuch und erklärt ausdrücklich, dass das kein Bestehen ist. Es gibt keine belegte Abschlussfreigabe. |
| Vorschau-Script verweigert Nutzerprofil | **bestanden** | `scripts/classroom-preview.js`: erlaubt ausschließlich `%LOCALAPPDATA%\DesoWorks-QA\Academy-CLASSROOM`; Abweichung bricht mit Exit-Code 2 ab. Nutzerpfad `%APPDATA%\DesoWorks\Academy` wird ausdrücklich zurückgewiesen. Der Guard wurde nicht ausgeführt; Code-Prüfung plus Rick gemeldete Testausführung sind kein unabhängiger Prozessnachweis. |

## Zusätzliche Befunde

1. **Speicherfehler werden nicht zuverlässig bis in die Oberfläche signalisiert – begründeter Verdacht.** `classroom-speicher.js:sichere()` gibt bei Schreibfehler `false` zurück. `haengeVersuchAn()` reicht anschließend trotzdem den angehängten Satz zurück. `app.js:versuch()` meldet daraufhin „Versuch gespeichert.“ sobald `v` truthy ist. Damit kann die UI einen nicht persistierten Versuch als gespeichert melden. Das ist anhand der Kontrollflüsse im Quelltext begründet, aber nicht zur Laufzeit reproduziert. **Schweregrad: mittel**, weil Fortschritts-/Versuchsdaten verloren gehen können und die Statusmeldung irreführt.
2. **Geteilte Arbeitsansicht und Navigation sind nur statisch geprüft.** Kein Nachweis, dass Eingabefokus, Scrollposition und Entwürfe in allen tatsächlichen Nutzungsabläufen erhalten bleiben.
3. **Manifest-/Paketdaten sind nicht vollständig durch Laufzeittests dieses Berichts verifiziert.** `academy-module.json` weist Hosted-Web-Einstieg und Berechtigungen aus; kein Paketstart oder Sandbox-/Herkunftsspeichertest durchgeführt. Die Freigabe nennt den iframe-Sandbox-Befund ausdrücklich offen.

## Prüfstatus und nächste Entscheidung

- **Code-/Dokumentenprüfung:** durchgeführt für die oben genannten Dateien.
- **Tests:** nur Ricks protokollierter Nachweis: 39 bestanden, 0 fehlgeschlagen; nicht unabhängig wiederholt.
- **Electron-/Installationsprüfung:** nicht durchgeführt.
- **Visuelle Akzeptanz:** offen; keine Browser- oder Sichtprüfung.
- **Freigabeempfehlung:** keine visuelle oder produktive Freigabe aus diesem Bericht ableiten. Vor Abschluss insbesondere den Persistenzfehlerpfad prüfen und den ausdrücklich offenen iframe-/Herkunftsspeicher-Befund separat abnehmen. Das finale Freigaberecht bleibt beim Commander.
