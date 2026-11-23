# Operation Labor Experience – Sicherheitsprüfung des Prototyps

**Prüfer:** RoboCop, Security Officer
**Datum:** 2026-11-23
**Projekt:** DesoWorks Academy (Repo `D:\Desoworks\Workspace\Academy`)
**Branch laut Auftrag:** `feature/operation-labor-experience`, kein Push
**Prüfgegenstand:** `prototypes/labor-experience/` (`index.html`, `labor.js`, `labor-flaeche.js`, `labor.css`). Zusätzlich lesend betrachtet: `labor-flaeche.test.js` und `modules/it-systemintegration/web/js/lf3-diagnose-kern.js` (vom Prototyp nur geladen).
**Art der Prüfung:** rein lesend, nichtinvasiv. Außer dieser Datei wurde nichts geschrieben. Es wurde kein Port gescannt und nichts angegriffen.

## Urteil

| Feld | Wert |
|---|---|
| **Sicherheitsurteil** | **freigabe** (nur für den lokalen Prototyp zur Sichtprüfung) |
| **Schwere** | **keine** (bestätigte Schwachstellen: 0) |
| **Stable** | **Keine Stable-Freigabe.** Dieses Urteil gilt nicht für Veröffentlichung, Merge oder Auslieferung. Die endgültige Entscheidung liegt beim Commander. |

## Prüfpunkte

| # | Behauptung | Ergebnis | Nachweis |
|---|---|---|---|
| 1 | Keine echten Netzwerk- oder Windows-Befehle | **bestätigt** | Regex-Suche über alle Prototypdateien auf `fetch(`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, `child_process`, `require(`, `import(`, `eval(`, `new Function`, `cmd.exe`, `powershell`, `ping `, `ipconfig`, `nslookup`, `netsh`, `ActiveXObject`, `WScript`, `window.open`, `navigator.`, `postMessage`: keine Treffer im Produktivcode. Treffer gab es nur in `labor-flaeche.test.js` (Testcode, `require` von `node:test`, `node:fs`, `node:path` und der beiden Quellen) und im Kommentar in `labor.js` Zeile 1 (der Kommentar verneint Zugriffe). `ping-ip` und `ping-name` sind nur Aktions-IDs. Sie rufen in `labor-flaeche.js` `kern.beobachtungen(fallId, aktion)` auf, das fest einprogrammierte Daten liefert (`lf3-diagnose-kern.js`, Z. 261–267). Alle IP-Adressen (`10.20.30.x`) und der Host `auftrag.werkstatt-nord.test` sind reine Textdaten. |
| 2 | Kein localStorage / sessionStorage | **bestätigt** | Keine Treffer für `localStorage`, `sessionStorage`, `indexedDB`, `document.cookie` in `index.html`, `labor.js`, `labor-flaeche.js`, `labor.css` und im geladenen Kern. Der gesamte Zustand liegt in einem Objekt im Arbeitsspeicher (`starten()` und `kopie()` in `labor-flaeche.js`). Ein Neuladen setzt alles zurück. Es werden keine Lernstände geschrieben. |
| 3 | Keine Änderung an Signatur, Sandbox, Update oder Modulversion | **bestätigt** | `git status --short` zeigt nur untracked Dateien (`??`), keine geänderte getrackte Datei (kein ` M`). `git diff --stat HEAD -- modules src` ist leer. Unter `modules/` und `src/` gibt es keine neuen Dateien. Der Prototyp liegt in `prototypes/` (untracked, außerhalb des Moduls). Keine Prototypdatei enthält Schreibzugriffe auf das Dateisystem (Suche auf `writeFile`, `appendFile`, `mkdir`, `unlink`, `rmSync`, `spawn`, `exec`, `createWriteStream`: keine echten Treffer. Der einzige Treffer ist `bezeichnet.` in einem Begriffstext, ein Fehlalarm der Mustersuche `net\.`). In `*.json`, `*.js`, `*.yml`, `*.yaml`, `*.cjs` und `*.mjs` im Repo kommt der Text `prototypes` nicht vor. Ich habe keine Verpackungs- oder Build-Konfiguration gefunden, die den Ordner namentlich erfasst. |
| 4 | Keine Abhängigkeit von der Hosted-Web-Freigabe | **bestätigt, mit Hinweis** | Keine absolute URL (`http://`, `https://`) in HTML, JS und CSS. Alle Verweise sind relative Pfade, daher lässt sich der Prototyp lokal öffnen (`file://` oder lokaler Server) und braucht keine Veröffentlichung. Es gibt weder Update-Check noch Telemetrie. Hinweis: Der Prototyp nutzt aus `modules/it-systemintegration/web/` nur lesend `css/styles.css`, `assets/desoworks/favicon.svg`, `assets/desoworks/logo-orbital-werkstatt.svg` und `js/lf3-diagnose-kern.js`. Das ist eine Dateiabhängigkeit, keine Abhängigkeit von der Freigabe. Wenn diese Dateien später verschoben werden, bricht die Optik des Prototyps. |
| 5 | Kern wird nur lesend geladen | **bestätigt** | `index.html` Z. 102 bindet `lf3-diagnose-kern.js` per `<script src>` ein. `labor.js` nutzt das Objekt `window.LF3_DIAGNOSE` nur zum Lesen und Aufrufen von `beobachtungen`, `bewerten`, `hilfe`, `musterloesung`, `ursachen` und `massnahmen`. Es gibt keine Zuweisung an `kern.*` und keine Änderung an Kern-Daten. `labor.js` bricht ab, wenn `kern.netzwerkzugriff` oder `flaeche.netzwerkzugriff` nicht `false` ist (Z. 6). Der Kern selbst enthält keine Netzwerk-, Storage-, `eval`- oder `innerHTML`-Zugriffe (eigene Suche, keine Treffer). |

