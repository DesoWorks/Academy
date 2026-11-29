# ROBOCOP – Technische Wirksamkeitsprüfung SECURITY GATE

Projekt: DesoWorks Academy (IT-Ausbildung)
Prüfgegenstand: Worktree `D:\Desoworks\Workspace\Academy-classroom-learning-flow`, Branch `feature/classroom-learning-flow`, Commit `e64f7af3472caad2b1338fcf98769179e564ad6b` (Stand laut Lead; Arbeitsbaum zu Prüfbeginn sauber laut Lead). Electron laut `package.json:16`: `45.4.1`.
Art der Prüfung: reine Quellcode- und Testlektüre. Keine Shell, kein Testlauf, keine Electron-Laufzeit durch RoboCop. Nichts wurde geändert.

**Urteil: KEINE Sicherheitsfreigabe.** Dieser Bericht ist ein Befund, keine Freigabe. D-1 bis D-4 sind nicht entschieden. Die Freigabe liegt beim Commander.

Legende der Nachweisstufen: **Code** = im Quelltext vorhanden · **Unit** = durch Unit-Test abgedeckt (Test nicht von mir ausgeführt) · **Laufzeit** = durch echte Electron-Laufzeit bewiesen · **offen**.

## Gesamtübersicht

| # | Anforderung | Status | Code | Unit | Laufzeit |
|---|---|---|---|---|---|
| 1 | Erlaubte Modulnavigation | teilweise | ja | Allowlist | nein |
| 2 | Blockade Hauptframe/fremde Hosts/extern | teilweise | ja | Allowlist | nein |
| 3 | IPC-Absender nur Hauptframe App-Origin | teilweise | ja | Helper | nein |
| 4 | content.read fehlt → permission-denied | bestanden (auf Unit-Ebene) | ja | ja | nicht nötig/nicht geprüft |
| 5 | Updatepfade und Web-Lernumgebung | teilweise | ja | ja | nein |
| 6 | Regressionsschutz e64f7af | offen | ja | nur Extraktor | nein |

„bestanden“ bedeutet hier ausdrücklich nur: Code vorhanden und Unit-Test passt inhaltlich. Der Testlauf selbst wurde von mir nicht ausgeführt.

## 1. Erlaubte Modulnavigation – teilweise

- Code: `src/window.js:169-177` `allowAcademyNavigation`. Subframe: `about:blank` erlaubt (172), academy-Host ungleich `app` erlaubt (173-176), solange er nicht vom gemerkten Host abweicht (175).
- Unit: `tests/security-gate.test.js:21,22,26` (about:blank, erster Modulhost, Datei im selben Host).
- Laufzeit: nicht bewiesen. Die frühere Bedienbarkeitsprüfung hat einen Klick auf „Weiter“ gezeigt, nicht Modul-Subframe-Navigation unter Electron 45.
- Beobachtung (Verdachtsfall, nicht bestätigt): Der Host-Lock entsteht erst nach der ersten abgeschlossenen Frame-Navigation (`window.js:120-124`, `did-frame-navigate`). Die allererste Navigation eines Subframes ist nur auf „academy, Host ≠ app“ begrenzt (`window.js:174-175` mit leerem `lockedHost`). Ein Subframe könnte also zuerst auf einen beliebigen Modulhost gehen. Ob die Einbettung (welches Modul welchen Frame erhält) das anderweitig begrenzt, habe ich nicht geprüft. Der Lock ist an `routingId` gebunden (`window.js:123,154-157`); Wiederverwendung von routingIds bei Frame-Neuanlage ist nicht untersucht. Einstufung: NIEDRIG bis MITTEL, unbestätigt.

## 2. Blockade Hauptframe, fremde Modulhosts, externe Adressen – teilweise

