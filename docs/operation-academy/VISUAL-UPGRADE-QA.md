# Unabhängige QA-Prüfung – Operation Visual Upgrade

**Projekt:** DesoWorks Academy · Network Lab 2D
**Prüfgegenstand:** lokale Bedien- und Darstellungsprüfung der vorgelegten Screenshots sowie statische Sichtung von `index.html`, `lab.css` und `app.js`
**Prüfdatum:** 23.11.2026
**Prüfer:** GLaDOS, unabhängige QA
**Urteil: NICHT BESTANDEN**

## Zusammenfassung

Die Screenshots belegen einen grundsätzlich nachvollziehbaren Diagnose- und Reparaturablauf, erkennbare Portbeschriftungen und ein dauerhaftes Bedienpanel. Sie belegen jedoch mehrere relevante Mängel gegen die Abnahmekriterien: Im Startbild ist ein loses Kabelende sichtbar und verrät die Fehlerursache; im dunklen Theme sind Statusbeschriftungen im Rack kaum lesbar; das schmale Layout weist horizontales Überlaufen beziehungsweise abgeschnittene Bedienelemente auf; und der Erfolgsrückblick ist im Screenshot unten abgeschnitten. Die Auswahlumrandung am Arbeitsplatz umfasst mehrere Geräte statt einer einzelnen Komponente. Daher ist eine Freigabe nicht gerechtfertigt.

## Umfang und Beweisgrenzen

- Alle sieben verlangten PNG-Dateien wurden visuell ausgewertet. Ihre Bildgrößen: 01–03 und 05–07 je 1424×805; 04 ist 780×980.
- `spielprotokoll.json` wurde gelesen. Es dokumentiert Ricks Headless-Chrome-Ablauf; es ist **kein eigener GUI-Klicktest von GLaDOS**.
- `index.html`, `lab.css` und `app.js` wurden statisch gelesen. Kein Produktcode wurde geändert.
- Es wurde keine Seite von mir selbst angeklickt. Tastatur-, Drag-and-drop-, Reduced-Motion- und tatsächliche Interaktion bleiben daher nicht unabhängig reproduziert. Der Bericht behauptet keine eigene Laufzeitprüfung.
- Die drei Themes sind durch je ein Startbild belegt; Kontrast/Lesbarkeit wurden visuell beurteilt, nicht automatisiert gemessen.

## Befunde

### F-01 – Fehlerursache ist bereits in der Anfangszeichnung sichtbar
**Schweregrad: Hoch · Status: durch Screenshot belegt**

Im unveränderten Startbild verläuft das Kabel nur bis zu einem sichtbar freien Ende vor der Dose; die Dose ist als Anschlussziel erkennbar. Das widerspricht der ausdrücklichen Anforderung, die Ursache anfangs nicht zu verraten. Der Text behauptet zwar, die Zeichnung nenne die Ursache nicht, die Zeichnung selbst legt aber das lose Kabel offen.

**Beleg:** `visual-upgrade/01-auftrag-hell.png` (auch Startzustände `02-auftrag-dunkel.png`, `03-auftrag-kontrast.png`).

### F-02 – Dark-Theme-Status im Rack kaum lesbar
**Schweregrad: Hoch · Status: durch Screenshot belegt**

Im dunklen Theme erscheinen „12: nicht geprüft“, „14: nicht geprüft“ sowie der Status unter D-12 sehr dunkel auf dunklem Hintergrund. Das beeinträchtigt die Erkennung der Ports und ihres Zustands. Die Portnummern selbst sind vorhanden und voneinander unterscheidbar.

**Beleg:** `visual-upgrade/02-auftrag-dunkel.png`.

### F-03 – Schmale Darstellung läuft horizontal über und schneidet Bedienelemente an
**Schweregrad: Hoch · Status: durch Screenshot belegt**

Beim 780×980-Screenshot ist horizontales Überlaufen/Scrollen sichtbar. Mindestens der Button „Adresse ändern“ wird am unteren Bildrand angeschnitten; der rechte Panelbereich liegt nahe am Viewportrand. Das verletzt die Anforderung, dass bei kleineren Fenstern das Panel ohne abgeschnittene Bedienelemente unter die Szene wandert.

**Beleg:** `visual-upgrade/04-schmal.png`.

### F-04 – Rückblicktext im Erfolgsbild nicht vollständig sichtbar
**Schweregrad: Mittel · Status: durch Screenshot belegt**

Der Rückblick ist grundsätzlich erreicht und sichtbar. Sein Text endet im Bildausschnitt mitten im Inhalt (sichtbar bis „Adresse und Maske von Mira-01 …“); der Rest ist nicht sichtbar. Es gibt zudem horizontales Scrollen. Die Erreichbarkeit ist somit belegt, vollständige Sichtbarkeit ohne Scrollen/Clipping dagegen nicht.

**Beleg:** `visual-upgrade/07-erfolg.png`.

### F-05 – Auswahlrahmen bezeichnet eine Gruppe statt einer einzelnen Komponente
**Schweregrad: Mittel · Status: durch Screenshot belegt**

Im Startbild umrahmt der blaue Auswahlrahmen Monitor und PC-Tower gemeinsam und reicht bis an die Tischkante. Damit ist die Auswahlzuordnung nicht präzise. In den Befund- und Kabelzuständen erscheint eine Markierung um die Dose; dort verdeckt sie die Beschriftung D-12 nach visueller Sichtung nicht eindeutig, bleibt aber optisch dominant. Der Screenshot zeigt folglich nicht den ursprünglich beanstandeten vollständigen Überdeckungsfehler an der Dose, wohl aber eine zu große/mehrdeutige Markierung am Arbeitsplatz.

