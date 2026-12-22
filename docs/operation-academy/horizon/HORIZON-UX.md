# HORIZON Arbeitspaket C: UX und technische Konsistenz

Branch: feature/academy-nav-b. Ausgangs-HEAD: 8926949. Kein Push, kein Merge, kein Packaging, keine Versionsänderung, kein Publish, keine Neuinstallation.

## Befunde (im Code belegt)

1. Gemeinsame Komponenten sind vorhanden. `navigation.js` liefert Bereichsnavigation, Fortschrittshaken und die zentrale Zurück-nach-oben-Schaltfläche (Fokus auf `#hauptinhalt` bzw. `main#main`). Ein Test belegt: Jede Modulseite außer `lf3-abnahme.html` lädt `navigation.js`.
2. `lf3-abnahme.html` bindet bewusst keine gemeinsamen Komponenten ein. Die Ausnahme ist durch die Tests `lf3-csp` und `polaris-stabilisierung` dokumentiert. Nicht verändert.
3. Antwort-Randomisierung gab es zur Laufzeit nur in den LF3-Lektionen (dhcp, dns, client-anbindung, ipv4-konfiguration, verbindung-eingrenzen), im Diagnoselabor, in LF8 und LF9. Die Lektionen in LF1, LF2, LF4, LF5, LF6 und LF7 zeigten Optionen in statischer Datenreihenfolge. Die Optionstexte verweisen nicht auf Positionen (Stichprobensuche), ein Mischen der Anzeige ist fachlich zulässig.

## Änderung

- `modules/it-systemintegration/web/js/navigation.js`: neue zentrale Komponente `antwortenMischen` mit der reinen Funktion `mischOrdnung`.
  - Ordnet nur die DOM-Reihenfolge der Antwortzeilen innerhalb `#questions .opts` um. `input.value` (Options-ID), `input.name`, Speicherschlüssel und Bewertung bleiben unberührt.
  - Reihenfolge je Frage in `sessionStorage` (`academy.antwortordnung.<seite>.<frage>`), nicht im Lernspeicher. Beschädigte oder unpassende Einträge werden durch eine neue gültige Permutation ersetzt.
  - Die Originalreihenfolge wird vermieden (Wiederholung, danach Rotation als Rückfall).
  - Geltungsbereich: `data-lernfeld` lf1, lf2, lf4, lf5, lf6, lf7 und die Seite `lf3-fehlerbild-protokoll`. Ausgenommen: Seiten mit eigener Mischung, Lernzielkontrollen (`lernziel`, `kontrolle`) und `abnahme`.
- `modules/it-systemintegration/content/payload-index.json`: mit `scripts/regenerate-payload-index.js` neu erzeugt (ein Eintrag geändert: `web/js/navigation.js`). Manifestgröße unverändert.
- `tests/horizon-ux.test.js`: neu, 7 Tests.

## Verifikation (ausgeführt)

- `node --test tests/horizon-ux.test.js tests/polaris-stabilisierung.test.js`: 14 von 14 bestanden. Zwischenstand: Zwei Fehler in meinem ersten Testentwurf. Ein echter Mangel der Mischfunktion (konstanter Zufallswert ergab Identität) wurde behoben, ein zu enger Test wurde auf `o.value` oder `o.id` angepasst.
- `node scripts/regenerate-payload-index.js --check`: Exit 0 nach dem Commit.
- `npm test` (gesamte Suite) nach dem Commit: 370 Tests, 370 bestanden, 0 fehlgeschlagen, Exit 0.
- Zwischenbefund: `lf01-identity` ("Altmodul bleibt unberührt") schlug bei gestagten, uncommitteten Änderungen am Modul fehl, weil er `git status` des Modulordners prüft. Nach dem lokalen Commit besteht er. Es wurde kein Test verändert.

## Nicht geprüft und Einschränkungen

- Keine visuelle Prüfung im Browser oder in Electron. Maus und Tastatur sind nur im Code nachvollzogen: Antworten sind native Radio-Eingaben in `label`-Elementen, Reihenfolge der Tab- und Pfeiltastenbedienung folgt der DOM-Reihenfolge, Zurück-nach-oben ist ein natives `button` und setzt den Fokus auf den Hauptbereich.
- Die Mischung wirkt nur auf Seiten mit `#questions` und `.opts`. Seiten mit anderer Struktur (zum Beispiel `lf1-ausbildungsbetrieb` mit `rollen-fragen` und `rollen-optionen`) werden nicht gemischt. Die Lernzielkontrollen bleiben in statischer Reihenfolge. Das ist ein offener Punkt.
- Die Mischung ist nur durch Funktions- und Strukturtests belegt, nicht durch einen Lauf im DOM.
- Weitere Lücken bei Navigation, Rücknavigation und Fortschrittsanzeige habe ich nicht belegt und daher nichts geändert. Das Audit-Skript (`_Temp/horizon-ux-audit.js`, außerhalb des Repos) habe ich nicht lückenlos ausgewertet.
- Browserplattform-Altlasten: keine in den gelesenen Dateien gesehen.

## Hinweis für die Release-Entscheidung

Der Inhalt von `it-systemintegration` hat sich geändert, die Modulversion in `academy-module.json` ist wie beauftragt unverändert (1.0.5). Ein bestehender Test belegt, dass eine gleiche Version mit anderem Inhalt abgewiesen wird. Vor einer Veröffentlichung braucht dieses Modul eine neue Version. Das ist eine Entscheidung für Rick und Terminus.

## Git

Lokaler Commit auf feature/academy-nav-b, nicht gepusht. `docs/operation-academy/polaris/osi/` bleibt untracked und wurde nicht mitgenommen.
