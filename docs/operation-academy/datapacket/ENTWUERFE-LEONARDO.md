# DATAPACKET: Visuelles Konzept für die Netzwerk-Werkstatt (Priorität 1)

Konzeptentwürfe · Leonardo · 20.12.2026 · Bezug: [Technisches Fachkonzept (Terminus)](WERKSTATT-TERMINUS.md) · [Lernweg (Terminus)](LERNWEG-TERMINUS.md)

## Gestalterische Leitlinie und Einordnung

Die vier Entwürfe zeigen keine neuen Einzelprogramme und keine veränderte Hauptnavigation, sondern ordnen sich vollständig in die akzeptierte Oberfläche auf `feature/academy-nav-b` ein:

- **Kopfleiste und Navigation:** Helle Kopfleiste mit vorhandener Wortmarke (`logo-orbital-werkstatt.svg`), Bereichstitel sowie `Glossar` und `Anzeige & Lesen` rechts; darunter die horizontale Bereichsleiste (`Start`, `Lernfelder`, `Fachwissen`, `Übungen`, `Werkzeuge`, `Tests`) ohne Seitenleiste.
- **Flächen und Kontraste:** Helles Lernpapier (`#f4f7fb`), ruhige weiße Arbeitskarten (`#ffffff`) mit klarem Rahmen (`#c9d4e4`), dunkle Schrift (`#1b2430`) und gezielt eingesetzte navyfarbene Hauptaktionen (`#1d5fb4` / `#164a8c`). Kein Weltraumdekor, keine Spielszene, keine schmückenden Illustrationen.
- **Bestehende Rechner erweitern:** Entwurf 1 ergänzt im **Zahlensystemrechner** (`lf3-zahlensysteme`) die 8-Bit-Oktettansicht. Die Entwürfe 2 bis 4 bilden drei klar umschaltbare Lernansichten (`Adresse`, `Netzmaske`, `Teilnetze`) auf dem gemeinsamen Rechenkern des **IPv4-Rechners** (`lf3-ipv4-rechner`).
- **Durchgängiges Beispiel:** Alle vier Ansichten arbeiten mit denselben Beispielwerten `192.168.1.20` und `255.255.255.0` (`/24` bzw. Teilung in zwei `/25`), damit Auszubildende und Ausbilder denselben Fall vom einzelnen Bit bis zum Teilnetz verfolgen können.

---

## 1. Interaktives Bit-Labor

- **Datei:** `D:\Desoworks\Workspace\Academy-nav-b\docs\operation-academy\datapacket\entwuerfe\01-bit-labor.png`
- **Was das Bild erklärt:** Acht einzelne Bits bilden ein Oktett mit den absteigenden Zweierpotenz-Stellenwerten `128`, `64`, `32`, `16`, `8`, `4`, `2` und `1`. Am Beispielwert `20` (`0001 0100`) ist unmittelbar ablesbar, dass ausschließlich eingeschaltete Bits (`1`) mit ihrem jeweiligen Stellenwert zur Summe beitragen (`16 + 4 = 20`). Dezimalfeld und Schalterreihe halten denselben Zustand; das Zuschalten eines einzelnen Bits (etwa `128` für den Schritt von `20` auf `148`) verändert sichtbar genau eine Stelle und die Summenzeile.
- **Was ohne Farbe noch lesbar ist:** Eingeschaltete Bits (`16` und `4`) sind gegenüber ausgeschalteten Bits vierfach unabhängig von der Hintergrundtönung gekennzeichnet: durch die fette Ziffer `1` statt `0`, das Häkchensymbol `✓`, das explizite Textlabel `Aktiv (+16)` bzw. `Aktiv (+4)` gegenüber `Aus` sowie eine deutlich stärkere Rahmenlinie der Schalterkarte.
- **Wo die Tastaturbedienung sitzt:** Nach Eingabefeld, `Umrechnen` und `Beispiel: 20` ist jede der acht Bit-Karten ein eigener, in Lesereihenfolge per `Tab` erreichbarer Umschaltknopf (`button` mit `aria-pressed`), der per `Leertaste` oder `Enter` schaltet. Im Entwurf trägt das erste Bit (`128`) exemplarisch den umlaufenden dunklen `3px`-Fokusring mit Abstand (`outline-offset`).
- **Was nicht dekorativ ist:** Keine Kippschalter-Grafiken, Lampen oder Zierelemente. Jede Kachel trägt genau drei fachliche Informationen (Stellenwert, Bitwert `0`/`1`, Summenbeitrag). Der Kasten darunter zeigt den direkten Rechenweg und die LRS-freundliche Vierergruppierung `0001 0100`. *(Hinweis zur Bilddatei: Der kurze blaue Strich links unter der Kopfleiste im gerenderten Mockup ist ein Bildgenerator-Artefakt und wird im CSS nicht übernommen.)*
- **Verhalten bei großer Textskalierung (200 %):** Die acht Kacheln brechen im Raster mehrzeilig um (z. B. `4 × 2` oder `2 × 4`); Stellenwert, Ziffer und Status bleiben dabei fest in ihrer jeweiligen Kachel verbunden.

