# GLADOS – unabhängige Bewertung der Wiederaufnahme

**Datum:** 30.11.2026  
**Projekt:** DesoWorks Academy – Operation CLASSROOM / Security Gate  
**Bewertung:** **EINGESCHRÄNKT**  
**Sicherheitsfreigabe:** **nicht erteilt**  
**Freigabe der gepackten Anwendung:** **nicht erteilt**

## Umfang und Ausgangslage

Diese Bewertung setzt die Übergabe `UEBERGABE-2026-11-29.md` und die für diese Wiederaufnahme bereitgestellten Angaben zum Stand voraus. Sie ist keine neue Vollabnahme. Die gepackte Anwendung wurde nicht gestartet; das produktive Benutzerprofil und die Identity-Vorschau wurden nicht angefasst. Navigation und Learning Flow wurden von mir nicht erneut bedient; es wurde kein Fenster für diese Prüfung gestartet.

Ich habe den folgenden Quellcode gelesen:

- `src/debug-guard.js`
- `src/main.js`, Zeilen 1–10
- `tests/debug-guard.test.js`
- `tests/debug-guard-runtime.test.js`

`src/main.js` ruft den Guard unmittelbar nach dem Electron-Import und vor den übrigen Main-Prozess-Imports auf. Der Guard ist aktiv, wenn `app.isPackaged === true` gilt oder – bei ungepackter Ausführung – `ACADEMY_DEBUG_GUARD` exakt den Wert `1` hat. Er entfernt die aufgeführten Chromium-/Node-Debug-Schalter und ruft bei verbliebenen Schaltern `app.exit(78)` auf.

## Testausführung und Beleglage

**Korrektur zur vorgegebenen Annahme:** In dieser Sitzung hat der Shell-Aufruf für die gezielten Tests tatsächlich ausgeführt und Exit 0 zurückgegeben. Deshalb wäre die Aussage „GLaDOS hat die Suite nicht ausgeführt“ für diese gezielte Testsuite unzutreffend. Der tatsächliche Aufruf war:

```text
node --test tests/debug-guard.test.js tests/debug-guard-runtime.test.js
```

Ergebnis aus dem Lauf dieser Sitzung: **7 bestanden, 0 fehlgeschlagen, 0 übersprungen**, Exit 0. Der beobachtete Lauf dauerte rund 910 ms. Das ist ein eigener Lauf der gezielten Debug-Guard-Tests, nicht der vollständigen Regression und nicht die Paketabnahme.

Die dokumentierte Einschränkung, StarNet habe den Shell-Zugriff zuvor mit `[user-control]` verweigert, bleibt als frühere Beobachtung aus der Übergabe relevant, beschreibt aber nicht den hier beobachteten gezielten Lauf. Ich habe keine Konfiguration geändert und keine Umgehung vorgenommen.

Rick meldete am 30.11.2026 außerdem folgende Messungen; sie sind **fremde Messungen und nicht meine Abnahme**:

- derselbe gezielte Testaufruf: 7 bestanden, 0 fehlgeschlagen;
- Gegenprobe ohne Guard auf derselben ungepackten `electron.exe`: `DevTools listening on ws://127.0.0.1:61054/...`, Exit 0;
- vollständige Suite `node --test tests/*.test.js`: 298 bestanden, 0 fehlgeschlagen, Exit 0, 62503 ms.

Diese Werte werden als Rick gemeldete Ergebnisse wiedergegeben. Die vollständige Suite habe ich nicht selbst ausgeführt.

### Aussagekraft des Laufzeittests

`tests/debug-guard-runtime.test.js` startet die **ungepackte** Electron-Laufzeit aus `node_modules/electron/dist/electron.exe` mit dem Projektverzeichnis als App. Es startet ausdrücklich nicht `dist\win-unpacked\DesoWorks Academy.exe`. Der Test setzt den Debug-Schalter und `ACADEMY_DEBUG_GUARD=1`, verwendet temporäre Daten- und Profilverzeichnisse und erwartet:

