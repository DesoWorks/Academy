# CLASSROOM Nachbesserung – Sicherheitsprüfung

Projekt: DesoWorks Academy, Modul fachinformatiker-systemintegration
Prüfer: RoboCop (Security Officer)
Datum: 2026-11-29
Branch: feature/operation-classroom
HEAD: 06d22f1 (Hold-Commit). Der Arbeitsbaum enthält ungespeicherte Änderungen. Der Diff wurde gegen 06d22f1 gebildet.
Art der Prüfung: lesend. Es wurde kein Code, kein Profil und keine installierte Academy verändert. Es wurden nur `git status`, `git diff`, eine Mustersuche, das Lesen von Dateien, der vorhandene Test `tests/classroom-platform.test.js` und ein SHA-256-Vergleich ausgeführt.

## 1. Kurzurteil

Gegen die vorgegebenen Grenzen wurde kein Verstoß gefunden. Aus Sicherheitssicht gibt es keinen Einwand gegen eine weitere lokale Prüfung im QA-Profil.

Für alles darüber hinaus gibt es keine Sicherheitsfreigabe, denn:

- Der iframe-Sandbox-Befund bleibt offen. Das Core ist unverändert (Abschnitt 4).
- Die Befunde F2, F3, F4, F5 und F6 aus CLASSROOM-SICHERHEIT.md sind im Code weiterhin vorhanden (Abschnitt 5).
- Es liegt kein Laufzeitnachweis im Desktop vor.

Push und Installation: keine Freigabe von mir. Die Entscheidung liegt beim Commander.

## 2. Geprüfte Grenzen

