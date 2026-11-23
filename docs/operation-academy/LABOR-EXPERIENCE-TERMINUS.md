# LF3-Diagnoselabor: fachliche und didaktische Prüfung

**Urteil: eingeschränkt.** Der physische Fall eignet sich zur lokalen Sichtprüfung: Lernende müssen selbst untersuchen und ihre Diagnose mit Befunden belegen. Vor einer Übernahme sollte ein fachlich zu weit gehender Satz im Fehlerfeedback korrigiert werden.

**Prüfgrundlage:** Abgleich mit `ACADEMY-LEARNING-EXPERIENCE-1.md`, Prüfung der HTML-/JS-Bindung und lokaler Node-Durchlauf der Zustandsfunktionen mit dem vorhandenen Diagnosekern. Kein visueller Browser- oder Lerngruppentest. Die drei kurzen Dateinamen unten beziehen sich auf `prototypes/labor-experience/`.

| Prüffrage | Beleg und Verhalten |
|---|---|
| Welcher Fall ist spielbar? | `labor-flaeche.js`, `starten()`: Jeder Start setzt `fallId` auf `physisch`. Im Kern `modules/it-systemintegration/web/js/lf3-diagnose-kern.js` sind `physisch`, `ip` und `dns` vorhanden. IP und DNS können als Diagnose gewählt werden, sind aber **keine spielbaren Fälle** der neuen Fläche. |
| Verrät der Einstieg die Ursache? | Titel und Hauptüberschrift in `index.html` nennen nur das Symptom: „Mira kann den Dienst nicht erreichen“. Zu Beginn sind Befundliste und Ursachenauswahl leer; die Leitungsabschnitte tragen den Status „Noch nicht geprüft“ (`labor-flaeche.js`, `formAm()`; `labor.js`, `zeichneBoden()`). |
| Kommt die Untersuchung zuerst? | Ohne Prüfaktion blieb der Versuch, die Diagnose zu öffnen, im Schritt `auftrag`. `labor.js`, `zeichneDiagnose()`, blendet das Formular zunächst aus. Nach der Untersuchung sind nur erhobene Befunde zitierbar; die Maßnahmen erscheinen erst nach Auswahl einer Ursache. |
| Wie viel Hilfe gibt es? | `labor-flaeche.js`, `zeigeHilfe()`, und `labor.js`, `zeichneHilfen()`: Ein direkter Sprung auf Stufe 3 blieb wirkungslos. In Reihenfolge erschienen „Kleiner Tipp“ (wo beginnen?), „Nächster Schritt“ (Anschluss vergleichen) und „Erklärung“ (was bedeutet fehlender Link?). Nur der gewählte Hilfetext wird angezeigt. |
| Wer bewertet? | `labor-flaeche.js`, `pruefen()`, übergibt Aktionen, zitierte Befunde, Ursache und Maßnahme an `kern.bewerten()`. Im Node-Durchlauf ergaben alle fünf Prüfaktionen plus richtige Ursache und Maßnahme **ohne** Zitate `ohne-begruendung`. Mit den Zitaten „Mira-01 ohne Link“ und „Mira-02 am selben Switch erreicht den Dienst“ folgten `tragfaehig` und `rueckblick`. Die Fläche nutzt die Musterlösung aus demselben Kern. |

**Kurzübung und Praxislabor:** In `index.html` bleiben Erklärung, Frage und unmittelbare Rückmeldung im aufklappbaren Abschnitt „Link und Adresse“ zusammen. Im längeren Labor bleibt dagegen der Plan der Bezugspunkt: `labor.js` zeigt den Befund zum gewählten Element und benennt die aktuelle Position als „Schritt … von 5“. Für die Begründung ist kein Seitenwechsel nötig.

**Konkrete Lücke – ein aktiver Link beweist kein fehlerfreies Kabel.** In der Kurzübung löste die Antwort „Das Kabel ist sicher defekt“ den Satz „Ein Kabeldefekt an genau diesem Anschluss scheidet damit aus“ aus (`labor-flaeche.js`, `LERNFRAGE.feedback`). Das ersetzt einen unbegründeten Schluss durch den gegenteiligen: Ein aktiver Link schließt etwa sporadische Übertragungsfehler nicht aus. **Empfohlener Ersatz:** „Der Anschluss erkennt gerade eine Verbindung. Das beweist weder einen Kabeldefekt noch ein fehlerfreies Kabel. Prüfe als Nächstes, ob die IP-Einstellungen zum Netz passen.“
