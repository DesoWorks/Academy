# SECURITY GATE – Bedienbarkeit

Branch: `feature/classroom-learning-flow`
Worktree: `D:\Desoworks\Workspace\Academy-classroom-learning-flow`
QA-Profil: `Academy-CLASSROOM-SECURITY-GATE`
Electron: 45.4.1

Keine Sicherheitsfreigabe. Kein Push, kein Merge, kein Release, keine Produktinstallation.
D-1 bis D-4 bleiben offen. `allowAcademyNavigation` ist unverändert.

## Ursache

Die Lernfläche blieb leer, weil der Modul-iframe auf `about:blank` stehen blieb.

`src/window.js` las `will-frame-navigate` als zweites Argument. Electron 45 übergibt ein einziges Ereignisobjekt mit `url`, `isMainFrame` und `frame`. Die Allowlist bekam keine Adresse und lehnte jede Subframe-Navigation ab. Die Tests prüften nur die Allowlist, nicht die Verdrahtung.

## Korrektur

Nur die Verdrahtung. Der Handler liest das Ereignisobjekt. Die Allowlist und die Rechte bleiben.

Nachgewiesen, bevor der Diagnose-Debugger geschlossen wurde:

- iframe-Adresse: `academy://desoworks.fachinformatiker-systemintegration/index.html?...&lernstart=e1`
- Der Elternframe darf den Kindframe nicht mehr lesen. Vorher war das Dokument `about:blank` und lesbar.
- Ein Klick auf Weiter hat den Lernschritt von 2 von 6 auf 3 von 6 geändert. Der Text wechselte zu «Organigramm lesen».

`node --test tests/*.test.js`: 288 bestanden, 0 fehlgeschlagen. Davon 1 neuer Test für die Ereignisform.

## Weiteres

- Die ältere Instanz «Meine Lernbereiche» wurde nicht beendet.
- Das QA-Profil hatte kein Modulpaket. Das mitgelieferte Modul 0.1.1 wurde über die vorhandene Installationsprüfung übernommen. Rechte bleiben `content.read` und `progress.write`. `academy.sqlite` wurde nicht angefasst.
- Bitdefender hat eine temporäre Inspektionshilfe blockiert. Keine Ausnahme, keine Abschaltung.
- GLaDOS konnte den Debugger nicht öffnen und das Fenster nicht anklicken. Ihr Bericht steht in `GLADOS-BEDIENBARKEIT.md`. Die Aussage, der Handler fehle in `window.js`, gilt für diesen Worktree nicht.

## Fenster

Die Abnahmevorschau kommt aus `scripts/classroom-security-gate-preview.js`, ohne Debug-Port.
