# Operation POLARIS – unabhängige Code-QA

**Datum:** 21.12.2026 · **Prüfung:** GLaDOS · **Worktree:** `D:\Desoworks\Workspace\Academy-nav-b`

**Codeurteil: EINGESCHRÄNKT. Release-Gate: NICHT BESTANDEN.** Der Diff setzt die vereinbarten Kernpfade um, aber die Fortschrittsanzeige aktualisiert nicht alle sichtbaren Werte. Zwei weitere Befunde betreffen gespeicherte Übungsstände und den Tastaturfokus. Die Oberflächen wurden in diesem Auftrag nicht live in Electron geprüft.

## Kandidat und Prüfnachweis

- Branch `feature/academy-nav-b`, HEAD `46c6209af9fcd19d2025ee0aa1d3222df7f70272`; keine Änderungen an getrackten Dateien vorgefunden. Geprüft: `c85ae94..46c6209`. Auf `7a30f53` folgt nur die Aktualisierung von Payload-Index und Manifestgröße. `git diff --check c85ae94..46c6209`: Exit 0.
- Eigenständig ausgeführt: `node --test tests/polaris-stabilisierung.test.js` → Exit 0, 6 bestanden, 0 fehlgeschlagen. Die Tests bestätigen u. a. Speicherbenachrichtigung und `/31`-/`/32`-Kernwerte; die CSS-/Navigationsasserts prüfen Quellmuster, keine sichtbare Darstellung oder Benutzerinteraktion.
- Zusätzlich gezielter Node-Vergleich der alten und neuen DHCP-Auswertung, ohne Änderung von Projektdateien oder lokalen Benutzerdaten (Q2 unten).
- Separater Nachweis von Rick: `node --test tests/*.test.js` nach Index-Aktualisierung → Exit 0, 358 bestanden, 0 fehlgeschlagen. Die fünf vorherigen Fehler betrafen laut Rick den veralteten Payload-Index, nicht die Rechenlogik. Kein zweiter Volltest in diesem Auftrag.

## Abgleich der sieben Kriterien

| Kriterium | Befund im Diff |
|---|---|
| Theme beim Wechsel in Lernzielkontrollen | Nachvollziehbar umgesetzt: Der bestehende Linkpfad übernimmt `academy-theme` für interne HTML-Ziele (`web/js/navigation.js:364–405`), `src/protocol.js:104–126,200–203` setzt den Wert am HTML-Root. `web/css/styles.css:23–30,461–487` bindet die Kurzvariablen an die Theme-Rollen und wertet `data-academy-theme` direkt aus. Die gesperrte LF3-Lektionsabnahme ist die dokumentierte Ausnahme vom zentralen Modul-Stylesheet. Kein visueller Electron-Nachweis. |
| Lernfeldauswahl öffnet das Feld | Link, Hash und `details#feld-…` stimmen überein. `navigation.js:270–314` öffnet Jahr und Feld, scrollt zum Feld und markiert die Auswahl. Derselbe Link kann ein manuell geschlossenes Feld erneut öffnen; Direktaufrufe werden nach dem Seitenaufbau behandelt. `web/js/startseite.js:71–113` legt die Ziele an. |
| Fortschritt ohne Reload | Teilweise: Bekannte `localStorage`-Schreib- und Löschvorgänge lösen eine Benachrichtigung aus (`web/js/fortschritt.js:499–533`); der Listener aktualisiert Haken und prüft sie auch bei Wiederherstellung aus dem Seiten-Cache (`navigation.js:317–330`). Der Feldzähler bleibt davon unberührt (Q1). |
| Antwort-Randomisierung nur passend zum Versuch | Die LF3-Übungen speichern eine Anzeigereihenfolge und bewerten per Options-ID bzw. ursprünglichem Index (IPv4-Einstieg, im Katalog `lf3-ipv4`). Das Diagnoselabor speichert die Reihenfolge pro Auftrag und mischt bei einem neuen Versuch. Keine neue Randomisierung in den Lernzielkontrollen. Die Reihenfolge bleibt im begonnenen Versuch stabil; inhaltlich ersetzte Fragen behalten allerdings alte Antwort-IDs (Q2). |
| Back-to-Top | Zentraler Button mit sichtbarem Fokus, Scrollschwelle und Rücksicht auf reduzierte Bewegung (`navigation.js:333–362`, `web/css/nav-b.css:657–687`). Scrollfunktion vorhanden; Fokusrückgabe greift auf mehreren LF3-Seiten nicht (Q3). |
| Subnetting, `/31` und `/32` | Nur Darstellung geändert: Kartenlayout und Zeilenumbrüche, Kennzahl aus bestehendem `tn.nutzZahl`, Sonderfalltext aus `tn.nutzbar` (`web/js/ipv4-rechner.js:724–744`); Rechenkern und Limited-Broadcast-Behandlung unverändert. Der lokale Test bestätigt zwei Endpunkte für ein gewöhnliches `/31` nach RFC 3021 und eine Einzeladresse ohne gerichteten Broadcast für ein gewöhnliches `/32`. Keine neue Rechenlogik erforderlich. Layout bei kleinen Fensterbreiten nicht live geprüft. |
| Mira-DORA | `web/module/lf3-dhcp.html:64–79` erklärt Discover, Offer, Request und Acknowledgment (ACK) in Reihenfolge, mit Sender und Empfänger auch im Text. Offer ist noch keine Zuteilung; ACK bestätigt sie befristet (Lease). Adresse, Maske, Gateway und DNS sind konsistent mit dem Mira-Pfad; die Übung fragt Reihenfolge und Bestätigung ab. |

