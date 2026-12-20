# Operation DATAPACKET – Phase III-C: gezielte UX-Nachprüfung

**Datum:** 20.12.2026 · **QA:** GLaDOS · **Adressat:** Rick  
**Prüfziel:** `http://127.0.0.1:4184/module/ipv4-rechner.html#netzmaske`  
**Worktree:** `D:\Desoworks\Workspace\Academy-nav-b` · Branch `feature/academy-nav-b` · Basis `729b186` mit uncommitteten Änderungen in `ipv4-rechner.html`, `ipv4-rechner.js` und `ipv4-rechner.css`.

## Urteil: nicht bestanden

Bei **561 CSS-px Fensterbreite und 200 % Textgröße** überlappen die neuen Skalenbeschriftungen. Außerdem erzeugen die dafür nötigen, geöffneten Leseoptionen **781 CSS-px horizontalen Seitenüberlauf**. Der Seitenüberlauf ist ein Abnahmestopper und bereits auf `729b186` reproduzierbar; die Überlappung betrifft die neue Skala. Bei geschlossenen Leseoptionen beträgt der Seitenüberlauf **0 CSS-px**. Die Wertblase ist an beiden Enden vollständig sichtbar. Keine Abweichung bei den geprüften Präfixwerten, Bedienwegen oder Rechenergebnissen.

## Reproduzierte Befunde

| ID | Schweregrad / Kategorie | Befund |
| --- | --- | --- |
| QA-01 | Mittel / Barrierefreiheit, Abnahmestopper | „Anzeige & Lesen“ erzeugt seitlichen Seitenüberlauf; identisch auf Basis und Arbeitsstand. |
| QA-02 | Mittel / Darstellung, Barrierefreiheit | Die festen Präfixmarken sind bei 561 px und 200 % nicht einzeln lesbar. |

### QA-01 – Seitenüberlauf bei geöffneten Leseoptionen

1. Netzmasken-Labor frisch öffnen und Fensterbreite auf 561 CSS-px setzen.
2. „Anzeige & Lesen“ öffnen. Bei 100 % beträgt `documentElement.scrollWidth/clientWidth` **663/546 px**, also **117 px** Überlauf. Die 15 px Differenz zwischen Fenster- und Inhaltsbreite sind die vertikale Bildlaufleiste.
3. „Textgröße“ mit `Ende` auf **200 %** stellen (`--text-scale: 2`). Offen: **1327/546 px**, also **781 px** Überlauf in Hell und Dunkel. Die horizontale Bildlaufleiste ist sichtbar; ein Teil der Bedienelemente liegt rechts außerhalb der sichtbaren Fläche.
4. „Anzeige & Lesen“ schließen. Bei 200 %: **546/546 px**, also **0 px**, in Hell für /0, /24, /25, /32 und in Dunkel für /32. Geschlossen bei 100 % ebenfalls 0 px in Hell.

**Erwartet:** Kein seitlicher Seitenüberlauf, auch während die Textgröße eingestellt wird. **Beleg:** `datapacket-ux-20261220-hell-561-200-leseoptionen-offen.png`. In einem separaten, frischen Chrome-Profil mit den drei IPv4-Dateien aus `git show 729b186:…` statt den Arbeitskopien ergaben sich in Hell exakt dieselben Werte. Dazu wurde kein Checkout und kein Produktcode geändert. Die überbreiten Elemente sind `#nav-options` und `.leseoptionen`; der Befund ist keine Regression des Netzmasken-Labors.

### QA-02 – Präfixbeschriftungen überlappen bei 200 %

1. In Hell bei 561 px die Textgröße über „Anzeige & Lesen“ auf 200 % stellen und die Leseoptionen schließen.
2. Im Netzmasken-Labor /0 oder /32 wählen und die Skala unter dem Regler betrachten.

**Erwartet:** /0, /8, /16, /24 und /32 sind einzeln lesbar. **Ist:** Alle fünf Striche sind vorhanden, aber die Textrechtecke überlappen; die Mitten sind nur rund **33,7 px** auseinander. Die Textüberlappung beträgt zwischen `/0` und `/8` **2,0 px**, zwischen `/8` und `/16` **10,9 px** und bei den beiden rechten Paaren jeweils **19,8 px**. Bei Desktopbreite sind die Markierungen separat lesbar. **Belege:** `datapacket-ux-20261220-hell-561-200-0.png` und `datapacket-ux-20261220-hell-561-200-32.png`. Es ist kein Clipping der Wertblase.

