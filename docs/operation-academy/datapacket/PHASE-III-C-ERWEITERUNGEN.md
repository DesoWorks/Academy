# DATAPACKET III-C: Mögliche Erweiterungen des IPv4-Rechners

Bewertung vom 20.12.2026 auf Grundlage des [IPv4-Rechners](../../../modules/it-systemintegration/web/js/ipv4-rechner.js) und der [Anforderungen aus Phase II](PHASE-II-ANFORDERUNGEN.md).

Den größten Lerngewinn verspricht der **Bedarfsrechner mit Markierung in der Präfix-Tabelle**. Damit lässt sich direkt prüfen, warum das nächstkleinere Netz nicht reicht.

| Erweiterung | Aufwand und Begründung | Nutzen im Unterricht und Empfehlung |
| --- | --- | --- |
| Kompaktansicht häufiger Präfixe | Klein. Ein Filter zeigt etwa /23 bis /28 aus der vorhandenen Tabelle. Die vollständige Ansicht bleibt verfügbar. | Spart Suchzeit bei wiederkehrenden Aufgaben. Lohnt sich später, hat aber geringe Priorität. |
| Vergleich zweier Präfixe | Mittel. Der Rechenkern kann dieselbe IP mit zwei Präfixen auswerten. Neu wären die zweite Auswahl und eine Gegenüberstellung, die auch auf schmalen Bildschirmen lesbar bleibt. | Beim Wechsel von /24 auf /25 sieht man beide Netzgrenzen und die Halbierung der Gesamtzahl gleichzeitig. Lohnt sich für Vergleichsaufgaben. |
| Optional einblendbare binäre Netzmasken | Klein. Die Tabelle kann die Binärdarstellung des Labors bei Bedarf unter der Dezimalmaske anzeigen. | Bei /26 erklärt das letzte Oktett 11000000 den Dezimalwert 192. Lohnt sich als zuschaltbare Lesehilfe. |
| Bedarfsrechner für nutzbare IP-Adressen | Mittel. Der Rechner liefert die Kapazität je Präfix. Hinzu kommen die Prüfung der Eingabe, die Suche nach dem kleinsten passenden Netz und die Erklärung der Auswahl. | Aus einer Gerätezahl wird eine begründete Präfixwahl. Lohnt sich zuerst für praktische Planungsaufgaben. |
| Kleinstes geeignetes gewöhnliches Subnetz hervorheben | Klein, sobald der Bedarfsrechner vorliegt. Die Tabelle kann dessen Ergebnis zusätzlich zum aktuell gewählten Präfix mit dem Hinweis „Kleinstes passendes Netz“ markieren. | Die Nachbarzeile zeigt, wo die Kapazität nicht mehr reicht. Lohnt sich zusammen mit dem Bedarfsrechner. |

## Beispiel: 50 nutzbare IP-Adressen

In einem gewöhnlichen Subnetz entfallen zwei Adressen auf Netzadresse und Broadcast. Für 50 nutzbare Adressen sind daher mindestens 52 Gesamtadressen nötig.

- **/27:** 32 − 27 = 5 Hostbits. 2⁵ − 2 = 32 − 2 = 30 nutzbare Adressen. Es fehlen 20.
- **/26:** 32 − 26 = 6 Hostbits. 2⁶ − 2 = 64 − 2 = 62 nutzbare Adressen. Damit ist /26 das kleinste passende Netz und bietet 12 Adressen Reserve.

/31 bezeichnet hier eine Punkt-zu-Punkt-Verbindung mit zwei Endpunkten nach RFC 3021. /32 steht für eine einzelne Adresse. Beide sind keine gewöhnlichen Host-Subnetze. Das Präfix /0 umfasst den gesamten IPv4-Adressraum und steht hier ebenfalls nicht für ein gewöhnliches LAN.

Diese Notiz ist keine Freigabe und keine Voraussetzung für den Abschluss von Phase III-C; Phase III-D bleibt geschlossen.
