# Abdeckung IT-Systemintegration

Stand 29.12.2026, Harmony `feature/athena`, nach LF5 und LF6 lokal integriert. Katalogzeilen unverändert. Diese Datei ist die Aufgabenwarteschlange der Inhaltsoffensive, keine Produktfreigabe.

KMK bleibt nur bibliografisch genannt. Keine Lehrplanpassage wird übernommen. Bereits abgenommene Werkstätten (Subnetting, RAID, PC-Explorer, DHCP) werden nicht neu gebaut.

Kein Lernfeld ist inhaltlich fertig. Fertig hieße: alle vorgesehenen Lernziele abgedeckt, Theorie und Praxis prüfbar, Kontrolle fachlich korrekt, Katalog, Fortschritt und Nutzlastindex konsistent, keine bekannte Sperre. Optischer Feinschliff bleibt draußen.

## Katalogstand

| Feld | status | abdeckung | Inhalt im Harmony-Baum |
| --- | --- | --- | --- |
| LF1 | verfuegbar | im-aufbau | 10 Inhalte, Kontrolle vorhanden. Praxis nachgezogen, nicht freigegeben |
| LF2 | verfuegbar | im-aufbau | 20 Inhalte, Kontrolle als Fassung 2 integriert. Altstände ohne Fassung 2 gelten nicht als bestanden. Frage 19 hat eine nicht blockierende Auflage |
| LF3 | verfuegbar | im-aufbau | 17 Inhalte, Kontrolle vorhanden. K4 in `691f6dc`: Client, DHCP, IPv4, DNS |
| LF4 | verfuegbar | im-aufbau | 7 Inhalte, Kontrolle vorhanden. Paket `c8002fe` lokal in `a5e13cc` |
| LF5 | verfuegbar | im-aufbau | 11 Inhalte mit Praxis, Kontrolle Fassung 2. Altstände ohne Fassung 2 gelten nicht als bestanden |
| LF6 | verfuegbar | im-aufbau | 11 Inhalte mit Praxis, Kontrolle Fassung 2. Dieselbe Lösungsfolge, Anzeige trennt Altversuche |
| LF7 | kommt-bald | in-vorbereitung | 8 Inhalte, Katalog nicht geöffnet |
| LF8 | kommt-bald | in-vorbereitung | 8 Inhalte, Katalog nicht geöffnet |
| LF9 | kommt-bald | in-vorbereitung | 8 Inhalte, Katalog nicht geöffnet |
| LF10b | verfuegbar | im-aufbau | 12 Inhalte, Kontrolle vorhanden, nicht freigegeben |
| LF11b | verfuegbar | im-aufbau | 12 Inhalte im Kurs nachgezogen, Kontrolle vorhanden, nicht freigegeben |
| LF12b | verfuegbar | im-aufbau | 8 Inhalte, Kontrolle vorhanden, nicht freigegeben |

## Offene Lernziele, nicht nur Feldstatus

Jedes Inhaltsstück hat einen Zielsatz. Offen ist die prüfbare Übung und die Transferkontrolle, nicht das Fehlen eines Satzes.

LF5, Praxis und Transferkontrolle liegen im Baum, Feld bleibt im Aufbau. Ziele: Anweisung von Daten trennen; Text, Zahl und Ja/Nein unterscheiden; Ablauf und Entscheidung lesen; Wiederholung erkennen; Datei ablegen und wiederfinden; Herkunft, Art, Schutz und Speicherbedarf unterscheiden; Testfall in Ausgang, Handlung, Erwartung und Abweichung trennen; Notiz mit Zweck, Eingabe, Prüfung und offenem Punkt; Text, Zahl und Tabelle unterscheiden; geplant, geprüft und offen trennen; Tabelle mit Feld, Vergleich und Wert abfragen.

LF6, Praxis und Transferkontrolle liegen im Baum, Feld bleibt im Aufbau. Ziele: Anfrage ohne festgelegte Ursache; sichere Rückfragen; First- und Second-Level; Notiz aus Beobachtung, nächstem Schritt und informierter Person; SLA auf Zeit, Umfang und Ausschluss prüfen; Status neu, in Bearbeitung, wartet, erledigt; direkten und indirekten Kontakt unterscheiden; Ursache erst nennen, wenn die Beobachtung reicht; Lösung im eigenen Level wählen; Gespräch deeskalieren; Qualität mit einer prüfbaren Maßnahme auswerten.

LF7 bis LF9 haben Zielsätze und Seiten, bleiben aber in Vorbereitung. Katalog nicht öffnen.

LF1 bis LF6 und LF10b bis LF12b haben Kontrollen. Keine benannte Sperre in diesem Stand. LF2 und LF5 zählen Altstände ohne Fassung 2 nicht als bestanden.

## Warteschlange

1. `691f6dc` enthält LF4 aus `a5e13cc` und K4. `npm test` auf diesem Stand: 683 bestanden, 0 fehlgeschlagen. Kein Push.
2. LF2 J3 ist als `27a0d36` integriert. Altstände ohne Fassung 2 gelten nicht als bestanden. Frage 19 bleibt eine Auflage, keine Sperre.
3. LF5 und LF6 sind geprüft und lokal integriert. LF7 bis LF9 bleiben der nächste Inhalt.
4. LF7 bis LF9 nicht im Katalog öffnen.
5. Feinschliff und neue Werkstätten bleiben einem späteren Lauf.

Ein bestandener Test ist kein Missionsende und keine Produktfreigabe.
