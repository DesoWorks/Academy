# ATHENA – Modulvertrag v2

Stand: 31.12.2026. DEV.21. Keine Produktfreigabe. Zum Liveweg siehe [DEV21-KONTEXT](DEV21-KONTEXT.md).

Der Vertrag liegt in `src/core/athena/vertrag.js`. Unbekannte Versionen werden abgewiesen. Es gibt kein stilles Herabstufen auf v1. Der bisherige lokale Vertrag v1 bleibt in `src/renderer/ki-kern.js` für die vorhandenen Referenzen. Laborfelder wie Präfix und Basis gehören nicht in den Core.

## Pflicht

- `version`: genau `v2`
- `modul` und `seitenId`: müssen zur beobachteten Installation passen
- `modus`: `lernen`, `ueben` oder `pruefung`
- Recht `tutorContext` für den Tutor
- Recht `kontrolleVorbereitung` nur für die Generierung

## Optionale Nutzdaten

- Lernfeld, Lektion, Lernziel, Inhalt, Ausschnitt, Begriffe
- Neu in DEV.21: `abschnitt` (120 Zeichen), `beispiele` (bis zu zwei Texte à 160 Zeichen) und `uebungshinweis` (240 Zeichen). Im Liveweg hat `ausschnitt` Vorrang vor `inhalt`; der Hinweis gehört zum Modus `ueben`. Jedes Angebot ersetzt seinen Vorgänger vollständig.
- Aufgabe als begrenzter Text
- Fortschritt als ganze Zahl von 0 bis 100
- Ort: `theorie`, `werkstatt` oder `kontrolle`
- Kontrollzustand: `keine`, `vorbereitung`, `laufend`, `abgeschlossen`
- Ergebnis nur nach Abschluss, und nur als `{ richtig, von: 10 }`
- Fachrahmen mit Zielen, Quellen und Hinweis
- Werkstattfelder nur deklarativ, mit Typ und Wertebereich
- Fähigkeiten nur als Beschreibung: Kennung, Version `1`, Recht `lesen`, Verfügbarkeit

## Was der Vertrag nicht tut

- `aktionen` darf nur leer sein. Eine angefragte Aktion wird verworfen und nicht ausgeführt.
- Schreibrechte, Methoden und Rückkanäle sind keine Fähigkeiten.
- Fachsonderfelder, Tokens, URLs und Systemanweisungen sind fremde Felder.
- Eine laufende oder vorbereitete Kontrolle sperrt den Tutor, auch wenn der Modus `lernen` lautet.
- Die Generierung erhält Ziele und Quellen, nicht Aufgabe, Fortschritt oder Ergebnis.
- Lösungsschlüssel im Ergebnis sind ungültig.
- Ohne Ziele bleibt die feste Kontrolle der Rückfall. Es startet kein dynamischer Satz.

Der Testadapter ist kein ChatGPT-Dienst.


## Externe Module

Stand der Produktentscheidung: 27.12.2026. Dauerhaft kostenlos, lokal, Open Source. Die Implementierung, Prüfung und Sperre bleiben GPL-3.0-only. Die Nachrichtenfelder stehen nur in docs/lizenz/MODULSPEZIFIKATION.md unter Apache-2.0. Kein SDK und keine Distributionsplattform.

Ein Modul braucht keine DesoWorks-Kennung. Die Shell akzeptiert Vertrag v2 nur aus dem iframe, das sie selbst für die installierte Modulkennung geladen hat. Herkunft und Fenster müssen zusammenpassen. Eine andere Kennung im Vertrag wird abgewiesen, nicht umgeschrieben.

Das Modul vergibt keine Rechte und keine Aktionen. Die Shell setzt ausschließlich `tutorContext`. Ein Modulwechsel hebt eine laufende Lernzielkontrolle nicht auf.

Der Classroom-Port bleibt an die bestehende Systemintegrations-Herkunft gebunden. Er ist nicht dieser Vertrag.

Module können weder die Live-Anmeldung noch das Senden einer Frage auslösen.
