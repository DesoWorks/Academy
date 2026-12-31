# DEV.21 – Abnahmehinweis

Lokaler Kandidat. Keine Produktfreigabe. Kein Push. Nicht auf dem OptiPlex installiert.

## Stand

- Commit des Pakets: `a7ea4b6`
- Paket: `0.3.1-dev.21`
- Modul: `1.0.21`
- Installer: `dist/DesoWorks-Academy-Setup-0.3.1-dev.21.exe`
- SHA-256: `d8f5569ada8847e30ede608968677cc02cf1d2cb1ff6a846a1aeb1f6d68e793a`

Der Installer wurde aus `a7ea4b6` gebaut. Ein späterer Dokumentationscommit ändert die Prüfsumme nicht.

## Was sich geändert hat

- Der Tutor bekommt über den Modulvertrag den aktuellen Ausschnitt: Lektion, Lernziel, Abschnitt, Beispiele, Übungshinweise. Während einer Lernzielkontrolle gehen keine Prüfungsfragen und keine Lösungsschlüssel hinaus. `store` bleibt false.
- Tutor-Antworten werden als sicheres Markdown gezeichnet. HTML und Skripte aus der Antwort werden nicht ausgeführt.
- Das Fenster hat benannte Knöpfe, Kopieren, eine Pause während der Lernzielkontrolle und eine vorläufige Eule. Back-to-top bleibt getrennt.
- Interne Statussätze wie „Inhaltlich fertig“ und „In Kürze“ stehen nicht mehr in der Lernoberfläche.
- Hafenblick Café bestraft eine fachlich vertretbare Zusatzfrage nicht mehr als Fehler. Frage-IDs q1 bis q4 bleiben.

## Vorläufig

Die Eule ist nicht die endgültige Wahl. Buch und Stern liegen unter `src/renderer/brand/`.

Der Datenschutzhinweis nennt den neuen Datenfluss. Nach der Installation muss er erneut bestätigt werden, bevor eine Lernfrage hinausgeht.

## Offen

Keine Live-Frage mit dem Konto des Commanders. Keine persönliche Fensterprüfung in Hell und Dunkel in dieser Nacht.

`node --test tests/*.test.js` am 31.12.2026: 869 bestanden, 0 fehlgeschlagen, Exit 0.