## Bestandene Funktionsprüfungen

### Präfixmatrix

In jeder Zeile stimmten Wertblase, große Präfixanzeige, Regler, Textfeld und Tabellenmarkierung überein. Netzmaske, Bitzahlen und Adressanzahlen am Regler entsprachen dem Ergebnisblock.

| Präfix | Netzmaske | Netzbits / Hostbits | Gesamt | Nutzbar laut Anzeige |
| --- | --- | ---: | ---: | --- |
| /0 | 0.0.0.0 | 0 / 32 | 4.294.967.296 | keine gewöhnliche LAN-Zahl |
| /7 | 254.0.0.0 | 7 / 25 | 33.554.432 | 33.554.430 |
| /8 | 255.0.0.0 | 8 / 24 | 16.777.216 | 16.777.214 |
| /16 | 255.255.0.0 | 16 / 16 | 65.536 | 65.534 |
| /23 | 255.255.254.0 | 23 / 9 | 512 | 510 |
| /24 | 255.255.255.0 | 24 / 8 | 256 | 254 |
| /25 | 255.255.255.128 | 25 / 7 | 128 | 126 |
| /28 | 255.255.255.240 | 28 / 4 | 16 | 14 |
| /31 | 255.255.255.254 | 31 / 1 | 2 | 2 Punkt-zu-Punkt-Endpunkte, RFC 3021 |
| /32 | 255.255.255.255 | 32 / 0 | 1 | 1 einzelne Adresse, Hostroute |

### Synchronisation, Position und Tastatur

- Geprüft mit nativen Browserereignissen: Plus /24 → /25; Minus /25 → /24; Tab zum Regler und Pfeil runter /25 → /24; Mauszug /24 → /8; Texteingabe /16 und Bild runter → /8; Auswahl der Tabellenzeile /28 und Rückkehr ins Labor. Anzeigen, Bedienelemente und aktive Tabellenzeile blieben synchron. `/33` blieb als ungültiger Text sichtbar, mit Fehlermeldung; die Anzeige rechnete auf dem letzten gültigen Stand /8 weiter.
- Tastaturfokus am Regler: `:focus-visible` aktiv, **3 px** durchgezogener Fokusring und **2 px** Abstand.
- Kein Abschneiden bei /0 oder /32: bei 1240 px und 100 % lagen die Blasenränder bei **106,05–167,23 px** bzw. **662,77–723,95 px**; bei 561 px und 200 % bei **147,90–270,29 px** bzw. **282,55–404,95 px**. Auch Text und Blasenspitze wurden nicht beschnitten. Bei /24 lag die Blasenmitte auf der /24-Skalenmarke: **554,17 px** statt Reglermitte **415,00 px** (Desktop); schmal **310,09 px** statt **276,43 px**.

### Netzgrenze, Themes und Rechenregression

- /24: Linie vor dem ersten Bit des vierten Oktetts, also nach 24 Netzbits; /25: vor dem zweiten Bit desselben Oktetts. In Adresse, Maske und Netzadresse bei 1240 px jeweils dieselbe horizontale Position (**927,83 px** bei /24, **947,27 px** bei /25). Die Linie ist durchgezogen und **6 px** breit. N hat eine durchgezogene, G eine gestrichelte Unterkante und die Legende nennt beide ausdrücklich; die Flächen sind zusätzlich farblich verschieden. Die Linie ist in allen drei Zeilen klar erkennbar und fluchtet, bleibt aber zwischen den Zeilen unterbrochen (rund **42 px** Abstand zwischen den verlängerten Segmenten bei dieser Breite).
- Binärziffern in den Oktettkarten: **28,8 CSS-px** bei 100 % (neue Regel `1.6rem` statt `1.05rem` auf der Basis). In der schmalen /24-Stichprobe bei 200 % ragte kein Bit rechts über seine Karte. Hell und Dunkel über „Darstellung“ geprüft; Ziffern, Wertblase und Nahwerte waren in beiden Varianten lesbar. Die Skalenüberlappung bei 200 % ist separat erfasst.
- Labor und bestehender Rechner: `192.168.1.20/24` ergibt Netz `192.168.1.0`, Broadcast `192.168.1.255`, **256 gesamt**, **254 nutzbar**. Der bestehende Rechner akzeptierte dieselbe Maske als `255.255.255.0`. Im Labor stehen beide Exponenten als `<sup>` mit `vertical-align: super` sichtbar über der Grundlinie (`2⁸`). Der Kapazitätshinweis sagt ausdrücklich, dass die rechnerische Nutzzahl nicht garantiert, dass jede Adresse frei vergeben werden kann.
- Explorer ließ sich öffnen; keine erneute Fachprüfung. Subnetting zeigte nur die Sperrseite „Noch nicht freigegeben“. Phase III-D und NIGHTFALL blieben unangetastet.

