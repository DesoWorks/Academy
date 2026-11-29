# SECURITY GATE – Technische Abnahme

Branch: `feature/classroom-learning-flow`
Commit: `e64f7af3472caad2b1338fcf98769179e564ad6b`
Worktree: `D:\Desoworks\Workspace\Academy-classroom-learning-flow`
Datum: 2026-11-29

Keine Sicherheitsfreigabe. Keine Veröffentlichungsfreigabe. Kein Push, kein Merge, kein Release, keine Installation. D-1 bis D-4 sind nicht entschieden. Der Wiedereinstieg bei 100 Prozent bleibt ungebaut. Volle Bearbeitung ist kein Bestehen.

Die funktionale Freigabe des Commanders für die Bedienung auf `e64f7af` bleibt. Die Persistenz nach einem vollständigen Neustart bestätigt der Commander später an der installierten Version. Diese Runde hat das nicht nachgestellt.

## Koordination

- ROBOCOP hat nur gelesen und `ROBOCOP-ABNAHME.md` geschrieben. Keine Laufzeit, keine Freigabe.
- GLaDOS hat die Testabdeckung gelesen und `GLADOS-ABNAHME.md` geschrieben. Sie hat keine Shell und keinen Debugger. Keinen Test als von ihr bestanden werten.
- TERMINUS hat `TERMINUS-D1-D4.md` geschrieben. Empfehlungen, kein Beschluss. `ENTSCHEIDUNG.md` ist nicht überschrieben.
- Rick hat die Suite ausgeführt und eine isolierte Electron-Probe gefahren. Die Probe ist beendet. Die Fenster «SECURITY GATE» (QA-Profil) und «Academy-identity-lf01» liefen danach weiter.

## Von Rick ausgeführt

`node --test tests/*.test.js` im Worktree: 288 bestanden, 0 fehlgeschlagen, 0 übersprungen, exit 0, Dauer 6735 ms. Darin die sechs Fälle aus `tests/security-gate.test.js`, einschließlich des Extraktors `frameNavigationFromEvent`. Das ist kein Electron-Lauf.

Electron 45, nur das Wegwerfprofil `C:\Users\Denni\AppData\Local\Temp\academy-security-abnahme`. Das gebündelte Modul `desoworks.fachinformatiker-systemintegration` 0.1.1 wurde dort neu installiert. Das QA-Profil `Academy-CLASSROOM-SECURITY-GATE`, produktive Profile und `academy.sqlite` wurden nicht beschrieben. Bitdefender wurde nicht angefasst. Debug-Port 9333 nur für diese Probe, danach Prozessbaum beendet.

Startadresse der Probe: `academy://app/module.html?lernstart=e1#desoworks.fachinformatiker-systemintegration`. Der Modulframe lud `academy://desoworks.fachinformatiker-systemintegration/index.html?...&lernstart=e1`.

Jede negative Navigation wurde von diesem frischen Modulframe aus einzeln geprüft. Gemessen wurde die tatsächliche Frame-Adresse, nicht die gesetzte Eigenschaft.

| Fall | Weg | Ergebnis |
| --- | --- | --- |
| Eigene Modul-Origin, andere Query | Subframe, `location.href` | Adresse wechselte auf `?probe=im-frame`. Erlaubt, wie vorgesehen. |
| `academy://app/home.html` | Eltern setzt `iframe.src` | Frame-Adresse blieb die Modul-Origin. Blockiert. |
| `academy://app/home.html` | Subframe, `location.href` | Frame-Adresse blieb. Blockiert. |
| `academy://anderes.modul/index.html` | Eltern und Subframe | Frame-Adresse blieb. Blockiert. |
| `https://example.test/blocked` | Eltern setzt `iframe.src` | Frame-Adresse wurde `https://example.test/blocked`. Nicht blockiert. |
| `https://example.test/from-frame` | Subframe, `location.href` | Frame-Adresse wurde diese https-Adresse. Nicht blockiert. |
| `data:text/html,abnahme` | Subframe, `location.href` | Frame-Adresse wurde diese data-Adresse. Nicht blockiert. |
| `https://example.test/main-frame` | Hauptframe, `location.href` | Adresse blieb `academy://app/module.html?...`. Blockiert. |
| `javascript:void(0)` | Subframe | Adresse blieb. Kein Nachweis, dass der Guard das war. |
| `file:///C:/Windows/win.ini` | Subframe | Adresse blieb. Inhalt nicht gelesen. Kein Nachweis, dass der Guard das war. |
| Bridge im Modulframe | `typeof` | `academyDesktop` und `require` sind `undefined`. |

