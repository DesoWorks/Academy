# DEV.22 – Startseite FISI und Tutorfenster (Jarvis)

Worktree: `D:\Desoworks\Workspace\Academy-athena-dev22-jarvis`, Branch `feature/athena-dev22-jarvis`, Basis `d89fbd3`.
Kein Commit, kein Push, kein Installer, keine Live-Anfrage. Auth-Kern, `athena-live.js`, `datenschutz.js`, `package.json`, Katalog, Frage-Daten und Lernfortschrittsschlüssel sind unverändert.

## Stand der Prüfung

- **Implementiert:** alle unten genannten Punkte.
- **Tests geschrieben, aber nicht ausgeführt:** In diesem Arbeitspaket stand keine Shell zur Verfügung. `tests/dev22-ux.test.js` und der neue Fall in `tests/athena-tutor-zustand.test.js` sind ungeprüft. Rick oder GLaDOS führen `npm test` aus.
- **Nicht gesehen:** Kein laufendes Fenster, keine Sichtprüfung in Hell oder Dunkel (siehe unten).

## Startseite (`modules/it-systemintegration/web/js/startseite.js`, `css/startseite.css`)

1. **Fortschrittsbalken je Lernfeld.** Natives `<progress>` mit `max` = zählbare Lektionen und `value` = abgeschlossene. Zählung: `completionCount` (Zähler) und neues `countableCount` (Nenner) verwenden dieselbe Regel (`fortschritt !== "isoliert"` und Lektion offen). Neben dem Balken steht der Stand als Text („2 von 5 Lektionen“), der Balken hat ein eigenes `aria-label`. Felder ohne zählbare Lektion (gesperrt, geplant) bekommen keinen Balken, weil ein Maximum 0 keine Aussage hat; ihr bisheriger Zeilentext bleibt. `aktualisiereFeldzaehler` führt Balken und Text bei `lernfortschritt-geaendert` und `pageshow` mit.
2. **Jahre geschlossen.** Der Default `year.jahr === 1` entfällt. Neuer Schlüssel `it-ausbildung.uebersicht-aufklappzustand.v2`; v1 wird nicht mehr gelesen. Gespeichert wird nur noch eine echte Nutzeränderung (toggle), nicht mehr der Startzustand. Das alte Verhalten schrieb jede Vorgabe sofort in den Speicher; daher die Altlast in v1.
3. **Rückkehr aus einer Lektion.** Nennt `sessionStorage it-ausbildung.uebersicht-letztes-lernfeld.v1` ein Feld, das in der Übersicht vorkommt, öffnet nur dessen Jahr und das Feld. Alle anderen Jahre starten für diesen Aufbau geschlossen, auch wenn sie gespeichert offen waren. Dieser Rückkehrzustand wird nicht gespeichert; beim nächsten Aufbau ohne Rückkehr gilt wieder der gespeicherte Nutzerzustand. Andere Felder im geöffneten Jahr folgen ihrem gespeicherten Zustand. Unbekannte Feld-IDs werden ignoriert.
4. Keine neuen internen Statuswörter. Nutzertexte und `feldzeile` unverändert.

## Schwebende Schaltflächen (`src/renderer/shell.css`)

- ATHENA-Eule bleibt Piktogramm des Wiederaufrufs.
- Gleiche Formensprache wie Back-to-top (`nav-b.css`, unverändert): Kreis 2,9 rem, 2 px Akzentrand, Fläche, rechter Abstand `max(0.9rem, safe-area)`.
- Trefferfläche: zusätzlich `min-width/min-height: 44px`, damit sie auch bei kleiner Grundschrift nicht unter 44 px fällt.
- Abstand: `bottom` folgt jetzt ebenfalls der unteren Safe Area (`calc(max(0.9rem, env(safe-area-inset-bottom)) + 4.1rem)`, Standard 5 rem). Back-to-top endet bei 3,8 rem, also 1,2 rem Luft, kein Überlappen in der Standardlage.
- Hover ohne Farbumkehr (Hover-Fläche statt Akzentgrund), weil Augen und Feder der Eule in `--flaeche` gezeichnet sind und auf Akzentgrund verschwinden würden. Fokusring 3 px, Abstand 3 px wie Back-to-top. Ergänzt: `forced-colors` und Druck.
- Keine neuen festen Farben, nur vorhandene Variablen.

## Tutorfenster (`src/renderer/athena-tutor.js`, `shell.css`)

- **Fehler behoben:** In `shell.css` stand nach `.academy-tutor-abbrechen` eine verirrte `}`. Nach CSS-Parsing verwirft das die folgende Regel `.academy-tutor-senden` (Senden-Knopf ohne Primärfarbe). Klammer entfernt.
- **Statuszeilen:** `.academy-tutor-status` und `.academy-tutor-hinweis` brechen um (`white-space: normal`, `overflow-wrap: anywhere`) statt mit `nowrap`/`ellipsis` abgeschnitten zu werden. Fehlerzeile bricht bereits um.
- **Keine Platzhalter:** Neues `anzeigeText` lässt Nicht-Strings, Leerraum sowie `undefined`, `null`, `NaN`, `[object …]` weg. Gilt für Modell, Verbindung und Fehlerdetail. `fehlerZeile` setzt die Fehlermeldung zusammen und lässt einen fehlenden oder unbrauchbaren Code weg, statt `Code: [object Object]` oder ein leeres `Code: ` zu zeigen. Das bisherige Format „Fehler: … Code: kontingent. Detail“ bleibt für gültige Codes gleich.
- **Hell/Dunkel:** Tutor-Text, Blasen, Eingabe und Knöpfe nutzen bereits ausschließlich Tokens (`--text`, `--flaeche`, `--hintergrund`, `--primaer-*`, `--signet`, `--rahmen`, `--hover-*`). Kein hart codierter Farbwert im Tutor-Block gefunden, daher keine Umstellung nötig.
- Enter/Shift+Enter, Position, Größe, Zustand, Verlauf und Prüfungssperre unverändert.
- **Datenschutz:** Nur CSS für `.athena-hinweis-block` (Blockabstand, Überschrift, Absätze, Listen) vorbereitet. `athena-live.js` nicht angefasst; die Klasse existiert dort noch nicht.

## Ohne laufendes Fenster nicht gesehen

- Tatsächliche Darstellung des Balkens in Electron/Chromium in Hell und Dunkel, besonders Kontrast `--farbe-akzent` auf `--farbe-geplant-flaeche`.
- Ob Back-to-top im Modul-iframe und die Eule im Shell-Dokument exakt übereinander liegen. Beide rechnen vom jeweiligen Viewport; liegt der iframe nicht bündig am rechten/unteren Fensterrand, kann die Ausrichtung abweichen.
- Umbruch langer Modellnamen in der Kopfzeile bei schmalem Fenster und Höhe der Kopfleiste danach.
- Wirkung der zuvor verworfenen `.academy-tutor-senden`-Regel: Der Senden-Knopf ist jetzt primärfarben; das ist die ursprüngliche Absicht, wurde aber nie sichtbar geprüft.
- Zugänglicher Name der Feldzeile: `summary.textContent` verbindet Titel, Zähler und Balkentext ohne Trennzeichen (vorbestehend für Titel und Zähler).

## Offen

- `npm test` ausführen, Sichtprüfung Hell/Dunkel, Screenshot Eule neben Back-to-top.
- Fensterknöpfe im Tutor-Kopf (2 rem) liegen unter 44 px; nicht Teil dieses Auftrags, Entscheidung offen.
