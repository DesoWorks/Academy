# DEV.19 – lokale Abnahme

Lokaler Entwicklungskandidat. Keine öffentliche Produktfreigabe. Kein Push. Keine automatische Installation auf dem OptiPlex.

## Stand

- Academy Desktop `0.3.1-dev.19`
- FISI-Modul `1.0.19`
- Core bleibt `0.3.0`
- Installer: `dist/DesoWorks-Academy-Setup-0.3.1-dev.19.exe`
- Prüfsumme: danebenliegende `.sha256`

## Lernfelder

Alle zwölf Lernfelder sind im Katalog `verfuegbar` und im Aufbau, wie die bereits offenen Felder. Es gibt keinen internen Abnahmeschalter, kein Sondermenü und kein Passwort für die Lerninhalte.

Lernfortschritt und die Sperre nach einer Lernzielkontrolle bleiben. Geplante Werkstätten ohne Seite bleiben geschlossen.

## ATHENA

- Menüpunkt KI-Lernassistent in der Navigation und in den Einstellungen.
- Im paketierten Kandidaten startet die Kontoverknüpfung die offizielle Anmeldung, nachdem der Datenschutzhinweis bestätigt ist.
- Die Academy meldet niemanden an. Unbekannter Paketstatus und die Sperre `ACADEMY_ATHENA_LIVE=0` bleiben zu.
- Sol mit Medium bleibt der Standard im Modellkatalog.
- Der verschiebbare Lernassistent dieser Fassung nutzt den lokalen Testadapter, solange kein Konto verknüpft ist. Er sendet keine Lernfragen an ChatGPT.
- Eine persönliche Live-Frage und die Anmeldung macht der Commander selbst. Das ist offen.

## Update von DEV.18

Der Installer ist die neuere DEV-Nummer `0.3.1-dev.19`. Eine bestehende lokale DEV.18-Installation wird durch den NSIS-Installer ersetzt. Es wird kein Update-Feed veröffentlicht.

## Persönliche Prüfung

1. SHA-256 der Setup-Datei prüfen.
2. Selbst installieren. Der OptiPlex wird nicht ferngesteuert.
3. Nach dem Start müssen Paket `0.3.1-dev.19` und Modul `1.0.19` angezeigt werden.
4. Lernfeld 7, 8 und 9 ohne Schalter öffnen. Eine Übung auswerten. Nur die gewählte Antwort wird gefärbt.
5. Einstellungen öffnen und den KI-Lernassistenten starten. Die Anmeldung selbst durchführen.
