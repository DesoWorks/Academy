# Operation NIGHT SHIFT – QA der Arbeitspakete B und C

**Datum:** 20.12.2026 · **QA:** GLaDOS · **Adressaten:** Rick und Commander

**Prüfstand:** `D:\Desoworks\Workspace\Academy-nav-b`, Branch `feature/academy-nav-b`, HEAD `3dd8804858b32c188d06f761f44200d87361e1b1`. Vergleich `git diff 57d1e31 3dd8804`. Paket B: `87ad043`; Paket C: `b434a3b`. Der Arbeitsbaum war vor der Prüfung sauber. Die geprüften HTML-, JS- und B-CSS-Dateien der Vorschau waren bytegleich mit den Arbeitsdateien; deren Inhalt entsprach nach Normalisierung der Zeilenenden `HEAD`.

| Paket | Urteil | Ausschlaggebend |
| --- | --- | --- |
| **B – Subnetting-Labor** | **NICHT BESTANDEN** | Die Sonderfallanzeige widerspricht sich und zeigt `-2`. `/0` klassifiziert Multicast als nutzbare Hostadresse. Bei ungültiger Eingabe kann die Warnung einen anderen Rechenstand nennen als das Ergebnis. Mit offenen Leseoptionen entsteht bei 561 CSS-px und 200 % Seitenüberlauf. |
| **C – Lernweg LF3** | **NICHT BESTANDEN** | Der Lernweg und die Bewertung funktionieren. Das DHCP-Bild unterschlägt jedoch genau die im Begleittext angekündigte Unterscheidung zwischen Angebot und bestätigter Zuteilung. HTTP wird als Voraussetzung für HTTPS benutzt, aber nicht erklärt. |

**Befunde:** 5 mittel, 1 niedrig. Keine kritischen oder hohen Befunde. Beide Pakete wurden tatsächlich im Browser geprüft. Das Urteil ist keine Produktfreigabe.

## Paket B – Subnetting-Labor

