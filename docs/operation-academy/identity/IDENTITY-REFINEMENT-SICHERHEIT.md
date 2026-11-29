# IDENTITY-REFINEMENT – Sicherheitsprüfung (RoboCop)

Projekt: DesoWorks Academy, Branch `feature/operation-identity-visual`
Prüfgegenstand: Arbeitsbaum (uncommitted) gegen Commit `5468a5c`
Datum: 2026-11-26
Methode: statische Lesung des Diffs und der Quellen. Es wurde kein Produktcode geändert, nichts committet, nichts gepusht.

## Ergebnis

**Verdict: KEINE BEANSTANDUNG IM DIFF – Sicherheitsprodukt NICHT erteilt.**
Die laufende Anwendung wurde nicht geprüft. Deshalb gibt es kein Produktzeichen. Dieses Dokument ist eine statische Diff-Prüfung.

**Fortschritts-iframe: OFFEN.** Nicht neu lokalisiert, nicht behoben.

## Geänderte Dateien (git diff --stat 5468a5c)

`internal/referenzwerkstatt/werkstatt.js`, `src/protocol.js`, `src/renderer/bridge.js`, `design-tokens.css`, `learn/learn.css`, `learn/render.js`, `module.js`, `shell.css`, `tests/identity-foundation.test.js`.
Nicht im Diff: `src/main.js`, `src/preload.js`, `src/ipc.js`, `src/protocol-path.js`, `package.json`.

## Prüfpunkte

| # | Prüfpunkt | Befund | Nachweis |
|---|---|---|---|
| 1 | `injectWorkshopHost` fügt nur ein Stylesheet ein | BESTÄTIGT | `protocol.js` Z. 61–67: nur `<link rel="stylesheet" href="/__academy/host.css">`, vor `</head>` oder vorangestellt. Doppelter Link wird verhindert. |
| 2 | Kein Bridge-Skript in der Werkstatt | BESTÄTIGT | `serveWorkshop` ruft `injectWorkshopHost`, nicht `injectBridge`. `BRIDGE` wird nur im `academy://app`-Zweig verwendet. Test „Werkstatt bekommt host.css ohne Skript und ohne zweiten Link“ bestanden. |
| 3 | Sandbox `allow-scripts allow-forms allow-same-origin` unverändert | BESTÄTIGT | `module.js` Z. 119 und 159. Im Diff nur Sichtbarkeit des Umschalter-Labels. |
| 4 | `referrerPolicy = "no-referrer"` | BESTÄTIGT | `module.js` Z. 120 und 160, unverändert. |
| 5 | CSP nicht gelockert | BESTÄTIGT | `protocol-path.js` nicht im Diff. `MODULE_CSP`: `default-src 'self'`, `script-src 'self'`, `frame-src 'none'`, `connect-src 'self'`. Werkstatt-Antworten und host.css liefern weiter `MODULE_CSP`. Hinweis: `style-src` enthält `'unsafe-inline'`. Das ist Bestand, keine neue Lockerung. |
| 6 | Werkstatt nicht im Paketpfad | BESTÄTIGT | `package.json` `build.files` enthält nur `src/**/*` und Metadaten. `internal/` fehlt. `main.js` Z. 117–118: `workshopRoot` ist `null`, wenn `app.isPackaged`. `serveWorkshop` liefert dann 404. Pfade laufen über `resolveAcademyPath`. Test „Werkstatt liegt nicht im Paketpfad und lässt keine Traversierung zu“ bestanden. |
| 7 | Kein neuer IPC-Kanal | BESTÄTIGT | `ipc.js`, `preload.js`, `main.js` nicht im Diff. Diff enthält kein `ipcMain`, `ipcRenderer` oder `contextBridge`. |
| 8 | Kein Schreibzugriff auf das Produktivprofil | BESTÄTIGT (statisch) | Der Diff enthält keinen Datei- oder Speicherzugriff. `userData` wird weiter in `main.js` gesetzt, unverändert. Es gab keine Laufzeitprüfung. |

