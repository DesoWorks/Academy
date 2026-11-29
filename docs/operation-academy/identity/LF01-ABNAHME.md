# Operation IDENTITY – Phase C / LF01: Abnahme

Rick · 29.11.2026. Lokale Umsetzung. Kein Push, kein Merge, keine Veröffentlichung.

## Empfehlung

Nicht veröffentlichen. Zur persönlichen Sichtprüfung bereit.

Der fachliche Schnitt ist gebaut und die gezielten Tests sind grün. Oberfläche, drei Farbmodi, Tastatur, echter Neustart und die Installation im laufenden Programm hat niemand aus der Crew durchgeklickt. Phase C bleibt auf Lernfeld 1 begrenzt.

## Git

- Worktree: `D:\Desoworks\Workspace\Academy-identity-lf01`
- Branch: `feature/operation-identity-lf01`
- Basis: `0d65e1983f029b1c41afd50b38177bb05a230472`
- Umsetzung: `c7c085501ef192c898bbce848300b2f59d5c9b14`
- `main` und `dev` unangetastet

## Alte und neue Struktur

Bestand im Modul `desoworks.it-systemintegration` 1.0.5, unverändert: zehn Lektionen plus eine Lernzielkontrolle mit 24 Einfachauswahlen. Titel dort: Ausbildungsbetrieb, Leitbild, Markt, Wertschöpfung, Organisation, Handlungsspielraum, Weiterbildung, Präsentation, Qualität, Reflexion, Kontrolle.

Neuauflage, nur Lernfeld 1, sechs Etappen an einer fiktiven Fallmappe Nordlicht Service GmbH:

1. Betrieb und Ausbildung verstehen
2. Kunden, Markt und Ziele erklären
3. Leistung und Verantwortung sichtbar machen
4. Entwicklung planen
5. Unternehmen vorstellen
6. Prüfen und verbessern

Wissenstest und Handlungsprodukt sind getrennt. Es gibt kein 24/24-Passwortschloss.

## Fachliche Änderungen

TERMINUS: Wer im Bestand alle 24 Fragen trifft, hat das Unternehmen noch nicht präsentiert und die eigene Rolle nicht beschrieben. Deshalb keine optische Kopie, sondern ein Auftrag mit Fallmappe.

SMITH: 47 aktive Altaufgaben, Schlüssel technisch stimmig. Übernommen wurden die Korrekturen: Auszug steht neben der Frage; «Test erfolgreich» ohne Nachweis zählt nicht; leere Antwort ist offen, nicht falsch; Hilfe in Stufen; Alleinarbeit wird nicht als Teamarbeit verbucht.

Entscheidungen je Altseite stehen in `LF01-BESTANDSANALYSE.md`. Keine Seite wurde unverändert übernommen. Präsentation und Lernzielkontrolle: Ersetzen. Der Rest: Überarbeiten oder Ergänzen.

## Quellen

- KMK-Rahmenlehrplan, Beschluss 13.12.2019, Lernfeld 1, 40 Stunden: https://www.kmk.org/fileadmin/Dateien/pdf/Bildung/BeruflicheBildung/rlp/Fachinformatiker_19-12-13_EL.pdf
- Ziel, von TERMINUS aus dem PDF zitiert: das Unternehmen hinsichtlich der Wertschöpfungskette präsentieren und die eigene Rolle im Betrieb beschreiben.
- FIAusbV, ausgefertigt 28.02.2020: https://www.gesetze-im-internet.de/fiausbv/
- Anlage: https://www.gesetze-im-internet.de/fiausbv/anlage.html

Die 40 Stunden sind ein schulischer Richtwert, keine Bildschirmzeit.

## Modulidentität

| | Bestand | Neuauflage |
|---|---|---|
| ID | `desoworks.it-systemintegration` | `desoworks.fachinformatiker-systemintegration` |
| Name | IT-Systemintegration | Fachinformatiker – Fachrichtung Systemintegration |
| Version | 1.0.5 | 0.1.0, lokaler Schnitt |
| Laufzeit | hosted-web, themeContract 1 | gleich |
| Rechte | content.read, progress.write | gleich, nicht mehr |

