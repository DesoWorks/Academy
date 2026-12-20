# Operation DATAPACKET – Phase III-A: Nachprüfung BL-QA-01

**Urteil: nicht bestanden.** Der horizontale Seitenüberlauf ist auf `5566240` weiterhin reproduzierbar. Bei 200 % Textgröße ist der Hilfetext am linken Scrollanschlag nicht vollständig lesbar. Eingabe, Hilfetext und Reset-Knopf ragen rechts über die Bit-Labor-Karte hinaus.

**Prüfstand:** 20.12.2026 · GLaDOS · `D:\Desoworks\Workspace\Academy-nav-b` · Branch `feature/academy-nav-b` · HEAD `5566240445ab56afabc1a65e2332fed472eaaf23`. `zahlensysteme.html`, `zahlensysteme.js` und `zahlensysteme.css` waren vor und nach den Messungen unverändert gegenüber dem Commit. Die lokale Vorschau lieferte alle drei Dateien mit HTTP 200 und bytegleich zum Worktree aus. Bezug: [ursprünglicher Befund BL-QA-01](PHASE-III-A-QA.md#befund-bl-qa-01--formularüberlauf-bei-200--in-schmaler-ansicht).

## Reproduktion

1. `http://127.0.0.1:8771/module/zahlensysteme.html` in Chrome Headless `159.0.8154.108` mit frischem Profil bei **561 × 900 CSS-Pixeln** öffnen (Desktop-Viewport, Geräte-Pixelverhältnis 1).
2. In `localStorage` unter `it-ausbildung.anzeige.v1` den Wert `{"text":200,"spacing":false,"theme":"hell","ruhig":false}` setzen und neu laden. Die Einstellung zeigte 200 %; die berechnete Schriftgröße des Wurzelelements betrug 36 px.
3. „Beispiel: 20“ per Maus anklicken (Eingabewert danach `20`), das Laborformular vertikal zentrieren und horizontal am linken Anschlag messen (`scrollX = 0`).

**Soll:** Kein horizontales Scrollen der Seite; Eingabe, vollständiger Hilfetext und Reset-Knopf liegen innerhalb der Karte und der sichtbaren Breite.

## Messwerte

Alle Positionen sind CSS-Pixel relativ zum linken Viewportrand bei `scrollX = 0`. Die sichtbare Dokumentbreite ohne vertikale Scrollleiste beträgt **546 px** (`document.documentElement.clientWidth`), die scrollbare Dokumentbreite **565 px** (`scrollWidth`). Eine zweite Probe in einem frischen Profil reproduzierte die Werte und erreichte tatsächlich `scrollX = 19 px` am rechten Anschlag.

| Element | Linke Kante | Rechte Kante | Beobachtung |
|---|---:|---:|---|
| Bit-Labor-Karte | 36 px | 510 px | Rechts innerhalb der sichtbaren Breite |
| Formularbox `#bl-form` | 91 px | 455 px | Box passt; ihre Inhalte ragen heraus |
| Eingabe `#bl-eingabe` | 91 px | 565,38 px | Ragt über Karte und sichtbare Breite hinaus |
| Hilfetext `#bl-hilfe` | 91 px | 565,38 px | Ragt über Karte und sichtbare Breite hinaus |
| Weiteste gerenderte Hilfetextzeile | 91 px | 564,27 px | Text reicht 18,27 px über die sichtbare Breite hinaus |
| Reset `#bl-null` | 91 px | 531 px | Ragt 21 px über die Karte hinaus, bleibt aber im sichtbaren Bereich |

**Befund:** BL-QA-01 besteht fort (Schweregrad: mittel; Barrierefreiheit/Layout). Der gemessene Seitenüberlauf tritt bereits im Laborformular auf; ein interner Umbruch der bestehenden Stellenwerttabelle ist nicht Gegenstand dieser Nachprüfung.

## Kosmetik – dokumentiert, nicht umgesetzt

Bei **1440 × 900 CSS-Pixeln** und 100 % Textgröße bleiben links vor der Labor-Karte rund **92 px** ungenutzt; vertikal fallen etwa **61 px** zwischen Navigation und Karte sowie **50 px** zwischen Hilfetext und Aktionsknöpfen auf. Das ist kosmetisches Verbesserungspotenzial, kein zusätzlicher Mangel und kein Anlass für einen eigenen Entwicklungsauftrag.

**Abgrenzung:** Ausschließlich BL-QA-01 nachgeprüft, keine erneute Fachprüfung und keine Aussage zur Phase III-B. Nur diesen Bericht angelegt; kein Anwendungscode, kein Commit, kein Push.
