# HORIZON · LF3 – Registrierung erledigt

22.12.2026 · `feature/horizon-lf3` · Basis `8926949` · **Beide Lektionen registriert**

[Ethernet, MAC und ARP: Wer bekommt den Rahmen?](../../../modules/it-systemintegration/web/module/lf3-ethernet-mac-arp.html) ergänzt die Client-Anbindung und die IPv4-Konfiguration. Mira-01 verfolgt am Wiki die tatsächlichen Adressfelder von Anfrage, Antwort und Datenrahmen. Das Archiv in einem anderen Netz zeigt den Wechsel der Ziel-MAC. Die drei freiwilligen Aufgaben nutzen aufklappbare Lösungen ohne Auswertung, Antwortoptionen oder eigenen Lernstand.

## Nach unabhängiger Prüfung

Reihenfolge in `modules/it-systemintegration/web/js/module-daten.js`: `lf3-osi` → `lf3-ethernet-mac-arp` → `lf3-switching-routing` → `lf3-client-anbindung`. Beide neuen Lektionen verwenden wie OSI den isolierten Lesemodus ohne Lernzielkontrolle.

```js
{ id: "lf3-ethernet-mac-arp", typ: "lektion", titel: "Ethernet, MAC und ARP: Wer bekommt den Rahmen?", beschreibung: "Mit Mira-01 Ethernet-Rahmen lesen und per ARP die MAC-Adresse des Wikis oder des Gateways ermitteln.", page: "lf3-ethernet-mac-arp", status: "verfuegbar", datei: "module/lf3-ethernet-mac-arp.html", fortschritt: "isoliert" },
```

Noch im Modul zu prüfen: Katalogeinstieg und Rückweg, Lernfeldzähler ohne Pflichtfortschritt und der unveränderte Weiter-Link zur Verbindungseingrenzung.

## Abgleich mit dem LF3-Bestand

- OSI: `lf3-osi.html` vorhanden, getrennte Prüfung. Ethernet/MAC bisher in `lf3-client-anbindung.html` eingeführt, ARP in `lf3-ipv4-konfiguration.html` kurz erklärt. Neu sind insbesondere der Rahmenaufbau, EtherType, die Nachrichtenfolge und der Vergleich von ARP-Cache und MAC-Tabelle.
- Switching/Routing: Grundidee in OSI und IPv4-Konfiguration. Nächste Vertiefung: Weiterleitung bei bekannter oder unbekannter Ziel-MAC, Wegwahl anhand der Routingtabelle. TCP/UDP und Ports/Dienste sind in OSI und DNS angerissen. Keine eigene IPv6-Lektion in LF3 gefunden.
- DHCP/DORA und DNS: `lf3-dhcp.html`, `lf3-dns.html`. IPv4, Netzmaske und Subnetting: `netzwerkgrundlagen.html`, `netzmaske.html`, `subnetting.html` plus IPv4-Rechner. Diagnose: `lf3-verbindung-eingrenzen.html`, `lf3-fehlerbild-protokoll.html`, `lf3-diagnose-labor.html`.

## Lokale Eigenprüfung

- Direktaufruf unter der `MODULE_CSP` aus `src/protocol-path.js`: 19 lokale Verweise einschließlich Sprungziel geprüft, 7 eindeutige IDs, keine Inline-Skripte oder Ereignisattribute. SVG auf dem Desktop und Antworten bei 390 × 844 Pixeln angesehen. Alle drei Lösungen per Klick, Eingabe- und Leertaste geöffnet, Weiter-Link per Tastatur erreicht und aufgerufen. Keine Konsolenmeldung auf der neuen Seite.
- `node --test tests/lf3-csp.test.js tests/polaris-stabilisierung.test.js tests/polaris-qa-q1-q3.test.js`: 15/15 bestanden. Das sind Bestandsprüfungen, keine unabhängige Abnahme der neuen Lektion und kein Test im installierten Electron-Kandidaten.

## Ergänzung 22.12.2026 · Switching und Routing – registriert

[Switching und Routing: Wie kommt der Plan ins Archiv?](../../../modules/it-systemintegration/web/module/lf3-switching-routing.html) vertieft die im Bestandsabgleich genannte Lücke. Mira-01 erreicht das Wiki, aber nicht das Archiv. Die deutsche und englische Fassung erklären MAC-Lernen, Flooding, längstes passendes Präfix und den Rückweg. Der lokale SVG-Netzplan zeigt beide Router-Schnittstellen. Die Lektion hat keine Lernzielkontrolle.

```js
{ id: "lf3-switching-routing", typ: "lektion", titel: "Switching und Routing: Wie kommt der Plan ins Archiv?", beschreibung: "Mit Mira-01 die MAC-Tabelle und die Routingtabelle lesen und eine fehlende Standardroute erkennen.", page: "lf3-switching-routing", status: "verfuegbar", datei: "module/lf3-switching-routing.html", fortschritt: "isoliert" },
```

Eigenprüfung beim Direktaufruf: 21 lokale Verweise einschließlich Sprungzielen, 9 eindeutige IDs, keine Inline-Skripte oder Ereignisattribute. Netzplan im Browser unter `MODULE_CSP` bei 1440 × 900 und 390 × 844 angesehen. Englische Fassung per Klick, Netzplan von dort per Tab und Eingabetaste erreicht. Die oben genannten 15 Bestandstests bestanden erneut. Die fachliche Prüfung ist bestanden. Druck und Test im gepackten Host stehen aus. Keine Release-Freigabe.