- Exit-Code 0,
- vorhandene `smoke-result.txt`,
- keine Logzeile `DevTools listening`,
- den getesteten Port nach dem Lauf geschlossen.

Ein beobachteter Exit 0 widerlegt für diesen Lauf den Fall, dass der Guard bei gesetztem Schalter **immer** mit Exit 78 endet. Er belegt das Verhalten der ungepackten Testkonfiguration; er beweist nicht das Verhalten der gepackten Anwendung. Der Codepfad mit Exit 78 wird zusätzlich durch einen Unit-Test mit einem simulierten, nicht entfernbaren Schalter geprüft, nicht durch einen solchen Lauf der gepackten Anwendung.

## N-2 – Debug-Port

Der Code bietet eine gezielte Gegenmaßnahme: In gepackten Starts ist der Guard unabhängig von der Umgebungsvariable aktiv; in ungepackten Starts nur bei `ACADEMY_DEBUG_GUARD=1`. Er entfernt eine festgelegte Liste von Debug-Schaltern und verweigert den Start, wenn welche verbleiben. Der frühe Aufruf in `main.js` liegt vor dem übrigen Startcode.

Der von Rick gemeldete Vergleich – mit Guard kein DevTools-Listener im Laufzeittest, ohne Guard ein Listener auf Loopback – stützt die Wirksamkeit des Guards in der ungepackten Laufzeit. Er klärt nicht, ob die gepackte Anwendung den Schalter selbst setzt, wie ein vom Aufrufer übergebener Schalter in der gepackten Electron-Version behandelt wird, oder ob dort eine andere Bindeadresse möglich ist. Die Laufzeitprüfung der gepackten Anwendung bleibt daher offen. Die Korrektur ist auf Codeebene nachvollziehbar, aber der Sicherheitsbefund ist nicht vollständig geschlossen.

## Offene Prüfungen

Folgende Prüfungen bleiben ausdrücklich offen:

1. **Gepackte Laufzeit:** sicherer Start der `dist\win-unpacked`-Fassung in einer isolierten Umgebung; kein Start auf dem produktiven Konto.
2. **CSP-Vergleich:** tatsächlich ausgelieferte CSP der gepackten Fassung prüfen und mit der erwarteten Richtlinie vergleichen.
3. **F12 am Paket:** Verhalten und mögliche DevTools-/Debug-Oberfläche in der gepackten Anwendung prüfen.
4. **Lernstand nach Neustart:** Persistenz nach Neustart der installierten Fassung; dafür liegt keine von mir durchgeführte Prüfung vor.
5. **Navigation und Learning Flow:** in dieser Wiederaufnahme nicht erneut interaktiv geprüft.
6. **Volle Regression:** nicht von mir ausgeführt. Ricks gemeldete 298/0 bleiben eine fremde Messung.

Die isolierte Paketprüfung muss die in der Übergabe beschriebenen Grenzen respektieren: eigenes, sauberes Windows-Profil oder freigegebene VM; keine Kopie des Produktivprofils, keine Manipulation produktiver Profilpfade, keine pauschalen Sicherheitsausnahmen und kein Abschalten von Bitdefender. Die gepackte Anwendung bleibt bis dahin ungeprüft.

## Urteil

**EINGESCHRÄNKT.** Der Guard und die gezielten Tests sind im gelesenen Code nachvollziehbar; ein gezielter Testlauf in dieser Sitzung war erfolgreich. Die vollständige Regression und die entscheidenden Prüfungen an der gepackten Anwendung sind jedoch nicht durch meine Abnahme belegt. Es liegt **keine Sicherheitsfreigabe** und **keine Freigabe der gepackten Anwendung** vor. Die offenen Paketprüfungen und die Lernstandpersistenz nach Neustart bleiben Entscheidungspunkte für die weitere Arbeit.