## Weitere Beobachtungen am Diff

- **Host-Assets:** `serveHostAsset` nutzt eine feste Allowlist (`HOST_ASSETS`) und Pfadprüfung. Die Werkstatt kann nur diese Dateien laden. NIEDRIG/INFORMATIV.
- **CSS:** Kein `url()` und kein `@import` in den geänderten CSS-Bereichen. Keine externen Ladepfade.
- **`werkstatt.js` Query-Weitergabe** (`link.href = page[0] + location.search`): Der Wert ist relativ und bleibt auf derselben Herkunft. Der Server lässt Theme- und Anzeigeparameter nur über Allowlists zu (`themeFromUrl`, `oneParam`). Kein Befund. Bestätigt gilt das nur für die Lesung, nicht für ein Laufzeitverhalten.
- **`bridge.js`:** `data-kurz` wird auf `[A-Za-z0-9]` begrenzt und auf 4 Zeichen gekürzt. `title` und `textContent` setzen keinen HTML-Inhalt. Keine Injektion erkennbar.
- **`render.js`:** `restore()` schreibt über `.value`, `.checked`, `.textContent`. Kein `innerHTML` im Diff.
- **Sandbox-Kombination (BEKANNT, NIEDRIG/MITTEL):** `allow-scripts` zusammen mit `allow-same-origin` hebt die Sandbox-Isolation für Inhalte gleicher Herkunft praktisch auf. Das ist Bestand, nicht durch diesen Diff verursacht. Ein Modul oder die Werkstatt kann damit auf `localStorage` der eigenen Herkunft zugreifen. Der Lernstand der Werkstatt bleibt im Schlüssel `intern.referenzwerkstatt.learn.v1` auf ihrer eigenen Herkunft (Angabe der Leitung, nicht von mir am Lauf verifiziert).

## Offener Befund: Fortschritts-iframe

Status: **OFFEN**. Nicht behoben.
- In `src` gibt es genau zwei Erzeugungen von `iframe`, beide in `module.js` (Z. 116 und 156). Ein Treffer in `shell.js` Z. 476 ist ein Kommentar.
- Beide Rahmen sind Modul- bzw. Werkstattrahmen mit identischer Sandbox. Ein eigener Fortschritts-iframe ist in `src` nicht zu finden.
- Nicht durchsucht: `dist/`, andere Workspaces, die laufende Anwendung. Deshalb kann ich den ursprünglich gemeldeten Befund weder bestätigen noch ausschließen. Ich schließe ihn nicht.
- Zum Schließen nötig: Angabe, welches Fenster der gemeldete Rahmen war, oder eine Prüfung der laufenden Anwendung (DOM-Baum).

## Abschwächungen

Keine Abschwächung von Sandbox, `referrerPolicy`, CSP, Paketpfad, IPC oder Profilgrenzen im Diff gefunden. `weakened = false`.

## Verifikation

- `git status` und `git diff --stat 5468a5c`: wie oben.
- `node --test tests/identity-foundation.test.js`: 9 bestanden, 0 fehlgeschlagen.
- Das bestätigt nur die Testabdeckung dieser Datei. Es ist keine Prüfung der laufenden Anwendung.

## Grenzen der Prüfung

- Keine laufende Anwendung geprüft, keine Electron-Sichtprüfung, kein Computed-Style- oder DOM-Nachweis.
- Keine Prüfung von `dist/`, Installer oder anderen Workspaces.
- Keine dynamische Prüfung von Profil-Schreibzugriffen.
- Keine Bitdefender-Umgehung versucht, keine aktiven Tests.
- Nicht geprüft: die vollständigen neuen Dokumente unter `docs/` (nicht Teil des Codepfads).

## Empfehlung

Aus Sicherheitssicht gibt es zum Diff keine Beanstandung. Eine Freigabe liegt beim Commander. Ich empfehle keine Sicherheitsfreigabe als „bestanden“, bevor die laufende Anwendung geprüft und der Fortschritts-iframe lokalisiert oder verneint ist.