| Grenze | Ergebnis | Nachweis |
|---|---|---|
| Kein neues IPC | Bestätigt | Mustersuche in web/js (ipc, require(, postMessage, fetch(, XMLHttpRequest, sendBeacon, WebSocket, window.open, location): keine Treffer. academy-module.json: nur sizeBytes geändert, Berechtigungen weiterhin `content.read` und `progress.write`. |
| Kein mailto im Modul | Bestätigt | Kein Treffer für `mailto` und `.href` in web/js. In index.html gibt es keinen Link, nur Schaltflächen. app.js Zeilen 1018 bis 1025: „Mail-Entwurf kopieren“ schreibt nur in die Zwischenablage. Die Meldung sagt ausdrücklich, dass kein Mailprogramm geöffnet wird. |
| Keine CSP-Abschwächung | Bestätigt, mit Einschränkung | index.html enthält weder vorher noch nachher ein CSP-Element. Es gibt keine Inline-Skripte, keine Inline-Handler und kein style-Attribut im Diff. In web/ gibt es keine Treffer für `url(`, `@import`, `@font-face`, `javascript:`, `http://` oder `https://`. Der Host-Header wurde nicht geprüft. |
| Keine Sandbox-Änderung | Bestätigt | Siehe Abschnitt 4. |
| Lernantworten nicht im Fehlerpaket | Bestätigt | `kontextEinfrieren()` (app.js 955 bis 976) liefert nur Modulversion, Inhaltsversion, Ansichts- und Katalogtitel, Darstellung und Speicherart. `diagnosePaket()` (977 bis 983) fügt Kategorie und den frei getippten Text hinzu. Es gibt keinen Zugriff auf `dok.progress`, `attempts` oder `drafts`. Einschränkung: Der freie Beschreibungstext stammt vom Lernenden. Der Dialog sagt dazu nur „freiwillig“. |
| Keine KI | Bestätigt | Die Schaltfläche „Frag den Hilfslehrer“ ist `disabled` und trägt den Hinweis „Es wird nichts gesendet“. Es gibt keine Netzwerkaufrufe (siehe IPC). |
| Kein Überschreiben unlesbarer JSON-Lernstände | Bestätigt im Code | classroom-speicher.js Zeilen 138 bis 155: Ist der Rohwert vorhanden, aber kein Objekt mit Schema, wird `schreibgeschuetzt = true` gesetzt. Alle Schreibwege laufen über `sichere()` (Zeile 168), das in diesem Zustand `false` liefert, ohne zu schreiben. `haengeVersuchAn` liefert `null`. `setzeFortschrittZurueck` schreibt ebenfalls nicht. Ein neueres oder unbekanntes Schema wird ebenso geschützt (Zeilen 142 bis 147). |

## 3. Behobene Fehlerursache und frühere Befunde

- Die Ursache der Meldung „nicht lesbar“ ist im Code erkennbar: Der IndexedDB-Adapter lieferte bei fehlendem Schlüssel `true` statt `null`. `true` wurde als unlesbarer Lernstand gewertet und löste die Schreibsperre aus. Der Adapter liefert jetzt `r ? r.result : null` und `lade` normalisiert `undefined` zu `null` (Zeilen 57 bis 60 und 68). Der Test „Fehlender IndexedDB-Schlüssel ist leer und beschreibbar“ besteht.
- F1 (Erfolgsmeldung ohne Speicherprüfung) ist behoben: `haengeVersuchAn` wertet das Ergebnis von `sichere()` aus, nimmt den Versuch bei Misserfolg wieder zurück und liefert `null` (Zeilen 193 bis 197). app.js Zeile 587 zeigt dann „Versuch konnte nicht gespeichert werden.“ samt Grund. Der Test „Fehlgeschlagenes Speichern hängt keinen Versuch an“ besteht.
- Der Fehlerkontext wird beim Öffnen des Dialogs eingefroren (`eingefroren`, Zeile 993). Navigation ändert ihn danach nicht mehr.

Ich habe nicht geprüft, ob im echten QA-Profil Academy-CLASSROOM ein beschädigter Wert liegt. Dazu habe ich nur den Code gelesen, nicht das Profil. Eine ausgeführte Sichtprüfung des Profils wäre ein eigener, freizugebender Schritt.

## 4. Iframe-Sandbox-Befund: weiterhin offen

- `git diff --stat 06d22f1` über das gesamte Repository zeigt ausschließlich fünf geänderte Dateien, alle unter modules/fachinformatiker-systemintegration/. Ich habe außerdem `git diff --stat 06d22f1 -- src package.json electron scripts main.js preload.js` ausgeführt. Ergebnis: leer.
- `git status` zeigt keine nicht verfolgten Dateien unter src. Nicht verfolgt sind nur Dokumente, drei neue Moduldateien (classroom.css, classroom-speicher.js, katalog.js), tests/classroom-platform.test.js, scripts/classroom-preview.js und prototypes/network-lab-2d/layout-dump.js.
- Damit ist src/renderer/module.js gegenüber dem Hold unverändert. Die dort gemeldeten Zeilen mit `allow-scripts allow-forms allow-same-origin` bleiben wie in CLASSROOM-SICHERHEIT.md Abschnitt 5 beschrieben bestehen. Ich habe module.js in diesem Lauf nicht erneut gelesen. Die Aussage stützt sich auf den leeren Git-Diff.
- Ein Laufzeitnachweis, ob Modul- und Hüllenherkunft getrennt sind, fehlt weiterhin.

## 5. Offene Befunde aus dem früheren Bericht (Stand im aktuellen Code)

| ID | Stufe (früher) | Stand | Beleg |
|---|---|---|---|
| F1 | MITTEL | Behoben | siehe Abschnitt 3 |
| F2 | MITTEL | Offen | Es wird weiterhin das ganze Dokument geschrieben, ohne Revisionsprüfung (Zeile 170). |
| F3 | NIEDRIG bis MITTEL | Offen | Zeilen 158 bis 160 ersetzen ein ungültiges `attempts`, `progress` oder `legacy` bei gültigem Wurzelschema still durch Leerwerte. Der nächste Schreibvorgang überschreibt die Originaldaten. Das ist nur ein Teilschutz gegenüber der Regel „unlesbares JSON nicht überschreiben“. |
| F4 | NIEDRIG | Offen | Zeilen 118 bis 119 und 127: `felder` und `fragen` sind normale Objekte. |
| F5 | NIEDRIG | Teilweise | app.js 1030 begrenzt jetzt die Anzahl auf 50 Berichte. Die Länge des Textes ist weiterhin unbegrenzt. Die Berichte liegen weiterhin im selben Dokument wie die Versuche. |
| F6 | NIEDRIG | Offen | Kein CSP im Dokument, der Host-Header ist nicht geprüft. |
| F7 | NIEDRIG | Nicht geprüft | scripts/classroom-preview.js lag nicht im Prüfumfang dieses Auftrags. |
| I1 | INFORMATIV | Unverändert | Rückfall IndexedDB zu localStorage (Zeilen 87 bis 89). |

### Neue Beobachtung N1 · NIEDRIG

Wenn „Nur lokal speichern“ scheitert, bleibt die Meldung in `dok.reports` im Arbeitsspeicher (app.js 1030 bis 1034). Der Lernende bekommt die ehrliche Fehlermeldung. Beim nächsten erfolgreichen Speichern, etwa nach dem nächsten Versuch, wird die Meldung dennoch mitgeschrieben. Das ist keine Offenlegung nach außen, widerspricht aber der Anzeige „konnte nicht gespeichert werden“. Empfehlung: Bei Misserfolg den Eintrag wieder entfernen, wie es bei Versuchen bereits geschieht.

### Hinweis zum Versuchsinhalt

`versuch(...)` für das Handlungsprodukt (app.js 819) speichert eine Kopie aller Entwürfe als Antwort im Versuch. Das ist lokal und gewollt. Wichtig bleibt, dass Versuche nie in ein Fehlerpaket gelangen. Diese Trennung hält der aktuelle Code ein (Abschnitt 2).

## 6. Integrität

- SHA-256 und Größe aller neun Einträge in content/payload-index.json stimmen mit den Dateien auf der Platte überein (OK für classroom.css, lf01.css, index.html, app.js, bewertung.js, classroom-speicher.js, daten.js, katalog.js, speicher.js).
- `sourceCommit` im Index ist unverändert (0d65e19…). Das ist eine Beobachtung und kein Befund.
- Ich habe nicht nachgerechnet, ob `sizeBytes` 3417 in academy-module.json der Größe des Moduls entspricht.
- Die vorhandene Testdatei lief: 12 von 12 bestanden. Ein Test für unlesbaren JSON-Text als Rohwert ist unter den Testnamen nicht erkennbar. Empfehlung: ergänzen.

## 7. Grenzen der Prüfung

- Gelesen wurden classroom-speicher.js vollständig, bewertung.js und index.html im Diff, app.js Zeilen 575 bis 624 und 840 bis 1073. Der übrige Teil von app.js wurde nur über Mustersuche geprüft (keine HTML-Senken wie innerHTML, kein eval, keine Netzwerkaufrufe). `el()` setzt Texte über `textContent`.
- classroom.css und katalog.js wurden nur per Mustersuche geprüft, nicht gelesen.
- Es gab keinen Laufzeitnachweis im Desktop, keine Prüfung der Herkunft, keine Prüfung des Host-CSP und keine Prüfung des produktiven oder des QA-Profils.
- Es gab keine Prüfung anderer Projekte.

## 8. Empfehlungen

1. Für die Commander-Abnahme im lokalen QA-Profil: keine Sperre aus Sicherheitssicht.
2. Vor jeder Freigabe darüber hinaus: den Sandbox-Befund einplanen, dann Nachprüfung durch mich.
3. F3 vor dem nächsten Funktionsausbau beheben (Struktur von `attempts` und `progress` prüfen und bei Abweichung in den Schreibschutz wechseln). Danach F2 und N1.
4. Test für unlesbaren Rohtext ergänzen.
5. Länge des Fehlerbeschreibungstexts begrenzen (F5).
6. Keine Freigabe für Push, Merge oder Installation durch mich.
