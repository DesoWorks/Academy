# Abschluss – Operation CLASSROOM – SECURITY GATE

Branch: `feature/classroom-learning-flow`
Worktree: `D:\Desoworks\Workspace\Academy-classroom-learning-flow`
Ausgang: `a5561b9`
Kein Push, kein Merge, kein Release, keine Installation.

Die Veröffentlichungsentscheidung bleibt beim Commander. Diese Mission gibt keine Sicherheitsfreigabe.

## Was geprüft wurde

ROBOCOP hat den Code gelesen und `ROBOCOP-ANALYSE.md` geschrieben. Der erste Lauf ist am Claude-Kontingent gescheitert, der fortgesetzte Lauf hat den Bericht geliefert. Kein Exploit, keine Laufzeitprüfung durch ROBOCOP.

Rick hat die zentralen Stellen gegen den Code gehalten: iframe-Flags, Origin-Trennung, IPC-Absender, CSP, hosted-web-Installationsregeln, `content.read` in den gebündelten Manifesten. `npm audit --omit=dev` am 2026-11-29: 0 Schwachstellen, 1 Produktionsabhängigkeit. Keine CVE erfunden.

TERMINUS hat die Maßnahmen bewertet. `TERMINUS-ARCHITEKTUR.md`.

## Umgesetzt

Nur die von TERMINUS freigegebenen, engen Korrekturen:

- Subframe-Navigation und Weiterleitung bleiben auf dem ersten academy-Host. `academy://app` und fremde Adressen sind im Unterframe gesperrt. `src/window.js`, Listener `will-frame-navigate` und `will-redirect`.
- IPC nur vom Hauptframe unter `academy://app/`. Kein zusätzlicher Dialog für `storage-clear`.
- `content.read` wird in `open`, `check` und `resolveHostedFile` verlangt. Der origin-eigene localStorage der Lernplattform bleibt unangetastet.
- Fehlerhafte Prozentkodierung im Modulhost antwortet mit 400.
- Modulupdate löscht erst, nachdem Kennung, Version und Ziel unter `updates/modules/verified` geprüft sind.
- DevTools sind im gepackten Fenster aus. Der Entwicklungsbetrieb bleibt offen.
- Eine manuelle Web-Lernumgebung aus `updates/modules/verified` wird im Dialog abgelehnt. Der Updatepfad dorthin bleibt.

Nicht angefasst: iframe-Flags, Lerninhalte, Rechte, Sandbox des Renderers, Signaturmodell, Authenticode.

## Entscheidungen, nicht umgesetzt

Siehe `ENTSCHEIDUNG.md`. D-1 behält `allow-same-origin`, weil sonst vorhandene Lernstände nicht mehr lesbar sind. D-2 bis D-4 warten auf den Commander. Der fortschrittsabhängige Wiedereinstieg steht in `WIEDEREINSTIEG-ANFORDERUNG.md` und ist nicht gebaut. Volle Bearbeitung ist kein Bestehen.

## Tests

`node --test tests/*.test.js` nach den Korrekturen: 287 bestanden, 0 fehlgeschlagen. Davon 5 neue in `tests/security-gate.test.js`.

GLADOS: Urteil eingeschränkt. Eigene Laufzeitprüfung nicht ausgeführt. Bericht `GLADOS-QA.md`. GLADOS hat den Subframe-Listener in `createWindow` nicht gesehen. Rick hat danach Zeile 117 in `src/window.js` gelesen: `will-frame-navigate` ist registriert. Die Laufzeitwirkung dieses Listeners ist damit nicht bewiesen.

Offen bleiben: Klickprüfung in Electron, Themes, gepackter Build, Junctions am Updatepfad, Community-Module mit eigenem Skript.

## Veröffentlichung

Nicht freigegeben. Der heutige Umfang ist eine lokale QA-Vorschau mit gebündelten DesoWorks-Modulen. Ein öffentlicher Katalog und Community-Module mit Skripten sind nicht freigegeben. Die iframe-Sandbox bleibt eine Architekturgrenze, kein geschlossener Befund.