---

## 2. IPv4-Explorer

- **Datei:** `D:\Desoworks\Workspace\Academy-nav-b\docs\operation-academy\datapacket\entwuerfe\02-ipv4-explorer.png`
- **Was das Bild erklärt:** Eine 32-Bit-IPv4-Adresse besteht aus vier durch Punkte getrennten Oktetten zu je acht Bit (`0` bis `255`). Für `192.168.1.20` stehen Dezimalzahl, 8-Bit-Binärmuster (`1100 0000`, `1010 1000`, `0000 0001`, `0001 0100`) und Stellenwertsumme je Oktett direkt untereinander. Für das ausgewählte vierte Oktett (`20`) öffnet sich darunter die Stellenwertleiste zum gezielten Umschalten einzelner Bits. Die Fußzeile hält ausdrücklich fest, dass eine Adresse allein ohne Netzmaske noch keine Netzzugehörigkeit ausdrückt.
- **Was ohne Farbe noch lesbar ist:** Jedes Oktett besitzt eine eigene beschriftete Karte (`1. Oktett` bis `4. Oktett`), dazwischen stehen deutlich sichtbare Adresspunkte (`.`). Das geöffnete vierte Oktett ist durch starken Rahmen und den Zusatz `· ✓ Aktiv` markiert, die gewählte Teilansicht oben durch `✓ Adresse (Explorer)` und eingeschaltete Bits in der unteren Leiste durch `1 ✓ An` gegenüber `0 Aus`.
- **Wo die Tastaturbedienung sitzt:** Die Tab-Reihenfolge läuft über die drei Ansichtsumschalter (`Adresse`, `Netzmaske`, `Teilnetze`), das Adressfeld und die vier Oktett-Karten bis in die acht Einzelbit-Schalter des gewählten Oktetts (`Leertaste` schaltet das fokussierte Bit). Im Entwurf liegt der sichtbare Fokusring auf der aktiven Karte `4. Oktett · ✓ Aktiv`; in der Umsetzung erhalten auch die einzelnen Bit-Schalter unten bei Fokus denselben `3px`-Fokusring und bei aktivem Zustand die stärkere Rahmenkontur aus dem Bit-Labor.
- **Was nicht dekorativ ist:** Keine Gerätesymbole oder abstrakten Leitungen. Die vier Karten und drei Trennpunkte übersetzen die Punkt-Dezimal-Schreibweise eins zu eins in vier 8-Bit-Blöcke.
- **Verhalten bei großer Textskalierung (200 %):** Die vier Oktett-Karten wechseln von vier Spalten auf zwei Spalten bzw. eine vertikale Stapelung, sodass Binärblöcke und Summen ohne horizontales Abschneiden lesbar bleiben.