Der Code in `allowAcademyNavigation` würde eine https- oder data-Adresse ablehnen, wenn `will-frame-navigate` sie mit dieser URL sieht. Für academy-Adressen hat die Sperre in diesem Lauf gegriffen. Für https und data nicht. Ob das Ereignis für diese Schemes ausbleibt oder `preventDefault` sie nicht aufhält, ist nicht instrumentiert. Das ist ein offener Wirksamkeitsbefund, keine Freigabe und kein stiller Fix.

## Abnahme gegen die Anforderungen

- Erlaubte Modulnavigation: in dieser Probe für die eigene Origin nachgewiesen. Kein Klicktest durch GLaDOS.
- Navigation zum Academy-Hauptframe: in dieser Probe für den Subframe blockiert. Hauptframe-fremd nur für https geprüft und blockiert.
- Fremder Modulhost: in dieser Probe blockiert.
- Externe Adresse: nicht bestanden. https und data wechselten den Modulframe.
- Unberechtigte IPC-Aufrufe: im Modulframe keine Bridge. `fromApp` ist nur als Unit-Test in der Suite gelaufen. Ein gefälschter IPC-Aufruf aus einem Subframe mit Preload wurde nicht ausgeführt.
- Fehlende `content.read`: der Suite-Fall «ohne content.read gibt es keinen Inhalt und keine Aufgabenprüfung» ist bestanden. Kein UI-Klick.
- Ungültige Updatepfade und manuelle Web-Lernumgebung aus dem Updateordner: die beiden Suite-Fälle sind bestanden. Kein gepackter Update-Lauf, kein Zip-Slip-Lauf.
- Regression `e64f7af`: der Unit-Test prüft nur den Extraktor. Die Probe zeigt, dass academy-Subframe-Navigationen den Handler erreichen. Ein automatisierter Test der Verdrahtung in `createWindow` fehlt weiterhin. Ein Rückfall auf das zweite Argument würde die Suite nicht rot färben.
- Learning Flow, Abschluss, Antwortreihenfolge, Lernstand, Theme, IT-Systemintegration: in der Suite als vorhandene Tests bestanden, soweit sie dort stehen. Keine neue visuelle oder Klickprüfung in dieser Runde. GLaDOS hat die Antwortreihenfolge in ihrer Stichprobe nicht gefunden. Die Suite enthält die Fisher-Yates-Fälle. Das ist kein Laufzeitnachweis.

Nicht ausgeführt und deshalb offen, nicht bestanden:

- Redirect, Pop-up und webview in Electron.
- Ob der Host-Lock vor der ersten Frame-Navigation greift, und ob eine wiederverwendete `routingId` den Lock verfälscht.
- Zeile-für-Zeile-Prüfung aller IPC-Handler über die Zählung von ROBOCOP hinaus.
- Zip-Entpackung, Symlinks, Installer-Signatur am Artefakt.
- Theme-Klick, Tastatur, 24 Darstellungskombinationen.
- Persistenz nach vollständigem Neustart der installierten Version.
- D-1 bis D-4.

## Crew, nicht als Ricks Nachweis ausgeben

ROBOCOP — keine Freigabe. Code und Tests gelesen. Die Verdrahtung von `e64f7af` ist für ihn offen, weil kein Test `createWindow` trifft. Bericht: `ROBOCOP-ABNAHME.md`.

GLaDOS — eingeschränkt. Keine Tests ausgeführt. Jede Anforderung, die nur als Helfer im Quelltext steht, hat sie als nicht ausgeführt markiert. Bericht: `GLADOS-ABNAHME.md`.

TERMINUS — vier Empfehlungen, kein Beschluss:

- D-1: `allow-same-origin` für bestehende private Module behalten, bis IndexedDB und localStorage migriert sind.
- D-2: öffentlichen Katalog erst mit Schlüsselbindung, Schlüsselwechsel und Widerruf.
- D-3: Skriptausführung von hosted-web vor der Installation anzeigen, das Recht `script` nicht gewähren.
- D-4: Installer vor öffentlicher Auslieferung signieren und am Artefakt prüfen.

Vorlage: `TERMINUS-D1-D4.md`. Die Entscheidung bleibt beim Commander.

## Grenzen dieser Runde

Keine Quellcodeänderung. Keine Abschwächung. Kein Commit in dieser Runde. Die neuen Berichte liegen uncommittet im Worktree. Produktive Lernstände und das QA-Profil der offenen Vorschau sind unangetastet. Die Wegwerfprobe ist beendet.
