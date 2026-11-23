# Operation Visual Upgrade

Lokale grafische Überarbeitung des Network Lab 2D. Kein Push, kein Merge, kein Release.

## Start

Datei im Browser öffnen:

`D:\Desoworks\Workspace\Academy\prototypes\network-lab-2d\index.html`

Oben rechts: Hell, Dunkel, Kontrast. Bewegung lässt sich abschalten. Das Betriebssystem mit reduzierter Bewegung startet ohne Animation.

## Ablauf

1. Mira-01 untersuchen. Die Zeichnung nennt die Ursache nicht. Das Kabel sitzt in Dose D-12.
2. Dose oder Kabel prüfen. Erst danach ist der fehlende Link sichtbar, und das Kabelende lässt sich aufnehmen.
3. Port 14 nimmt das Ende nicht an. Port 12 auch nicht. Dose D-12 nimmt es an.
4. Verbindungstest. Der Rückblick erklärt den Befund.

## Was sich geändert hat

- Szene als SVG-Werkstatt: Arbeitsplatz, Dose, Gebäudeleitung, Rack mit Switch, Port 12, Port 14 und Server.
- Trefferflächen getrennt. Der Auswahlrahmen liegt auf dem Gerät, nicht über dem Namen und nicht über dem ganzen Rack.
- Panel rechts: Name, Befund, eine hervorgehobene Handlung, leisere Nebenaktionen, Fortschritt. Unter 860 px wandert das Panel unter die Szene.
- Animationen für Auswahl, Fehlversuch, Test und Stecken. Abschaltbar.
- `szene.js` ist unverändert. Keine IP- und DNS-Fälle. Keine Modulversion. Keine Lernnavigation.

## Prüfung hier

`node --test prototypes/network-lab-2d/szene.test.js` endete mit 12 bestanden, 0 fehlgeschlagen.

Headless-Chrome, Datei `prototypes/network-lab-2d/visual-check.js`, Protokoll `docs/operation-academy/visual-upgrade/spielprotokoll.json`:

- Start: gesehen nein, LED nicht geprüft, Hauptaktion Einstellungen lesen.
- Dose: Link aus, Kabel noch nicht in der Hand.
- Port 14: Kabel bleibt in der Hand.
- Nach dem Stecken ist die Hauptaktion Verbindungstest.
- Test ok. Pfeil links wechselt auf Auftragskarte.
- `netz` ist leer.

Screenshots: `docs/operation-academy/visual-upgrade/`.

## Crew

Terminus, eingeschränkt, vor der letzten Korrektur. Der ständige Hinweis nannte das Kabelende zu früh. Das ist danach aus dem Starttext genommen. Nach dem Stecken bleibt Verbindungstest die Hauptaktion. Bericht: `docs/operation-academy/VISUAL-UPGRADE-TERMINUS.md`.

GLaDOS, nicht bestanden, auf dem Stand den sie gesehen hat. Sie hat nicht selbst geklickt. Drei Punkte davon sind danach korrigiert: der Stecker sitzt am Anfang in der Buchse, die Portstatus stehen auf einer Fläche, die Adresse liegt nicht mehr auf der Laufwerkskante. Der schmale Screenshot schneidet weiter unten im Fenster ab, weil die Seite scrollt, nicht weil ein Button per Overflow abgeschnitten ist. Sie hat den korrigierten Stand nicht erneut gesehen. Bericht: `docs/operation-academy/VISUAL-UPGRADE-QA.md`.

ROBOCOP, kein hoher, mittlerer oder kritischer Befund. Kein Stable. Niedrig: die Prüfskripte starten Chrome mit Debug-Port. Ein fehlgeschlagener Lauf beendet Chrome jetzt. Kein fetch, kein Speicher, kein Windows. Bericht: `docs/operation-academy/VISUAL-UPGRADE-SECURITY.md`.

## Offen

- GLaDOS hat den korrigierten Stand nicht selbst angeklickt.
- Der Auswahlrahmen um Mira umfasst Monitor und Tower. Das ist ein Gerät, kein Port.
- Der Rückblick kann unter dem Fensterfalz liegen. Die Seite scrollt dorthin nicht von selbst.
- `layout-dump.js` ist ein lokales Diagnosewerkzeug und gehört nicht zum Prototyp.

## Git

Branch `feature/operation-visual-upgrade`, aufgesetzt auf `dbe3179`. `main` und `dev` sind nicht angefasst. Kein Push.