## Nachweise und Grenzen

- HTML kam mit HTTP 200. Unabhängige Browsermessung in **Chrome 159 headless**, temporäres eigenes Profil, echte Maus- und Tastaturereignisse über CDP. Der zuerst geforderte Node-Befehl startete wegen der Regex-Escapes nicht; der lokale Browsertest akzeptierte auch den nachweislich laufenden eigenen Server-Handle nicht. Dieselbe Seite wurde anschließend mit eigenem statischem Server auf Port 4184 in Chrome gerendert und bedient. Keine Browser-Ausnahmen, Konsolenwarnungen, fehlgeschlagenen Requests oder HTTP-Fehler im vollständigen Lauf.
- Zielgerichtete Regression: `node --test tests/datapacket-netzmaske.test.js tests/datapacket-phase2.test.js` → **18 bestanden, 0 fehlgeschlagen**, Exit 0. Keine erneute Vollprüfung unveränderter Komponenten. Standalone im Browser geprüft, nicht in der Academy-Shell oder in anderen Browser-Engines.
- Screenshot-Ordner: `C:\Users\Denni\AppData\Roaming\ai.skynet.harness\workspaces\custom-quality-assurance\shots\`. Weitere Aufnahmen: `datapacket-ux-20261220-hell-24-regler.png`, `datapacket-ux-20261220-hell-24-netzgrenze.png`, `datapacket-ux-20261220-dunkel-25-regler.png`, `datapacket-ux-20261220-dunkel-25-netzgrenze.png`, `datapacket-ux-20261220-hell-561-200-rechenweg.png`.
- Nur diesen QA-Bericht im Worktree überschrieben. Kein Produktcode geändert, kein Commit, kein Push, kein Merge und keine Freigabe.


## Nachprüfung QA-02

**20.12.2026 · GLaDOS · QA-02: bestanden (geschlossen).** Eigenen statischen Server auf `127.0.0.1:4191` gestartet. Das Netzmasken-Labor wurde im lokalen Testbrowser geöffnet. Weil dort keine DOM-Geometriemessung per Skript verfügbar war, wurden die Textrechtecke und Reglerpositionen separat in Chrome 159 headless mit frischem Profil und deaktiviertem Cache gemessen (`node datapacket-qa02-probe.cjs`, Exit 0). HTML und CSS kamen frisch mit HTTP 200; die geladene CSS-Datei enthielt die korrigierte Containerregel `max-width: 22em`.

| Viewport / Textgröße (Leseoptionen geschlossen) | Skalenmarken | Max. Textüberlappung in derselben Zeile | Horizontaler Labor- und Seitenüberlauf | Wertblase bei /0 und /32 |
| --- | --- | ---: | ---: | --- |
| 561 CSS-px / 200 % | Drei Zeilen: `/0 /8`, `/16 /24`, `/32` | 0 CSS-px | 0 CSS-px | Text, Rahmen und Spitze vollständig sichtbar |
| 1240 CSS-px / 100 % | Eine Zeile: `/0 /8 /16 /24 /32`; max. 0,01 CSS-px Abweichung von der vorgesehenen Skalenposition und max. 3,25 CSS-px von der Mitte des nativen Chrome-Reglergriffs | 0 CSS-px | 0 CSS-px | Text, Rahmen und Spitze vollständig sichtbar |

**Gesamturteil zum UX-Feinschliff: bestanden.** Mit QA-02 geschlossen gelten die oben dokumentierten Funktionsprüfungen unverändert weiter; sie wurden hier nicht wiederholt. Der auf `729b186` reproduzierbare Überlauf bei **geöffneten** Leseoptionen (QA-01) bleibt eine bekannte Grenze und ist keine Regression dieses Feinschliffs. Keine Codeänderung, kein Commit und keine Freigabe durch diese Nachprüfung.

**Bildbelege** im oben genannten Screenshot-Ordner: `datapacket-qa02-20261220-561-200-32.png`, `datapacket-qa02-20261220-1240-100-32.png`.
