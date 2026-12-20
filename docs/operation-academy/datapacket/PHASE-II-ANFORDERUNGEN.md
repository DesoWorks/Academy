# Operation DATAPACKET – Phase II, ergänzte Anforderungen

**Stand:** 20.12.2026 · lokal, keine Freigabe, kein Push  
**Branch:** `feature/academy-nav-b`  
**Grundlage:** angenommene Entscheidungsvorlage `ENTSCHEIDUNG.md` und die vier Konzeptbilder unter `entwuerfe/`

Die vier Entwürfe von Leonardo sind die konzeptionelle Grundlage. Die bestehende Academy-Navigation und `assets/desoworks/logo-orbital-werkstatt.svg` bleiben verbindlich. Diese Datei beschreibt, was die Labore später zeigen müssen. Sie ist keine visuelle Umsetzung.

## Netzmasken-Labor und Subnetting-Labor

Beide Labore zeigen für die eingegebene Adresse und das Präfix:

- Anzahl der Netzbits
- Anzahl der Hostbits
- Gesamtanzahl der Adressen
- tatsächliche Anzahl nutzbarer Hostadressen
- Netzadresse
- erste nutzbare Hostadresse
- letzte nutzbare Hostadresse
- Broadcastadresse, sofern vorhanden
- verständlichen Rechenweg

Das Subnetting-Labor zeigt zusätzlich:

- Anzahl der entstandenen Teilnetze
- Adressanzahl je Teilnetz
- nutzbare Hostadressen je Teilnetz
- Gesamtanzahl nutzbarer Hostadressen nach der Unterteilung
- Vergleich mit dem ursprünglichen Netz

### Verbindliches Beispiel

`192.168.1.0/24`:

- 256 Adressen insgesamt
- 254 nutzbare Hostadressen
- Netzadresse `192.168.1.0`, erste nutzbare `192.168.1.1`, letzte nutzbare `192.168.1.254`, Broadcast `192.168.1.255`

Unterteilung in zwei `/25`-Netze, `192.168.1.0/25` und `192.168.1.128/25`:

- je 128 Adressen insgesamt
- je 126 nutzbare Hostadressen
- zusammen 252 nutzbare Hostadressen

Didaktische Erklärung, die im Labor stehen muss: Jedes gewöhnliche Teilnetz behält die eigene Netzadresse und die eigene Broadcastadresse. Aus einem reservierten Paar werden zwei Paare. Deshalb sinkt die Zahl nutzbarer Hostadressen von 254 auf 252, obwohl alle 256 Adressen noch im ursprünglichen Bereich liegen. Die zwei „fehlenden“ Adressen sind nicht verloren. Sie sind die zusätzlichen Netz- und Broadcastadressen der Unterteilung.

## Sonderfälle, keine pauschale Formel

`2ⁿ − 2` gilt nur für gewöhnliche Präfixe `/1` bis `/30`, und auch dort nur als übliche LAN-Rechnung. `/0` ist kein gewöhnliches LAN. `255.255.255.255` ist die Limited-Broadcast-Adresse, keine gerichtete Subnetz-Broadcastadresse und keine zuweisbare Hostadresse. `/31` und `/32` dürfen nicht mit `2ⁿ − 2` beschriftet oder berechnet werden.

- `/31`: zwei verwendbare Endpunktadressen auf einer Punkt-zu-Punkt-Verbindung nach RFC 3021. Keine Broadcastadresse. Keine negative Hostanzahl.
- `/32`: genau eine Adresse, zum Beispiel als Hostroute. Keine Broadcastadresse. Keine negative Hostanzahl.

## Bit-Labor

Neben dem Binärwert und dem Dezimalwert zeigt das Bit-Labor den Hexadezimalwert derselben Bits. Vorhandene Stelle: `web/js/zahlensysteme.js`. Kein zweites Zahlensystem-Werkzeug.

## Wiederverwendung, geprüft am 20.12.2026

- `web/js/ipv4-rechner.js` ist der vorhandene Rechenkern für Maske, Grenzen und Präfixtabelle. Die Labore erweitern ihn. Sie ersetzen ihn nicht.
- `web/js/netzwerk-lektion1.js` lehnt führende Nullen in der Übung bereits ab. Dieselbe Regel gilt jetzt im Rechner. Eine zusätzliche Skriptdatei wurde nicht angelegt: keine der beiden Seiten lädt die andere, und eine neue Nutzlastdatei wäre Paketierung ohne neue Rechnung.
- `web/js/subnetting.js` bleibt die feste Lektion `/24` nach zwei `/25`. Das freie Subnetting-Labor kommt erst mit der visuellen Umsetzung.
- P2- und P3-Simulatoren bleiben nach dem Beta-Termin. Die fachlichen Grundlagen dazu bleiben in der Inhaltsplanung.
- Beta-Termin: 17.01.2027.

## In dieser Phase nicht

Keine visuelle Laboroberfläche. Keine Navigationsänderung. Kein neues Logo. Kein Push, kein Merge, keine Produktionsfreigabe. NIGHTFALL bleibt `75fbb5f`.
