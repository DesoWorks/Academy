# Network Lab 2D – Abschluss

**Datum:** 2026-11-23  
**Branch:** `feature/operation-network-lab-2d`  
**Basis:** `838e3d3` auf `feature/operation-labor-experience`  
**Freigabe:** lokale Entwicklung. Kein Push, kein Merge, kein Release.

## Was spielbar ist

Isolierter Prototyp, nicht in der Lernnavigation:

`D:\Desoworks\Workspace\Academy\prototypes\network-lab-2d\index.html`

Im Browser öffnen. Oben rechts Hell, Dunkel oder Kontrast. Die Szene zeigt Mira-01, das Patchkabel, Dose D-12, den Switch SW-EG und den Dienst Auftragskarte. Vor der Prüfung sitzt jedes Kabel scheinbar. Die Zeichnung nennt die Ursache nicht.

Ablauf, hier durchgeklickt:

1. Auftrag: Mira erreicht den Dienst nicht.
2. Einstellungen lesen nennt die passende Adresse, nicht den Stecker.
3. Link an der Dose zeigt erst danach: kein Link, Stecker sitzt nicht ganz.
4. Der Switch nennt nur Port 12 ohne Link und Port 14 mit Link. Er sagt nicht, dass ein Stecker lose ist.
5. Kabelende aufnehmen, an Port 14 stecken: Hinweis, das Ende bleibt in der Hand, Befunde bleiben.
6. An Dose D-12 stecken. Ein einzelner Reparieren-Klick existiert nicht.
7. Verbindungstest. Danach die Meldung „Fehler behoben“ und der Rückblick.

IP und DNS sind nicht implementiert. Der alte Prototyp `prototypes/labor-experience` ist nicht überschrieben. Modulversion, Signatur, Sandbox und Lernstände sind nicht geändert. `git diff --stat -- modules src` war leer.

## Nachweise

- `node --test prototypes/network-lab-2d/szene.test.js`: 11 bestanden, 0 fehlgeschlagen, nach der Switch-Korrektur.
- Spielprotokoll: `docs/operation-academy/network-lab-2d/spielprotokoll.json`
- Bilder: `01-auftrag.png`, `02-befund.png`, `03-erfolg.png`, `04-dunkel.png`, `05-kontrast.png`, `06-schmal.png`
- Das Skript `prototypes/network-lab-2d/play-check.js` startet nur lokales Chrome gegen `127.0.0.1`. `index.html` lädt es nicht.

## Crew

**Terminus, eingeschränkt, danach korrigiert.** Die erste Linkprüfung am Switch nannte den losen Stecker an D-12. Das ist nachgezogen: der Switch zeigt nur die Portzustände, die Lücke in der Zeichnung kommt erst nach der Prüfung von Kabel oder Dose. Sein Bericht bleibt `NETWORK-LAB-2D-TERMINUS.md` und beschreibt den Stand vor dieser Korrektur.

**GLaDOS, eingeschränkt.** Das Protokoll belegt den Reparaturpfad einschließlich des falschen Ports. Sie hat nicht selbst geklickt, die Tests nicht selbst gestartet und Tastatur, Kontrast und das schmale Fenster nicht als eigenen Lauf gewertet. Bericht: `NETWORK-LAB-2D-QA.md`. Nach ihrem Lauf habe ich den Switch-Text geändert und den Klicklauf erneut ausgeführt. Diesen zweiten Lauf hat sie nicht wiederholt.

**ROBOCOP, Schwere keine, kein Stable.** Kein fetch, kein Speicher, kein Systemaufruf in den Laufzeitdateien. Der Diagnosekern wird nur gelesen. Zwei niedrige Hinweise: `play-check.js` nicht mitpacken, der Kern gibt Objekte ohne Schreibschutz zurück. Bericht: `NETWORK-LAB-2D-SECURITY.md`.

## Offen

- Kein Klick in der installierten Academy und kein Electron-Fenster.
- Die Zeichnung ist eine Linienwerkstatt, kein gerendertes 2,5D.
- Bei 780 Pixel Breite rutscht das Bedienfeld unter die Szene. Der Übergang bleibt möglich, die Szene bleibt zuerst sichtbar.
- IP und DNS warten auf die Sichtprüfung.

**STOP.** Keine Übertragung in die Academy, keine Veröffentlichung.
