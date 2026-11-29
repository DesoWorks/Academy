# ROBOCOP – Sicherheitsprüfung Final Polish (LEARNING FLOW)

Projekt: DesoWorks Academy, Operation CLASSROOM / LEARNING FLOW
Prüfer: RoboCop, Security Officer. Nur lesend, keine Codeänderung, kein Push.
Stand: 2026-11-29

## Prüfgegenstand
- Worktree: `D:\Desoworks\Workspace\Academy-classroom-learning-flow`
- Branch: `feature/classroom-learning-flow`, HEAD `247da06`
- Arbeitsbaum: 11 geänderte Dateien (nicht committet) plus neue Dateien `src/renderer/learn/order.js`, `tests/classroom-final-polish.test.js` und Docs. Geprüft wurde der Diff `git diff 247da06` (Arbeitsbaum gegen HEAD).
- Diff-relevant gelesen: `web/js/app.js`, `web/js/bewertung.js`, `web/js/daten.js`, `web/index.html`, `src/protocol.js`, `src/renderer/learn/render.js`, `learn.css`, `order.js` (komplett), `scripts/classroom-learning-flow-preview.js`, Tests-Diffs.
- Nicht im Diff: `src/window.js`, `src/renderer/module.js`, `src/main.js` (per `git diff --stat` leer).

## Urteil
**KEIN SICHERHEITS-BLOCKER für die lokale QA-Vorschau.**
Es gibt aber einen **funktionalen Befund (F-1)** zum Start der Vorschau, den Jarvis vor der Sichtprüfung klären sollte. Der iframe-Sandbox-Befund **B-1 bleibt OFFEN**.

## Bestätigte Beobachtungen

### Keine neuen Rechte, kein Netzwerk, keine KI
- Suche in `src/renderer/learn/` und `modules/fachinformatiker-systemintegration/web/` (js, html) nach `fetch(`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, `mailto:`, `eval(`, `new Function`, `innerHTML`, `insertAdjacentHTML`, `<iframe`, `sandbox`, `window.open`, `openExternal`, `http(s)://`: **0 Treffer**. Im Diff kein KI-/Provider-Bezug.
- `protocol.js`: genau ein neuer Eintrag in `HOST_ASSETS`: `/__academy/learn/order.js` -> `learn/order.js`. Statische Allowlist, feste Zuordnung, kein Pfadparameter, kein Wildcard. Keine Ausweitung.
- `order.js`: reine Funktion ohne DOM, Netzwerk oder Dateizugriff. Fisher-Yates mit `Math.random`, `wendeAn` filtert unbekannte IDs heraus (`.filter(Boolean)`), Bewertung bleibt an IDs.
- `render.js`: neuer Schalter `spec.orderFixed`, Speicherung der Reihenfolge nur im bestehenden Lernstand (`dok.progress.orders`) über den vorhandenen `speicher.sichere()`. Darstellung über `textContent`/`el()`, kein HTML-Einschleusen. `spec.random` kommt nur vom aufrufenden Code, nicht aus Nutzereingaben.
- `app.js`/`bewertung.js`: Text- und Anzeigeänderungen. Die Mehrfachauswahl markiert nur noch gewählte Aussagen (`OPTIONSMARKE` ohne `fehlend`/`neutral`, Filter `if (!OPTIONSMARKE[u.lage]) return`). Das verringert die Informationspreisgabe vor der Musterlösung. Fachliche Urteilslogik (`richtig`/`teilweise`/`falsch`) im Diff unverändert, soweit lesbar. Der Kommentar nennt es ebenso.
- Technische Kennungen: In `daten.js` wurden positionsabhängige Formulierungen („Antwort a“, „Richtig sind a und b“) entfernt. Reine Texte.
- `learn.css`: nur Farbe/Fokus für `.dw-pruefen`. Kein Sicherheitsbezug.
- `payload-index.json`: Hashes/Größen wurden neu gesetzt. Stimmige Folge der geänderten Dateien. Ob die Hashes zu den Dateien passen, habe ich nicht nachgerechnet (siehe Grenzen).

