# BULKHEAD – Hard Lock

Datum: 29.11.2026
Status: keine Sicherheitsfreigabe. Kein Push, kein Merge, kein Release, keine Installation.
Worktree: `D:\Desoworks\Workspace\Academy-classroom-learning-flow`
Branch: `feature/classroom-learning-flow`
Ausgangscode: `cbd468d`
Electron: 45.4.1

## Ursache

Electron 45 feuert `will-frame-navigate` für https, http und data im Modulframe nicht zuverlässig, wenn die produktive CSP zuerst greift. Das Ereignis ist dann nicht abbrechbar. `did-start-navigation` ist laut `electron.d.ts` nicht abbrechbar. `webRequest.onBeforeRequest` bricht die Netzlast ab. Die Frame-Adresse kann trotzdem auf die fremde URL wechseln.

Die Rücksetzung in `cbd468d` hing an `frameUrls.get(routingId)`. Nach 25 Zuweisungen im Abstand von 30 ms vergab Chromium eine neue Routing-ID. Der letzte Spur-Eintrag lautete `previous: ""`, `routingId: 35`, `frameUrl: http://127.0.0.1:<port>/page?n=23`. Die Rücksetzung wurde übersprungen. Fünf Sekunden später standen `iframe.src` und `webFrameMain.url` noch auf `http://127.0.0.1:<port>/page?n=24`. Der Beacon-Zähler blieb 0. Eine synchrone Schleife ohne Pause wurde zurückgesetzt. Das Intervall nicht.

`webContents.stop()` bleibt draußen. Es hat in der früheren Probe den Prozess beendet.

Eine rein präventive `preventDefault`-Sperre für diese Schemes gibt es in Electron 45.4.1 nicht, ohne die CSP zu schwächen. Die CSP bleibt.

## Korrektur

Keine neue Berechtigung. `allow-same-origin` unverändert. D-1 bis D-4 nicht entschieden.

- Das Fenster merkt sich die letzte zulässige Moduladresse, unabhängig von der Routing-ID.
- Eine fremde Unterframe-Navigation setzt diese Adresse zurück, auch wenn der neue Frame keinen Eintrag hat.
- Eine zeitlich begrenzte Nachprüfung wiederholt die Rücksetzung, solange ein direktes Kind noch auf einem fremden Scheme steht. Höchstens sechs Versuche.
- Der vertrauenswürdige Eltern-Setter lehnt fremde `iframe.src`-Zuweisungen ab. Das ist die präventive Sperre für Zuweisungen aus der App. Eine Selbstnavigation des Moduls läuft nicht durch diesen Setter.
- Ein fremdes verschachteltes iframe im Moduldokument wird entfernt. `frame-src 'none'` bleibt.
- `navigate-to 'self'` und die übrigen CSP-Zeilen sind unverändert.

## Laufzeitnachweise

Rick hat die Suite ausgeführt. Das ist nicht GLaDOS' Lauf.

- Vor der Korrektur: Intervall 25 mal 30 ms, Adresse nach 5 s noch fremd, Beacons 0.
- Nach der Korrektur, gleiche Probe: Adresse bei 200 ms, 1 s, 3 s und 5 s die Moduladresse. Beacons 0.
- Selbstnavigation aus dem Modulframe, 25 mal 30 ms: nach 2 s wieder die Moduladresse. Ein `bulkhead-stop` mit leerem `previous` hatte die gemerkte Moduladresse.
- Verschachteltes iframe auf die lokale Testseite: nach 800 ms nicht mehr im Frame-Baum. Beacon 0.
- `node --test tests/bulkhead-runtime.test.js`: 3 bestanden, 0 fehlgeschlagen. Darin mit und ohne CSP, Intervall, Selbstnavigation, Blob, verschachtelter Frame, Neustart von `localStorage`.
- `node --test tests/*.test.js`: 291 bestanden, 0 fehlgeschlagen. Der Electron-Lauf ist enthalten (`Electron-Laufzeit hält die Modulgrenze`, 62250 ms).
- Im Modulframe und in einem `academy://app`-Unterframe war `academyDesktop` `undefined`. Ein privilegierter IPC-Aufruf lässt sich daraus nicht formen, ohne die Bridge in Unterframes einzubauen. Das wurde nicht getan. `fromApp` lehnt Unterframes im Unit-Test ab. Alle Handler in `src/ipc.js` rufen `fromApp` auf.