Weitere Fachrichtungen sind nicht angelegt. Gemeinsame Inhalte liegen als Bausteine in diesem Modul, nicht als leere Schwestermodule. Lernstandschlüssel: `academy.desoworks.fachinformatiker-systemintegration.lf01`. Reset löscht im Code nur diesen Schlüssel.

## Implementiert

Sechs Etappen, Fallmappe, Wissenfragen mit Auszug, Produktkriterien belegt / teilweise belegt / noch nicht belegt / offen. Host-Skripte `/__academy/learn/machine.js` und `render.js`. Keine Kopie der internen Werkstatt.

Dateien: `modules/fachinformatiker-systemintegration/`, `catalog/official.json` (ein zusätzlicher Eintrag), `tests/lf01-identity.test.js`, `scripts/build-lf01-payload-index.js`. `src/`, Altmodul und Beispielmodul sind nicht im Diff.

## Bewertung

Produkt: fünf Kriterien mit Fundstelle. Wissen: richtig, falsch, teilweise, offen. «Test erfolgreich» ohne Nachweis ist nicht belegt. «Ergebnis offen; prüfen und dokumentieren» ist erlaubt. Einzelnes Schlüsselwort reicht nicht.

## Tests

Rick, 29.11.2026, im Worktree:

`node --test tests/lf01-identity.test.js`

31 bestanden, 0 fehlgeschlagen. Darunter Manifest gegen `spec.js`, Payload-Index, Katalog, unangetastetes Altmodul, Bewertungszustände, Wiederaufnahme und Reset nur des neuen Schlüssels.

GLaDOS hat denselben Lauf selbst ausgeführt und ebenfalls 31/0 gesehen. Urteil: eingeschränkt. Bericht: `LF01-QA.md`.

Nicht ausgeführt, von niemand aus der Crew:

- Installation über den Katalog im laufenden Programm
- Hell, Dunkel, Kontrast am Bildschirm
- Tastatur, Fenstergröße, Windows-Skalierung
- Neustart der Anwendung und Modulwechsel
- Die drei Suite-Ausfälle wegen fehlendem `electron` im Worktree (`node_modules` fehlt dort). `src/` ist unverändert. Kein `npm install` in diesem Lauf.

## Sicherheit

ROBOCOP, statisch, Diff `0d65e19..c7c0855`: keine kritischen, hohen oder mittleren Befunde. Bericht: `LF01-SICHERHEIT.md`.

Niedrig, beide Bestand und nicht durch diesen Diff verursacht:

- Sandbox `allow-scripts` mit `allow-same-origin` im Modulrahmen
- Offener Fortschritts-iframe-Befund. Nicht lokalisiert, nicht als behoben gewertet.

`sizeBytes` 2945 entspricht `course.json` (1893) plus `payload-index.json` (1052). Die sechs Webdateien stimmen in Größe und SHA-256 mit dem Index. Installiert hat ROBOCOP das Paket nicht.

## Einschränkungen

- Version 0.1.0 ist kein Release-Kandidat.
- Die Seite ist ohne die Academy-Host-Skripte nicht vollständig.
- Payload-`sourceCommit` zeigt die Basis `0d65e19`, nicht den Modul-Commit.
- Keine Aussage über Lernerfolg bei echten Auszubildenden.

## Sichtprüfung

Isoliertes Profil, vorhandenes Electron aus dem Hauptcheckout:

```
set ACADEMY_DATA_DIR=D:\Desoworks\01_Kurzzeitgedaechtnis\Crew\Rick\identity-lf01-preview
D:\Desoworks\Workspace\Academy\node_modules\electron\dist\electron.exe D:\Desoworks\Workspace\Academy-identity-lf01
```

Im lokalen Katalog den Eintrag «Fachinformatiker – Fachrichtung Systemintegration» mit «Installieren» hinzufügen. Danach unter Meine Lernbereiche öffnen. Das Altmodul bleibt daneben, falls es in diesem Profil schon liegt.

## Nächstes Modulupdate

Erst nach deiner Sichtprüfung. Dann eigener Auftrag: Version anheben, Payload-Commit nachziehen, isolierten Installations- und Theme-Lauf nachweisen, danach eine DEV-Veröffentlichung gesondert freigeben. Nicht in diesem Lauf.
