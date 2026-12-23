# HORIZON – OSI-Fachprüfung

Prüferin: GLaDOS, Lauf `3ed1ad57-80b8-4dc7-b9bd-897a0b13e18e`.
Urteil: **EINGESCHRÄNKT**. Kein Academy-Release-Urteil.

GLaDOS konnte den Bericht selbst nicht speichern, weil ein paralleler Lauf die Workspace-Sperre hielt. Dieser Text ist ihre zurückgegebene Prüfung, nicht eine zweite Prüfung.

## Befunde

- BESTANDEN: Sieben Schichten in Grafik und Text, deutsch und englisch, Merkhilfe B–S–V–T–S–D–A von Schicht 1 bis 7. TCP/IP-Zuordnung als Näherung gekennzeichnet (`lf3-osi.html`, Zeilen 53–136).
- BESTANDEN: Mira-01 trennt Linkstatus von einer HTTP-404-Antwort. Wiki `192.168.10.40` passt zum Client `192.168.10.25/24`. Keine falsche Protokoll- oder Gerätezuordnung. ARP ohne starre Schichtzuordnung.
- EINGESCHRÄNKT, gering, QA-01: Der Wiki-Fall nennt HTTP und TCP-Port 443, ohne den Zugriff als HTTPS zu benennen. Die Kapselung nennt TLS nicht. Entweder HTTPS als HTTP über TLS erklären oder die Vereinfachung ausdrücklich kennzeichnen (`lf3-osi.html`, Zeilen 105–113 und 137–138).
- BESTANDEN: Keine Lernzielkontrolle, keine Inline-Skripte. Registrierung vor `lf3-client-anbindung` (`module-daten.js`, Zeilen 61–64).
- EINGESCHRÄNKT: `fortschritt: isoliert` ist gesetzt. Ob der Weiter-Link mit `data-progress-id="lf3-client-anbindung"` Fortschritt verändert, ist statisch nicht belegt.
- NICHT GEPRÜFT: gerenderte Katalogreihenfolge, Klickverhalten, Druck, gepackter Host.

Kein Kriterium wurde als NICHT BESTANDEN bewertet. Produktdateien hat GLaDOS nicht geändert.
