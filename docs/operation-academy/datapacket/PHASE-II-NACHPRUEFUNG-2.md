# Operation DATAPACKET – Phase II: zweite fachliche Nachprüfung

**Urteil: nicht bestanden.** Keine Freigabe.  
**Prüfstand:** 20.12.2026 · GLaDOS · `D:\Desoworks\Workspace\Academy-nav-b` · Branch `feature/academy-nav-b` · HEAD `17379589b823cf7de66c5be7a4aa753adaf03290`. Arbeitsbaum vor der Prüfung sauber.

Geprüft wurden ausschließlich die zwei offenen Befunde aus der [ersten Nachprüfung](PHASE-II-NACHPRUEFUNG.md) und die fünf beauftragten Kurzregressionen. A ist behoben. Bei B kennzeichnet die Ergebnisliste den Limited Broadcast jetzt korrekt. Der `/24`-Rechenweg vermittelt aber weiterhin eine falsche Einordnung.

## Befund A – `/0`: behoben

- **Präfix-Tabelle:** Die gerenderte `/0`-Zeile zeigt `/0 | 0.0.0.0 | 4.294.967.296 | keine übliche LAN-Zahl`. Unter „Üblicherweise nutzbare Adressen je Teilnetz“ steht keine Zahl mehr. [ipv4-rechner.js](../../../modules/it-systemintegration/web/js/ipv4-rechner.js), Z. 127; [ipv4-rechner.html](../../../modules/it-systemintegration/web/module/ipv4-rechner.html), Z. 16.
- **Seitenhinweis:** „Bei /1 bis /30 wird im üblichen Teilnetz die Netzadresse und die Broadcastadresse nicht als normale Geräteadresse genutzt. /0 gehört nicht zu dieser Regel.“ [ipv4-rechner.html](../../../modules/it-systemintegration/web/module/ipv4-rechner.html), Z. 17.
- **Einzelergebnis `0.0.0.0/0`:** `4294967294 (Lehrrechnung, kein gewöhnliches LAN)` steht nur unter „Adressen der Lehrrechnung“. Der Rechenweg nennt `255.255.255.255` „Limited-Broadcast-Adresse“ und sagt ausdrücklich, dass `2^32 − 2` keine Anzahl zuweisbarer Hostadressen ist. [ipv4-rechner.js](../../../modules/it-systemintegration/web/js/ipv4-rechner.js), Z. 70–75, 119–124.

## Befund B – Limited Broadcast: teilweise behoben, `/24`-Rechenweg offen

| Fall | Beobachtung im Browser und Quellnachweis |
|---|---|
| `255.255.255.255/31` | „nicht zwei Endpunkte: 255.255.255.255 ist Limited Broadcast“. Der Text nennt die Adresse ausdrücklich „kein verwendbarer Endpunkt nach RFC 3021“ und „nicht zuweisbar“. Es gibt keine Zeile „Letzte nutzbare Hostadresse“. [ipv4-rechner.js](../../../modules/it-systemintegration/web/js/ipv4-rechner.js), Z. 88–99, 119–124. |
| `255.255.255.255/24`, Ergebnisliste | „Blockende: 255.255.255.255 (Limited Broadcast, keine zuweisbare Hostadresse)“. Es gibt keine Zeile „Broadcastadresse“; die letzte nutzbare Hostadresse ist `255.255.255.254`. [ipv4-rechner.js](../../../modules/it-systemintegration/web/js/ipv4-rechner.js), Z. 54–55, 119. |
| Statischer `/32`-Hinweis | „255.255.255.255/32 bleibt die Limited-Broadcast-Adresse und ist keine Hostroute.“ [ipv4-rechner.html](../../../modules/it-systemintegration/web/module/ipv4-rechner.html), Z. 17. |