**Belege:** `visual-upgrade/01-auftrag-hell.png`, `visual-upgrade/05-befund.png`, `visual-upgrade/06-kabel-hand.png`.

### F-06 – Text/Zeichnung im Rack überlagern sich
**Schweregrad: Mittel · Status: durch Screenshot belegt**

Die Serveradresse `10.20.30.80` liegt sichtbar auf bzw. über einer horizontalen Gehäuse-/Modulkante und ist dadurch schlechter lesbar. Das ist auch im Erfolgsbild erkennbar.

**Belege:** `visual-upgrade/01-auftrag-hell.png`, `visual-upgrade/02-auftrag-dunkel.png`, `visual-upgrade/07-erfolg.png`.

### F-07 – Falscher Port wird laut Ablauf abgelehnt; UI-Rückmeldung nicht im Belegsatz nachgewiesen
**Schweregrad: Niedrig / Evidenzlücke · Status: eingeschränkt geprüft**

`spielprotokoll.json` dokumentiert für Port 14 die Meldung, dass der Port bereits Link hat und das Kabelende dorthin nicht gehört; das Kabel bleibt im Zustand „Hand“. Das stützt die Funktionslogik, stammt aber ausdrücklich von Ricks Headless-Chrome. `06-kabel-hand.png` zeigt nur den Zustand vor einem Fehlversuch und keine Ablehnungsrückmeldung. Die konkrete visuelle Rückmeldung nach dem Fehlversuch ist durch die geforderten Screenshots nicht nachgewiesen und von mir nicht selbst angeklickt worden.

**Belege:** `visual-upgrade/spielprotokoll.json`, `visual-upgrade/06-kabel-hand.png`.

### F-08 – Drei Themes und Portunterscheidung grundsätzlich vorhanden
**Status: bestanden im Bildumfang**

Hell, Dunkel und Kontrast sind jeweils als Screenshot vorhanden. Port 12 und Port 14 sind getrennt beschriftet und im Rack räumlich unterscheidbar; im Ablaufprotokoll wird Port 14 als falsches Ziel zurückgewiesen. Die positive Beobachtung hebt die Lesbarkeitsmängel in Dark Theme (F-02) nicht auf.

**Belege:** `visual-upgrade/01-auftrag-hell.png`, `visual-upgrade/02-auftrag-dunkel.png`, `visual-upgrade/03-auftrag-kontrast.png`, `visual-upgrade/06-kabel-hand.png`, `visual-upgrade/spielprotokoll.json`.

## Ablaufprotokoll – nur als Fremdnachweis

Ricks Protokoll dokumentiert: Start ohne Diagnosebefund; Einstellungen gelesen; Dose untersucht; Kabel aufgenommen; Versuch an Port 14 abgelehnt, Kabel blieb in der Hand; Stecken an D-12; Verbindungstest erfolgreich; Pfeiltaste wechselte zur Auftragskarte. `netz` ist leer. Das ist ein plausibler Ablaufnachweis des Headless-Laufs, aber kein unabhängiger GUI-Test dieses Prüfers. Die zusätzlich gemeldeten 12/12 Node-Tests stammen ebenfalls von Rick und wurden von mir nicht ausgeführt.

## Kriterienstatus

| Kriterium | Ergebnis | Nachweis / Grenze |
|---|---|---|
| Ursache bleibt im Startbild verborgen | **Nicht bestanden** | Loses Kabel sichtbar, F-01 |
| Auswahlrahmen präzise, Beschriftungen frei | **Nicht bestanden** | Gruppenrahmen am Arbeitsplatz, IP-Kantenüberlagerung, F-05/F-06 |
| Port 12 und 14 unterscheidbar | **Bestanden (visuell)** | Getrennte Beschriftungen; F-02 schränkt Dark-Theme-Lesbarkeit ein |
| Keine abgeschnittenen Buttons/Text bei schmalem Fenster | **Nicht bestanden** | Horizontaler Überlauf und angeschnittener Button, F-03; Rückblick-Clipping F-04 |
| Hell/Dunkel/Kontrast | **Eingeschränkt** | Alle drei Screenshots vorhanden; Dark-Status schlecht lesbar, F-02 |
| Falscher Port abgelehnt | **Eingeschränkt geprüft** | Ricks Ablaufprotokoll ja; kein eigener Klick und kein Ablehnungs-Screenshot |
| Rückblick erreichbar | **Bestanden, Sichtbarkeit eingeschränkt** | Erfolgsbild zeigt ihn, aber abgeschnitten, F-04 |
| Tastatur / Reduced Motion / Drag | **Nicht unabhängig geprüft** | Nur Quelltext und fremdes Protokoll; keine eigene Interaktion |

## Urteil

**NICHT BESTANDEN.** Mindestens drei verbindliche visuelle Abnahmekriterien scheitern nach den vorgelegten Belegen (Anfangsursache sichtbar, schmale Ansicht mit abgeschnittenem Inhalt, dunkle Statuslesbarkeit); außerdem sind Präzision der Auswahlmarkierung und Textüberlagerung mangelhaft. Die Fremdprotokolle und Node-Tests bestätigen einzelne Logikpfade, ersetzen aber keine unabhängige grafische Bedienprüfung. Keine Produktionsfreigabe wird ausgesprochen.
