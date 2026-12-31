# DEV.22 – Umsetzung der stabilen Antwortpositionen

31.12.2026 · Jarvis · Worktree `D:\Desoworks\Workspace\Academy-athena-dev22-positionen`, Branch `feature/athena-dev22-positionen`, Stand laut Auftrag `1ed4d55` (Git-Status nicht selbst geprüft).

Grundlage: [DEV22-DIDAKTIK.md](DEV22-DIDAKTIK.md), [DEV22-POSITIONEN.md](DEV22-POSITIONEN.md). Die Bestandsaufnahme wurde nicht wiederholt.

## Verfahren

Je Kontrolle eine lokale Funktion `stabileAnordnung(kennung, n)`: FNV-1a-Hash der Kennung als Startwert, mulberry32 als Zahlenfolge, darauf das vorhandene Fisher-Yates `mischen`. Kennung ist `<Kontroll-ID>/<Frageindex>`, zum Beispiel `lf6-kontrolle/5`. Keine Abhängigkeit von Antwort, Zeitpunkt, Besuchsnummer oder Speicherwert. Ergebnis ist eine frische Liste von Originalindizes. Kein neuer Speicherschlüssel, kein neues Skript-Tag.

## Geänderte Dateien

| Datei | Änderung |
|---|---|
| `modules/it-systemintegration/web/js/lf6-kontrolle-rest.js` | `ID`, `mischen`, `stabileAnordnung`, `anordnungFuer` ergänzt und exportiert. `zeichnen()` läuft über `anordnungFuer(index, n)` statt direkt über `frage.optionen`. `buchstabe`, `value`, `id`, `for` und der Vergleich mit `state.answers` nutzen weiter den Originalindex. |
| `modules/it-systemintegration/web/js/lf8-kontrolle.js` | Nur die Erzeugung von `anordnung` ersetzt (`anordnungFuer(index, …)`). `mischen(n, rnd)` unverändert, `stabileAnordnung` und `anordnungFuer` exportiert. |
| `modules/it-systemintegration/web/js/lf9-kontrolle.js` | Wie LF8. Gilt für beide Fassungen, da die Kennung am Frageindex hängt. |
| `modules/it-systemintegration/web/js/lf7-kontrolle.js` | Zusätzlich `anordnungAlt` für Fassung 1 (starre Folge `abc`). `render()` wählt bei jedem Zeichnen nach `state.fassung`; nach dem Zurücksetzen gilt daher wieder Fassung 2. Fassung 2 behält ihre bisherige Anzeige (`mischen` je Besuch). |
| `tests/dev22-positionen.test.js` | Neu, siehe unten. |
| `docs/athena/DEV22-POSITIONEN-UMSETZUNG.md` | Dieser Bericht. |

Nicht geändert: LF1–LF5, Antwortschlüssel, Lerninhalte, `fortschritt.js`, Auswertung, Prüfungssperre und Passwort-Reset, Auth, Temp-Spur, Kaufmann, Classroom, GalaxyNetOS, NIGHTFALL.

## Test `tests/dev22-positionen.test.js`

- LF8, LF9 (beide Fassungen), LF7 Fassung 1, LF6 (beide Fassungen): zwei unabhängige Ladevorgänge liefern dieselbe Folge, jede Option kommt genau einmal vor, die sichtbare Lösungsfolge hat keine starre Periode.
- LF6 mit minimalem DOM, zweimal geladen: Reihenfolge der Labels entspricht `anordnungFuer`; `value`, `id`, `for` und Text gehören zum Originalindex; eine gespeicherte richtige Antwort bleibt an ihrem Originalwert markiert; der Block `acbbaccba…` erreicht die Anzeige nicht mehr.
- Quelltextprüfung: LF7 Fassung 2 wird weiterhin mit `mischen` angeordnet; `mischen(n, rnd)` bleibt für die bestehenden Tests (`lf7-inhalt`, `lf9-inhalt`) erhalten.