**Offen (fachlicher Lehrtext, mittel):** Rechner öffnen, `255.255.255.255` mit `/24` berechnen und den Abschnitt „Rechenweg mit deinen Werten“ lesen. Beobachtet: „Das Blockende 255.255.255.255 ist die Limited-Broadcast-Adresse, **nicht nur eine gerichtete Subnetz-Broadcastadresse**. Sie ist keine zuweisbare Hostadresse.“ Quelle: [ipv4-rechner.js](../../../modules/it-systemintegration/web/js/ipv4-rechner.js), Z. 94–96; Ausgabe unverändert über Z. 123. „Nicht nur eine“ lässt die Einordnung als gerichteten Broadcast bestehen. Die angenommene [Anforderung](PHASE-II-ANFORDERUNGEN.md#sonderfälle-keine-pauschale-formel), Z. 49, verlangt ausdrücklich „keine gerichtete Subnetz-Broadcastadresse“. Auch [RFC 1122 § 3.3.6](https://www.rfc-editor.org/rfc/rfc1122.html#section-3.3.6) führt Limited Broadcast und Directed Broadcast getrennt. Nennung und Nichtzuweisbarkeit sind somit nachgewiesen; die fachliche Abgrenzung im Rechenweg fehlt noch.

## Kurzregressionen

| Eingabe | Beobachtung | Quellnachweis (`ipv4-rechner.js`) |
|---|---|---|
| `192.0.2.1/31` | Zwei RFC-3021-Endpunkte: `192.0.2.0` und `192.0.2.1`; keine Broadcast-Zeile. | Z. 54–69, 98–99, 119 |
| `192.0.2.1/32` | Eine Adresse, `192.0.2.1`, als Hostroute; keine Broadcast-Zeile. | Z. 54–63, 98–99, 119 |
| `255.255.255.255/32` | „nicht zuweisbar (Limited Broadcast)“; keine Hostroute. | Z. 83–87, 98–99, 119–124 |
| `0.0.0.0` mit Maske `255.255.0.255` | Meldung „Die Netzmaske ist nicht zusammenhängend.“ Nur `#ip-prefix-mask` hat `aria-invalid="true"`; `#ip-address` bleibt unmarkiert. Ergebnis verborgen. | Z. 7–25, 36–48, 117, 126 |
| `192.168.001.020` mit `/24` | Ablehnung am dritten Oktett (`001`); nur das Adressfeld markiert, Ergebnis verborgen. | Z. 7–25, 43–45, 117, 126 |

## Nachweis und Grenzen

- **Gezielter Node-Lauf (v26.13.0):** `node --test --test-name-pattern "(/31 und /32|f.hrende Nullen|ung.ltige Adressen|Limited Broadcast)" tests/datapacket-phase2.test.js` aus dem Worktree: **4 bestanden, 0 fehlgeschlagen, Exit 0**. Der Test zu Limited Broadcast prüft in [datapacket-phase2.test.js](../../../tests/datapacket-phase2.test.js), Z. 150, ausdrücklich auf „nicht nur eine gerichtete“. Das erklärt, warum der Test trotz des fachlichen Widerspruchs grün ist. Die 304 dokumentierten Regressionstests sind historischer Nachweis; kein erneuter Gesamtlauf.
- **Browserprobe:** Separater Chrome Headless `159.0.8154.108`, lokaler HTTP-Server, Seite `/module/ipv4-rechner.html`; Tabelle, statische Hinweise, gerenderter Rechenweg und Ergebnisfelder über DOM ausgelesen, Formulare über `requestSubmit()` abgeschickt. Probe Exit 0, keine erfassten JavaScript-Ausnahmen, Browserwarnungen oder HTTP-Fehler. Der Server wurde beendet. Keine visuelle Abnahme, kein Pakettest, keine neue Sicherheitsprüfung.
- Kein Anwendungscode geändert. [PHASE-II-NACHPRUEFUNG.md](PHASE-II-NACHPRUEFUNG.md) und [PHASE-II-QA.md](PHASE-II-QA.md) bleiben unverändert. Kein Commit, Push, Merge oder Deployment. Bit-Labor, visuelle Neugestaltung und NIGHTFALL nicht bearbeitet.
