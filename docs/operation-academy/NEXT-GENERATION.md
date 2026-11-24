# Network Lab, nächste Generation

Stand: 24. November 2026. Lokaler Prototyp. Kein Push, kein Merge, kein Release.

Der bisherige Prototyp `prototypes/network-lab-2d` bleibt der Machbarkeitsnachweis. Diese Fassung ersetzt ihn nicht.

Start:

`D:\Desoworks\Workspace\Academy\prototypes\network-lab-next\index.html`

## Technologieentscheidung

Gewählt: eigene Illustrationen als PNG, zusammengesetzt in HTML, Zustand und Kabelanimation in CSS, Trefferflächen als eigene Buttons, Spiellogik weiter in der vorhandenen Simulation.

| Variante | Urteil |
| --- | --- |
| SVG und CSS allein | Reicht für Zustand und Trefferflächen, nicht für die geforderte Erkennbarkeit. Die letzte Strichzeichnung ist genau daran gescheitert. |
| SVG plus fremde Assets | Grafik möglich, Lizenz für eine spätere Veröffentlichung unklar. Nicht verwendet. |
| PNG-Sprites als einzige Fläche | Geräte wären erkennbar, Ports und Beschriftungen aber wieder eine gemeinsame Klickfläche. |
| Canvas | Zeichnen ja, Tastatur und Beschriftungen müssten daneben nachgebaut werden. |
| PixiJS | Zusätzliche Laufzeit, keine bessere Bedienung, für eine ruhige Szene mit wenigen Objekten unnötig. |
| Phaser | Spielengine, größer als der Nutzen, schlechter für Tastatur und Electron-Offline ohne neuen Abhängigkeitsvertrag. |

Keine neue Abhängigkeit. Kein Netz zur Laufzeit. Die Seite läuft aus dem Dateisystem, auch in Electron. Hell, Dunkel und Kontrast färben die Bedienoberfläche. Die Geräte behalten ihre Farben.

## Was spielbar ist

Nur der vorhandene physische Fall.

1. Arbeitsplatz: Monitor, Rechner, Tastatur, Maus, Wanddose, Schrank. Die Ursache steht nicht in der Anfangsszene.
2. Anschlüsse: Rückseite mit RJ45, Wanddose, Stecker aufnehmen und in die untere Buchse stecken.
3. Schrank: Patchpanel, Switch, Port 12 und Port 14 als eigene Buchsen, Server. Der Schrank ist der Ort, an dem der Nachbarplatz den Dienst noch erreicht.
4. Desktop: Vorschau. Einstellungen lassen sich lesen. IP- und DNS-Fälle sind nicht spielbar.

Falscher Port, blinder Steckversuch und falsche Adresse ändern den Fortschritt nicht. Der Verbindungstest steckt das Kabel nicht. Erst nach dem richtigen Stecken besteht er.

## Weitere Fehler, nur als Konzept

Nicht gebaut. Kein Pflichtklick ohne Befund.

| Fall | Was der Lernende sieht | Wo die Reparatur liegt | Was nicht nötig ist |
| --- | --- | --- | --- |
| Falsche IP | Link ist da. Die Adresse liegt außerhalb von 10.20.30.0/24. Der Nachbar erreicht den Dienst. | Desktop, Adresse setzen, danach IP-Prüfung. | Kabel aufnehmen. |
| Falsches DNS | Link da, IP-Prüfung gelingt, der Name scheitert. | Desktop, DNS auf 10.20.30.53, Name erneut prüfen. | Schrank, wenn der Link schon geprüft ist. |
| Patchfeld ohne Verbindung zum Switch | Stecker an der Dose sitzt. Link an Dose und Port 12 fehlt. Im Schrank fehlt die Rangierung. | Schrank, Rangierung setzen. | Eine neue Adresse. |
| Switchport aus | Kabel sitzt. Nur Port 12 ist administrativ aus. Port 14 hat Link. | Schrank, Port einschalten. Kein echter Switch-Befehl. | Das Kabel ziehen. |
| Dienst aus | Link da. Mira-02 erreicht die Adresse ebenfalls nicht. | Server, Dienst starten. | Jede Dose im Haus. |

Dieselbe Hülle kann diese Fälle später laden: Ansichten, Panel, Themes und Trefferflächen bleiben. Tauschbar sind Zustand, sichtbare LEDs und die angebotenen Aktionen.

## Assets

Eigene Illustrationen in `prototypes/network-lab-next/assets`. Herkunft in `LIZENZ.txt`. Keine Herstellerbilder, keine Icon-Bibliothek, kein Laufzeit-Download.

## Crew

Terminus: eingeschränkt. Untersuchung vor Reparatur gilt. Der Schrank hat einen Zweck. Nach dem ersten Prüfstand meldete die Dose auch nach dem Stecken noch, der Stecker sitze nicht. Das ist in dieser Fassung korrigiert und durch einen zusätzlichen Test abgedeckt. Terminus hat die Korrektur nicht erneut gelesen.

GLaDOS: eingeschränkt. Dateien und 13 Tests gelesen, die Seite nicht selbst angeklickt. Der dokumentierte Browserlauf ist nicht ihr Urteil. Die Logikkorrektur danach hat sie nicht gesehen.

ROBOCOP: kein hoher Befund. Kein Netz, kein Speicher, keine Systemaufrufe. Für eine spätere Veröffentlichung fehlt der Nachweis der Bildlizenz über die Selbstauskunft hinaus. Kein Stable.

## Geprüft am 24. November 2026

`node --test prototypes/network-lab-next/szene.test.js`: 14 bestanden, 0 fehlgeschlagen. Der vierzehnte Test prüft, dass nach dem Stecken der Link wieder da ist und der Dienst erst der Verbindungstest prüft.

Im lokalen Browser durchgespielt: Link an der Dose prüfen, Kabelende aufnehmen, Port 14 abgelehnt, Dose D-12 gesteckt, Verbindungstest bestanden. Meldung danach: Mira erreicht 10.20.30.80. Der Rückblick nennt Ursache, Port 14 und die nicht gelesenen IP-Einstellungen.

## Grenzen

- Am Arbeitsplatz liegt noch kein durchgehendes Kabel von der Dose zum Rechner. Das Kabel wird in der Anschlussansicht untersucht.
- Der lose Stecker ist eine eigene Zeichnung über der fotografischen Buchse, kein Auszug aus demselben Bild.
- Die Switch-LEDs im Foto sind entfärbt, damit sie den Link nicht vorwegnehmen. Die Zustands-LEDs für Port 12 und Port 14 sitzen nur ungefähr auf den Buchsen. Die Beschriftung steht unter dem Switch, nicht auf der Buchse.
- Port 12 und Port 14 liegen auf gemessenen Stellen des Switchbildes. Ein neues Bild verschiebt sie.
- GLaDOS und ROBOCOP prüfen diesen Stand nach dem Bau. Ein früheres Urteil gilt nicht für diese Fassung.
- Keine produktive Einbindung, keine Modulversion, keine Lernstände, kein Push.