- Hauptframe: `window.js:108-110` (`will-navigate`, Präfix `academy://app/`) und `window.js:171` (Frame-Wächter). Externe Adresse im Hauptframe: Unit `security-gate.test.js:20`.
- Subframe → `academy://app`: Code `window.js:174`; Unit `security-gate.test.js:23`.
- Subframe → fremder Modulhost: Code `window.js:175`; Unit `:24`.
- Subframe → extern: Code `window.js:174` (leerer Host wird abgelehnt); Unit `:25`.
- Weiterleitungen: `window.js:119` hängt `will-redirect` an denselben Wächter. Kein Test.
- Pop-ups: `window.js:107` deny. `<webview>`: `window.js:126-128`. Beides ohne Test.
- Härtung webPreferences `window.js:69-79` (contextIsolation, sandbox, webSecurity, kein nodeIntegration, devTools nur ungepackt). Nur im Code gesehen.
- Laufzeit: **kein** Nachweis der negativen Fälle. Offen, siehe Punkt 6.
- Hinweis: `will-navigate` und der Frame-Wächter prüfen per String-Präfix bzw. `startsWith`; für `academy://app/` ist das mit Hostgrenze durch den Schrägstrich ausreichend eindeutig. Sonderformen (z. B. Benutzerinfo in der URL) habe ich nicht getestet.

## 3. IPC-Absenderprüfung – teilweise

- Code: `src/ipc.js:7-14` `fromApp`: URL des `senderFrame` muss mit `academy://app/` beginnen und `parent` muss leer sein. Fehlender Frame oder fehlende URL → `false`. Ablehnung `ipc.js:16-20`; synchrone Kanäle setzen `returnValue`.
- Abdeckung der Handler: per Suche 29 `ipcMain.on/handle`-Registrierungen und 29 Treffer von `if (!fromApp(event))` in `src/ipc.js`. Die Zählung stimmt überein. Ob jede Zeile dem jeweils zugehörigen Handler als erste Anweisung folgt, habe ich nicht Zeile für Zeile geprüft.
- Unit: `security-gate.test.js:44-48` (Hauptframe ja; Modulhost nein; Kindframe der App nein; leeres Ereignis nein).
- Beobachtung (NIEDRIG, Härtung): `ipc.js:11-12` akzeptiert ein fehlendes `parent` als Hauptframe, ausdrücklich wegen Testattrappen. In echtem Electron hat ein Hauptframe `parent === null`, Subframes ein Objekt, daher in der Praxis wirksam. Die Lockerung dient aber Testattrappen im Produktivcode.
- Laufzeit: kein Nachweis, dass ein echter Modul-Subframe über den Preload-Kanal tatsächlich `forbidden` erhält. Offen.

## 4. Fehlendes content.read → permission-denied – bestanden (Unit)

- Code `open`: `src/modules/manager.js:645-647`. Code `check`: `manager.js:708`. Zusätzlich `resolveHostedFile` liefert ohne Recht `null` (`manager.js:668`). Recht ohne `progress.write` wird beim Schreiben abgelehnt (`manager.js:694`).
- Unit: `security-gate.test.js:59-99` prüft `open` (95) und `check` (96) mit Code `permission-denied`, und dass Fortschritt leer bleibt (97).
- Grenze: Prüfung auf Manager-Ebene. Der Weg über IPC bis zur Anzeige der Ablehnung in der Oberfläche ist nicht abgedeckt.

## 5. Ungültige Updatepfade und manuelle Web-Lernumgebung – teilweise