### lernstart-Prüfung
- `app.js` (innerhalb des Moduls): akzeptiert per exaktem `===` nur `"e1-verstaendnis"` und `"e1"`. Alles andere führt zur Übersicht. Der Wert wird nie ausgegeben oder weitergereicht, IDs werden aus Konstanten gebaut (`eid(...)`). **Erfüllt die Vorgabe.**
- Zusätzliche Allowlist-Kette außerhalb des Diffs (unverändert gegenüber `247da06`):
  - `src/renderer/module.js:178` leitet nur den exakten Wert `"e1"` als Konstante an das iframe weiter.
  - `src/window.js:124` lässt als `ACADEMY_START_URL` nur `...(\?lernstart=e1)?(#...)?` zu, sonst Fallback auf `START_URL`.

## Befunde

### F-1 – Vorschau-Start `e1-verstaendnis` wird von der Shell abgewiesen (funktional, kein Sicherheitsrisiko)
- **Risikostufe:** INFORMATIV für Sicherheit (verhält sich fail-closed). Für die QA-Vorschau relevant.
- **Beobachtung:** `scripts/classroom-learning-flow-preview.js` setzt jetzt `ACADEMY_START_URL=academy://app/module.html?lernstart=e1-verstaendnis#desoworks.fachinformatiker-systemintegration`.
- **Nachweis:** Die Regex aus `src/window.js:124` ausgewertet (code_run): neue URL -> `false`, alte URL mit `lernstart=e1` -> `true`. Die neue URL wird also verworfen und die Vorschau startet mit `START_URL`. Zusätzlich reicht `module.js:178` nur `"e1"` weiter, sodass der neue Zweig in `app.js` über die Shell nicht erreichbar wäre.
- **Auswirkung:** Die Vorschau landet nicht direkt bei den Verständnisfragen. Keine Rechteausweitung, im Gegenteil: die Allowlist greift.
- **Einschränkung:** Ich habe die App nicht gestartet. Das Ergebnis folgt aus Code und Regex-Auswertung, nicht aus einem Laufzeitnachweis.
- **Empfehlung (Entscheidung Commander/Jarvis):** Entweder die Vorschau bei `lernstart=e1` belassen oder `window.js` und `module.js` bewusst um genau den zweiten Konstantenwert `e1-verstaendnis` erweitern (Regex `(\?lernstart=(e1|e1-verstaendnis))?`, Weitergabe nur über Konstanten-Vergleich). Eine freie Weitergabe des Parameterwerts wäre abzulehnen. Ein Test, der beide Werte festschreibt, fehlt: In `tests/` gibt es keinen Treffer für `lernstart` bzw. `e1-verstaendnis`.
- Hinweis zum Auftrag „nur exakt e1 und e1-verstaendnis“: Dies gilt für `app.js`. Die Shell-Kette erlaubt weiterhin nur `e1`, also strenger.

### B-1 – iframe-Sandbox `allow-scripts allow-forms allow-same-origin` – **OFFEN**
- **Fundstellen (unverändert zum Stand `247da06`):** `src/renderer/module.js:127` und `:167`.
- **Zusammenhang:** Beide Zeilen liegen in keinem Diff-Hunk dieses Final Polish. Die Lage ist weder besser noch schlechter geworden. **Nicht als erledigt markiert.**
- **Risikostufe:** wie im Bericht `ROBOCOP-SICHERHEIT.md` (B-1) geführt, offen. Für die lokale QA-Vorschau mit ausschließlich gebündeltem Eigeninhalt kein Blocker. Vor Release oder vor fremden Modulen neu zu bewerten.

## Grenzen der Prüfung
- Statische Prüfung des Diffs und der Allowlist. Kein App-Start, kein Netzwerkmitschnitt, keine IPC-Aufrufe.
- Tests nicht ausgeführt, `payload-index.json`-Hashes nicht nachgerechnet.
- Die Suche deckt `src/renderer/learn/` und `modules/.../web/` ab, nicht den gesamten Quellbaum.
- Der Datei-Diff gegen `247da06` ist ein Arbeitsbaum-Diff. Es gibt noch keinen Commit mit diesem Stand.

## Empfehlung
1. Lokale QA-Vorschau: freigegeben aus Sicherheitssicht (kein Blocker), Freigabe der Prüfung liegt beim Commander.
2. F-1 vor der Sichtprüfung klären, damit die Vorschau wirklich bei den Verständnisfragen landet.
3. B-1 weiter offen führen. Keine Release-Freigabe aus diesem Bericht.