Die produktive CSP wurde im ungepackten Electron-Lauf gelesen. Der Test verlangte `navigate-to 'self'` und `frame-src 'none'` und ist bestanden. Ein Vergleich mit einer gepackten, nicht installierten Fassung ist nicht ausgeführt. Offen.

## Crew

ROBOCOP hat `ROBOCOP-HARD-LOCK.md` geschrieben und keine Freigabe erteilt. Sein Restrisiko bleibt, weil die Adresskorrektur nachträglich ist und ein gepackter CSP-Vergleich fehlt. Die von ihm vermisste Selbstnavigation und der verschachtelte Frame sind danach von Rick ausgeführt. Seine Zeile 555 in `ipc.js` hat `fromApp` bereits in Zeile 525.

TERMINUS hat `TERMINUS-HARD-LOCK.md` geschrieben. Die Korrektur setzt keine D-Entscheidung voraus. Eine Rücksetzung kann ungespeicherte Eingaben im Modul neu laden. Gespeicherte Lernstände werden nicht gelöscht.

GLaDOS hat den Test nicht ausgeführt. StarNet hat `node --test tests/bulkhead-runtime.test.js` mit `[user-control]` verweigert, weil der Befehl eine native Laufzeit auf dem Desktop startet. Urteil: eingeschränkt. Der Testinhalt ist bei ihr nicht geprüft. Bericht: `GLADOS-HARD-LOCK.md`.

## GLaDOS – Freigabeanfrage

Nicht geändert. Keine pauschale Shell-Freigabe.

GLaDOS hat Reach `trusted-project` und Approval `full`. Der Worktree liegt außerhalb von `D:\Desoworks\Workspace\Academy`. Delegierte Läufe bekommen keine Shell. Die konkrete Verweigerung ist keine fehlende Node-Installation, sondern `[user-control]` für den Electron-Test.

Damit sie den Befehl selbst ausführt, braucht sie eine vom Commander freigegebene Route, die diesen Test im Worktree startet, ohne Bitdefender abzuschalten und ohne ihr den ganzen Rechner zu geben. Bis dahin führt Rick `node --test tests/bulkhead-runtime.test.js` aus und legt das Ergebnis in diesen Bericht.

## Teststation

Keine Anschaffung, keine Änderung.

Für spätere Electron- und Installer-Prüfungen reicht eine eigene Windows-Maschine oder eine Hyper-V-VM mit eigenem Benutzer, eigenem QA-Profil und ohne produktive Lernstände. Die VM braucht die Academy-Abhängigkeiten, Electron und die Möglichkeit, `node --test` sowie eine nicht installierte `electron-builder --win dir`-Fassung zu starten. Bitdefender bleibt an. Ein dauerhafter Debug-Port gehört nicht in diese Umgebung. StarNet-Agenten, die nur per Delegation laufen, können diese Suite heute nicht selbst starten.

## Offen

- Gepackter CSP-Vergleich.
- Direkte Absenderablehnung zur Laufzeit, solange Unterframes keine Bridge haben.
- D-1 bis D-4.
- Bedienprüfung durch den Commander nach dem Schnellfeuer.
- Keine Sicherheitsfreigabe.

## Empfehlung

Keine Veröffentlichung. Die lokale QA-Vorschau kann zur Sichtprüfung dienen. Geschlossene Testversion und Release bleiben beim Commander.
