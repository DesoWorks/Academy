# Operation DATAPACKET – Phase III-B: QA des IPv4-Explorers

**Urteil: bestanden.** Die beauftragten Bedien- und Überlaufkriterien sind erfüllt. Ein nicht blockierender Layoutbefund bleibt: Bei 561 px und 200 % Textgröße ragt ein Wort aus der Hinweisbox, bleibt aber vollständig lesbar und verursacht keinen Seitenüberlauf.

**Prüfstand:** 20.12.2026 · GLaDOS · `D:\Desoworks\Workspace\Academy-nav-b` · `feature/academy-nav-b`, HEAD `5566240445ab56afabc1a65e2332fed472eaaf23` plus uncommittete Explorer-Änderungen und vorliegende Änderung an `zahlensysteme.css`.

**Prüfziel und Methode:** [Lokale Vorschau](http://127.0.0.1:8771/module/ipv4-rechner.html) in einem frischen Chrome-Headless-159-Profil selbst bedient. Über Chrome DevTools Protocol wurden Maus- und Tastatureingaben ausgelöst und anschließend der sichtbare Zustand und das Layout gemessen. HTML, Explorer-CSS und JS der Vorschau lieferten HTTP 200 und waren bytegleich zum Worktree. Bei den erfassten Browserläufen keine fehlgeschlagenen Requests, Konsolenwarnungen oder Skriptausnahmen.

## Browserbefunde

| Probe | Beobachtet |
|---|---|
| Beispiel laden | Adresse und „Zuletzt gültig“: `192.168.1.20`; 4. Oktett ausgewählt; Karte und Bit-Labor: `20`, `0001 0100`, `16 + 4 = 20`; nur Bits 16 und 4 aktiv. Vier Oktettkarten bei 1440 px / 100 % in einer Reihe. |
| Bit 32 per Maus einschalten | Adressfeld und „Zuletzt gültig“: `192.168.1.52`; 4. Karte und Bit-Labor: `0011 0100` und `32 + 16 + 4 = 52`; Dezimalfeld `52`; aktive Schalter `32`, `16`, `4`. Die drei anderen Karten blieben unverändert. Kein Berechnungsbutton nötig. |
| Anderes Oktett wählen | Klick auf die 1. Karte: Bit-Labor folgt zu `192`, `1100 0000`, `128 + 64 = 192`; nur 128 und 64 aktiv; Adresse bleibt `192.168.1.52`. |
| Tastatur | Tab vom Beispielknopf über Reset und die vier Karten zu den Bits. Leertaste auf Bit 32: `192.168.1.20` → `192.168.1.52`; Enter auf demselben Bit zurück zu `192.168.1.20`. Pfeil rechts/links änderte Auswahl und Fokus 1 → 2 → 1, ohne Adressänderung. Auf Karten und Schaltern sichtbarer, durchgezogener 3-px-Fokusring mit 3 px Abstand. |
| Ungültig / unvollständig | `192.168.1.256` (zu groß), `192.168.1.` (viertes Oktett leer) und `192.168.001.20` (führende Null im dritten Oktett) blieben jeweils als ungültige Rohtexte im Feld. Die jeweilige Fehlermeldung verwies auf die zuletzt gültige Adresse; „Zuletzt gültig: `192.168.1.52`“, vier Karten, Dezimalwert `52` und die Bits `32`, `16`, `4` blieben unverändert. |
| Obergrenze und Reset | `255.255.255.255` in das Adressfeld eingegeben: jede Karte zeigt `255` / `1111 1111`; alle acht Schalter des ausgewählten Oktetts aktiv. Klick auf Reset: `0.0.0.0`, 1. Oktett gewählt, alle Karten `0000 0000`, alle Bits aus, „Kein Bit gesetzt. Summe: 0“. |
| Dezimalfeld und alle vier Oktette | Die vier Karten nacheinander angewählt und die Werte `1`, `2`, `4`, `8` eingegeben: `1.0.0.0` → `1.2.0.0` → `1.2.4.0` → `1.2.4.8`; jeweils nur der passende Schalter aktiv. Dezimalwert `256` danach abgewiesen; `1.2.4.8` und Bit 8 blieben erhalten. |
| Zustand ohne Farbe | Karten: „✓ Ausgewählt“ / „Nicht ausgewählt“. Bits: „✓ Aktiv (+32)“ / „Aus“. Aktiver/ausgewählter Rahmen durchgezogen (4 px), inaktiver/nicht ausgewählter Rahmen gestrichelt (2 px); zusätzlich jeweils `aria-pressed`. |
| Hell und Dunkel | `localStorage`-Schlüssel `it-ausbildung.anzeige.v1`, `theme: "hell"` bzw. `"dunkel"`, jeweils neu geladen. DOM-Thema und Auswahlfeld stimmten überein. Seitenhintergrund hell `rgb(244, 247, 251)`, dunkel `rgb(17, 24, 32)`; aktiver Bit-Hintergrund hell `rgb(228, 244, 234)`, dunkel `rgb(32, 58, 43)`. In beiden Modi den Wechsel zu `192.168.1.52` erneut ausgeführt. |
| Logo, Navigation und Leseoptionen | `../assets/desoworks/logo-orbital-werkstatt.svg` wurde geladen und angezeigt. Hauptnavigation sichtbar: Start, Lernfelder, Fachwissen, Übungen, Werkzeuge (aktiv), Tests. „Anzeige & Lesen“ vorhanden; Textgrößenwert und Farbauswahl über die angewendete Konfiguration geprüft. |
| Bestehender Rechner | „Beispiel einsetzen“ lud `192.168.1.70` und `/26`; Klick auf „Berechnen“ zeigte „Ergebnis“ mit Netzadresse `192.168.1.64`. Anschließend Adressfeld neu befüllt: altes Ergebnis verschwand und erschien erst nach erneutem Klick auf „Berechnen“. Explorer blieb getrennt bei `1.2.4.8`. Das ist ein Bedien-Smoke-Test, keine fachliche Subnetting-Abnahme. |

## 200 % Textgröße: kein horizontaler Seitenüberlauf

`text: 200` im selben LocalStorage-Schlüssel mit anschließender Neuladung; Anzeige `200%`, berechnete Wurzelschriftgröße **36 px**, Geräte-Pixelverhältnis 1. Gemessen wurden der geladene Beispielwert, `255.255.255.255` und der Fehlerzustand `192.168.001.20`; die Breitenwerte waren innerhalb jeder Zeile in allen drei Zuständen gleich. Bit 32 wurde bei jeder geprüften Kombination aktiv bedient und führte jeweils zu `192.168.1.52`.

| Viewport (CSS-Pixel) | Modus | Sichtbare Breite (`clientWidth`) | Dokumentbreite (`scrollWidth`) | Rechter Scrollanschlag (`scrollX`) | Explorer: Box / rechteste Textkante | Oktett-/Bitzeilen |
|---|---|---:|---:|---:|---|---|
| 1440 × 900 | Hell | 1425 px | 1425 px | 0 px | x = 90–1317 px / 1233,64 px | 2 / 2 |
| 561 × 900 | Hell und Dunkel | 546 px | 546 px | 0 px | x = 36–510 px / 472,64 px | 4 / 8 |

### IPv4-QA-01 – Wort ragt bei 561 px aus der Hinweisbox

**Schweregrad: niedrig (Layout), kein Abnahmeblocker.** Lokale Vorschau bei 561 × 900 px und 200 % Textgröße öffnen und zum vierten Aufzählungspunkt unter „So ist eine IPv4-Adresse aufgebaut“ scrollen. Erwartung: Die Zeile bleibt innerhalb der Hinweisbox. Beobachtung: Das Wort „Netzzugehörigkeit“ endet bei **x = 472,64 px**; die Hinweisbox endet bei **x = 455 px**. Das Wort ragt **17,64 px** über ihren Rahmen, bleibt jedoch vollständig innerhalb des Explorers (rechte Kante **510 px**) und der sichtbaren Seite (**546 px**). In drei frischen Browserläufen gemessen; im letzten auch in Dunkel gemessen. [Eigener Screenshot, Hell](vorschau/qa-ipv4-explorer-200-hinweis-561.png).

## Zusatztest und Grenzen

- Separater Logiktest: `node --test tests/datapacket-ipv4-explorer.test.js` → **7 bestanden, 0 fehlgeschlagen**, Exit 0. Deckt alle 256 Werte an jeder der vier Oktettpositionen ab. Im Browser wurden die Positionen, Grenzwerte und Interaktionen als Stichproben geprüft, nicht alle 1024 Position/Wert-Kombinationen.
- Browserprüfung nur in Chrome Headless unter Windows; keine anderen Browser, Screenreader oder umfassende Navigationstests. Keine fachliche Bewertung von Netzmaske oder Subnetting; keine Sicherheitsprüfung. Die Überlaufkorrektur des separaten Bit-Labors in `zahlensysteme.css` war nicht Teil dieses Auftrags und wurde nicht bearbeitet.
- Angelegt wurden nur dieser QA-Bericht und der verlinkte QA-Screenshot im Worktree. Kein Anwendungscode geändert; der binäre Diff der verfolgten Dateien war vor und nach QA identisch (`63d216608f19a7db9f58f304e9d86edf06d9c872`). Kein Commit, Push oder Merge.


## Nachtrag nach der QA

Nach dem Urteil „bestanden“ wurde nur der Umbruch in der Hinweisbox ergänzt, damit „Netzzugehörigkeit“ bei 561 px und 200 % Textgröße im Rahmen bleibt. Nachmessung: Zeile endet bei x = 410,81 px, Hinweisbox bei x = 455 px, sichtbare und scrollbare Seitenbreite jeweils 546 px. Kein erneuter voller Prüflauf.
