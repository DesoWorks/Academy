# BULKHEAD – Abdeckung der Laufzeittests (GLaDOS)

**Prüfart:** statische Abdeckungsanalyse. **Kein Testlauf durch GLaDOS.**

## Gelesene Nachweise und Grenzen

- `tests/bulkhead-runtime.test.js`
- `src/window.js`
- `docs/operation-academy/classroom/security-gate/BULKHEAD-URSACHE.md`

Ricks Suite-Ergebnis **291 bestanden / 0 fehlgeschlagen** ist sein protokollierter Lauf und wird hier ausdrücklich nicht als eigener Lauf gewertet. Der von Rick angegebene reproduzierbare Einzelbefehl lautet `node --test tests/bulkhead-runtime.test.js`.

## Was der Test tatsächlich prüft

1. **Reine Hilfsfunktion:** Der Test importiert `subframeLeftAcademy` aus `src/window.js` und prüft, dass https-, data- und http-Adressen in Unterframes als außerhalb der Grenze erkannt werden. `about:blank`, eine academy-Moduladresse und eine https-Hauptframeadresse werden als nicht zu blockierende Fälle geprüft. Das prüft die Funktion direkt, nicht den Electron-Eventpfad.
2. **Electron-Navigation, mit und ohne CSP:** Der Test startet über `scripts/bulkhead-nav-probe.js` echte Electron-Prozesse. Für beide Varianten verlangt er Exitcode 0, null Beacons und nach dem Navigationsversuch eine academy-Adresse für die Fälle `https-child`, `data-child`, `https-parent-src`, `data-parent-src`, `redirect-child`, `data-script-child`, `http-page-parent`, `app-host-child` und `foreign-host-child`. Er prüft außerdem, dass `same-host-child` auf dem eigenen Modulhost mit Probe-Query bleibt beziehungsweise navigiert und dass `https-main` auf `academy://app/` bleibt.
3. **IPC-Sperre im Unterframe:** Im selben Probebericht darf `ipc.childCall` nicht erfolgreich sein. Dies ist ein Laufzeit-Negativassert für den aufgerufenen `status`-IPC-Pfad. Es ist keine vollständige Prüfung sämtlicher privilegierter IPC-Kanäle oder ihrer Berechtigungsvarianten.
4. **Persistenz über Neustart:** Zwei nacheinander gestartete Electron-Prozesse verwenden dasselbe temporäre Profil-/Datenverzeichnis. Der erste Smoke-Lauf muss `gehalten` schreiben, der zweite muss denselben Text nach Neustart auslesen.

Die Ursachenanalyse berichtet zusätzlich, dass die Probe tatsächliche Frame-Adressen (`webFrameMain.url`) und nicht nur gesetzte `iframe.src`-Werte erfasst und die Ereignisse instrumentiert. Das ist ein Bericht über die Probe; der Test selbst assertiert die resultierenden Adressen und Beacon-Zahl, nicht die vollständige Ereignisfolge.

## Was offen bleibt

- **Event-Abfolge und Abbruchzeitpunkt:** Die Testasserts beweisen den Endzustand und fehlenden Beacon. Sie verifizieren nicht direkt, welches Electron-Ereignis ausgelöst wurde, ob `will-frame-navigate`/`will-redirect` ausblieben oder `did-start-navigation` die Rücksetzung auslöste. Das muss anhand des Probe-Logs beziehungsweise separater Instrumentierung geprüft werden.
- **Vollständige Navigationsmatrix:** Die Namen der Fälle decken konkrete Szenarien ab, keine erschöpfende Matrix aller Schemes, Methoden und Ursprünge. `file:`, `ws:`, `wss:`, `javascript:`, `about:`, zusätzliche Redirect-Ketten, wiederholte/verschachtelte Frames und alternative programmatische Navigationsaufrufe sind nicht als eigene explizite Assertions sichtbar.
- **Programmatische Navigation:** Die Tests prüfen gesetzte Frame-Quellen und die im Probe implementierten Fälle. Sie belegen nicht allgemein jeden Weg über `webContents.loadURL`, `webFrame.executeJavaScript`, History-APIs oder andere Aufrufer.
- **Berechtigungs-/IPC-Abdeckung:** Geprüft ist die Ablehnung eines konkreten child-Frame-Aufrufs. Vollständige Kanalabdeckung, gültige Hauptframe-Aufrufe, Rollen-/Berechtigungsgrenzen, manipulierte Absender und weitere privilegierte Operationen bleiben offen.
- **Konfiguration und Profile:** Die Persistenzprüfung bestätigt einen einfachen localStorage-Wert über zwei Appstarts im temporären Verzeichnis. Sie prüft weder alle Lernstandsarten noch Migration, beschädigte Daten, konkurrierende Profile oder die produktive Academy-Instanz. Produktive Lernstände werden damit nicht geprüft.
- **Plattform-/Paketabdeckung:** Der Bericht nennt Electron 45.4.1. Die Tests belegen nicht automatisch Verhalten in gepackten Builds, anderen Electron-Versionen, auf anderen Windows-Konfigurationen oder mit weiteren Schutzprodukten.
- **Nicht Teil der Suite:** Theme, Tastatur- und Klickpfade sind laut Lead-Kontext nicht enthalten. Auch visuelle Bedienbarkeit und manuelle Modulabläufe werden durch diese Tests nicht erneut abgenommen.
- **Regression und Sicherheitsgrenzen:** Die Suite prüft ausgewählte Fremdhosts und den Academy-Host. Sie beweist keine universelle Abwehr aller unerlaubten externen Adressen oder aller künftigen Electron-Navigationsänderungen.

## QA-Einschätzung

**EINGESCHRÄNKT geprüft – statische Abdeckungsanalyse; Laufzeit nicht von GLaDOS ausgeführt.** Die vorhandenen Assertions liefern sinnvolle Laufzeitchecks für die genannten Frame-Navigationsfälle, CSP an/aus, einen IPC-Negativfall und eine localStorage-Neustartprobe. Sie sind kein vollständiger Sicherheitsnachweis. Maßgebliche Lücke: Der Test prüft den beobachteten Endzustand, nicht selbst die Ereignisursache oder vollständige Ereignisabdeckung. Ricks 291/0 bleibt als fremder Lauf ausgewiesen.
