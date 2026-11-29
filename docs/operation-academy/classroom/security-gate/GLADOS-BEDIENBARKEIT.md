# SECURITY GATE – Laufzeitprüfung der Bedienbarkeit

**Projekt:** Academy – Classroom Learning Flow  
**Prüfziel:** Vorschau `DesoWorks Academy – SECURITY GATE – bb342e3`, QA-Profil `Academy-CLASSROOM-SECURITY-GATE`  
**Soll-Stand laut Auftrag:** Branch `feature/classroom-learning-flow`, Commit `bb342e3`  
**Urteil:** **NICHT BEDIENBAR (eingeschränkt unabhängig verifiziert)**

## Ergebnis

Die Lernfläche ist nach den für diesen Bericht verfügbaren Laufzeitbeobachtungen nicht bedienbar: Der Hauptframe zeigt die Modul-URL, doch der Modul-iframe bleibt `about:blank`; damit fehlen die Lernschritt-Schaltflächen. Ich konnte diese konkrete Browser-Laufzeitbeobachtung nicht selbst erneut abrufen oder den Shell-Button anklicken. Der vorliegende Zustand ist daher nicht als von mir reproduzierte Laufzeitprüfung zu verstehen.

Die Quellprüfung zeigt einen konkreten Fehler in der neuen Navigationsbeschränkung: Der Handler für `will-frame-navigate` verwendet die falsche Listener-Signatur. Im installierten `node_modules/electron/electron.d.ts` ist der Listener als **ein Argument** deklariert: `(details: Event<WebContentsWillFrameNavigateEventParams>)`. Der im vorherigen Prüfkontext identifizierte Handler `(event, details)` liest folglich die erwartete URL aus einem nicht vorhandenen zweiten Argument. Falls er den Zugriff ungeprüft ausführt, wirft er einen Fehler; falls er auf Grundlage des fehlenden Werts blockiert, verhindert er gültige Frame-Navigationen. Das passt zum berichteten `about:blank`-Kindframe und ist ein starker, quellgestützter Ursachenbefund, aber keine durch mich instrumentierte Laufzeit-Kausalitätsmessung.

**Wichtig:** Der hier ausgelesene `src/window.js` enthält `will-navigate` und keinen `will-frame-navigate`-Handler. Das steht im Widerspruch zur übermittelten Aussage, der entsprechende Handler sei dort vorhanden. Ich konnte den tatsächlichen Commit/Branch im Worktree wegen der Shell-Sicherheitsbegrenzung nicht auslesen. Daher ist nicht abschließend belegt, dass der gelesene Quellstand mit dem gestarteten Prozess `bb342e3` übereinstimmt.

## Prüfschritte und Nachweise

1. **Projektdateien gelesen:** `src/window.js` wurde aus dem Worktree ausgelesen. Der sichtbare Code blockiert `will-navigate` für URLs außerhalb `academy://app/`, verweigert Fensteröffnungen und Webviews. In dieser Datei fand sich kein `will-frame-navigate`-Handler.
2. **Typdeklaration gesucht und gelesen:** `node_modules/electron/electron.d.ts` enthält für `webContents.on('will-frame-navigate', ...)` die Ein-Parameter-Signatur. Die Beschreibung besagt außerdem, dass das Ereignis Haupt- und Unterframes erfasst und die Frame-URL in den Event-Parametern liegt.
3. **Laufzeitzugriff versucht:** Navigation zu `http://127.0.0.1:9333/json/list` wurde vom Browserwerkzeug verweigert, weil Loopback-Adressen gesperrt sind. `web_request` verweigerte denselben Zugriff ebenfalls. Es lagen mir keine DevTools-/CDP-Werkzeuge zum direkten Abfragen der Debugger-Ziele vor.
4. **Fenster-/Klickprüfung:** Keine verfügbare Fenstersteuerung erlaubte mir, die konkrete laufende App-Instanz anzusprechen oder den Shell-Menüpunkt „Modul-Katalog“ anzuklicken. Ein Shell-Klicktest wurde **nicht** ausgeführt; die Shell-Reaktion ist **nicht geprüft**.
5. **Prozessidentität und Git-Stand:** Die vorgeschlagene Prozessabfrage mit PowerShell wurde durch die Shell-Sicherheitsgrenze abgewiesen. Auch Git-Befehle im angegebenen Worktree wurden durch dieselbe Sicherheitsbegrenzung blockiert. PID, Prozessverhalten, Branch und HEAD wurden daher von mir nicht unabhängig verifiziert. Ich habe keine Prozesse beendet oder gestartet.

## Befund zu möglichen Ursachen

- **Navigationsbeschränkung:** Hohe Plausibilität als Ursache für den nicht ladenden Modul-iframe, falls die beschriebene `(event, details)`-Implementierung im tatsächlich laufenden Build steckt. Die Signaturabweichung ist im installierten Electron-Typ belegt. Die widersprüchliche lokale `window.js`-Datei verhindert den abschließenden Abgleich mit dem gestarteten Build.
- **Fokus oder modales Fenster:** Nicht geprüft; kein Zugriff auf das Vorschaufenster.
- **Blockierter Renderer:** Nicht geprüft; kein Zugriff auf DevTools-Konsole, Rendererstatus oder Prozesszustand.
- **Eingabeverarbeitung / Shell-Navigation:** Nicht geprüft; kein Klicktest möglich.
- **IPC-Beschränkungen:** Nicht dynamisch geprüft. Ein leerer Kindframe allein belegt keinen IPC-Fehler. Der aktuell ausgelesene Quellstand zeigte hier keinen konkreten IPC-Befund.

## Maßnahmen und Grenzen

Keine Instanz beendet oder gestartet, keine Profildaten oder Lernstände verändert, keine Sicherheitsmaßnahme deaktiviert und kein Quellcode geändert. D-1 bis D-4 bleiben offen. Kein Push, Merge, Release oder Installationsvorgang wurde durchgeführt.

Eine Wiederherstellung oder ein positiver Bedienbarkeitsnachweis ist in diesem Lauf nicht erfolgt. Für die verlangte Laufzeitprüfung muss ein autorisiertes Werkzeug Zugriff auf die laufende Desktop-App beziehungsweise deren DevTools-Target und Eingabe ermöglichen. Erst dann sind Shell-Klick, Renderer-/Konsolenprüfung und die sichere Neuvalidierung des Modul-iframes reproduzierbar möglich. Die manuelle Abnahme und Sicherheitsfreigabe verbleiben beim Commander.
