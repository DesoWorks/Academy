# STARNET – OPERATION LABOR EXPERIENCE
## Unabhängiger QA-Bericht zum lokalen UX-Prototyp

**Projekt:** DesoWorks Academy  
**Prüfgegenstand:** `prototypes/labor-experience/`  
**Prüfstand:** Commit `96cf324e8448b648f37e8f3861cd86be5b1e3018`, Branch `feature/operation-labor-experience`  
**Urteil:** **EINGESCHRÄNKT**

## Umfang und Nachweisgrenzen

Geprüft wurden `index.html`, `labor-flaeche.js`, `labor.js`, `labor.css`, `labor-flaeche.test.js` sowie die bereitgestellten Screenshots `auftrag.png`, `nach-pruefung.png` und `dunkel.png` (je 1400 × 1100). Die Screenshots stammen aus Headless Chrome, nicht aus einem Fensterklick im installierten Programm. **Installations- und echter Fensterlauf: nicht geprüft.** Daher sind Tastaturbedienung, tatsächliche Browserinteraktion und Verhalten unter abweichenden Viewports nicht unabhängig visuell bestätigt.

Reproduzierbarer Testlauf: `node --test prototypes/labor-experience/labor-flaeche.test.js` — **10 bestanden, 0 fehlgeschlagen**. Die Tests belegen Modell-/Regellogik und statische Schutzannahmen, nicht die vollständige Bedienbarkeit der gerenderten Oberfläche.

## Kriterienbewertung

| Kriterium | Befund | Bewertung |
|---|---|---|
| Verständlichkeit | Der Auftrag nennt das Symptom ohne technische Ursachenvorgabe. Geräte zeigen Name, Rolle und „Noch nicht geprüft“. Im geprüften Ergebniszustand sind Link- und IP-Befunde in Textform lesbar. Begriffe werden am Befund erläutert; weitere Definitionen liegen separat unter „Begriffe“. „SW-EG“ bleibt als Gerätename ungeklärt. | **Eingeschränkt erfüllt** |
| Fläche oder Text dominiert | Der Auftakt-Screenshot zeigt eine klare Schrittleiste und einen gut abgesetzten Auftrag. Im sichtbaren Bereich nimmt die Gerätefläche viel horizontale Breite ein; der Detailbereich liegt darunter und ragt am Bildrand aus dem Ausschnitt. Die Oberfläche ist gegenüber einer langen Textseite handlungsorientierter, doch die Reihe wirkt eher wie sechs Karten als wie ein unmittelbar verständlicher Netzplan. | **Eingeschränkt erfüllt** |
| Ursache vor Untersuchung sichtbar | Im Auftragsscreenshot sind die Leitungen einheitlich als ungeprüft gekennzeichnet; die Ursache wird im sichtbaren Inhalt nicht verraten. Der Test „vor der Untersuchung verrät die Fläche den Bruch nicht“ bestätigt dies auch für den Zustandskern. | **Erfüllt** |
| Hilfen gestuft | Im Code sind drei Stufen vorhanden; spätere Stufen bleiben bis zur vorherigen gesperrt, nur eine Hilfe wird dargestellt. Der Test prüft, dass Tipp 1 die konkrete Kabelursache nicht verrät. Visuell ist das Verhalten anhand der drei Screenshots nicht beobachtet. | **Im Code/Test belegt, visuell nicht geprüft** |
| Feedback sitzt an der Aufgabe | Diagnosefelder, Prüfschaltfläche und Feedback sind im HTML innerhalb derselben Diagnose-/Feedbackzone angelegt. Das Feedback entsteht nach Abgabe; im Screenshot `nach-pruefung.png` ist die Diagnose noch nicht abgegeben und damit kein Diagnosefeedback sichtbar. Die beobachteten Gerätebefunde erscheinen am ausgewählten Element, nicht als unabhängige Diagnosebewertung. | **Strukturell erfüllt; tatsächliche Rückmeldung visuell nicht geprüft** |
| Namen abgeschnitten/ungünstiger Umbruch | Kein Text wird im Screenshot hart abgeschnitten. „Gebäudeverkabelung“ bricht in der schmalen Karte unschön mitten im Wort um („Gebäudeverkabe / lung“). CSS erlaubt ausdrücklich `overflow-wrap:anywhere`; das verhindert Überlauf, erzeugt aber einen unruhigen Namen. | **Eingeschränkt erfüllt** |

## Konkreter visueller Befund

- `auftrag.png`: Alle Leitungsstatus sind ungeprüft. Kein sichtbarer Ursachenvorsprung. Der Arbeitsauftrag und der Fortschritt sind leicht auffindbar.
- `nach-pruefung.png`: Nach der Prüfung steht „Kein Link“ auf Patchkabel, Dose und Gebäudeverkabelung; der Switch zeigt „Nachbar hat Link“, der Dienst „IP ohne Antwort“. Die Informationen sind nicht farbabhängig. Allerdings bleibt die Topologie als Verbindung nicht eindeutig: die durchgehende Reihenfolge der Karten samt Linien/Strichen ist nicht klar als Kabelverlauf erklärt.
- `dunkel.png`: Text und Statusbezeichnungen bleiben erkennbar. Der Befund ist nicht allein durch Farbe codiert. Die grafischen Linien/Symbole der Karten tragen jedoch keine Legende; ihre Bedeutung ist ohne Text nicht sicher ableitbar.
- Im Screenshot `nach-pruefung.png` ist Patchkabel ausgewählt, während der Detailtext „An Dose D-12 ist die Leitung nicht aktiv“ sagt. Das ist fachlich nicht zwingend widersprüchlich, aber die Zuordnung des Befunds zur Auswahl bleibt erklärungsbedürftig.

## Urteil und Freigabegrenze

**EINGESCHRÄNKT** – als lokaler UX-Prototyp für Sichtprüfung brauchbar, aber kein Nachweis für eine abnahmefähige Lernoberfläche. Stärken sind die nicht vorweggenommene Ursache, textliche Statuskennzeichnung, klare Schrittposition und die durch Tests belegte gestufte Logik. Einschränkungen sind die schwach erkennbare Netzwerktopologie, der ungünstige Umbruch des längsten Gerätenamens sowie fehlender visueller Nachweis für den Diagnose-Feedbackzustand und echten Fensterlauf.

**Nicht als BESTANDEN bewertet.** Vor Übernahme in weitere Lernfelder sollte die Verbindungstopologie ohne Farberkennung eindeutiger werden und der Diagnosezustand einschließlich direkt zugehörigem Feedback im tatsächlichen Browserlauf geprüft werden. Diese Beurteilung ist keine Produktionsfreigabe.
