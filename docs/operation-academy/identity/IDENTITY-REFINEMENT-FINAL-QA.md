# Operation IDENTITY – REFINEMENT FINAL
## Unabhängiger QA-Bericht

**Prüfdatum:** 29.11.2026  
**Projekt:** DesoWorks Academy, Version 0.3.1  
**Branch / HEAD:** `feature/operation-identity-visual` / `5468a5c3950bc9126dda9ed63beaffb60a5a6865`  
**Arbeitsbaum:** Änderungen und zahlreiche ungetrackte Dateien vorhanden. Der Prüfauftrag war lesend; es wurde kein Quelltext geändert.  
**Urteil: EINGESCHRÄNKT**

Automatisierte Prüfungen bestanden. Das ist kein Ersatz für den geforderten Neustartnachweis oder eine tatsächliche Electron-/Bedienprüfung. Die ausdrücklich bekannte Grenze beim Übernehmen geänderter Darstellung in bereits offene Lernbereiche bleibt bestehen.

## Ausgeführte Prüfungen

- Git-Branch, HEAD und Arbeitsbaumstatus gelesen.
- Die im Auftrag genannten Dateien sowie `package.json` gelesen; Quelltextbefunde unten sind auf die genannten Produktdateien begrenzt.
- `node --test tests/identity-foundation.test.js tests/design-harmony-2b-theme.test.js` – **36/36 bestanden**.
- `npm test` – **204/204 bestanden**, keine übersprungenen Tests.
- Statisch geprüft: Darstellungsschreiber, Updateaktionen und Zustandsbeschreibung, disabled-Styling, Theme-Vertrag, Fragenzustände, CSP-/Sandbox-Sicherheitsregressionen. Sicherheitsassertionen in Tests bestanden, jedoch keine vollständige unabhängige Sicherheitsabnahme.

## Nicht ausgeführte Prüfungen

- Kein vollständiger Neustart mit identischem QA-Profil; persistente Wiederherstellung aller fünf Darstellungseinstellungen ist damit nicht empirisch nachgewiesen.
- Keine Electron-Laufzeit, kein Klicktest und keine visuelle Prüfung. Folglich keine Aussage über tatsächliche UI-Reaktion, Maus-/Tastaturbedienung oder Darstellung in den drei Farbmodi.
- Keine WCAG-Freigabe oder Accessibility-Tree-Prüfung.
- Keine Prüfung bereits geöffneter Lernbereiche zur Laufzeit; Aktualisierung erfolgt laut Soll beim nächsten Öffnen über die vorhandene Query.
- Kein Signatur-/Paketinstallationslauf als UI-Integrationstest; die geprüften Updateaussagen stützen sich auf Quelltext und automatisierte Tests.
- Keine Ausführung von ROBOCOP oder zweiter unabhängiger Prüfinstanz in diesem Lauf.

## Befunde

### F-01 – Rollback nach Speicherfehler ist nicht verifiziert und kann selbst fehlschlagen
**Schwere:** Mittel – Zuverlässigkeitsrisiko bei partieller Persistenz.  
**Datei:** `src/renderer/settings.js`, Zeilen 139–168.

Bei Fehlschlag eines der drei Schreibvorgänge werden nur die jeweils erfolgreichen Felder zurückgeschrieben (Zeilen 157–164). Rückgabewerte dieser Wiederherstellungen werden ignoriert. Wenn ein Rollback-Schreibvorgang ebenfalls fehlschlägt, meldet die Oberfläche dennoch „Der bisherige Stand bleibt gültig“ (Zeile 167), obwohl der persistierte Zustand dann teilweise neu sein kann. Das unterscheidet sich vom Soll, das den vorherigen Stand garantiert zurückgeschrieben haben will. Automatisierte Tests prüfen die Schreibpfade statisch, nicht diesen Fehlerfall mit fehlschlagendem Rollback.

### F-02 – Voraussetzung „genau ein `action=available`“ ist in der Funktion nicht allein durch Anzahl der Meldungen gesichert
**Schwere:** Niedrig bis mittel – Mehrdeutige Paketzuordnung.  
**Datei:** `src/renderer/learn/update-state.js`, Zeilen 119–128.

