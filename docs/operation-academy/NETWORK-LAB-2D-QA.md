# Unabhängiger QA-Bericht – Operation Network Lab 2D

**Projekt:** DesoWorks Academy / IT-Ausbildung  
**Prüfgegenstand:** `prototypes/network-lab-2d`  
**Prüfdatum:** 2026-11-23  
**Urteil:** **EINGESCHRÄNKT FREIGEGEBEN** – als lokaler, spielbarer Prototyp. Keine Produktionsfreigabe.

## Prüfumfang und Grenzen

Geprüft wurden Quellcode und bereitgestelltes Spielprotokoll sowie die Screenshots `01-auftrag.png`, `02-befund.png`, `03-erfolg.png`, `04-dunkel.png` und `06-schmal.png` aus `docs/operation-academy/network-lab-2d/`. Das Protokoll und die Aufnahmen stammen laut Übergabe von Ricks lokaler Chrome-Durchführung am 2026-11-23; sie sind Fremdnachweise, nicht meine eigene Ausführung.

**Ich habe keine Shell und keinen eigenen Fensterklick.** Ich habe daher weder Tests ausgeführt noch den Prototyp selbst bedient. Das beobachtete Ablaufverhalten stützt sich auf das vorgelegte Protokoll und die sichtbaren Bildnachweise; Codeaussagen stützen sich auf die gelesenen Dateien. Aussagen über tatsächliche Bedienbarkeit sind entsprechend eingeschränkt.

## Befunde nach Abnahmekriterium

| Kriterium | Urteil | Nachweis und Einschränkung |
|---|---|---|
| Auftrag bis Erfolg | **Belegt durch Protokoll/Bild** | `spielprotokoll.json` enthält Start, Einstellungen, Befund, Kabelaufnahme, Fehlversuch, Stecken und erfolgreichen Verbindungstest. `03-erfolg.png` zeigt „Dienst erreichbar“, „Fehler behoben“ und Rückblick mit Ursache, Befunden und Lösung. Kein eigener Durchlauf durch mich. |
| Ursache anfangs nicht in der Zeichnung | **Code und Startnachweis stimmig** | `szene.starten()` beginnt mit `gesehen:false`, `kabel:"schein"`; `zeichnung()` zeigt vor Untersuchung keine Lücke und LEDs als „nicht geprüft“. `szene.test.js` prüft das ebenfalls. `01-auftrag.png` zeigt keine sichtbare Unterbrechung; die Meldung sagt ausdrücklich, dass die Zeichnung die Ursache nicht nennt. |
| Falscher Port löscht keinen Fortschritt | **Code und Protokoll stimmig** | `stecke()` belässt bei falschem Port `kabel:"hand"`, protokolliert den Versuch und gibt eine Erklärung. Der Unit-Test prüft unveränderte Befunde; das Spielprotokoll enthält den Fehlversuch an Port 14 und danach den erfolgreichen Weg. |
| Tastaturbedienung im Code | **Vorhanden, Bedienbarkeit nicht unabhängig geprüft** | `index.html` beschreibt Enter und Pfeiltasten; Geräte sind Buttons. `app.js` behandelt Pfeiltasten, fokussiert das gewählte Gerät und lässt die Hotspots per Button aktivieren. Protokollschritt „pfeil“ zeigt einen späteren Zustand, beweist aber nicht sicher, dass Tastaturbedienung tatsächlich ausgelöst wurde. Ein gezielter Tastaturtest fehlt als belastbarer Fremdnachweis. |
| Hell/Dunkel/Kontrast | **Auswahl vorhanden; Nachweis unvollständig** | HTML bietet alle drei Werte, `app.js` setzt `data-academy-theme`. Screenshots belegen Hell und eine dunkle Darstellung. Die Datei `05-kontrast.png` existiert zwar im Nachweisordner, war aber nicht Teil des vorgegebenen Screenshot-Prüfumfangs; Kontrastdarstellung ist daher hier nicht visuell abgenommen. `04-dunkel.png` zeigt im Dropdown weiterhin „Hell“ trotz dunkler Palette – mögliche Inkonsistenz zwischen Themezustand und Auswahl. Ursache/Entstehung lässt sich aus dem Screenshot allein nicht bestimmen. |
| Schmales Fenster blockiert den Übergang nicht | **Layout plausibel, Ablauf nicht belegt** | `lab.css` wechselt unter 860 px auf eine Spalte. `06-schmal.png` (780×900) zeigt Szene und Bedienfeld gestapelt sowie erreichbare Auftragsaktionen. Es ist ein Startzustand; ein kompletter Reparaturablauf bei schmaler Breite ist weder im Bild noch im Protokoll ausgewiesen. |
| Grafische Szene und Rückmeldung | **Sichtbar belegt** | Die Aufnahmen zeigen eine zusammenhängende SVG-Werkstatt mit PC, Dose, Kabel, Switch/Ports und Server sowie kontextbezogenes Bedienfeld und verständliche Meldungen. Der Befund zeigt Linkstatus und den aktiven Vergleichsplatz; der Erfolg zeigt den Rückblick. |
| Keine echten Netzwerkzugriffe | **Quelltextprüfung stimmig, kein dynamischer Sicherheitstest** | `app.js` verlangt den Diagnosekern mit `simulation:true` und `netzwerkzugriff:false`; die Szenenlogik arbeitet mit Zustandsdaten. Der Unit-Test sucht in den Prototypdateien nach bestimmten Zugriffsmustern. Daraus folgt keine vollständige dynamische Isolations- oder Sicherheitsprüfung. |

