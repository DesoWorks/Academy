# Operation NIGHT SHIFT – Academy: QA Arbeitspaket A

**Datum:** 20.12.2026 · **Prüfung:** GLaDOS · **Adressaten:** Rick und Commander  
**Prüfstand:** `3b9433e` auf `feature/academy-nav-b`, diff gegen `57d1e31`. Ausschließlich der ziehbare Präfixregler des Netzmasken-Labors.

## Urteil: NICHT BESTANDEN

**Ein reproduzierbarer Touch-Fehler (Schweregrad: mittel):** Ein zweiter Finger auf der Blase übernimmt einen laufenden Zug. Der erste Finger bewegt die Blase dann nicht mehr; der zweite kann das Präfix unbeabsichtigt ändern. Maus, Tastatur und Bedienung mit genau einem Finger funktionierten in den geprüften Ansichten. Der Fehler betrifft die Zuordnung der Geste, nicht den Präfixzustand oder die Rechenlogik.

## Befund A-01: Zweiter Finger übernimmt laufenden Zug

**Reproduktion:** Chrome 159.0.8154.108 headless, emuliertes Touchgerät mit zwei Kontaktpunkten, 390 CSS-px, Textgröße 100 %, Startpräfix `/24`. In zwei getrennten Browserläufen reproduziert.

1. Ersten Finger leicht links von der Blasenmitte aufsetzen und halten.
2. Zweiten Finger leicht rechts von der Blasenmitte aufsetzen, ohne den ersten loszulassen.
3. Ersten Finger nach links bis zum `/0`-Ende ziehen, zweiten Finger stillhalten.
4. Zweiten Finger nach rechts bis zum `/32`-Ende ziehen.

