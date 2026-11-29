# GLaDOS – Freigabeanforderung für die blockierte Testausführung

**Projekt:** DesoWorks Academy  
**Worktree:** `D:\Desoworks\Workspace\Academy-classroom-learning-flow`  
**Prüfbereich:** Operation BULKHEAD / IPC- und Laufzeitprüfung  
**Status:** Testinhalt **nicht von GLaDOS geprüft**; Ausführung durch GLaDOS blockiert

## Betroffener Befehl

```text
node --test tests/bulkhead-runtime.test.js
```

## Werkzeug und fehlende Berechtigung

- **Werkzeug:** `shell.exec` im oben genannten Worktree.
- **Fehlende Berechtigung:** StarNet verweigert diesem Task-Prozess die Ausführung, weil der Befehl laut Sperrmeldung eine GUI-/native Laufzeit auf dem interaktiven Desktop startet. Die Verweigerung stammt von StarNet (`[user-control]`), nicht von einem fehlenden Node.js.
- **Beobachtete Sperre:** `ERROR: tool shell.exec failed: refused [user-control]: this command launches a GUI/native runtime on the user's interactive desktop. StarNet task processes preserve the user's control of their computer; use browser.test_* for local UI/game verification.`

Die Voraussetzung ist unverändert. GLaDOS hat den Befehl deshalb **nicht erneut ausgeführt**, keinen Electron-Prozess gestartet und keinen Testlauf durchgeführt.

## Sicherheitswirkung einer Freigabe

Eine pauschale Freigabe von `shell.exec` würde nicht nur diesen Test erlauben. Sie könnte weiteren Shell-Befehlen in diesem Kontext den Zugriff auf ausführbare Programme, lokale Dateien und Prozesse ermöglichen und gegebenenfalls native Fenster oder andere interaktive Auswirkungen auslösen. Der konkrete Befehl ist zwar auf eine einzelne Node-Testdatei gerichtet; seine Ausführung kann aber durch Testcode importierte Projektmodule ausführen. Ohne Prüfung des Testinhalts und seiner Abhängigkeiten kann GLaDOS dessen Nebenwirkungen nicht bestätigen.

Eine Freigabe darf daher nicht als allgemeine Shell- oder GUI-Berechtigung verstanden werden. Insbesondere sind keine StarNet-Konfigurationsänderung, keine Bitdefender-Ausnahme und keine Ausweitung auf andere Academy-Instanzen angefordert.

## Eng begrenzte Alternative

Bevorzugt wird ein kontrollierter, nicht-interaktiver Testweg, der ausschließlich diese Suite und deren notwendige lokale Abhängigkeiten ausführt, ohne ein Fenster auf dem interaktiven Desktop zu starten. Mögliche Begrenzung für eine solche Ausführung:

1. Berechtigung auf den exakten Befehl `node --test tests/bulkhead-runtime.test.js` im festgelegten Worktree beschränken.
2. Ausführung in einem isolierten, nicht-interaktiven Testprozess ohne Zugriff auf produktive Lernstände, externe Netzwerkziele oder andere Academy-Instanzen.
3. Keine allgemeinen Shell-Kommandos, Prozesssteuerung, Installations- oder Veröffentlichungsrechte mitfreigeben.
4. Ergebnisprotokoll und Prozessende als Nachweis erfassen.

Falls StarNet diese gezielte Begrenzung nicht anbietet, kann eine berechtigte Person die Suite in einer separaten isolierten Testumgebung ausführen und das vollständige Protokoll zur unabhängigen Auswertung bereitstellen. Das wäre ein fremder Lauf und darf nicht als von GLaDOS ausgeführter oder bestätigter Test ausgewiesen werden. `browser.test_*` ist für lokale UI-Prüfungen vorgesehen, ersetzt aber nicht automatisch den Nachweis dieser Node-Testdatei.

## Prüfstatus und erforderliche Freigabe

**Testinhalt:** nicht von GLaDOS geprüft.  
**Testausführung durch GLaDOS:** nicht erfolgt.  
**Ergebnis:** offen; weder bestanden noch fehlgeschlagen.

Erforderlich wäre eine eng begrenzte, vom zuständigen Berechtigungsverantwortlichen ausdrücklich bestätigte Ausführungsmöglichkeit gemäß obiger Alternative. Bis dahin bleibt dieser Nachweis offen. Eine zuvor von Rick berichtete Suite-Ausführung (291 bestanden, 0 fehlgeschlagen) ist ein separater Lauf und wird hier nicht als GLaDOS-Prüfergebnis übernommen.
