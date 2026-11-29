# BULKHEAD – Ursachenanalyse

Electron 45.4.1, Chrome 156.0.8078.100. Worktree `D:\Desoworks\Workspace\Academy-classroom-learning-flow`. Ausgangspunkt `e64f7af`. Keine Sicherheitsfreigabe.

## Was die Spur gezeigt hat

Eine unsichtbare Wegwerfinstanz mit eigenem Temp-Profil hat die echten Navigationsereignisse geschrieben. Gemessen wurde `webFrameMain.url`, nicht die gesetzte `iframe.src`.

Für `academy:`-Adressen feuert `will-frame-navigate`. `preventDefault` hält den Modulframe auf seinem Host. Der Hauptframe bleibt bei einer https-Adresse ebenfalls stehen, weil dasselbe Ereignis dort feuert.

Für https, http und data im Modulframe hängt das Ereignis an der CSP.

Mit der produktiven CSP feuert `will-frame-navigate` nicht. Es feuert `did-start-navigation`, der Inhalt endet mit `ERR_BLOCKED_BY_CSP` (-30), und die Frame-Adresse wechselt trotzdem auf die fremde URL. Das ist der Befund aus der technischen Abnahme.

Ohne CSP feuert `will-frame-navigate` doch. Der Guard sieht die fremde Adresse, `allowed=false`, und setzt danach die letzte Moduladresse zurück. ROBOCOP hat diesen Unterschied an den Rohdaten korrigiert. Die erste Formulierung, das Ereignis fehle immer, war falsch.

`javascript:` und `file:` haben in dieser Electron-Version gar keine Navigation gestartet. Der Renderer hat sie abgelehnt. Das ist kein Nachweis für den Guard.

`webContents.stop()` im `did-start-navigation`-Handler hat den Prozess mit einer Zugriffsverletzung beendet (`4294930435`). Dieser Aufruf bleibt draußen.

Offizielle Typen in `node_modules/electron/electron.d.ts`: `will-frame-navigate` ist abbrechbar und gilt für Unterframes. `did-start-navigation` ist nicht abbrechbar. Die installierte Version hält sich bei academy-Adressen daran und bei fremden Schemes nicht.

## Korrektur

Keine neue Berechtigung. `allow-same-origin` unverändert.

- `navigate-to 'self'` in der App- und Modul-CSP. Das engt ein, es lockert nichts.
- Fremde Frame-Navigationen über http, https, file, ws und wss werden in `webRequest.onBeforeRequest` abgebrochen.
- Wenn ein Unterframe trotzdem auf ein Nicht-academy-Scheme wechselt, setzt der `did-start-navigation`-Handler die letzte zulässige Moduladresse zurück. Dafür wird kurz `about:blank` gesetzt, weil eine unveränderte `src` sonst nicht neu lädt.

Erlaubte Navigation auf dem eigenen Modulhost funktioniert weiter. Academy-Host, fremder Modulhost und der Hauptframe bleiben auf dem bisherigen Guard.

## Laufzeitnachweis

`node --test tests/bulkhead-runtime.test.js` und danach die volle Suite.

- Mit CSP: Frame-Adresse nach https, data, http, Redirect und lokaler HTML-Seite wieder auf `academy://desoworks.fachinformatiker-systemintegration/`. Beacon des fremden Skripts: 0.
- Ohne CSP, nur im ungepackten Testlauf: dasselbe. Beacon: 0. Die Rücksetzung hängt also nicht an der CSP.
- Eigene Moduladresse mit `?probe=im-frame` wechselt. Das ist der Regressionstest für die Electron-45-Verdrahtung. Liest der Handler wieder das leere zweite Argument, fällt dieser Fall.
- `localStorage`-Wert `gehalten` ist nach einem zweiten Electron-Start im selben Wegwerfprofil noch da.
- Im Modulframe ist `academyDesktop` `undefined`. Im Hauptframe ist die Bridge vorhanden.
- Volle Suite: 291 bestanden, 0 fehlgeschlagen.

GLaDOS hat keine Shell. Der reproduzierbare Weg ist `node --test tests/bulkhead-runtime.test.js` in diesem Worktree. Rick hat ihn ausgeführt. Das ist nicht GLaDOS' eigener Lauf.

## Offen

Die fremde Navigation startet, bevor die Rücksetzung greift. In Electron 45.4.1 hat das fremde Skript den Beacon nicht erreicht, auch ohne CSP. Ein schnelleres Dokument in einer anderen Version ist damit nicht für alle Zeiten ausgeschlossen. `stop()` ist keine brauchbare Abkürzung, es stürzt den Prozess ab.

D-1 bis D-4 sind nicht entschieden. Community-Skripte sind nicht freigegeben. Kein Push, kein Merge, kein Release, keine Installation.
