# Übergabe 29.11.2026 – DesoWorks Academy

Keine Sicherheitsfreigabe. Keine Veröffentlichung. Der Commander hat die Entwicklungsarbeit für heute beendet.

Diese Datei ist die Übergabe für die nächste Sitzung. Sie ändert keinen Quellcode und startet keine Prüfung.

## Stand

- Branch: `feature/classroom-learning-flow`
- Worktree: `D:\Desoworks\Workspace\Academy-classroom-learning-flow`
- Code, unverändert: `69b25779af1690de451d73765cc7e0b1c6a918c5` (`69b2577`)
- Letzter Dokumentationsstand davor: `7dc8a40`
- Electron: 45.4.1
- Produktives Profil: `%APPDATA%\DesoWorks\Academy`
- Produktive Lernstandsdatei vor dem Aufräumen: `academy.sqlite`, 20480 Bytes, 29.11.2026 11:21:41
- Gepackt, nicht installiert: `dist\win-unpacked\DesoWorks Academy.exe`
- Diese Exe auf diesem Windows-Konto nicht erneut starten.

Die Identity-Vorschau (`Academy-identity-lf01`, Profil `D:\Desoworks\01_Kurzzeitgedaechtnis\Crew\Commander\academy-qa`) gehört nicht zu dieser Classroom-Flotte und wird nicht beendet.

## N-1 – Einschränkung der Pakettestumgebung

N-1 ist keine neue Lücke im Schutzcode der Lernfläche. Es ist die Grenze des heutigen Testaufbaus.

Beobachtet und in `BULKHEAD-CLOSURE.md` festgehalten: Die gepackte Exe ignoriert `ACADEMY_DATA_DIR`, sobald `app.isPackaged` wahr ist, und nimmt `app.getPath("appData")\DesoWorks\Academy`. Ein gesetztes `APPDATA` hat dieses Verzeichnis auf diesem Konto nicht umgeleitet. Der eine Probe-Start hat Chromium-Dateien im produktiven Ordner berührt (`Preferences`, `Extension State`, `blob_storage`, `DevToolsActivePort`). `academy.sqlite` und `modules.sqlite` blieben unverändert. Die Exe wurde danach nicht erneut gestartet.

Folge: Auf diesem Entwicklerkonto ist kein sauberer Lauf der gepackten Fassung möglich. Ein weiterer Start hier wäre kein Test, sondern ein erneutes Anfassen des Produktivprofils. Ob der Hook nur für die ungepackte Fassung gewollt ist, ist nicht als Produktentscheidung festgehalten. Daran wird heute nichts geändert.

## N-2 – offener Befund, Ursache nicht geklärt

N-2 ist offen. Die Ursache ist nicht eindeutig.

Was gemessen wurde: Beim Start der gepackten Exe mit dem Schalter `--remote-debugging-port` war ein Debug-Port offen. Danach war Port 9337 wieder zu. Die Datei `DevToolsActivePort` im produktiven Ordner wurde von diesem Lauf geschrieben und anschließend entfernt. `webPreferences.devTools` ist im Code der gepackten App falsch (`src/window.js`, nur ungepackt an).

Was daraus nicht folgt:

- Nicht geklärt ist, ob die Anwendung den Schalter selbst setzt oder nur einen vom Tester übergebenen Chromium-Schalter durchreicht.
- Nicht geklärt ist, ob `devTools: false` diesen Schalter überhaupt ablehnen soll oder ob Chromium ihn unabhängig davon ausführt.
- Die Bindeadresse wurde nicht geprüft. Loopback und eine weitere Bindung sind nicht unterschieden.
- Eine Datei `DevToolsActivePort` ist kein Beweis, dass ohne den Schalter ein Port offen bleibt.

Kein stiller Fix. Keine Electron-Fuse-Änderung. Kein erneuter Start der gepackten Exe auf diesem Konto, auch nicht um die Ursache zu raten.

## Isolierte Paketprüfung – nur vorbereitet

Die Prüfung findet nicht heute und nicht auf diesem Konto statt. Sie braucht eine eigene Windows-Umgebung: ein Windows-Benutzer, der Academy nie gestartet hat, oder eine Hyper-V-VM. Kein Kopieren von `%APPDATA%\DesoWorks\Academy` in diese Umgebung.

Vorgehen, wenn der Commander sie freigibt:

1. Denselben Commit prüfen, nicht einen neueren Stand unterschieben. Paket-Hash, Electron-Version und Profilpfad protokollieren.
2. Die bereits gebaute Fassung `dist\win-unpacked` in die isolierte Umgebung kopieren oder dort aus demselben Commit neu bauen. Nicht installieren. Keinen Release auslösen.
3. Vor dem ersten Start prüfen, dass das Datenverzeichnis der Umgebung leer oder synthetisch ist und nicht das Produktivprofil dieses Kontos ist.
4. Ersten Start ohne `--remote-debugging-port` und ohne Debug-Schalter. Wenn dabei ein Listen-Port oder `DevToolsActivePort` entsteht, sofort stoppen und das als neues Beweisstück für N-2 sichern. Nicht interpretieren.
5. Nur in dieser Umgebung, und nur als zweiten Lauf, den Schalter setzen, wenn die Ursache von N-2 geprüft werden soll. Bindeadresse messen. Danach den Prozess beenden und prüfen, dass kein Port bleibt.
6. Am Paket messen, was hier offen ist: ausgelieferter CSP-Header, Modulgrenze, Selbstnavigation, verschachtelter Frame, wiederholte Fremdnavigation, ausbleibende Skript- und Netztreffer, F12, Bedienbarkeit der Lernfläche.
7. Bitdefender nicht abschalten und keine Ausnahme einrichten.

N-1 wird durch diese Umgebung umgangen, nicht durch eine Codeänderung. Eine Codeänderung am Datenverzeichnis der gepackten App bleibt eine eigene Entscheidung.

## Bereits abgeschlossen – nicht ohne Anlass wiederholen

Anlass heißt: geänderter Code, ein widersprüchlicher Befund oder ein ausdrücklicher Auftrag. Ein neuer Arbeitstag allein ist keiner.

| Prüfung | Stand | Quelle |
|---|---|---|
| Funktionale Sichtprüfung Learning Flow | positiv, Commit `2d554fe` | Commander |
| Abschlussansicht | positiv genug für das Security Gate, Commit `a5561b9` | Commander |
| Bedienung SECURITY GATE | positiv, Commit `e64f7af`, außer Persistenz nach vollständigem Neustart | Commander, für die nächste installierte Version zurückgestellt |
| Suite `node --test tests/*.test.js` | 291 bestanden, 0 fehlgeschlagen, Exit 0, 63260 ms | `BULKHEAD-CLOSURE.md`, Code `69b2577` |
| Ungepackte Modulgrenze nach `69b2577` | Fremdadresse, Selbstnavigation und verschachtelter Frame zurückgesetzt | `BULKHEAD-HARD-LOCK.md` |
| Schutzdateien im Archiv | bytegleich zum Worktree | `BULKHEAD-CLOSURE.md` |
| IPC-Harness | `data:`-Absender abgelehnt, `about:blank` ohne Bridge, erlaubter Aufruf nur in ungepackter Temp-Instanz | `BULKHEAD-CLOSURE.md` |
| Produktive Lernstände während der Paketprobe | `academy.sqlite` unverändert | `BULKHEAD-CLOSURE.md` |

Nicht bestanden und nicht als bestanden führen: gepackte Laufzeit von CSP, Grenze, Netz, F12 und Bedienung. GLaDOS hat die Suite nicht selbst ausgeführt. StarNet hat ihren Befehl mit `[user-control]` verweigert. Das ist in `GLADOS-FREIGABE.md` beschrieben und bleibt unverändert.

## Offen, nicht anfassen ohne Auftrag

- N-2, Ursache.
- D-1 bis D-4. Vorlage: `TERMINUS-CLOSURE.md`, `ENTSCHEIDUNG.md`. `allow-same-origin` nicht ändern.
- Wiedereinstieg bei 100 Prozent Bearbeitung. Nur beschrieben in `WIEDEREINSTIEG-ANFORDERUNG.md`. Volle Bearbeitung ist kein Bestehen.
- Persistenz nach vollständigem Neustart der nächsten installierten Version. Der Commander prüft das selbst.
- Community-Skripte bleiben ausgeschlossen.
- Kein Push, kein Merge, kein Release, keine Installation.

## Prozesse

Beendet am 29.11.2026, nur die Classroom-QA der Crew. Die Profile wurden nicht gelöscht.

- Security Gate, Profil `Academy-CLASSROOM-SECURITY-GATE`, einschließlich `scripts\classroom-security-gate-preview.js`. Der Prozessbaum ist beendet.
- Bulkhead, Profil `Academy-CLASSROOM-BULKHEAD`. Electron-Hauptprozess 14380 und seine Kinder sind beendet.
- Hard Lock, Profil `Academy-CLASSROOM-HARD-LOCK`. Electron-Hauptprozess 23544 und seine Kinder sind beendet.
- Closure-Vorschau, Profil `Academy-CLASSROOM-BULKHEAD-CLOSURE`. Electron-Hauptprozess 34060 und seine Kinder sind beendet.

Nachkontrolle: keine Prozesszeile mehr mit diesen Profilen oder den Classroom-Vorschauskripten. Die Identity-Vorschau läuft weiter, Hauptprozess 32844, Worktree `Academy-identity-lf01`.

Produktives Profil danach: `academy.sqlite` 20480 Bytes, 29.11.2026 11:21:41. `modules.sqlite` 73728 Bytes, 25.11.2026 20:10:45. Keine Datei `DevToolsActivePort`. Kein lauschender TCP-Port auf 9222, 9229, 9333, 9337, 5858, 9230 oder 9223.

Keine neuen Tests. Kein Push, kein Merge, kein Release, keine Installation.
