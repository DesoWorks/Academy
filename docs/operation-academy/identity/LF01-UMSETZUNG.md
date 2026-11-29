# LF01 – Umsetzung (Operation IDENTITY, Phase C)

Stand: 29.11.2026. Branch `feature/operation-identity-lf01`, Basis `0d65e19`. Lokaler Schnitt 0.1.0, kein Release, kein Push.
Grundlage: LF01-BESTANDSANALYSE.md und LF01-AUFGABENANALYSE.md (unverändert).

## Ergebnis

Neues hosted-web-Modul `desoworks.fachinformatiker-systemintegration` (Name: Fachinformatiker – Fachrichtung Systemintegration), nur Lernfeld 1, mit der fiktiven Fallmappe Nordlicht Service GmbH und sechs Etappen: Betrieb und Ausbildung; Kunden, Markt und Ziele; Leistung und Verantwortung; Entwicklung; Unternehmen vorstellen; Prüfen und verbessern.

Identität: publisher `publisher.desoworks`, trust `private`, runtime `hosted-web`, themeContract 1, permissions nur `content.read` und `progress.write`.

## Dateien

Neu:
- `modules/fachinformatiker-systemintegration/academy-module.json`
- `modules/fachinformatiker-systemintegration/content/course.json`
- `modules/fachinformatiker-systemintegration/content/payload-index.json`
- `modules/fachinformatiker-systemintegration/web/index.html`
- `modules/fachinformatiker-systemintegration/web/css/lf01.css`
- `modules/fachinformatiker-systemintegration/web/js/daten.js` (Fallmappe, Etappen, Fragen, Handlungsprodukte)
- `modules/fachinformatiker-systemintegration/web/js/bewertung.js` (reine Bewertungslogik)
- `modules/fachinformatiker-systemintegration/web/js/speicher.js` (Lernstand)
- `modules/fachinformatiker-systemintegration/web/js/app.js` (Oberfläche)
- `scripts/build-lf01-payload-index.js`
- `tests/lf01-identity.test.js`
- `docs/operation-academy/identity/LF01-UMSETZUNG.md`

Geändert: `catalog/official.json` (ein Eintrag, `localPackage: modules/fachinformatiker-systemintegration`).

Nicht angefasst (per `git status` und Test geprüft): `modules/it-systemintegration`, `modules/wissen-weitergeben`, `internal/`, `src/`, `package.json`.

## Payload-Index

`scripts/regenerate-payload-index.js` ist fest auf `modules/it-systemintegration` verdrahtet, liest Git-Blobs bereits committeter Dateien und hat keinen Zielparameter. Es war für ein neues, unversioniertes Modul nicht nutzbar. Ich habe daher ein eigenes Skript im gleichen Format gebaut (`desoworks.academy.payload-index`, formatVersion 1, SHA-256 und Größe je Datei, reines LF, `sizeBytes` als Summe der deklarierten Dateien). Das Altskript blieb unverändert. `sourceCommit` ist `0d65e19`-basiert und wird beim Neulauf stabil gehalten. Der Test ruft das Skript mit `--check` auf.

## Umsetzung der Bewertungsregeln

- Zu jeder Frage steht der nötige Auszug direkt daneben. Jeder Auszug ist im Test auflösbar.
- «Test erfolgreich» ohne Nachweis wird nicht als belegt gewertet. «Ergebnis offen; prüfen und dokumentieren» ist erlaubt.
- Wissensfragen und Handlungsprodukte sind getrennt. Produktkriterien: belegt, teilweise belegt, noch nicht belegt, offen, jeweils mit Fundstelle.
- Hilfe in drei Stufen (Denkhinweis, Vertiefung, Musterlösung), jede erst nach der vorigen.
- Leere Antwort ist offen. Die Rückmeldung verschwindet bei Antwortwechsel (Zustand «geändert»).
- Freitext wird an Belegelementen bewertet, nicht an einem Schlüsselwort. Alleinarbeit wird nicht als Teamarbeit verbucht.
- Es werden die Standardkomponenten `AcademyLearn` und `AcademyLearnRender` des Hosts verwendet. Es wurde keine Core-Komponente erfunden. Eigene Styles nutzen nur vorhandene Theme-Variablen mit lesbaren Fallbacks.

## Tests

Befehl: `node --test tests/lf01-identity.test.js`
Ergebnis: 31 Tests, 31 bestanden, 0 fehlgeschlagen.

Abgedeckt: Manifest gegen `src/modules/spec.js`, Dateiendungen, `sizeBytes`, Index gegen alle Dateien, Katalog, Altmodul unberührt, Seite ohne externe Ziele und Inline-Styles, nur vorhandene Theme-Variablen, Datenkonsistenz, Hilfestufen, Gendersprache, alle Bewertungszustände, Standardzustände aller Stufen, Speichern und Wiederaufnahme, Reset nur des neuen Moduls, beschädigter oder ausfallender Speicher.

Gesamte Suite: `node --test tests/` ergab 199 Tests, 196 bestanden, 3 fehlgeschlagen. Die drei Fehler sind `design-harmony-2b-theme.test.js`, `identity-foundation.test.js` und `phase-l-host.test.js`. Alle drei brechen mit `Cannot find module 'electron'` beim Laden von `src/protocol.js` ab. Im Worktree fehlt `node_modules`, und `src/` ist unverändert. Ursache ist nach diesem Befund die fehlende Abhängigkeit, nicht diese Änderung. Nicht belegt: Ein Lauf dieser drei Tests mit installiertem Electron. Eine Installation habe ich nicht vorgenommen.

## Nicht geprüft

- Das Modul wurde nicht in Electron installiert, geöffnet oder angeklickt.
- Die drei Farbmodi (hell, dunkel, kontrast) wurden nicht visuell geprüft. Belegt ist nur, dass die Styles ausschließlich vorhandene Host-Tokens verwenden.
- `app.js` (DOM-Logik) hat keinen Browsertest. Getestet sind Daten, Bewertung und Speicher als reine Module.
- Persistenz im echten Origin `academy://<modul-id>` ist nur über einen Fake-Storage belegt.
- Die Installation über den Modulmanager (Signatur- und Nutzlastprüfung zur Laufzeit) wurde nicht ausgeführt.

## Offen

- Abnahme durch GLaDOS und Klicktest durch den Commander in der installierten Academy.
- `estimatedMinutes` steht auf 0, bis der Umfang gemessen ist.