## Weitere Beobachtungen (kein Befund)

- **Ausgabe in die Seite:** Im ganzen Prototyp wird nur `textContent` und `createTextNode` verwendet. Es gibt kein `innerHTML`, `outerHTML`, `insertAdjacentHTML` oder `document.write`. Damit ist keine HTML-Einschleusung über Daten möglich.
- **Eingaben:** `location.hash` wird nur per `indexOf` auf feste Wörter (`dunkel`, `kontrast`, `nach-pruefung`) geprüft und nie in die Seite geschrieben. Der Darstellungswähler akzeptiert nur `hell`, `dunkel`, `kontrast`. Der Kern prüft Eingaben gegen feste Listen (max. 20 Einträge, max. 40 Zeichen, nur bekannte IDs).
- **Formular:** `<form id="diagnose">` hat kein `action`. Der Submit wird mit `preventDefault()` abgefangen. Es wird nichts versendet.
- **Isolation vom Betriebssystem:** Keine Prozess-, Datei-, Clipboard- oder Geräte-APIs. Der Prototyp ist eine Simulation. Er setzt `simulation: true` und `netzwerkzugriff: false`.
- **Tests:** `node --test prototypes/labor-experience/labor-flaeche.test.js` lief lesend: 10 Tests, 10 bestanden, 0 fehlgeschlagen. Ein Test prüft selbst, dass die Prototypdateien keine verbotenen Aufrufe und keine Ursachen-Hinweise enthalten. Das ist eine Hilfsprüfung. Meine eigene Suche oben ersetzt sie nicht.

## Hinweise zur Härtung (INFORMATIV / NIEDRIG, nicht blockierend)

1. **Content-Security-Policy fehlt** in `index.html`. Für den lokalen Prototyp ist das unkritisch. Bei einer späteren Übernahme in die ausgelieferte Navigation sollte die CSP der Academy-Seiten gelten (z. B. `default-src 'self'`).
2. **Verpackung:** Bevor irgendetwas aus diesem Zweig in ein Release geht, sollte jemand gegen die tatsächliche Paket-Allowlist prüfen, dass `prototypes/` nicht mit ausgeliefert wird. Meine Suche nach dem Namen war negativ. Eine Allowlist mit allgemeinen Mustern (z. B. `**/*`) habe ich nicht ausgeschlossen.
3. **Branch-Hygiene:** Der Prototyp ist untracked. Bei einem späteren Commit sollten nur `prototypes/labor-experience/` und die zugehörigen Dokumente aufgenommen werden. Das ist Sache des Commanders und von Jarvis.

## Grenzen der Prüfung

- Es wurde nur der Prototyp geprüft, nicht das ganze Repo und nicht die Module selbst.
- Statische Prüfung des Quelltexts plus ein Testlauf. Der Prototyp wurde nicht im Browser ausgeführt (kein Laufzeit-Netzwerkmitschnitt, keine DevTools-Prüfung). Die Aussagen zu Netzwerk und Storage stützen sich auf den Quelltext und die Suche, nicht auf einen Browser-Mitschnitt.
- Die Aufteilung `git status` und `git diff` gilt für den Zeitpunkt der Prüfung. Spätere Änderungen sind nicht abgedeckt.
- Nicht bewertet: Didaktik, Verständlichkeit, Barrierefreiheit und ob die Grafik die Ursache verrät. Das gehört zu GLaDOS und Terminus.
- Die Schwachstellensuche war regelbasiert (Muster). Ein Muster-Treffer ist kein Beweis, ein Nicht-Treffer ist nur so gut wie das Muster.
- Historische Prüfberichte wurden nicht als Ersatz verwendet.

## Empfehlung an den Commander

Der Prototyp darf lokal zur Sichtprüfung geöffnet werden. Es gibt keine bestätigte Sicherheitslücke und keine Änderung an Signatur, Sandbox, Update oder Modulversion. Diese Aussage ist **keine Stable-, Merge- oder Veröffentlichungsfreigabe**. Für die Übernahme der beiden weiteren Fälle (IP, DNS) und jede spätere Integration ist eine neue Nachprüfung nötig.