`available` filtert nur Einträge mit `action === "available"` und nichtleerer String-ID; Download wird bei `available.length === 1` freigegeben. Zwei Available-Einträge derselben Modul-ID zählen als genau ein Eintrag und aktivieren den Download (Zeilen 121, 128–145). Falls die Anforderung „genau ein Update“ auch eindeutige Meldung/Modulzuordnung meint, ist Duplikatinput nicht abgefangen. Der Test deckt null, ein und mehrere unterschiedliche IDs ab, aber keine doppelte gleiche ID (`tests/identity-foundation.test.js`, Zeilen 90–110). Der Download-Handler nutzt anschließend diese ID (`src/renderer/verwaltung.js`, Zeilen 226–237). Dies ist ein statischer Randfall, kein reproduzierter Fehler im Dienstverhalten.

### F-03 – Bereits offene Lernbereiche übernehmen Änderungen nicht sofort
**Schwere:** Niedrig – bekannte, im Auftrag ausdrücklich akzeptierte Einschränkung.  
**Datei:** `src/renderer/shell.js`, Zeilen 364–371; `src/renderer/module.js`, Zeilen 121–123 (Zeilenbezug aus `tests/design-harmony-2b-theme.test.js` zu Sandbox-Einbettung; die Query-Funktion wurde in `shell.js` gelesen).

`displayQuery()` baut die Darstellung aus dem aktuell wirksamen Shell-Zustand; die Query wird beim Erstellen des Frames gesetzt. Es gibt keinen neuen Nachrichtenkanal. Bereits geöffnete Frames werden dadurch nicht live aktualisiert. Das entspricht der vom Commander benannten Grenze und ist kein stillschweigend als erfüllt gewertetes Live-Update.

## Soll-Abgleich

- **Sofortige Speicherung/Anwendung:** Im Code vorhanden: Änderungen rufen `persist` auf; `settings.js` 87–91, 171–177, Schreibergebnisse 145–155. Standard-Reset auf hell/standard/100/normal/standard: 183–188.
- **Lernstände:** Die Einstellungen prüfen keine Lernschlüssel; Regressionstest prüft Abwesenheit von `academy.learn` und `storageClear` (`tests/identity-foundation.test.js` 132–143). Kein Datenlauf mit QA-Profil durchgeführt.
- **Nicht verfügbare Aktionen:** native `disabled`, zugänglicher Name mit Grund und einheitliches gestricheltes Styling statisch vorhanden (`shell.js` 449–455, `shell.css` 391–420, `learn/learn.css` 119–130). Interaktion nicht geklickt.
- **Core-Update:** `describeUpdate.actions` steuert die Core-Schaltflächen (`verwaltung.js` 85–88); Zustandstests bestanden.
- **Modulupdate:** kein Update und Mehrfachmeldungen werden deaktiviert; Installation erfordert `kind`, ID, 64-stelligen SHA-256 und `zipPath` (`update-state.js` 119–153). Keine Verwendung von `dataset.moduleId` in der Verwaltung; Testassertion bestanden. Doppelte Statuszeile wird nicht aus `title + detail` zusammengesetzt; Zeit-/Größenformatierung über `formatWhen`/`formatBytes` ist vorhanden (`verwaltung.js` 83–99). Randfall doppelter ID siehe F-02.
- **Fragenzustände / Theme-Vertrag 1:** Regressionstests bestanden; Theme-Allowlist bleibt hell/dunkel/kontrast. Keine visuelle Laufzeitabnahme.
- **CSP/Sandbox/Herkunftstrennung:** gezielte Tests meldeten unveränderte CSP-, Sandbox- und Referrer-Policy-Erwartungen; Tests bestanden. Das ist kein vollständiger Sicherheitsreview und kein Beweis für alle Herkunftsgrenzen.

## Schlussfolgerung

Die geprüfte Implementierung erfüllt die meisten statisch prüfbaren Sollpunkte und die gesamte automatisierte Suite ist grün. **EINGESCHRÄNKT** statt BESTANDEN, weil Neustartpersistenz und tatsächliche Bedienung nicht geprüft wurden und weil die Rückmeldung zum Speicherfehler einen erfolgreichen Rollback behauptet, ohne dessen Erfolg zu kontrollieren (F-01). Vor einer Freigabe sollten mindestens Rollback-Fehlerbehandlung und der doppelte Available-ID-Randfall geklärt und die Persistenz mit dem vorgesehenen QA-Profil nach vollständigem Neustart praktisch nachgewiesen werden. Keine Produktionsfreigabe wird hiermit erteilt.