## Durchgeführte Testläufe

Gezielt über das projekteigene `scripts/test-mit-spur.js` (Temp-Spur aktiv):

| Befehl | Ergebnis |
|---|---|
| `node scripts/test-mit-spur.js tests/dev22-positionen.test.js tests/lf6-inhalt.test.js tests/lf8-laenge.test.js tests/lf9-inhalt.test.js` | 36/36 bestanden, Exit 0 |
| `node scripts/test-mit-spur.js tests/lf7-inhalt.test.js tests/lf7-rest.test.js tests/dev22-positionen.test.js` | 22/22 bestanden, Exit 0, inklusive der LF7-Browsertests „gemischte Anzeige, Wiederaufnahme, Abgabesperre, Passwort und alte Auswahl“ |

Gesamtsuite: Auf Anweisung des Leads nicht weiter verfolgt (Harmony meldet 898/898). Zwei abgebrochene Versuche zur Kenntnis:

- Ein Lauf endete mit Exit 1. Sichtbar war `EPERM` beim `rename` von `%TEMP%\academy-spur-registry-37148.json.tmp` in `tests/temp-spur.test.js` (`tests/temp-spur.js:87`). Das betrifft die Temp-Spur, nicht die Positionsänderung. Eine Ursache habe ich nicht untersucht; möglicherweise kollidierte der Lauf mit einem gleichzeitig laufenden Testprozess oder einem Virenscanner.
- Ein weiterer Lauf wurde nach 600 s vom Host beendet (Prozessbaum gekillt). Er könnte Temp-Verzeichnisse der Academy-Tests hinterlassen haben. Nicht geprüft und nicht bereinigt.

## Vorab-Berechnung

Mit einer JavaScript-Sandbox wurde dieselbe Funktion nachgerechnet. Sichtbare Position der richtigen Antwort:

| Kontrolle | Sichtbare Folge | a / b / c | Periode |
|---|---|---|---|
| LF6 | `abcbacabccccbccbbcccbcaa` | 5 / 7 / 12 | – |
| LF7 Fassung 1 | `acaacbcbcbbbbbacbbbbcccc` | 4 / 11 / 9 | – |
| LF8 | `bbaabcabaacbaccbabaababb` | 10 / 10 / 4 | – |
| LF9 | `aabcbcaccbccbbacbacbccbb` | 5 / 9 / 10 | – |

Hinweis: Die Verteilung ist nicht ausgeglichen (LF6 zwölfmal `c`, LF7 Fassung 1 mit einer Fünferfolge `b`). Laut DEV22-DIDAKTIK ist keine Quote Korrekturziel und eine Häufung allein kein Befund. Ob das didaktisch hinnehmbar ist, entscheidet Rick bzw. die QA. Eine andere Kennung würde andere Werte ergeben; ich habe bewusst nicht nach einem gefälligen Ergebnis gesucht.

## Nicht ausgeführt

- Keine vollständige Gesamtsuite in diesem Worktree (siehe oben).
- Git-Status, Branch und HEAD nicht selbst geprüft.
- Kein Electron-Lauf und keine Prüfung im Gerät. Browsertests liefen nur für LF7 (bestehende Tests).
- Für LF6, LF8 und LF9 ist der Ablauf „falsche und richtige Auswahl vor und nach Neuladen, dann Abgabe“ nur über den gespeicherten Stand im DOM-Test (LF6) bzw. über die Anordnungsfunktion (LF8/9) abgedeckt, nicht über eine echte Abgabe im Browser.
- Kein Commit, kein Push, kein Installer, keine Live-Anfrage.

## Offen

1. Unabhängige QA durch GLaDOS.
2. Entscheidung zur ungleichen sichtbaren Verteilung.
3. Prüfen, ob der abgebrochene Gesamtlauf Academy-Temp-Verzeichnisse hinterlassen hat, und den `EPERM` in `temp-spur.test.js` der Temp-Spur-Arbeit zuordnen.