**Erwartet:** Der erste Finger behält seinen laufenden Zug. Ein zusätzlicher Kontakt soll ihn nicht stillschweigend übernehmen.  
**Beobachtet:** Nach Schritt 3 bleibt `/24`, obwohl ein `pointermove` des primären Fingers an der Blase ankommt und dessen Pointer Capture noch aktiv ist. Nach Schritt 4 setzt der zweite Finger `/32`. `pointerdown` überschreibt in `ipv4-rechner.js:390–397` den aktiven Ziehzustand ohne Prüfung auf einen bereits laufenden Zug. Danach akzeptiert der `pointermove`-Handler nur noch die neue Pointer-ID.  
**Beleg:** Beide Browserprotokolle zeigen `pointerdown` mit `pointerId=2`, `isPrimary=true`, dann `pointerdown` mit `pointerId=3`, `isPrimary=false`, anschließend `pointermove` des ersten Fingers. Gemessene Präfixe nach Bewegung des ersten bzw. zweiten Fingers: `24`, `32`. [Wiederholungsprotokoll](file:///C:/Users/Denni/AppData/Local/Temp/nightshift-a-ab54-browser-repeat.log) · [Screenshot des Endzustands](file:///C:/Users/Denni/AppData/Local/Temp/nightshift-a-ab54-second-finger-on-bubble.png). Der Screenshot zeigt `/32` nach Schritt 4; der Kontaktwechsel ist im Ereignisprotokoll belegt.

## Abnahmekriterien

| Kriterium | Nachweis |
| --- | --- |
| Ein Präfixzustand über `setPrefix` | `initLab` hält `state.prefix`. Die Blase schreibt nur den Wert in `#lab-regler` und sendet ein bubbling `input`; dessen bestehender Handler ruft `setPrefix(Number(regler.value))` auf. `zieht` speichert nur Pointer-ID und Griffversatz, kein zweites Präfix. Siehe `ipv4-rechner.js:366–399`. |
| Maus: Blase und nativer Griff | Bei 1240 CSS-px am Rand der Blase gegriffen und außerhalb der Blase weitergezogen: alle 33 Stufen `/0` bis `/32` und genau 33 durch die Blase ausgelöste `input`-Ereignisse auf `#lab-regler`. `lab-zieht` nach Loslassen entfernt. Der native Reglergriff erreichte separat `/0` und `/32` mit browsergenerierten `input`-Ereignissen. |
| Tastatur | Mit Tab von Plus zum nativen Regler; Pos1 `/0`, Bild hoch `/8`, Pfeil rechts `/9`, Pfeil links `/8`, Bild runter `/0`, Ende `/32`, Bild hoch bleibt `/32`, Bild runter `/24`. Der bestehende PageUp/PageDown-Handler ist im Diff unverändert. |
| Zugänglichkeit und Hit-Test | Blase unverändert `aria-hidden="true"` und im Chrome-Accessibility-Baum ignoriert. Der native Regler bleibt als `slider` exponiert und setzt `aria-valuetext`. Berechnet: `pointer-events: auto`, `touch-action: none`; `elementFromPoint` trifft die Blase. |
| Touch mit einem Finger | Bei 390 CSS-px / 100 % sowie 561 CSS-px / tatsächlich wirksamen 200 %: `/24 → /0 → /32`, auch mit vertikalem Zuganteil. `pointerup` und `pointercancel` beenden den Zug; ein neuer Zug nach Abbruch erreichte `/16`. A-01 betrifft den zusätzlichen Touchkontakt. |
| Schmale Ansicht und Textvergrößerung | Bei 390 und 561 CSS-px: Blase an beiden Enden im sichtbaren Bereich und greifbar, kein horizontaler Überlauf in Dokument oder Reglerbox. Bei 320 CSS-px ebenso greifbar, aber die Einstellung 200 % vergrößert die Wurzelschrift dort nicht: effektiv 17 px, wie bei 100 %. Gegenprobe auf `57d1e31`: ebenfalls 17 px bei beiden Einstellungen. Ursache: unverändertes `styles.css:430–434`; **kein durch Paket A eingeführter Fehler**. Tatsächlich 200 % bei 320 CSS-px damit nicht über die App-Einstellung geprüft. |
| Synchronisation und Rechenlogik | Bei allen 33 per Maus erreichten Präfixen stimmten Regler, Blase, große Anzeige, ARIA-Wert, Status, Nahwerte, dezimale Maske in der Bitdarstellung und genau eine aktive Tabellenzeile überein. `/0`: `0.0.0.0`, 4.294.967.296 gesamt, keine gewöhnliche LAN-Zahl. `/32`: `255.255.255.255`, eine Adresse, Hostroute. Der Commit-Diff ändert keine Berechnungsfunktion. |
| Subnetting bleibt geschlossen | HTML unverändert. Der Reiter ist in `3b9433e` als „Subnetting (geschlossen)“ beschriftet und öffnet nur den Platzhalter „Subnetting ist noch geschlossen“ / „Noch nicht freigegeben“, kein Labor. |

## Prüfstand und Grenzen

- Port 4183 antwortete mit HTTP 200, lieferte zum Prüfzeitpunkt jedoch bereits geändertes HTML, CSS und JavaScript aus dem Arbeitsbaum, einschließlich eines geöffneten Subnetting-Labors. Für das Urteil wurde stattdessen der Inhalt von `3b9433e` direkt aus Git über eine isolierte lokale Vorschau ausgeliefert. Die drei Dateien des Rechners waren bytegleich mit den Git-Blobs. Port 4183 blieb unverändert in Betrieb.
- `git diff --check 57d1e31 3b9433e`: Exit 0; nur `ipv4-rechner.js` und `ipv4-rechner.css` im Commit-Diff. `node --test tests/datapacket-netzmaske.test.js tests/datapacket-phase2.test.js` auf separat extrahierten Commit-Dateien: **18 bestanden, 0 fehlgeschlagen**, Exit 0. Die eigenen Browserläufe meldeten keine JavaScript-Ausnahmen, Konsolenwarnungen oder fehlgeschlagenen Netzwerkanfragen.
- Touch wurde über Chrome DevTools emuliert, nicht auf physischer Hardware geprüft. Kein anderer Browser, keine vollständige Academy- oder Sicherheitsprüfung. Kein Produktcode geändert, kein Commit, kein Push.