## Technische Beobachtungen

- `szene.js` verwendet die bestehende Diagnosekern-API für Beobachtungen und Hilfen; nur der physische Fall ist in der Szene freigeschaltet.
- Die Fehlhandlung ist nicht strafend: Bei falschem Port bleibt das Kabel in der Hand; Untersuchung und Befunde bleiben erhalten.
- Der Abschluss setzt voraus, dass der Linkbefund gesehen, das Kabel an D-12 gesteckt und der simulierte Verbindungstest erfolgreich war (`gewonnen()`).
- Die CSS-Regel für schmale Breiten stapelt das Bedienfeld unter die Bühne. Das Bild belegt Darstellung, nicht die Bedienbarkeit jedes späteren Schritts in dieser Breite.

## Einschränkungen / offene Nachweise

1. Kein unabhängiger GUI-Durchlauf durch GLaDOS: keine Shell und kein eigener Fensterklick.
2. Kein unabhängiger Tastatur-Ende-zu-Ende-Test; die Codepfade sind vorhanden, das Protokoll belegt keine eindeutige Tastatureingabe.
3. Kein vollständiger Ablauf im schmalen Fenster nachgewiesen.
4. Kontrasttheme nicht im angeforderten visuellen Prüfsatz enthalten; der Screenshot zum dunklen Theme zeigt eine abweichende Auswahlbeschriftung.
5. Unit-Tests wurden nicht ausgeführt. Ihre Existenz und Assertions wurden im Quelltext gelesen; grüne Testergebnisse werden nicht behauptet.
6. Keine Git-Informationen oder Commit-ID im vorgelegten Nachweisumfang; konkrete geprüfte Version ist daher nicht feststellbar.

## Schlussurteil

**EINGESCHRÄNKT FREIGEGEBEN** für die lokale Prototyp-Erprobung. Der vorgelegte Fremddurchlauf und die Screenshots belegen den zentralen Reparaturpfad einschließlich eines falschen Portversuchs und erfolgreichem Rückblick; der Quellcode stützt die geforderten Zustandsregeln. Die Abnahme bleibt eingeschränkt, weil ich den Ablauf nicht selbst klicken konnte und Tastatur-, Kontrast- sowie vollständige Schmalfensterprüfung nicht ausreichend belegt sind. Vor einer weitergehenden Freigabe sollten diese Punkte durch einen reproduzierbaren GUI-Test mit Protokoll und passenden Aufnahmen nachgewiesen werden.

**Keine Produktänderung vorgenommen. Kein Release, Push, Merge oder Deployment.**