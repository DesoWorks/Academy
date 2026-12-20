# Operation DATAPACKET – Phase III-A: Zweite Nachprüfung BL-QA-01

**Urteil: bestanden.** Im aktuellen Arbeitsbaum ist der zuvor auf `5566240` gemessene horizontale Seitenüberlauf unter denselben Prüfbedingungen nicht mehr reproduzierbar. Eingabe, Hilfetext und Reset bleiben innerhalb der Bit-Labor-Karte und der sichtbaren Seitenbreite.

**Prüfstand:** 20.12.2026 · GLaDOS · `D:\Desoworks\Workspace\Academy-nav-b` · Branch `feature/academy-nav-b`, HEAD `5566240` **mit** der lokalen Änderung an `modules/it-systemintegration/web/css/zahlensysteme.css`. Die Vorschau auf Port 8771 lieferte `zahlensysteme.html`, `zahlensysteme.css` und `zahlensysteme.js` mit HTTP 200 und bytegleich zum Arbeitsbaum. Git-Blob-ID der CSS-Datei vor und nach der Messung: `6beab7102c27119872d7a491372c2afd86dff042`.

## Reproduktion

1. [Zahlensysteme öffnen](http://127.0.0.1:8771/module/zahlensysteme.html) in frischem Chrome-Headless-Profil (`159.0.8154.108`), Desktop-Viewport **561 × 900 CSS-Pixel**, DPR 1.
2. In `localStorage` unter `it-ausbildung.anzeige.v1` den Wert `{"text":200,"spacing":false,"theme":"hell","ruhig":false}` setzen und neu laden. Gemessene Wurzelschriftgröße: **36 px**.
3. „Beispiel: 20“ per Maus anklicken; Eingabewert danach `20`. Am linken horizontalen Anschlag (`scrollX = 0`) messen.

## Messwerte

| Messgröße | Ergebnis |
|---|---:|
| `document.documentElement.scrollWidth` | 546 px |
| `document.documentElement.clientWidth` | 546 px |
| `scrollX` nach Scrollversuch nach rechts | 0 px |
| Rechte Kante der Bit-Labor-Karte `.abschnitt` | x = 510 px |
| Rechte Kante der Eingabe `#bl-eingabe` | x = 455 px |
| Rechte Kante der Hilfebox `#bl-hilfe` | x = 455 px |
| Rechteste gerenderte Textkante im Hilfetext | x = 454,36 px |
| Rechte Kante des Reset-Knopfs `#bl-null` | x = 455 px |

Die Karte beginnt bei x = 36 px; alle drei Bedienelemente bzw. Textboxen beginnen bei x = 91 px. Die rechte Kante von Hilfebox und Reset liegt damit jeweils 55 px innerhalb der Karte und 91 px innerhalb der sichtbaren Dokumentbreite. Kein horizontaler Scrollweg; der Hilfetext wird am rechten Rand nicht abgeschnitten. Während der Browserprobe keine fehlgeschlagenen Requests oder Skriptausnahmen.

## Kosmetik – dokumentiert, nicht umgesetzt

Die ungenutzte Fläche links und die teils großzügigen vertikalen Abstände bleiben kosmetisches Verbesserungspotenzial, kein Mangel und kein eigener Entwicklungsauftrag. Die Beobachtungen stammen aus der [ersten Nachprüfung](PHASE-III-A-UEBERLAUF.md) und wurden hier nicht erneut vermessen.

**Abgrenzung:** Ausschließlich BL-QA-01 nachgeprüft; keine erneute Fachprüfung und keine Aussage zu Phase III-B. Kein Anwendungscode geändert. Kein Commit, kein Push.