**Einstieg:** [IPv4-Rechner → Subnetting](http://127.0.0.1:4183/module/ipv4-rechner.html#subnetting).

| Prüffall | Beobachtung |
| --- | --- |
| `192.168.1.0/24 → /25` | Zwei Karten ab `.0` und `.128`. Je **128 gesamt**, **126 nutzbar**. Netz- und Broadcastgrenzen enden bei `.0/.127` und `.128/.255`. **256 → 256 gesamt**, **254 → 252 nutzbar**. Die Erklärung zählt korrekt vier statt zwei reservierte Adressen. Maske `255.255.255.128`, Hostbits `8 → 7`. |
| `/24 → /26` | Vier Karten ab `.0`, `.64`, `.128`, `.192`. Je **64 gesamt**, **62 nutzbar**, Summe **248 nutzbar**; Maske `255.255.255.192`. Ein nativer Druck auf Pfeil rechts am zweiten Regler wechselte von `/25` zu `/26`. |
| `/24 → /28`, Deckel | Ende ergibt **16 Karten**, Pfeil rechts bleibt dort. Je **16 gesamt**, **14 nutzbar**, Summe **224 nutzbar**; letzte Karte `.240/28`. `/29` ist in der UI nicht auswählbar. Ein separater Rechenkern-Aufruf im Browser liefert für `/29` `zu-viele`, `anzahl:32` und keine Liste. |
| Prüfadresse innen/außen | `.20` im ersten `/25`; `.241` im letzten `/28`. Die Trefferkarte hat den Text „Prüfadresse liegt hier“, 4 px durchgezogenen statt 2 px gestrichelten Rahmen und `aria-current=true`. `192.168.2.1` wird als außerhalb gemeldet, ohne markierte Karte. |
| Ungültige Eingaben | `192.168.001.0`, `192.168.02.1` und `/33` werden abgelehnt. `aria-invalid=true` und Erklärung erscheinen. Die Eingabe allein überschreibt das gültige Ergebnis nicht. Wechselt danach das Zielpräfix, hinkt die Warnung hinterher (B-03). |
| `/0` als Ausgang | `0.0.0.0/0 → /4` erzeugt 16 Karten mit je `268.435.456` Adressen. Gesamt vorher/nachher `4.294.967.296`; vorläufige Kapazität des Ausgangsblocks ist als Lehrrechnung markiert. Nicht alle abgeleiteten Bereiche sind als Unicast-Netze nutzbar (B-02). |
| `/31`, `/32` | `10.0.0.0/30 → /31`: zwei Karten mit je 2 RFC-3021-Endpunkten. `→ /32`: vier Karten mit je 1 Adresse. In den Karten kein `2^n − 2`; im Vergleich dennoch `-2` (B-01). `/32` als Ausgang deaktiviert den Regler und zeigt ohne Karten, warum keine Teilung möglich ist. |
| Hell/Dunkel, 561 CSS-px und 200 % Textgröße | Bei geschlossenen Leseoptionen in Hell und Dunkel bei `/25` und `/28` **0 px** horizontaler Seitenüberlauf (`scrollWidth/clientWidth` = `546/546`). Bei geöffneten Leseoptionen **781 px** (`1327/546`), siehe B-04. Der Trefferrahmen und die Textmarkierung bleiben in beiden Themen erkennbar. |
| Andere Reiter und alter Rechner | Adresse zeigt alle vier Oktette für `192.168.10.25`, das letzte binär `00011001`. Netzmaske und alter Rechner liefern für `192.168.1.70/26`: Maske `255.255.255.192`, Netz `.64`, Hosts `.65` bis `.126`, Broadcast `.127`, **64 gesamt / 62 nutzbar**. Präfix-Tabelle hat 33 Zeilen, `/26` ist als aktueller Laborwert markiert. Keine Wiederholung von Paket A. |

### B-01 · Sonderfallvergleich zeigt `-2` und widerspricht der Kurzerklärung

**Schweregrad:** Mittel · **Dateien:** `modules/it-systemintegration/web/js/ipv4-rechner.js:302–315, 697–701`; `modules/it-systemintegration/web/module/ipv4-rechner.html:78`.

**Reproduktion:** Im Subnetting-Reiter die Ausgangsadresse `10.0.0.0` und das Ausgangspräfix `/30` eingeben. Erst `/31`, dann `/32` als Ziel wählen. In beiden Fällen „Vorher und nachher“ lesen.

**Soll:** Kein negatives Ergebnis und kein pauschaler Abzug im Sonderfall. Die Erklärung benennt den Zuwachs von zwei nutzbaren Adressen in den jeweils vorgesehenen Sonderfall-Kontexten.

**Ist:** Die Karten zählen korrekt, und der Rechenweg zieht nichts ab. Der Vergleich zeigt `Nutzbar vorher 2`, `Nutzbar nachher (Summe) 4`, daneben `Unterschied nutzbar -2`. Das ist intern `vorher − nachher`, aber die UI legt die Bezugsrichtung nicht offen. Oben steht gleichzeitig „Die Nutzzahl sinkt“, unten „Die Nutzzahl kann deshalb steigen statt sinken“.

**Beleg:** Beide Ziele im [Browserprotokoll B](file:///D:/Desoworks/Workspace/Academy-nav-b/test-results/nightshift-b.log), [/32-Vergleich im Screenshot](file:///D:/Desoworks/Workspace/Academy-nav-b/test-results/nightshift-b-sonderfall.png). Die vorhandenen Subnetting-Tests prüfen die nichtnegativen Kartenzahlen, lassen aber negatives `vergleich.unterschied` ausdrücklich zu (`tests/datapacket-subnetting.test.js`).

### B-02 · `/0`-Teilung bezeichnet Multicast als nutzbare Hostadressen

**Schweregrad:** Mittel · **Datei:** `modules/it-systemintegration/web/js/ipv4-rechner.js:293–300, 312–315, 335–343`.

**Reproduktion:** `0.0.0.0/0 → /4` wählen. Als Prüfadresse `224.0.0.1` eingeben. Die Karte `224.0.0.0/4`, Prüfadressrolle und Vergleich lesen.

**Soll:** Der Block und seine Gesamtzahl dürfen als mathematische Teilung angezeigt werden. Multicast-Adressen sind keine zuweisbaren Unicast-Hostadressen. Eine reine Lehrrechnung muss auch für die abgeleiteten Karten und Summen als solche erkennbar sein.

**Ist:** Teilnetz 15 ist rechnerisch korrekt. Das Labor bezeichnet `224.0.0.1` jedoch als „nutzbare Hostadresse“, nennt `239.255.255.255` „Broadcastadresse“ und zählt `268.435.454` nutzbare Adressen für den Multicast-Block. Der Lehrhinweis bezieht sich nur auf die Ausgangszahl und korrigiert die Einstufung der Karte nicht.

**Beleg:** [Browsermessung und Kartentext](file:///D:/Desoworks/Workspace/Academy-nav-b/test-results/nightshift-bc-evidence.log); [IANA IPv4 Multicast Address Space](https://www.iana.org/assignments/multicast-addresses), [RFC 5771](https://www.rfc-editor.org/rfc/rfc5771.html).

### B-03 · Fehlertext meldet nicht immer den wirklichen letzten gültigen Stand

**Schweregrad:** Mittel · **Datei:** `modules/it-systemintegration/web/js/ipv4-rechner.js:644–662, 704–714`.

**Reproduktion:** `192.168.1.0/24 → /28` einstellen. In der Ausgangsadresse `192.168.001.0` eingeben. Ohne das Feld zu korrigieren, einmal Minus drücken oder am zweiten Regler Pfeil links wählen.

**Soll:** Der ungültige Text wird ignoriert. Fehlermeldung, Stand und Ergebnis müssen denselben Präfixstand nennen.

**Ist:** Bei der Prüffolge mit Minus wurden `/27` und acht Karten berechnet. „Zuletzt gültig“ zeigte `/27`, die rote Meldung behauptete weiterhin: „Gerechnet wird mit dem zuletzt gültigen Stand … nach /28“. Das Nachrechnen selbst bleibt korrekt. Die Warnung ist nicht verlässlich.

**Beleg:** [Screenshot des Widerspruchs](file:///D:/Desoworks/Workspace/Academy-nav-b/test-results/nightshift-b-ungueltig.png), [Browserprotokoll B](file:///D:/Desoworks/Workspace/Academy-nav-b/test-results/nightshift-b.log). Der konkrete Screenshot enthält zusätzlich eine ungültige Prüfadresse; die Inkonsistenz hängt am noch offenen Fehlerstatus, nicht an der Art des ungültigen Feldes.

### B-04 · Die geöffneten Leseoptionen verursachen Seitenüberlauf

**Schweregrad:** Mittel · **Dateien:** `modules/it-systemintegration/web/css/nav-b.css:198–215, 569–574`; `modules/it-systemintegration/web/css/styles.css:499–500, 538`.

**Reproduktion:** Im Subnetting-Reiter das Browserfenster auf 561 CSS-px stellen. „Anzeige & Lesen“ öffnen und im Modul 200 % einstellen. Das Menü offen lassen. Dokumentbreite messen oder den unteren horizontalen Scrollbalken beobachten. In Hell und Dunkel wiederholbar.

**Soll:** Kein seitlicher Seitenüberlauf bei 561 CSS-px und 200 %, auch während der Benutzer die Textgröße einstellt.

**Ist:** Das Dokument wächst bei geöffnetem Menü von `546` auf `1327` px (`+781` px). Die ausragenden Elemente gehören zu `#nav-options` und `.leseoptionen-inhalt`, nicht zur Teilnetzliste. Beim Schließen sind wieder `546/546` px messbar. Der Fehler liegt im gemeinsamen Leseoptions-Layout; er ist keine nachgewiesene Regression der Subnetting-Karten.

**Beleg:** [Messwerte offen/geschlossen](file:///D:/Desoworks/Workspace/Academy-nav-b/test-results/nightshift-bc-evidence.log), [Hell](file:///D:/Desoworks/Workspace/Academy-nav-b/test-results/nightshift-b-561-hell.png), [Dunkel](file:///D:/Desoworks/Workspace/Academy-nav-b/test-results/nightshift-b-561-dunkel.png), [Menü geschlossen](file:///D:/Desoworks/Workspace/Academy-nav-b/test-results/nightshift-b-561-menue-zu.png).

## Paket C – Lernweg LF3

**Einstieg:** [Netzwerkgrundlagen](http://127.0.0.1:4183/module/netzwerkgrundlagen.html).

| Prüffall | Beobachtung |
| --- | --- |
| IPv4, Ethernet, MAC und Switch | `25 = 16 + 8 + 1 = 00011001` stimmt im Lerntext und im Explorer. Client und Server werden am Einstieg erklärt. Ethernet-Rahmen, MAC-Adresse und Lernen der Absender-MAC durch den Switch folgen in nachvollziehbarer Reihenfolge. Die Weiterleitung bei bekannter Unicast-Zieladresse ist korrekt. |
| DHCP gegenüber DNS | Der Text beschreibt DHCP beim ersten Start mit Broadcast und `0.0.0.0` als Quelladresse. Er trennt die zeitlich befristete DHCP-Konfiguration von der DNS-Auflösung `wiki.lernnetz.test → 192.168.10.40`. Das DHCP-Ablaufbild bildet die Textschritte nicht ab (C-01). |
| ARP, Gateway, lokal/fremd | ARP fragt bei fehlendem Cache-Eintrag lokal nach der MAC zur IPv4-Adresse. Für `192.168.10.2` ist dies die MAC des DNS-Servers. Bei `192.168.11.40` ist es die MAC des Gateways `.10.1`; das IP-Ziel bleibt `.11.40`. Der Text bindet diese Aussage ans Beispiel und erklärt die Standardroute ohne genaueren Weg. |
| Port, Dienst, TCP/UDP und OSI | Der Dienst ist die angebotene Funktion, der Port eine Transport-Zuordnung und kein Dienstnachweis. TCP liefert geordnet mit Wiederholungen, UDP garantiert Zustellung und Reihenfolge nicht. Klassisches DNS kann UDP und TCP auf Port 53 verwenden. TCP/443 ist im Text auf den konkreten Wiki-Fall begrenzt. Der aufklappbare OSI-Überblick ordnet die Beispiele passend ein. HTTP bleibt unerklärt (C-02). |
| Diagnose | Der Ping an die numerische IPv4-Adresse nutzt ICMP-Echo, nicht einen TCP-/UDP-Port. Erfolgreicher Ping, fehlende DNS-Antwort und erfolgreicher Seitenabruf sind getrennte Beobachtungen. Die fehlende DNS-Antwort beweist keinen Serverausfall. Die Denkaufgabe trennt auch offenen TCP-Port, Zertifikat und tatsächlich geladenen Raumplan. |
| Kette und Rechner-Links | Die Abschlusslinks führten per Browser von Grundlagen → Client-Anbindung → DHCP → IPv4-Konfiguration → DNS → Eingrenzung. `#adresse`, `#netzmaske`, `#praefix`, `#subnetting` öffneten jeweils genau das richtige Rechner-Panel. Der `/27`-Versuch ordnete `.25` dem ersten und `.40` dem zweiten Block zu. |
| Übungen und Fortschritt | IPv4-Grundlagen: drei Fragen plus eigene Adresse und Abschluss ergeben 100 %. Alle fünf LF3-Übungen: vier korrekte Antworten **80 %**, Abschluss **100 %**, nach Neuladen weiter **100 %** und `LERNFORTSCHRITT.abgeschlossen(...) === true`. Schlüssel sowie Frage-, Options- und Korrekt-IDs der geänderten Übung stimmen mit der Basis und der zentralen Fortschrittslogik überein. Je Lektion lieferte eine absichtlich falsche Antwort eine Begründung; in der Eingrenzung erklärt sie ausdrücklich, warum Ping nicht DNS oder HTTPS nachweist. |
| Unbewertete Denkaufgabe | Sichtbar als „Denkaufgabe ohne Bewertung“ im Abschluss, getrennt von `#questions`. Beide Aufklapper sind lesbar, enthalten keine Eingabefelder und verändern weder den gespeicherten Stand noch die 100 %. |

### C-01 · DHCP-Ablaufbild zeigt Angebot und Bestätigung nicht getrennt

**Schweregrad:** Mittel · **Datei:** `modules/it-systemintegration/web/module/lf3-dhcp.html:64–75`.

**Reproduktion:** DHCP-Lektion öffnen. „Weiter zum Ablauf“ wählen. Den Absatz über das Angebot, die Anforderung und die Bestätigung lesen. Danach das Bild und seine Textalternative vergleichen.

**Soll:** Begleittext, Ablaufbild und Textalternative stimmen darin überein, wann Mira-01 die Adresse erhält. Ein vereinfachtes Bild trennt Angebot, Anforderung und Bestätigung oder kennzeichnet ausdrücklich, dass diese Schritte ausgelassen sind.

**Ist:** Der Text erklärt die Schritte korrekt und sagt: „Das Bild fasst diese Schritte zusammen.“ Das Bild und sein `aria-label` zeigen nur Anfrage → eine Antwort mit Konfiguration → Anzeige. Anforderung und Bestätigung fehlen. Wer sich am Bild orientiert, lernt nicht, dass ein Angebot noch keine bestätigte Zuteilung ist.

**Beleg:** Browserdarstellung „Vereinfachtes Ablaufbild“ und `aria-label` derselben Lektion; [RFC 2131, Abschnitt 3.1](https://www.rfc-editor.org/rfc/rfc2131.html#section-3.1).

### C-02 · HTTPS wird über den unerklärten Begriff HTTP eingeführt

**Schweregrad:** Niedrig · **Datei:** `modules/it-systemintegration/web/module/lf3-dns.html:73–82`.

**Reproduktion:** Den Lernweg bis DNS lesen. „Weiter zur Tabelle“ wählen. Karte „Welcher Dienst?“ und anschließend den OSI-Aufklapper lesen.

**Soll:** Beim ersten Einsatz kurz erklären, dass HTTP die Anfragen und Antworten zwischen Browser und Webdienst regelt. HTTPS kann daran anknüpfen.

**Ist:** Die Karte nennt HTTPS nur „die verschlüsselte Variante von HTTP“. HTTP wurde im Weg nicht eingeführt. Der OSI-Aufklapper nennt es später erneut, ohne seine Aufgabe zu erläutern. Das betrifft die Begriffseinführung, nicht die fachlich korrekte Unterscheidung zwischen Port und Dienst.

**Beleg:** Browsertext „Welcher Dienst?“ und „Wo passt das ins OSI-Modell?“; [RFC 9110, Abschnitt 1](https://www.rfc-editor.org/rfc/rfc9110.html#section-1).

## Methode und Grenzen

- Chrome 159.0.8154.108 headless mit isolierten Browserprofilen, laufende Vorschau `http://127.0.0.1:4183/`. Native Tastaturereignisse am zweiten Regler, Browseraktionen auf sichtbaren Controls, DOM-, Geometrie- und Screenshotnachweise. Keine echten DHCP-, DNS-, Ping- oder HTTPS-Übungsanfragen. Keine Konsolenfehler oder HTTP-Fehler in den erfassten Abschlussläufen.
- `node --test "D:\Desoworks\Workspace\Academy-nav-b\tests\datapacket-*.test.js"`: **49 bestanden, 0 fehlgeschlagen**, Exit 0. Die grünen Rechenkern-/Strukturtests decken die beobachteten Widersprüche im UI nicht ab. `git diff --check` für Produktdateien und Tests im Prüfauftrag: Exit 0. Der unbeschränkte Check meldete Markdown-Endabstände nur im bestehenden Bericht zu Paket A; Paket A wurde nicht geprüft oder geändert.
- [Browserprotokoll B](file:///D:/Desoworks/Workspace/Academy-nav-b/test-results/nightshift-b.log) · [Browserprotokoll C](file:///D:/Desoworks/Workspace/Academy-nav-b/test-results/nightshift-c.log) · [ergänzende Messwerte](file:///D:/Desoworks/Workspace/Academy-nav-b/test-results/nightshift-bc-evidence.log). Lokale Nachweise liegen im Git-ignorierten `test-results`.
- Keine Prüfung von Electron, anderen Browsern, Produktivnetzen oder Sicherheit. Kein Produktcode geändert, kein Commit, kein Push. Der Vorschau-Server wurde nicht gestoppt.