Die `web/`-Pfade sind relativ zu `modules/it-systemintegration/`.

## Befunde

### Q1 · Mittel · Feldzähler bleibt nach Fortschrittsänderung stehen

**Belegt im Code, nicht live reproduziert.** `startseite.js:27–30,78–84` berechnet den Text in `.overview-field-count` nur beim Aufbau der Übersicht. `navigation.js:319–330` ändert ausschließlich `.abschlusszeichen` unter Links mit `data-progress-id`. Wird die Übersicht aus dem Seiten-Cache wiederhergestellt, kann daher der Haken aktuell sein, der Zähler daneben aber den alten Wert zeigen. Prüffall: Lernfeldübersicht öffnen, eine Lektion abschließen oder den Abschluss zurücksetzen, dann per Zurück zur zwischengespeicherten Übersicht. Erwartet: Haken und Feldzähler zeigen denselben Stand ohne Reload. Die aktuelle Wiederherstellungsroutine aktualisiert nur den Haken.

### Q2 · Mittel · Alter DHCP-Abschluss wird als richtige Antwort auf neue Fragen gewertet

**Lokal in der Auswertung reproduziert.** Aus `git show c85ae94:modules/it-systemintegration/web/js/lf3-dhcp.js` wurden die damals richtigen Options-IDs als Testdaten übernommen: `q1=automatisch`, `q2=adresse`, `q3=vier`, `q4=grenze`. Der Kandidat wertet diese Daten mit `checked=true` und `finish=true` weiterhin als vollständig richtig und zeigt rechnerisch 100 %. `q3` fragte vorher nach gelieferten Angaben, jetzt nach der DORA-Reihenfolge; `q4` vorher nach den Grenzen des Ablaufbilds, jetzt nach dem ACK. Die IDs wurden weiterverwendet (`lf3-dhcp.js:5,18–39,111–113`; Abschlussprüfung in `fortschritt.js:238–240`). Bestehenden historischen Fortschritt beizubehalten kann gewollt sein. Ihn als bereits gegebene Antwort auf neue Fragen vorzufüllen und auszuwerten, ist davon zu unterscheiden. Das Mischen der Anzeige ist nicht die Ursache.

### Q3 · Niedrig · Back-to-Top findet auf mehreren LF3-Seiten kein Fokusziel

**Belegt im Code, nicht live reproduziert.** `navigation.js:353–359` sucht nach dem Scrollen nur `#hauptinhalt`. Unter anderem die DHCP-, DNS-, IPv4- und Diagnoselektion haben stattdessen ein fokussierbares `<main id="main" tabindex="-1">` (z. B. `lf3-dhcp.html:50`). Der Button scrollt trotzdem nach oben; die vorgesehene Fokusrückgabe an den Inhalt bleibt aus, wenn der Button danach ausgeblendet wird. Prüffall: Auf einer betroffenen Seite weit nach unten scrollen, Button per Tab erreichen, mit Enter aktivieren und das Fokusziel prüfen.

## Release-Gate und Grenzen

**NICHT BESTANDEN.** Laut bereits belegtem Lead-Nachweis läuft RDM als `DESKTOP-EOS83R1\Dennis` mit erhöhten Rechten, nicht als `LabStudent`. Die nach dem Windows-Update wiederhergestellte Verbindung ersetzt keinen Electron-Student-Test. Der Nachweis für den Student-Updatepfad fehlt; alle bisherigen Release-Gates bleiben verbindlich. Kein DEV-Update; installierter Stand laut Übergabe `0.3.1-dev.10`. Das unvollständige OSI-Schaubild gehört nicht zum Kandidaten und ist kein Release-Blocker.

Einzige erstellte Datei: `POLARIS-CODE-QA.md`. Kein Produktcode geändert, kein Commit, Push, Packaging oder OptiPlex-Eingriff. Keine erneute Grafikarbeit; NIGHTFALL, IDENTITY und Rollback-Tag unverändert gelassen.
