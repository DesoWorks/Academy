# LEARNING FLOW – Etappenabschluss aus Azubi-Sicht

**SMITH · 29.11.2026 · `feature/classroom-learning-flow` · Quelltextprüfung mit Modelltests**

**Urteil:** Die Abschlussansicht ist aus Azubi-Sicht verständlich. Ich sehe, was ich bearbeitet habe, was bewertet wurde und wo ich weiterlernen kann. Die Ansicht ist auch ohne Versuch erreichbar. Sie täuscht weder ein fachliches Bestehen noch eine Bescheinigung vor. Der Übergang zur Ansicht und doppelte Anzeigen bleiben als Bedienungsbefunde offen.

| Prüfpunkt | Befund aus Azubi-Sicht | Beleg |
| --- | --- | --- |
| Titel und Einstieg | „Abschluss: Etappe 1: Betrieb und Ausbildung“ benennt die Etappe. „Etappe abschließen“ öffnet am letzten Lernschritt dieselbe Lernfläche als Übersicht, ohne Mindeststand und ohne Prüfversuch. | `app.js` Z. 1231–1245, 1254–1273; `abschluss.js` Z. 84–95 |
| Lernfortschritt | Der Text erklärt, was der Balken zählt: verfügbare Pflichtaufgaben mit mindestens einem Versuch, nicht richtige Antworten. Auch zusammengefasste Fortschrittsanzeigen machen den Bezug auf verfügbare Lerninhalte kenntlich. Die Berechnung bleibt unverändert. | `app.js` Z. 149–205, 1274–1278 |
| Verständnisfragen | „Lernerfolg der Verständnisfragen“ zeigt „richtig“, „teilweise“ und „falsch“ oder „Noch keine bewertete Verständnisfrage“. Je Frage zählt das letzte berücksichtigte Urteil. Die Praxisprüfung ist davon ausdrücklich getrennt. | `app.js` Z. 211–232, 1279–1280 |
| Formale Praxisprüfung | Die Ansicht nennt die Praxisaufgabe und ihren Textprüfstatus, etwa „Noch nicht geprüft“ oder „Angaben im Text erkannt“. Der Hinweis erklärt, dass damit keine fachliche Bewertung erfolgt. | `abschluss.js` Z. 9–19, 36–45; `app.js` Z. 1281–1292 |
| Offene Aufgaben | Die Liste zeigt verfügbare Pflichtaufgaben ohne Prüfversuch mit Titel und Typ. Im leeren LF1-Modell sind es fünf. Ein Entwurf ohne Prüfung bleibt offen. Sobald alle Pflichtaufgaben einen Versuch haben, sagt die Ansicht genau das, ohne Bestehen zu behaupten. | `abschluss.js` Z. 29–54; `app.js` Z. 1293–1303; Modellprobe mit dem aktuellen Katalog |
| Rückkehr | „Zurück zum Lernfeld“ benennt das Ziel eindeutig. Der Knopf nutzt das Lernfeld und das Lehrjahr der bearbeiteten Etappe. Es gibt keine feste Verknüpfung zu LF1. | `app.js` Z. 1312–1317; `abschluss.js` Z. 83–88 |
| Vorschau und Folgeknopf | „Etappe 2: Kunden, Markt und Ziele“ ist sichtbar. „Nicht verfügbar: Noch nicht in der Lernplattform“ erklärt den deaktivierten Knopf im sichtbaren Text. Gibt es keine Folgeetappe, nennt die Ansicht auch das. Bei Freigabe öffnet der Knopf den ersten Lernschritt der direkten Folgeetappe. | `app.js` Z. 52–84, 1304–1326; `abschluss.js` Z. 55–81; Modellprobe mit gesperrter und testweise verfügbarer Folgeetappe |
| Historische Ergebnisse | „belegt“ erscheint als „Angaben im Text erkannt“, „teilweise belegt“ als „Nur ein Teil der Angaben erkannt“. Auch „noch nicht belegt“ wird als „Angaben im Text noch nicht erkannt“ angezeigt. „richtig“ und „teilweise“ bleiben bei Fragen unverändert. Die Umsetzung ersetzt nur die sichtbare Bezeichnung und schreibt nicht in `dok.attempts`. | `app.js` Z. 243–266; `abschluss.js` Z. 9–19; `tests/classroom-abschluss.test.js` Z. 85–93 |

## Konkrete Restbefunde

1. **Mittel – Fokus und Scrollposition beim Öffnen.** „Etappe abschließen“ rendert mit `zeige()` neu. Dabei verschwindet der fokussierte Knopf. Anders als `gehe()` setzt der Handler weder den Fokus noch die Scrollposition. Nach dem Klick vom unteren Ende der Praxisaufgabe ist der Einstieg in den Abschluss daher nicht abgesichert. Empfehlung: Fokus auf die Abschlussüberschrift setzen und den Beginn der Ansicht sichtbar machen. Beleg: `app.js` Z. 52–77, 1239–1242, 1268–1272 und 1331–1340. Das konkrete Tastaturverhalten im Electron-Fenster ist noch zu prüfen.
2. **Niedrig – Die bereits geöffnete Übersicht bietet weiterhin „Etappe abschließen“ an.** Der Knopf bleibt am Ende sichtbar und rendert dieselbe Ansicht erneut. Gleichzeitig markiert die Schrittleiste weiterhin den letzten Lernschritt. Empfehlung: Den Einstieg im Abschluss nicht erneut anbieten und einen eindeutigen Rückweg zu den Aufgaben benennen, falls gewünscht. Beleg: `app.js` Z. 1175–1182, 1212–1214 und 1231–1247.
3. **Niedrig – Doppelte Fortschrittsanzeige.** In der Abschlusskarte stehen der Fortschrittssatz und direkt darunter derselbe Zähler aus `fortschrittKnoten`. Der allgemeine Lektionskopf zeigt ihn ebenfalls. Ein Zähler samt Balken und Hinweis in der Karte genügt. Beleg: `app.js` Z. 193–207, 755–759, 1183–1187 und 1274–1278.
4. **Niedrig – Versionshinweis spricht aus Systemsicht.** „Der gespeicherte Rohwert bleibt“ beantwortet keine Frage des Azubis. Bei einem älteren Praxisversuch reicht etwa „Dein letzter Versuch gehört zu einer früheren Version dieser Aufgabe.“ Beleg: `app.js` Z. 1286–1288.

## Verifikation und Grenzen

- `node --test tests/classroom-abschluss.test.js`: 8 bestanden, 0 fehlgeschlagen.
- Die zusätzliche Modellprobe nutzt den aktuellen Katalog. Sie bestätigt fünf offene Pflichtaufgaben ohne Versuche, den Praxisstatus „Noch nicht geprüft“ und den Sperrgrund für Etappe 2. Mit testweise freigegebener Folgeetappe bestätigt sie die Freigabe derselben Etappen-ID. Das ist kein Klicknachweis.
- Kein Code geändert. Kein eigener Live-Klick- oder Theme-Nachweis im Electron-Fenster. Der Headless-Browser lehnte die lokale HTTP-Testnavigation ab. Fokus, Scrollposition und globale Darstellungsvarianten bleiben für die Vorschau-QA zu prüfen.
- Der bestehende iframe-Sandbox-Befund bleibt davon getrennt und vor einer Veröffentlichung offen.
