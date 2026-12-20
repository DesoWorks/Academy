# Logo-Korrektur – Navigation B

Stand: 20.12.2026. Branch `feature/academy-nav-b`, Ausgang `dbfb566`. Kein Push, kein Merge. Keine Navigationsüberarbeitung. Kein neues Logo.

## Ursache

Die Screenshots des Navigationsabschlusses kamen von `http://127.0.0.1:8766/`. Dieser Vorschauserver lieferte die vorhandene SVG-Datei mit HTTP 200 und ohne `Content-Type`. Chromium zeichnet eine SVG-Datei in `img` nur, wenn der Typ `image/svg+xml` ist. Deshalb stand in der vorhandenen Logofläche ein kaputtes Bildsymbol. Der Pfad war nicht leer.

## Geprüft, nicht die Ursache

- Relativer Pfad in den Bereichsseiten: `assets/desoworks/logo-orbital-werkstatt.svg`. In den Lektionen: `../assets/desoworks/logo-orbital-werkstatt.svg`. Die Datei liegt dort, 1737 Bytes.
- Nutzlastindex `content/payload-index.json`: Pfad `web/assets/desoworks/logo-orbital-werkstatt.svg`, SHA-256 `bf41617193cb3b57fc2bc03c559696c1e467c316a3d7dcf3a5b87dacf18fb210`. Der Hash der Datei stimmt.
- Paketierung: `mimeFor` im Academy-Protokoll setzt `.svg` auf `image/svg+xml`. `resolveHostedFile` liefert die Datei nur bei passendem Installationshash. Der Index enthält sie. Ein fehlender Nutzlast-Eintrag war nicht die Ursache der Screenshots.

## Korrektur

Keine neue Datei. Keine Änderung an HTML, CSS oder am Nutzlastindex.

Die Wortmarke ist sichtbar, sobald dieselbe Datei mit `Content-Type: image/svg+xml` ausgeliefert wird. Geprüft am 20.12.2026 unter `http://127.0.0.1:8770/index.html` und `http://127.0.0.1:8770/module/subnetting.html`. Die Fläche zeigt die vorhandene Wortmarke, kein kaputtes Bildsymbol.

Die alte Vorschau auf Port 8766 muss denselben Typ senden. Ein Server ohne Typ wiederholt den Screenshot-Fehler, obwohl Datei, Pfad und Index stimmen.
