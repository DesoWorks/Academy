# BULKHEAD – Abschluss

Branch: `feature/classroom-learning-flow`
Worktree: `D:\Desoworks\Workspace\Academy-classroom-learning-flow`
Keine Sicherheitsfreigabe. Kein Push, kein Merge, kein Release, keine Installation. D-1 bis D-4 bleiben offen.

## Ursache

Electron 45.4.1. Mit der produktiven CSP feuert `will-frame-navigate` für https, http und data im Modulframe nicht. `did-start-navigation` feuert, der Inhalt wird mit `ERR_BLOCKED_BY_CSP` abgewiesen, die Frame-Adresse wechselt trotzdem. Ohne CSP feuert der Guard und lehnt die Adresse ab. Die erste Formulierung, das Ereignis fehle immer, war falsch. Nachweis: `BULKHEAD-URSACHE.md`.

`webContents.stop()` in diesem Handler stürzt den Prozess ab und ist nicht enthalten.

## Änderung

Die Allowlist ist nicht nur länger geworden.

- Fremde Frame-Anfragen über http, https, file, ws und wss werden abgebrochen.
- Wechselt ein Unterframe trotzdem auf ein fremdes Scheme, wird die letzte zulässige Moduladresse zurückgesetzt.
- `navigate-to 'self'` steht zusätzlich in der CSP. Sie war nicht der wirksame Abbruch.
- `ACADEMY_CSP_OFF` leert die CSP nur zusammen mit `ACADEMY_BULKHEAD_PROBE=1` und nie im gepackten Build.
- Der Navigationstrace schreibt nur in dieser Probe.
- `allow-same-origin` und die Modulrechte sind unverändert.

## Nachweis von Rick

`node --test tests/bulkhead-runtime.test.js`: 3 bestanden, 0 fehlgeschlagen, nach der engeren IPC-Prüfung erneut. Die volle Suite davor: 291 bestanden, 0 fehlgeschlagen. Die IPC-Zeile wurde danach nur enger, nicht inhaltlich aufgeweicht.

Mit und ohne CSP endet der Modulframe wieder auf `academy://desoworks.fachinformatiker-systemintegration/`. Der Beacon eines fremden Skripts blieb 0. Die eigene Moduladresse mit `?probe=im-frame` wechselt. Ein `localStorage`-Wert übersteht einen zweiten Electron-Start im Wegwerfprofil. Im Modulframe ist `academyDesktop` `undefined`. Das ist die beobachtete Grenze, kein aus dem Frame abgesetzter und abgewiesener IPC-Aufruf.

## Crew

ROBOCOP erteilt keine Sicherheitsfreigabe. Die Grenze wird nicht nur durch eine längere Allowlist gehalten. Restrisiko mittel: kein Laufzeit-IPC aus dem Modulframe, kein gepackter Lauf, die Rücksetzung kommt nach dem Start der Navigation. Bericht: `ROBOCOP-BULKHEAD.md`.

TERMINUS: keine Migration für die vorhandenen hosted-web-Module, keine neuen Rechte, Sandbox unverändert. Die Rücksetzung ist kein Beweis, dass das fremde Dokument nie startet. D-1 bis D-4 bleiben offen. Bericht: `TERMINUS-BULKHEAD.md`.

GLaDOS hat keinen Test ausgeführt. Urteil eingeschränkt. Bericht: `GLADOS-BULKHEAD.md`.

## Offen

- Kein gepackter Lauf. Eine Installation war nicht erlaubt.
- Kein IPC-Aufruf aus dem Modulframe, weil dort keine Bridge liegt.
- Theme, Tastatur und Klickpfade dieser Runde nicht neu abgenommen.
- Die Navigation startet, bevor die Rücksetzung greift. In Electron 45.4.1 hat das fremde Skript nicht ausgeführt. Das ist kein Freifahrtschein für eine andere Version.
- Neustart des fachlichen Lernstands in der installierten Fassung bleibt beim Commander.

Die Vorschau nach diesem Commit nutzt ein neues QA-Profil, damit das laufende Fenster SECURITY GATE und die Identity-Vorschau nicht angefasst werden.