- Code `verifiedUpdateDir`: `src/updates/module-manifest.js:9-24`. Strenge ID-Regex (7), `isSafeVersion`, Auflösung gegen `updates/modules/verified`, Ausbruch → `bad-path`. Unit `security-gate.test.js:51-57` (`../fremd` und `../0.1.1` werden abgelehnt).
- Aufrufer: `src/ipc.js:541-546` ruft sie vor `fs.rmSync(dest…)` (553) auf. Vor dem Löschen liegt außerdem die Hashprüfung (536-539). Nach dem Entpacken prüft `assertManifestMatches` id/version (`module-manifest.js:28-43`); bei Fehler wird `dest` entfernt und nicht installiert (`ipc.js:558-566`).
- Manuelle Web-Lernumgebung: `manager.js:497-502` und `ipc.js:274-280`. Verified-Updatewurzel wird ausgeschlossen (`manager.js:27-29,501`). Unit `security-gate.test.js:101-116`: Mitgeliefertes Verzeichnis erlaubt, Verified-Ordner abgelehnt.
- Nicht abgedeckt: `extractZip` (Zip-Slip, Symlinks, Größe) wurde von mir nicht gelesen und ist in diesem Gate-Test nicht enthalten; andere Tests (`update-integrity`, `phase-n*`) könnten es abdecken, ich habe sie nicht geprüft. „Ungültige Modulpakete“ sind damit nur teilweise beurteilt. Der Pfad `installFromDirectory` für Hosted-Web (`manager.js:506-514`) erlaubt bewusst auch die Verified-Wurzel, sofern sie in `hostedWebRoots` steht (Test `:109,113`). Das ist beabsichtigt für Updates, bleibt aber von der Konfiguration der Wurzeln abhängig.
- Signaturprüfung des Installers: gehört zu D-4, nicht bewertet.

## 6. Regressionsschutz e64f7af – offen

- Die Korrektur steht in `src/window.js:112-119`: `guardFrame(event)` liest das Ereignisobjekt über `frameNavigationFromEvent` (159-165).
- Der Test `security-gate.test.js:29-41` prüft nur den Extraktor als reine Funktion mit einer selbstgebauten Attrappe. Er beweist **nicht**, dass `createWindow` den Wächter an `will-frame-navigate`/`will-redirect` hängt (118-119) und das Ereignisobjekt weitergibt. Eine Suche in `tests/` nach `createWindow` und `will-frame-navigate` ergab keine Treffer. Ein Rückfall auf die alte Signatur `(event, url, …)` an der Verdrahtung würde von keinem vorhandenen Test bemerkt, solange `frameNavigationFromEvent` unverändert bleibt.
- Es gibt keinen Nachweis aus echter Electron-45-Laufzeit, dass Subframe-Blockaden heute greifen.
- Befund: **MITTEL** (Schutzlücke im Testnetz, keine bestätigte Ausnutzbarkeit). Diese Runde ändert keinen Quellcode.

## Offene Punkte (nicht als bestanden gewertet)

1. Echte Electron-Laufzeitprüfung der negativen Navigationsfälle (Subframe → `academy://app`, → fremder Modulhost, → extern; Hauptframe → extern; Weiterleitung) fehlt. Voraussetzung: Laufzeitwerkzeug oder isoliertes QA-Testmodul, durch GLaDOS oder eine weitere Freigabe.
2. Laufzeitbeweis, dass ein Modul-Subframe über IPC `forbidden` erhält.
3. Regressionstest, der die Verdrahtung in `createWindow` trifft (z. B. Ereignis-Spy oder Laufzeittest). Als Empfehlung an Jarvis, nicht von mir umgesetzt.
4. Klärung des Erstnavigations-Fensters vor dem Host-Lock und der routingId-Wiederverwendung (Punkt 1).
5. Zip-Entpackung und weitere Paketvalidierung nicht geprüft.
6. Zeilengenaue Sichtung aller 29 IPC-Handler auf korrekte Platzierung der Prüfung.
7. Testläufe von `tests/security-gate.test.js` und der Gesamtsuite wurden von RoboCop nicht ausgeführt; zu erwarten von GLaDOS.
8. D-1 bis D-4 bleiben unentschieden; ältere Analyse `ROBOCOP-ANALYSE.md` gilt für den Stand vor `e64f7af`.

## Grenzen der Prüfung

Nur lesende Quellprüfung, keine Shell, kein Testlauf, kein Exploit, keine Payload, keine Codeänderung, kein Push. Aussagen zu „Unit“ beruhen auf dem Lesen der Testdatei, nicht auf einem Lauf. Die Dateisuche meldete zeitweise keine Treffer bei Suchen über Verzeichnisse mit Glob-Filter; die genannten negativen Suchergebnisse (keine Treffer für `createWindow` in `tests/`) stammen aus einer Suche direkt im Ordner `tests/` und sind daher als Hinweis, nicht als Beweis zu werten.
