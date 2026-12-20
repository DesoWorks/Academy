# Operation DATAPACKET – Phase III-C: QA der abschließenden UX-Korrektur

**Datum:** 20.12.2026 · **QA:** GLaDOS · **Adressat:** Commander / Rick  
**Prüfseite:** [Netzmasken-Labor](http://127.0.0.1:4183/module/ipv4-rechner.html#netzmaske)  
**Prüfstand:** `D:\Desoworks\Workspace\Academy-nav-b`, Branch `feature/academy-nav-b`, HEAD `574bed9` plus uncommittete Änderungen. HTML, CSS und JavaScript kamen vom laufenden Server mit HTTP 200 und waren bytegleich mit den Arbeitsdateien.

## Urteil: bestanden

**Offene Befunde: keine.** Die geöffneten Leseoptionen waren nicht Teil des Auftrags und wurden nicht geprüft.

| Kriterium | Beobachtung |
| --- | --- |
| Alte Dreiergruppe entfernt | Oberhalb der Box bleibt das IPv4-Adressfeld. Die alte Gruppe und das Präfix-Textfeld fehlen im Live-DOM. |
| Minus und Plus in der Box | Bei 1240 CSS-px flankieren die Tasten die große Präfixanzeige in derselben Zeile. Sichtbarer Text exakt „Minus“ und „Plus“. `aria-label` ist gesetzt; im Accessibility-Baum lauten die Namen außerhalb der Grenzen „Präfix um 1 verringern“ und „Präfix um 1 erhöhen“. |
| Keine dritte Präfixanzeige | Eine große Präfixanzeige und eine mitwandernde Wertblase. Kein drittes separates Präfix-Bedienelement und keine dritte eigenständige Präfixanzeige. Die vorhandenen Adress- und Ergebnisstatuszeilen bleiben unverändert. |
| Regler, Wertblase und Skala | Regler von /0 bis /32, Wertblase und die fünf lesbaren Marken /0, /8, /16, /24 und /32 vorhanden. Die Blase bewegt sich mit dem Präfix. |
| Netzbits und Hostbits | Eigene Ergebniszeilen mit getrennten Werten, bei /24: 24 Netzbits und 8 Hostbits. |
| Präfix-Tabelle | Tabellen-Markup, tabellenspezifisches CSS und Renderlogik sind gegenüber `574bed9` unverändert. Alle 33 Zeilen vorhanden. Klick in die Zeile /28 übernimmt /28; „Zum Netzmasken-Labor“ zeigt den übernommenen Wert. |

## Funktions- und Darstellungsprüfung

- **Synchronisation in Hell und Dunkel:** Mausklicks auf Minus und Plus `/24 → /23 → /24`, Mauszug am Regler `/24 → /8`, Auswahl der Tabellenzeile `/8 → /28`, Pfeil links/rechts `/28 → /27 → /28`, Bild runter/hoch `/28 → /20 → /28`. Reglerwert, großer Präfixwert, Blase, Nahwerte, Ergebnisstatus und aktive Tabellenzeile stimmten jeweils überein.
- **Tastatur:** Tab-Reihenfolge vom Adressfeld über Minus und Plus zum Regler. Minus per Leertaste, Plus per Eingabetaste; Pfeiltasten ändern um 1, Bild hoch/runter um 8, Pos1/Ende erreichen /0 und /32. Alle drei Bedienelemente zeigten in beiden Modi einen durchgezogenen 3-px-Fokusring mit 2 px Abstand.
- **Grenzen:** Bei /0 ist Minus, bei /32 Plus gestrichelt dargestellt und als deaktiviert mit Minimum bzw. Maximum benannt. Maus- und Tastaturbetätigung an der jeweiligen Grenze blieben ohne Wertänderung; auch die Regler-Tasten liefen nicht über die Grenzen hinaus. In die Gegenrichtung blieb die Bedienung möglich. Blasentext, Rahmen und Spitze wurden bei /0 und /32 in beiden Modi weder bei 1240 px / 100 % noch bei 561 px / 200 % abgeschnitten.
- **561 CSS-px / 200 %:** `it-ausbildung.anzeige.v1` im isolierten Browserprofil mit `text:200` und `theme:hell` bzw. `theme:dunkel` gesetzt; nach Neuladen `--text-scale: 2` und 36 px Wurzelschrift gemessen. Bei /0, /24 und /32 jeweils **0 px horizontaler Überlauf**: Dokument `scrollWidth/clientWidth` **546/546 px**, Präfix-Box **367/367 px**. Die Tasten stehen durch den Umbruch ober- bzw. unterhalb der großen Anzeige in derselben Box. Alle fünf Skalenmarken waren ohne Textüberlappung sichtbar.
- **Rechenregression:** Im Labor und im vorhandenen Rechner liefert `192.168.1.20/24` Netz `192.168.1.0`, Maske `255.255.255.0`, **256 Adressen gesamt** und **254 nutzbar**. Der Rechner lieferte dasselbe bei Eingabe der dezimalen Maske. Der Vergleich mit `574bed9` zeigt unveränderte Berechnungsfunktionen; der JavaScript-Diff betrifft nur Bedienung und Ausgabe im Labor. `node --test tests/datapacket-netzmaske.test.js tests/datapacket-phase2.test.js`: **18 bestanden, 0 fehlgeschlagen** (Exit 0).

**Prüfmethode:** Chrome 159 headless, natives Maus- und Tastaturverhalten über DevTools, DOM- und Geometriemessung; ergänzende Sichtprüfung anhand der bereits vorhandenen [Hell-Vorschau](vorschau/netzmaske-ux2-24-hell.png), [Dunkel-Vorschau](vorschau/netzmaske-ux2-24-dunkel.png) und [561-px-Vorschau](vorschau/netzmaske-ux2-561-200.png). Keine neuen Screenshots oder Produktänderungen. Kein Commit, Push, Merge oder Freigabe.