---

## 3. Netzmasken-Labor

- **Datei:** `D:\Desoworks\Workspace\Academy-nav-b\docs\operation-academy\datapacket\entwuerfe\03-netzmasken-labor.png`
- **Was das Bild erklärt:** Wie die Netzmaske `255.255.255.0` (`/24`) an derselben Adresse `192.168.1.20` den vorderen Netzanteil vom hinteren Geräteanteil trennt und wie das stellenweise **bitweise UND** zwischen Adresse und Netzmaske die Netzadresse `192.168.1.0` erzeugt. Darunter fasst die Ergebniszeile Netzadresse, Geräteanteil (`.20`), nutzbaren Hostbereich (`.1 – .254`) und Broadcastadresse (`.255`) zusammen.
- **Was ohne Farbe noch lesbar ist:** Netz- und Geräteanteil sind mehrfach ohne Farberkennung unterscheidbar:
  1. Ausgeschriebene Spaltenköpfe `N · Netzanteil (24 Bit – 3 Oktette)` und `G · Geräteanteil (8 Bit – 1 Oktett)`.
  2. Kurzkennzeichen `[N]` und `[G]` direkt an den Binärblöcken (konsistent zur bestehenden Logik in `ipv4-rechner.css`).
  3. Unterschiedliche Rahmenarten: durchgezogener kräftiger Rahmen links (`N`) gegenüber gestricheltem Rahmen rechts (`G`).
  4. Eine durchgehende vertikale **Trennlinie** mit dem Textschild `Trennlinie /24 (Netzgrenze)`.
- **Wo die Tastaturbedienung sitzt:** Das Verschieben der Netzgrenze benötigt keinen Maus-Schieberegler und kein Ziehen, sondern nutzt die Schritt-Schaltflächen `− /23` und `+ /25` neben den Textfeldern. Im Entwurf liegt der `3px`-Tastaturfokusring sichtbar auf `+ /25`, sodass der Übergang von `/24` auf `/25` unmittelbar per Tastatur ausgelöst werden kann.
- **Was nicht dekorativ ist:** Die dreizeilige Tabelle bildet exakt die logische UND-Verknüpfung über alle vier Oktette ab; die vertikale Trennlinie sitzt an der realen Bitgrenze und wandert bei `/25` um eine Bitstelle nach rechts ins vierte Oktett. *(Wie in Bild 1 ist der kurze blaue Strich links unter der Kopfleiste ein reines Generator-Artefakt.)*
- **Verhalten bei großer Textskalierung (200 %):** Bei starker Vergrößerung brechen die vier Oktettspalten um; da jedes Oktett bzw. jedes Teilbit sein `[N]`/`[G]`-Label und seine Rahmenart behält, bleibt die Trennung von Netz- und Geräteanteil auch im mehrzeiligen Fluss erhalten.

---

## 4. Subnetting-Labor

