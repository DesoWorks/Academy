# ROBOCOP – Sicherheitsprüfung Etappenabschluss (LEARNING FLOW)

Projekt: DesoWorks Academy, Worktree Academy-classroom-learning-flow
Prüfgegenstand: Arbeitsbaum auf Basis HEAD 2d554fe (Änderungen noch nicht committet, Stand der Prüfung: 2026-11-29)
Art der Prüfung: lesend, kein Code geändert. Nur dieser Bericht wurde geschrieben.

## Urteil

Keine neue Sicherheitslücke gefunden. Aus Sicherheitssicht kein Blocker für die lokale QA-Vorschau. Keine Freigabe für Veröffentlichung: der iframe-Sandbox-Befund bleibt OFFEN.

## Bestätigte Beobachtungen (mit Nachweis)

1. Permissions unverändert. Im Diff von academy-module.json ändert sich nur sizeBytes (3417 auf 3570). Die Rechte bleiben content.read und progress.write.
2. Keine neuen Netzwerkziele. abschluss.js enthält kein fetch, XMLHttpRequest, WebSocket oder eine URL (Suche: keine Treffer). Der neue Code in app.js (Diff gelesen) enthält keine Netzwerkaufrufe.
3. Keine KI-Anbindung im Diff.
4. Keine Versuchslöschung. attempts wird nur gelesen (letzte() baut eine Karte, verändert nichts). Historische Anzeige ersetzt nur den sichtbaren Text über sichtbaresUrteil, Rohwerte bleiben unverändert. Kein splice, delete oder Löschpfad im Diff.
5. Keine DOM-Injektion. Die Abschlussansicht baut alles über el() mit textContent. Kein innerHTML, kein eval in den neuen Teilen.
6. iframe-Sandbox unangetastet. Der Diff von src/renderer/module.js betrifft nur die lernstart-Zeile. Die sandbox-Attribute (Zeilen 127 und 167) sind unverändert.
7. QA-Start als exakte Allowlist:
   - src/window.js: Regex mit (\?lernstart=(?:e1-verstaendnis|e1-abschluss|e1))?, verankert mit ^ und $. Bei Nichtübereinstimmung greift START_URL.
   - src/renderer/module.js: exakte Gleichheitsprüfung auf e1, e1-verstaendnis, e1-abschluss.
   - app.js: exakte Gleichheit, kein sectionId aus dem Parameter.
   - Test belegt: lernstart=e1-evil wird abgelehnt, lernstart=e1-abschluss&x=1 wird abgelehnt.
8. Profil-Isolation: Die Vorschau nutzt Academy-CLASSROOM-LEARNING-FLOW-ABSCHLUSS. Die älteren QA-Profile (inkl. LEARNING-FLOW und -II) und das Produktivprofil stehen auf der Verbotsliste. Die Vorschau kann also keine fremden Lernstände überschreiben.
9. payload-index.json: Hashes und Größen sind für geänderte Dateien nachgeführt, abschluss.js ist aufgenommen. Das ist Integritätspflege, kein Befund.
10. Tests: classroom-abschluss.test.js und classroom-final-polish.test.js, 17 von 17 bestanden (selbst ausgeführt). Die volle Suite habe ich nicht ausgeführt.

## Befunde

- OFFEN, HOCH (bestehend, nicht durch diese Änderung verursacht): Der iframe trägt sandbox="allow-scripts allow-forms allow-same-origin". Diese Kombination hebt den Sandbox-Schutz praktisch auf, sobald das Modul Inhalte aus gleicher Herkunft lädt. Der Befund bleibt unverändert offen und muss vor jeder Veröffentlichungsfreigabe geklärt werden. Er wird hier nicht als erledigt markiert. Die Änderung verschärft ihn nicht und mildert ihn nicht.
- INFORMATIV: Die QA-Allowlist erweitert die zulässigen Startwerte um einen festen, wirkungslosen Wert. Sie nimmt keine Nutzereingabe in Pfade oder Selektoren auf. Der Parameter wird nur für einen Vergleich genutzt.
- INFORMATIV: Die Allowlist-Regex in window.js erlaubt beliebige Pfade unter academy://app/ (Zeichen A-Za-z0-9./_-). Das ist unverändert gegenüber dem Vorstand und auf das eigene Schema begrenzt. Wer ACADEMY_START_URL setzen kann, hat bereits Kontrolle über den Prozess.

## Blocker für die lokale QA-Vorschau?

Nein. Die QA-Allowlist ist exakt, lokal, nur über die Umgebungsvariable der Vorschau-Skripte erreichbar und von Tests abgedeckt. Die Vorschau bleibt lokal (kein Push, kein Merge, kein Release, keine Installation).

## Grenzen der Prüfung

- Statische Prüfung von Diff und Tests, keine Laufzeit- oder Penetrationstests.
- Stand ist nicht committet. Nach dem Commit sollte der Hash im Bericht gegengeprüft werden.
- Nicht geprüft: volle Testsuite, die genaue Sandbox-Ausnutzbarkeit, Inhalte außerhalb des Diffs.
