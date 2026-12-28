# Abdeckung IT-Systemintegration

Stand 28.12.2026, gelesen aus `modules/it-systemintegration/web/js/module-daten.js` im Worktree `Academy-harmony-geruest`, Branch `feature/athena`, HEAD `521782e`. Diese Datei ist die Aufgabenwarteschlange der Inhaltsoffensive, keine Produktfreigabe.

KMK bleibt nur bibliografisch genannt. Keine Lehrplanpassage wird übernommen. Bereits abgenommene Werkstätten (Subnetting, RAID, PC-Explorer, DHCP) werden nicht neu gebaut.

## Katalogstand

| Feld | status | abdeckung | Inhalt im Harmony-Baum |
| --- | --- | --- | --- |
| LF1 | verfuegbar | im-aufbau | Lektionen und Kontrolle vorhanden, Praxis nachgezogen, nicht freigegeben |
| LF2 | verfuegbar | im-aufbau | Lektionen und Kontrolle vorhanden, J3 offen |
| LF3 | verfuegbar | im-aufbau | Lektionen vorhanden, GLaDOS-Paket offen |
| LF4 | verfuegbar | im-aufbau | Lektionen vorhanden, GLaDOS-Paket offen |
| LF5 | verfuegbar | im-aufbau | Lektionen vorhanden, Paket noch nicht in diesem Lauf |
| LF6 | verfuegbar | im-aufbau | Lektionen vorhanden, Paket noch nicht in diesem Lauf |
| LF7 | kommt-bald | in-vorbereitung | Lektionsdateien da, Katalog nicht geöffnet |
| LF8 | kommt-bald | in-vorbereitung | Lektionsdateien da, Katalog nicht geöffnet |
| LF9 | kommt-bald | in-vorbereitung | Lektionsdateien da, Katalog nicht geöffnet |
| LF10b | verfuegbar | im-aufbau | integriert, Feld im Aufbau |
| LF11b | verfuegbar | im-aufbau | im Harmony-Katalog nur die Störungslektion; volles Paket liegt auf `feature/athena-lf11b-luecken` `831b8d4`, Integration erst nach Sicherheitsprüfung |
| LF12b | verfuegbar | im-aufbau | integriert, Feld im Aufbau |

## Warteschlange

1. LF11b `831b8d4` sicherheitlich prüfen, danach lokal nach `feature/athena` integrieren. Kein Push.
2. LF2 J3: Transferfragen und Fassungsschlüssel. Erst nach der LF11b-Integration, weil `fortschritt.js` gemeinsam ist.
3. LF3-Inhaltspaket im eigenen Worktree, ohne gemeinsame Dateien.
4. LF4-Inhaltspaket im eigenen Worktree, ohne gemeinsame Dateien.
5. Danach LF5, dann LF6.
6. LF7 bis LF9 nicht im Katalog öffnen, solange die Paketprüfung sie als in Vorbereitung hält.
7. Feinschliff und neue Werkstätten bleiben einem späteren Lauf.

Ein bestandener Test ist kein Missionsende und keine Produktfreigabe.
