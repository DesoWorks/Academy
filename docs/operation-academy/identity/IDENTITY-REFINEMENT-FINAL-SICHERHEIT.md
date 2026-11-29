# IDENTITY REFINEMENT FINAL – Sicherheitsprüfung des lokalen Diffs

Prüfer: RoboCop. Datum: 2026-11-29. Projekt: Academy. Nur lesend, kein Quelltext geändert.

## Ergebnis

**Beanstandung am Diff: nein.** Das ist keine Produktionsfreigabe. Die Freigabe liegt beim Commander.

## Prüfgegenstand und Grenzen

- Arbeitsbaum gegen HEAD (`git diff HEAD`, 16 geänderte Quelldateien, 744 Einfügungen, 110 Löschungen). Branch und HEAD-Hash habe ich nicht erfasst (ein verketteter Befehl wurde vom Harness abgelehnt, der Hash wurde nicht erneut abgefragt).
- Nicht ausgeführt: Tests, laufende Anwendung, Neustart mit QA-Profil, `dist/`, andere Workspaces, Abhängigkeitsprüfung.
- Der Vergleich mit dem bisherigen Vertrag beruht auf `git diff` gegen HEAD und dem Bericht IDENTITY-REFINEMENT-SICHERHEIT.md.

## Geprüfte Dateien

Im Diff gelesen: settings.js, settings.html, shell.js, shell.css, verwaltung.js, learn/update-state.js, learn/render.js, learn/learn.css, design-tokens.css, module.js, bridge.js, protocol.js, referenzwerkstatt/werkstatt.js, beide geänderten Tests.
Im Ganzen gelesen: src/ipc.js (Modulupdate-Install, Z. 504–551), src/protocol-path.js (CSP, MODULE_CSP), src/renderer/module.js (iframe-Sandbox, Z. 100–179).

## Befunde je Vorgabe

| Vorgabe | Beobachtung | Stand |
|---|---|---|
| CSP | `src/protocol-path.js` steht nicht im Diff. CSP und MODULE_CSP sind unverändert (u. a. `frame-src`, `frame-ancestors`, `object-src 'none'`). | unverändert |
| Sandbox | `module.js`: nur Ausblenden des Umschalter-Labels hinzugefügt. Beide Sandbox-Zeilen unverändert (`allow-scripts allow-forms allow-same-origin`). | unverändert |
| Herkunftstrennung | Werkstatt weiter unter `academy://werkstatt`, Module unter eigener Herkunft. Transport der Darstellung weiter nur per Query. `werkstatt.js` hängt nur `location.search` an interne Links (Anzeigeparameter, serverseitig gegen Whitelist geprüft). | unverändert |
| Integrität und Signatur | `src/ipc.js` und `src/updates/*` nicht im Diff. | unverändert |
| Modulinstallation | IPC prüft weiter `preparedModule`, Kind, Id und SHA-256 des ZIP gegen `expectedSha256`, danach Manifestvergleich. Die UI (`moduleControls`) aktiviert „Installieren“ nur bei vorhandenem preparedModule und 64-stelligem Hex-Hash und ersetzt die IPC-Prüfung nicht. Die Id kommt aus dem Status, nicht aus Nutzereingabe. | eingehalten |
| Neuer Renderer-Kanal | Kein neuer IPC-Handler, kein Preload-Eintrag, keine `ipcMain`-Änderung. Gespeichert wird über das bestehende `storageSet`. | eingehalten |
| postMessage | Keine Treffer in `src`. | eingehalten |
| storageClear | Weder in settings.js noch shell.js (Test verlangt das). Vorhanden bleiben `preload.js` Z. 15 und `bridge.js` Z. 45, beide unverändert. | eingehalten |
| Lernstandsschlüssel in der Darstellung | Nur `academy.accent`, `academy.reading`, Theme. Schlüsselwerte werden per Whitelist (SCALES, LEADING, FONTS, ACCENTS) geprüft. Kein Zugriff auf `academy.learn`. | eingehalten |
| Speicherfehler | `persist` setzt bei Teilfehler bereits geschriebene Werte zurück und meldet verständlich. | gut |
| Deaktivierung | `disabled` nativ, zusätzlich Klick-Wächter `if (this.disabled) return`. Grund per `title` und `aria-label`, Zustand auch über gestrichelten Rahmen. | gut |
| `host.css` für Werkstatt | `injectWorkshopHost` fügt nur einen eigenen Stylesheet-Link ein, kein Skript. Passt zu `style-src 'self'`. | unkritisch |
| Neue Strings in CSS | Keine `url()`, kein `@import`. | unkritisch |

## Offene historische Befunde (nicht als erledigt erklärt)

1. **Fortschritts-iframe: weiter OFFEN.** In `src` gibt es nur zwei `iframe`-Erzeugungen, beide in `module.js` (Werkstatt Z. 116, Modul Z. 156), mit identischer Sandbox. Ein eigener Fortschritts-iframe ist dort nicht zu finden. Dieser Diff behebt oder verneint ihn nicht. Nicht durchsucht: `dist/`, andere Workspaces, laufende Anwendung. Bestätigen oder ausschließen kann ich ihn erst nach dieser Prüfung. Ich schließe ihn nicht.
2. **Sandbox-Kombination `allow-scripts` plus `allow-same-origin`.** Unverändert. Die Wirkung hängt an der Herkunftstrennung und der MODULE_CSP. Härtungsthema, kein neuer Befund. Der neue Test sichert den Ist-Stand ab und macht ihn damit zum Vertrag.
3. **`style-src 'unsafe-inline'`.** Unverändert, nur Härtungsempfehlung.
4. **Laufzeitnachweise stehen aus:** Persistenz nach Neustart mit QA-Profil, Verhalten in der laufenden Anwendung, Testlauf.

## Empfehlung

Keine Beanstandung am Diff. Vor einer Sicherheitsfreigabe: Testlauf, Prüfung der laufenden Anwendung und Lokalisierung oder Verneinung des Fortschritts-iframes. Phase C bleibt zu. Kein Push, kein Merge, keine Veröffentlichung.