- **Datei:** `D:\Desoworks\Workspace\Academy-nav-b\docs\operation-academy\datapacket\entwuerfe\04-subnetting-labor.png`
- **Was das Bild erklärt:** Die Teilung des Ausgangsnetzes `192.168.1.0/24` (`255.255.255.0`, 256 Adressen von `.0` bis `.255`) in zwei gleich große `/25`-Teilnetze (`255.255.255.128`, je 128 Adressen). Das Ausgangsnetz spannt sich als Gesamtband über beide Teilblöcke (`Teilnetz 1: .0 – .127` und `Teilnetz 2: .128 – .255`), ordnet die Prüfadresse `192.168.1.20` dem ersten Teilnetz zu und begründet die neuen Grenzen darunter in drei kurzen, nummerierten Rechenschritten (`2¹ = 2 Teilnetze`, `2⁷ = 128 Adressen je Block`, Abzug von Netz- und Broadcastadresse ergibt je `126 Geräteadressen`).
- **Was ohne Farbe noch lesbar ist:** Das übergeordnete `/24`-Band und die beiden darunterliegenden `/25`-Blöcke erklären das Teilungsverhältnis räumlich. Eine kräftige vertikale Linie mit der Beschriftung `Teilung bei .128` markiert den Schnittpunkt. Teilnetz 1 (durchgezogener Rahmen, `✓ enthält 192.168.1.20`) und Teilnetz 2 (gestrichelter Rahmen) gliedern Netzadresse, nutzbaren Bereich und Broadcast in eigene beschriftete Tabellenzellen. Aktive Schalter tragen zusätzlich ein Häkchen (`✓ Teilnetze`, `✓ In zwei /25 geteilt`).
- **Wo die Tastaturbedienung sitzt:** Nach den Eingabefeldern für Ausgangsnetz und Prüfadresse liegen die Aktionsknöpfe `In zwei /25 geteilt` und `Zurücksetzen (/24)` direkt im Tab-Fluss. Im Entwurf liegt der dunkle `3px`-Tastaturfokusring auf `Zurücksetzen (/24)`, womit Ausbilder oder Lernende die Teilung jederzeit mit einem Tastendruck zurücknehmen und erneut vorführen können.
- **Was nicht dekorativ ist:** Weder Tortendiagramme noch abstrakte Baumgrafiken: Jeder Block zeigt seine exakten Anfangs-, Nutz- und Endadressen, und der Kasten darunter liefert die vollständige Dreischritt-Rechnung. *(Hinweis zur Bilddatei: Im Eingabefeld neben „Ausgangsnetz:“ hat der Bildgenerator ein überzähliges Klammerzeichen `192.168.1.0 / 24]` gesetzt; in einer Umsetzung steht dort regulär `192.168.1.0/24` ohne `]`, und im Kopfbereich bleibt die unveränderte Originaldatei `logo-orbital-werkstatt.svg` eingebunden.)*
- **Verhalten bei großer Textskalierung (200 %):** Reicht die Breite bei 200 % Textgröße nicht für zwei nebeneinanderliegende `/25`-Karten, stapeln sich `Teilnetz 1` und `Teilnetz 2` untereinander. Da alle Grenzen (`.0`, `.1 – .126`, `.127` sowie `.128`, `.129 – .254`, `.255`) als Klartext in den Zellen stehen, bleibt die Aussage auch ohne nebeneinanderliegenden Balkenvergleich vollständig erhalten.

---

## Übersicht der gelieferten Bilddateien und Textlesbarkeit

| Nr. | Werkzeugansicht | Absoluter Dateipfad | Format | Textlesbarkeit im Bild |
|---:|---|---|---|---|
| 1 | Bit-Labor | `D:\Desoworks\Workspace\Academy-nav-b\docs\operation-academy\datapacket\entwuerfe\01-bit-labor.png` | PNG, 16:9 (`1376×768`) | Vollständig scharf und fehlerfrei lesbar. |
| 2 | IPv4-Explorer | `D:\Desoworks\Workspace\Academy-nav-b\docs\operation-academy\datapacket\entwuerfe\02-ipv4-explorer.png` | PNG, 16:9 (`1376×768`) | Vollständig scharf und fehlerfrei lesbar. |
| 3 | Netzmasken-Labor | `D:\Desoworks\Workspace\Academy-nav-b\docs\operation-academy\datapacket\entwuerfe\03-netzmasken-labor.png` | PNG, 16:9 (`1376×768`) | Vollständig scharf und fehlerfrei lesbar. |
| 4 | Subnetting-Labor | `D:\Desoworks\Workspace\Academy-nav-b\docs\operation-academy\datapacket\entwuerfe\04-subnetting-labor.png` | PNG, 16:9 (`1376×768`) | Durchgehend scharf und gut lesbar; einziger kleiner Generator-Tippfehler ist eine überzählige Klammer `]` im Eingabefeld (`192.168.1.0 / 24]`). |
