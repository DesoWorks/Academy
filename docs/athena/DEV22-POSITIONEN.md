# DEV.22 – Positionen in den FISI-Lernzielkontrollen

31.12.2026 · QA-Bestandsaufnahme · Basis laut Auftrag `d89fbd3`

## Zählregel

Gezählt wird die richtige Option im **Quellarray**, nicht der Buchstabe einer sichtbaren Zeile. Grundlage: `modules/it-systemintegration/web/js/lf1-lernziel.js` bis `lf5-lernziel.js`, `lf6-kontrolle.js` bis `lf12b-kontrolle.js`, einschließlich der zugehörigen `-rest.js`. Für LF1–9 entspricht `richtig` dem Index a/b/c = 0/1/2. Für LF10b–12b wird die richtige Options-ID in der Optionsliste der jeweiligen Frage gesucht. `correct` als Ergebniszähler ist kein zusätzlicher Datensatz.

Aktuelle und frühere Fassungen werden getrennt gezählt. LF1 setzt die tatsächlich verwendete Liste aus `basis`, `mehr` und `neu` zusammen; LF9 ersetzt in Fassung 2 Frage 18 und 23, ohne den Lösungsbuchstaben zu ändern. LF10b und LF11b verwenden für frühere Versuche nur die ersten 33 bzw. 24 Fragen. Keine der Altfragen wird der aktuellen Summe zugeschlagen.

Eine starre Folge liegt vor, wenn sich die gesamte Sequenz aus mindestens zwei Durchläufen desselben kürzeren Blocks ergibt; der letzte Durchlauf darf unvollständig sein. Ein ausgeglichenes Verhältnis allein ist kein Befund.

## Aktuelle Fassungen

| LF | Fragen | a / 0 | b / 1 | c / 2 | Sollfolge in Dateireihenfolge | Kleinste Periode |
|---|---:|---:|---:|---:|---|---|
| 1 | 24 | 9 | 9 | 6 | `bbacabaccabacabcabcbbaba` | – |
| 2 | 24 | 8 | 8 | 8 | `acbbacabccabbcaacbcabacb` | – |
| 3 | 24 | 8 | 7 | 9 | `acbbccbccacbbaaaaacbcbac` | – |
| 4 | 24 | 9 | 9 | 6 | `bbabbaacccaccabbcbabaaba` | – |
| 5 | 24 | 6 | 9 | 9 | `bccbcbbbbbcaacaaccccabba` | – |
| 6 | 24 | 8 | 8 | 8 | `acbbaccbaacbbaccbaacbbac` | 9 |
| 7 | 24 | 8 | 8 | 8 | `baccabcabbacbcaacbcabcba` | – |
| 8 | 24 | 8 | 8 | 8 | `abcabcabcabcabcabcabcabc` | 3 |
| 9 | 24 | 8 | 8 | 8 | `abcabcabcabcabcabcabcabc` | 3 |
| 10b | 51 | 25 | 20 | 6 | `abcabcabcabcaababcaabcabbaaababaabbababbbaabbbaaaaa` | – |
| 11b | 36 | 12 | 18 | 6 | `bbbccaabcbabbbcaabbaabacbacbabbaabbb` | – |
| 12b | 24 | 18 | 5 | 1 | `abaabaaaabaabaaacabaaaaa` | – |
| **Summe** | **327** | **127** | **117** | **83** | | |

## Frühere Fassungen (nicht addiert)

| LF | Fragen | a / 0 | b / 1 | c / 2 | Sollfolge | Kleinste Periode |
|---|---:|---:|---:|---:|---|---|
| 1 | 24 | 8 | 11 | 5 | `bbacabaccababcacbabbbabb` | – |
| 2 | 24 | 1 | 12 | 11 | `bbbbcbbbbbbcbbccaccccccc` | – |
| 3 | 24 | 11 | 8 | 5 | `ababbbbcacccaaaaaaacabbb` | – |
| 4 | 24 | 9 | 9 | 6 | wie aktuell | – |
| 5 | 24 | 6 | 9 | 9 | wie aktuell | – |
| 6 | 24 | 8 | 8 | 8 | wie aktuell | 9 |
| 7 | 24 | 8 | 8 | 8 | `abcabcabcabcabcabcabcabc` | 3 |
| 9 | 24 | 8 | 8 | 8 | wie aktuell | 3 |
| 10b | 33 | 16 | 11 | 6 | `abcabcabcabcaababcaabcabbaaababaa` | – |
| 11b | 24 | 8 | 11 | 5 | `bbbccaabcbabbbcaabbaabac` | – |

**Einordnung:** LF6 wiederholt `acbbaccba`, LF8 und LF9 wiederholen `abc`, LF7 nur in der Altversion. Die ersten zwölf Fragen von LF10b beginnen zwar mit vier `abc`-Blöcken, danach bricht das Muster ab. LF10b–12b mischen die Anzeige bereits und speichern Options-IDs. Keine Änderung allein wegen eines auffälligen Anteils oder einer Teilfolge. Die Zählung belegt nicht, dass die sichtbare Reihenfolge ebenfalls starr ist.
