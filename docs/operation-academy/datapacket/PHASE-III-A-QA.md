# Operation DATAPACKET – Phase III-A: QA des Bit-Labors

**Urteil: eingeschränkt.** Rechenlogik, Bedienung und Kachelumbruch sind bestätigt. Bei 200 % Textgröße ragt das Laborformular in einem schmalen Fenster aus der Karte; bei 561 px ist der Hilfetext ohne horizontales Scrollen nicht vollständig lesbar. Die Schalter bleiben bedienbar.

**Prüfstand:** 20.12.2026 · GLaDOS · `D:\Desoworks\Workspace\Academy-nav-b` · Branch `feature/academy-nav-b` · HEAD `0f404dc`, mit fünf vorgemerkten Bit-Labor-Dateien. Geprüft wurde der lokale Arbeitsstand einschließlich der vorgemerkten Änderungen, nicht der Commit allein. Grundlage: Phase-III-A-Auftrag, [Bit-Labor-Anforderungen](PHASE-II-ANFORDERUNGEN.md#bit-labor) und [Leonardos Konzeptbild](entwuerfe/01-bit-labor.png).

## Eigene Prüfnachweise

- **Node:** `node --test tests/datapacket-bitlabor.test.js` im Worktree: **13 bestanden, 0 fehlgeschlagen, Exit 0.** Ein Test prüft alle 256 Werte (`0` bis `255`) gegen getrennt berechnete Sollwerte für Binär, Dezimal, Hexadezimal, aktive Stellenwerte und Summe. Er prüft auch die Rückumrechnung Bits → Wert und die gültige Dezimaleingabe für jeden Wert. Die Node-Tests ersetzen keinen Browsernachweis für Eingaben, Fokus oder Layout.
- **Browser:** Chrome Headless `159.0.8154.108`, frisches Profil, lokale Vorschau unter `http://127.0.0.1:8768/module/zahlensysteme.html`. Maus und Tastatur wurden über Chrome DevTools Protocol bedient; sichtbare Werte, Zustände und Layoutmaße wurden im Browser geprüft. Keine Laufzeitausnahme, fehlgeschlagene HTTP-Anfrage oder Browser-Logmeldung in der Probe. Der kombinierte Kontrolllauf aus `node --check` für das temporäre QA-Skript, `node --test` und erneuter Ausführung der Chrome-Probe endete mit Exit 0: 13/13 Node-Tests bestanden und BL-QA-01 erneut reproduziert. Der separate QA-Server ist beendet.

| Kriterium | Beobachtung |
|---|---|
| Acht einzeln schaltbare Bits | Acht native `button type="button"` in der Reihenfolge **128, 64, 32, 16, 8, 4, 2, 1**. Jedes Bit einzeln per Maus ein- und ausgeschaltet. Aktiv: `1`, `✓ Aktiv (+Stellenwert)`, durchgezogener 4-px-Rahmen. Aus: `0`, `Aus`, gestrichelter 2-px-Rahmen. Der Unterschied ist nicht von Farbe abhängig. |
| Start und Reset auf 0 | `0000 0000`, `0`, `0x00`, „Kein Bit gesetzt; Summe: 0“. Alle Schalter auf Aus, Feld `0`. Reset löscht auch den Fehlerzustand. |
| Beispiel 20 | `0001 0100`, `20`, `0x14`, `16 + 4 = 20`. Nur 16 und 4 sind aktiv. „Beispiel: 20“ und „Zurücksetzen auf 0“ über die tatsächlichen Schaltflächen geprüft. |
| Grenzwert 255 | Dezimaleingabe `255` setzt sofort alle acht Bits: `1111 1111`, `255`, `0xff`, `128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255`. |
| Synchronisation | Dezimaleingabe → Bits und Ausgabe unmittelbar, ohne Absenden. Bits → Feld und Ausgabe unmittelbar bei jedem der acht Schalter. |
| Ungültige Eingabe | Von Wert `20` aus jeweils das gesamte Feld durch `256`, `-1`, `1.5`, `abc` bzw. leer ersetzt. Bits und Ergebnisse bleiben auf `20`; die Eingabe trägt `aria-invalid="true"` und zeigt den Hinweis, dass die Schalter bei `20` bleiben. |
| Tastatur und Fokus | `Tab` erreicht alle acht Schalter in Stellenwertreihenfolge. Leertaste am 128er schaltet `20 → 148 → 20` und `aria-pressed` entsprechend `false → true → false`. Enter am 1er schaltet `20 → 21`. Sichtbarer 3-px-Fokusring am 128er geprüft. |
| Vorhandener 32-Bit-Rechner | Auf derselben Seite: Schaltfläche „Beispiel: 192“ liefert `1100 0000`, `C0`, `300` und `128 + 64 = 192`. Auch `4294967295` (`FFFFFFFF`) und „Leeren“ geprüft; Zustand des Bit-Labors bleibt unabhängig. |
| Logo, Navigation und Anzeige | `logo-orbital-werkstatt.svg` wird geladen. Bestehende Navigation mit Start, Lernfelder, Fachwissen, Übungen, Werkzeuge (aktiv), Tests. Der vorgemerkte Änderungsumfang enthält weder Navigationsdateien noch Logo; vorhandene Navigationseinbindung bleibt. „Anzeige & Lesen“ steuert die Textgröße tatsächlich. |
| Didaktik | Kurzer Erklärungskasten: zwei Zustände pro Bit, acht binäre Entscheidungen ergeben 256 Werte von 0 bis 255; 256 braucht ein neuntes Bit. Der Dezimalwert ist die Summe der aktiven Stellenwerte; das Labor zeigt sie für den aktuellen Wert. |
| Textgröße und Kachelumbruch | Bei 1440 × 1000 und 100 % (`18px`) acht Kacheln in einer Reihe; bei 200 % (`36px`, über „Anzeige & Lesen“) Raster 4 × 2. Stellenwert, Ziffer und Status blieben in ihrer Kachel ohne Überlappung oder Abschneiden. Das galt auch in den zusätzlich gemessenen schmalen Ansichten bis 320 px. Feld, Reset und Beispiel bedient bei 200 %; separater Formularbefund siehe unten. |

## Befund BL-QA-01 – Formularüberlauf bei 200 % in schmaler Ansicht

**Schweregrad: mittel · Kategorie: Barrierefreiheit / Layout · reproduziert nach frischem Laden.**

1. Die lokale Seite `/module/zahlensysteme.html` in Chrome bei **561 × 900 CSS-Pixeln** öffnen. Bei 100 % liegt das Formular innerhalb der Karte.
2. In „Anzeige & Lesen“ die Textgröße auf **200 %** stellen. Menü schließen, „Beispiel: 20“ anklicken und zum Laborformular scrollen. Horizontal am linken Anschlag bleiben.
3. **Soll:** Eingabe, Hilfetext und Aktionen bleiben innerhalb der Karte und ohne horizontales Scrollen lesbar. **Ist:** Der Kartenrand endet bei ca. `510px`, Eingabe und Hilfetext reichen bis ca. `565px`, der Reset-Knopf bis `531px`. Die sichtbare Dokumentbreite beträgt `546px`, der scrollbare Inhalt `565px`. Das Feld und ein Teil des Hilfetexts liegen rechts außerhalb der sichtbaren Breite; die Reset-Schaltfläche ragt über die Karte, bleibt aber erreichbar. Bei 570 und 580 px ragen Eingabe und Reset ebenfalls aus der Karte; bei 600 px reicht das Eingabefeld über die Karte. Bei den Kontrollmessungen bei 560 und 650 px blieb das Formular in der Karte.
4. **Auswirkung:** Horizontales Scrollen ist nötig, um bei 561 px den vollständigen Hilfetext zu lesen. Eingabe von `255`, Reset auf `0` und Leertaste am ersten Bit auf `128` funktionieren auch in dieser Ansicht; die acht Kacheln und ihre Inhalte bleiben intakt.

**Eigener Bildbeleg:** [200 % bei 561 px, horizontal links](vorschau/qa-bitlabor-200-reflow-561.png). Die vorhandenen Vorschaubilder [0](vorschau/bitlabor-0.png), [20](vorschau/bitlabor-20.png) und [255](vorschau/bitlabor-255.png) stammen von Rick; das Urteil stützt sich auf die oben protokollierte eigene Probe.

## Abgrenzung

Kein Gesamttestlauf durch GLaDOS. Der von Jarvis gemeldete Fehlschlag in `lf01-identity.test.js` wegen des nicht sauberen Modul-Arbeitsbaums wurde im engen Prüfumfang weder wiederholt noch als Funktionsfehler des Bit-Labors gewertet. Keine erneute Phase-II-, Sicherheits- oder IPv4-Prüfung; keine Bewertung anderer Browser, der installierten Academy-Shell oder des Screenreader-Verhaltens. Geändert wurden nur dieser QA-Bericht und der genannte Bildbeleg. Kein Anwendungscode geändert; kein Commit, kein Push, keine Freigabe.
