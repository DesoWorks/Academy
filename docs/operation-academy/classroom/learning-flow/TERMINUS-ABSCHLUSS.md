# Etappenabschluss: Wiederverwendbarkeit und Datenhaltung

**Urteil: Kein Befund in den vier geprüften Punkten.** Vergleichsbasis: `2d554fe`. Die Zeilen beziehen sich auf den geprüften Arbeitsstand unter `modules/fachinformatiker-systemintegration/web/js/`.

| Prüfpunkt | Ergebnis und Nachweis |
|---|---|
| Bindung an Lernfeld oder Beruf | `abschluss.js:5–8,29–55,83–98`: `baue` lässt sich ohne Browser und ohne berufsspezifisches Modul laden. Es erwartet das gemeinsame Katalogschema (u. a. `fieldId` und Aufgabentyp `composite`), aber weder ein bestimmtes Lernfeld noch einen Beruf. Titel und Navigations-IDs kommen aus den Eingaben. |
| Berechnungsgrundlage | `app.js:150–166,218–229,1253–1266`: Der Abschluss übernimmt `lektionsFortschritt(lektion)` und `erfolg(f ? f.ids : [])`. Beide Berechnungen sind gegenüber `2d554fe` unverändert: Für den Fortschritt zählt jede verfügbare Pflichtaufgabe mit Versuch einmal. Für den Lernerfolg zählt das letzte auswertbare Urteil der aktuellen Inhaltsversion je Frage; Praxisaufgaben sind ausgeschlossen. Ihr formales Ergebnis erscheint separat (`abschluss.js:36–45`). |
| Versuche, Entwürfe und Historie | `app.js:1231–1242,1331–1336`: Öffnen setzt nur `ansicht.abschluss` und zeichnet die Ansicht neu. Es ruft weder die Positionsnavigation noch eine Auswertung oder Entwurfsspeicherung auf. `abschluss.js:16–26,30–54` liest Versuche und baut neue Listen auf; Entwürfe sind kein Modellparameter. Die Historie übersetzt `a.verdict` erst beim Anzeigen (`app.js:253–257`); der gespeicherte Wert bleibt erhalten. |
| Folgeetappe | `abschluss.js:55–81`: Nur Etappen desselben Feldes werden auf einer Kopie nach `order` sortiert. Kandidat ist ausschließlich der unmittelbare Nachfolger; ein gesperrter Kandidat wird nicht übersprungen. `app.js:1265–1266,1317–1326,80–84`: `KAT.oeffenbar` entscheidet über die Freigabe und wird beim Öffnen erneut geprüft. Ohne freigegebenen Nachfolger bleibt der Button deaktiviert; das Modell liefert den Grund. |

**Verifikation:** `git diff -U2 2d554fe -- "*app.js"` und Rückverfolgung des Renderpfads. Ein lokaler Node-Assert-Lauf mit tief eingefrorenen Eingaben und einem unsortierten, fachfremden Testkatalog prüfte eine offene Aufgabe, die formale Anzeige, die unveränderte Übergabe beider Zählwerte sowie verfügbare, gesperrte und fehlende Nachfolger. Exitcode 0. Der Erhalt der Entwürfe wurde am Aufrufpfad geprüft, nicht mit einem Browserprofil.

Der separate iframe-Sandbox-Befund bleibt außerhalb dieser Prüfung; dies ist keine Veröffentlichungsfreigabe.
