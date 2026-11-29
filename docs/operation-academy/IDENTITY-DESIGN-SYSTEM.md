# Operation IDENTITY – Designsystem, Phase A

**Stand:** 26.11.2026. **Status:** Entwurf zur Abnahme. Keine Produktfreigabe.  
**Urteil dieser Phase:** BEDINGTES GO für die Richtung „Gerüst vor Inhalten“. Kein GO für Phase B, keine Veröffentlichung, kein Push, kein Merge. DUTY ROSTER bleibt pausiert. Dessen Phase D bleibt geschlossen.

Dieser Bericht bündelt die Crew-Vorlagen. Er ersetzt sie nicht.

| Vorlage | Pfad | Was sie ist |
|---|---|---|
| Architektur | `docs/operation-academy/identity/TERMINUS-ARCHITEKTUR.md` | Bestandsaufnahme, Komponentenvertrag, Zustände, Profilvorschlag, Freigabefolge |
| Studie | `docs/operation-academy/identity-studie/index.html` | Isolierte Beispieldatei, nicht in die Academy eingebunden |
| Abnahme | `docs/operation-academy/identity/GLADOS-ABNAHME.md` | Matrix. Nachprüfung am Code, Seite nicht gesehen |
| Planungssicherheit | `docs/operation-academy/identity/ROBOCOP-PLANUNG.md` | PLANUNG AKZEPTABEL unter A1–A8. Kein Produkt-Sicherheitszeichen |

## 1. Was der Commander entschieden hat

Die Vereinheitlichung des gewachsenen Moduls ist als Weg gescheitert. Ein kontrollierter Neuaufbau ist zugelassen. Inhalte, Erkenntnisse und bewährte Funktionen bleiben. Ihre bisherige Implementierung muss nicht übernommen werden.

Die bestehende Academy, der Duty-Roster-Arbeitsstand und die ursprüngliche IT-Ausbildungsplattform bleiben unverändert. Keine destruktive Migration. Kein Löschen von Profilen.

Fachliche und didaktische Referenz für ein späteres Lernmodul ist `D:\Desoworks\Workspace\IT-Ausbildung`, nicht die Modul-CSS.

**Nachtrag 26.11.2026:** Abschnitt 3 ist nicht mehr abgeschnitten. Die Planung steht in `identity/NEXT-GEN-PLANUNG.md`. Dieser Phase-A-Bericht bleibt der Stand vom Vormittag und wird dadurch nicht zur Freigabe.

## 2. Warum der alte Weg bricht

LF1, vierte Lektion, heißt in `Academy-duty-roster` „Von der Anfrage zur IT-Leistung“. Die Übung sitzt in `lf1-wertschoepfung.html` in einem `fieldset` ohne Klasse. Die gemeinsame Rahmenregel erfasst `.rollen-frage`, `.quiz-frage`, `.frage`, `.question` und weitere Klassen, nicht dieses Fieldset. Lektion 1 erzeugt dagegen `fieldset.rollen-frage`. Das ist ein Selektorloch, kein Theme-Fehler. Weitere Klassen nachzutragen würde dasselbe Loch an der nächsten Lektion wieder öffnen.

Deshalb die Empfehlung: die Lernbibliothek neu bauen. Nicht den Altbestand Lektion für Lektion einfärben.

## 3. Gestaltungsquelle

Gelesen, nicht verändert:

- `Website/shared/theme.css` und `Website/website-prod-upload/shared/theme.css`
- `Academy/src/renderer/design-tokens.css`
- `Academy/docs/operation-academy/DESIGN-HARMONY-2B-VERTRAG.md`

Knight ist in Website und Academy wertgleich: Hintergrund `#070708`, Fläche `#141114`, angehobene Fläche `#24171C`, Akzentfläche `#39141E`, Text `#F7F4F5`, leiser Text `#C4B8BD`, Rahmen `#55434A`, Akzent `#FF5369`, Hover `#FF8091`, Text auf Akzent `#16060A`, Fokus `#FFB0BA`.

Nur die Website hat Neon und Magenta als ganze Paletten. Die Upload-Fassung hat zusätzlich `desocom`, `disco` und `orange`. Das ist ein lokaler Upload-Stand, kein Nachweis des Live-Servers.

Die Academy besitzt Hell, Dunkel und Hohen Kontrast. Dunkel ist Knight. Hell und Kontrast stehen nicht als fertige Website-Themes.

Schrift der Website und der Academy: Consolas oder Cascadia Mono für Anzeige, Verdana oder Segoe UI für Text. Fokus auf der Website: 3 px, Versatz 3 px. Kontrollhöhe 44 px.

**Bildungsausnahme, nur der Fragencontainer:** 2 px gestrichelt, Radius 12 px, ruhige neutrale Fläche. Im Dunkeln die angehobene Fläche `#24171C`, nicht ein hellblaues Kärtchen. Chrome der Anwendung bleibt kantig (Academy-Radius 3 px, Website-Panels 6 px mit kurzer Akzentlinie). Keine Pillen als Programmstandard.

Die angehängten Vorschläge mit hellblauer Fragenfläche und Pillenschaltflächen sind Richtung für die Zustände, nicht die übernommene Form.

## 4. Theme-Vertrag

Vertrag 1 bleibt in Phase A unangetastet. Werte bleiben `hell`, `dunkel`, `kontrast`. Speicher bleibt `academy.theme`. Eigentümer bleibt die Shell.

**Empfehlung, nicht umgesetzt:** Erscheinungsbild und Akzentfamilie trennen.

- Drei Modi bleiben.
- Knight, Neon und Magenta sind vorhandene Markenfamilien, noch nicht Academy-Modi.
- Industrial Dark, Steel Blue, Forest Green, Champagne Sand, Bordeaux Pearl, Comic Breeze und Retro sind Namensvorschläge. Ihre Hexwerte in der Studie sind nicht freigegeben.
- Ein optionaler Schlüssel, Vorschlag `academy.accent`, braucht einen gesonderten Freigabeantrag vor jeder Umsetzung. Unbekannte Familie fällt auf die Moduspalette zurück. Dunkel ohne Familie bleibt Knight. Kontrast hat Vorrang.
- Die Studiennamen `knight`, `neon`, `magenta` sind nicht die Academy-Werte. Keine stille Umbenennung.

Auswahlvertrag, sobald freigegeben: Miniatur mit Navigation, Hintergrund, Inhaltsfläche und Akzent. Vorschau sofort. Speichern erst nach erfolgreichem Schreiben. Verwerfen stellt den gespeicherten Wert wieder her. Aktives Theme im Text gekennzeichnet. Tastatur wie bei Radios. Kein Layoutsprung.

## 5. Gerüst

| Baustein | Empfehlung | Grenze |
|---|---|---|
| Modulhost | Hostprinzip behalten. Ansichtsgerüst neu. | Modul sieht kein Shell-DOM und kein fremdes Modul. |
| Designsystem | Markenwerte und drei Modi behalten. Komponenten und visuelle Auswahl neu. | Textgröße, Abstand und reduzierte Bewegung sind unabhängig vom Theme. |
| Lernbibliothek | Neu, nicht Klassen nachtragen. | Lektion liefert Inhalt und Fachregel. Bibliothek erzeugt Zustand, Status und Prüfknopf. |
| Lernstand | Vertrag neu. Speicheradapter später. | Entwurf, letzte Prüfung und Abschluss getrennt. Übersicht und Lektion lesen dieselbe Projektion. |
| Katalog | Ansicht neu. Installationsdienst später nach Sicherheitsprüfung. | Lesefehler ist nicht „nicht installiert“. |
| Updatecenter | Ansicht neu. Trennung Prüfen, Laden, Installieren behalten. | Dienst bleibt Autorität. Keine Scheinprozente. |
| Sicherung | Trennung Sicherung, Restore, Import behalten. Backend später. | Kein stilles Überschreiben. |
| Simulationen | Fachverhalten behalten, nach Abgleich mit IT-Ausbildung. | Kein eigenes Profil, keine eigene Bewertung, keine Sandbox-Lockerung aus Designgründen. |

Neue Standardfragen kommen in die Bibliothek, nicht in eine Lektion. Eine spätere Paketprüfung beanstandet eigene globale Theme-Regeln, eigene Lernstandschreiber und kopierte Standardcontrols.

## 6. Zustände

Reguläre Übung, Fachfarbe erst nach „Antworten prüfen“:

| Zustand | Text |
|---|---|
| Nicht beantwortet | Nicht beantwortet. Eine erforderliche Antwort fehlt. |
| Beantwortet, nicht geprüft | Beantwortet. Noch nicht geprüft. |
| Richtig | Richtig, plus Begründung. |
| Falsch | Falsch, plus Lernhinweis. Keine Lösung vor der Prüfung. |
| Teilweise richtig | Erfüllte und fehlende Kriterien getrennt. |
| Nach der Prüfung geändert | Geändert. Bitte erneut prüfen. Die alte Wertung gilt nicht als aktuell. |

Farbe trägt das nie allein. Text und Symbol bleiben.

Updateanzeige, an den vorhandenen Dienst angelehnt, keine lineare Pflichtsequenz: noch nicht geprüft, Suche läuft, aktuell, Update verfügbar, wird heruntergeladen, Paket wird geprüft, bereit zur Installation, Installation läuft, Installation bestätigt, abgebrochen oder unterbrochen, fehlgeschlagen oder gesperrt. Core und Modul bleiben getrennte Ziele. „Bereit“ oder „installiert“ darf nicht vor Signatur- und Hashprüfung erscheinen. Die Downgrade-Bestätigung bleibt ein eigener Schritt.

Katalog: Name, Herausgeber, Vertrauen, installierte und angebotene Version, Status, Auftrag, Fehler. Vertrauen ist kein Signaturnachweis.

Bewusst unmittelbare Lernhilfen und Simulationen werden nicht blind auf den Prüfknopf umgestellt. Sie brauchen einen dokumentierten Fachgrund. In Phase A ist keine solche Ausnahme neu benannt.

## 7. Profile

Nichts angelegt. Nichts gelöscht.

| Umgebung | Regel |
|---|---|
| Produktives DEV-Profil | Nicht suchen, nicht kopieren, nicht beschreiben. |
| Festes QA-Profil | Nur synthetische Daten. Vorschlag, nicht angelegt: `D:\Desoworks\QA\Academy\Identity\fest` |
| Crew-Testprofile | Ein Verzeichnis pro Lauf. Vorschlag: `D:\Desoworks\QA\Academy\Identity\crew\<agent>\<lauf>` |

Ein späterer Launcher bricht ab, wenn der Datenpfad fehlt oder das Produktivprofil trifft. Er öffnet dann nicht das Standardprofil. Neuaufbau bis zu einer freigegebenen Migration: eigenes Datenverzeichnis, eigene App-ID, eigene Datenbank. Sicherung vor dem ersten Schreibzugriff. Rückweg belegt, sonst keine Migration.

## 8. Studie

Pfad: `docs/operation-academy/identity-studie/index.html`  
Öffnen durch Doppelklick oder:

```text
start "" "D:\Desoworks\Workspace\Academy\docs\operation-academy\identity-studie\index.html"
```

Das ist eine lokale HTML-Datei. Sie ist nicht die Academy. Sie schreibt, laut ihrem eigenen Kopf und `studie.js` Zeile 7, nur `identity-studie.theme.v1`. Eine Suche in `studie.js` fand kein `academy.theme`, kein `academyDesktop` und kein `fetch(`. GLADOS hat denselben Quelltext nachgelesen: nur dieser Schlüssel, fachliche Farbe erst im Prüfhandler, die beiden Statuszeilen vorhanden, sieben Themes als Vorschlag markiert, kein produktiver Zielpfad. Demo-Knöpfe können Ergebniszustände direkt zeigen. Das ist kein regulärer Antwortfluss. Auch das ist eine Lesung, kein Laufzeitbeweis.

Enthalten, als Beispiel: zwölf Theme-Karten, Fragencontainer, Updatezustände für Core und Modul, Katalogkarten. Die Switch-Frage ist erfunden. Sie bildet keine Lektion nach.

Nicht geprüft durch Rick: die gerenderte Seite. Ein lokaler Server auf `127.0.0.1:8765` antwortete mit HTTP 200. Die Stationsbrowser-Prüfung hat den Loopback nicht als eigenen Server anerkannt. Edge lag unter den üblichen Programmpfaden nicht. Es gibt deshalb kein Screenshot-Urteil.

JARVIS meldet selbst: keine Tastatursichtprüfung. Die Statusfarbe „ok“ liegt bei Champagne Sand und Bordeaux Pearl unter 4,5 und wird dort nur für Linien benutzt. Vor einer Freigabe dieser Paletten ist das ein Ablehnungsgrund, kein Detail.

## 9. Sicherheit

ROBOCOP: **PLANUNG AKZEPTABEL unter A1–A8.** Kein Produktzeichen. Die Prüfung endete, bevor Architekturvorlage und `index.html` lagen. Die Auflagen gelten trotzdem.

- A1: Phase A ändert keine Sicherheitsbausteine. Rick hat `git status` gelesen. Branch `feature/operation-next-generation`, HEAD `1cccb45`. Neu sind untracked Dateien unter `docs/operation-academy/identity/` und `identity-studie/`. Keine Änderung an getracktem `src/` oder `modules/` in diesem Lauf festgestellt.
- A2: Anzeigen bleiben Anzeigen. Signatur vor „bereit“.
- A3: Vertrag 1 unangetastet.
- A4: Drei Profile beschreiben das Produktivprofil nicht. TERMINUS hat den Vorschlag in Abschnitt 6 nachgereicht. ROBOCOP hat ihn nicht gegengezeichnet.
- A5: Studienschlüssel nur `identity-studie.theme.v1`. Laufzeit nicht geprüft.
- A6: Studie nicht einbinden. In diesem Lauf keine Referenz aus `src/` oder `modules/` gesetzt.
- A7: Keine Bitdefender-Umgehung. Keine Ausnahme vorschlagen.
- A8: Vor Phase B braucht ROBOCOP die fertigen Dokumente noch einmal, plus CSP-Lesung und die Angabe, welcher Rahmen der Fortschritts-iframe ist.

Modul-iframe in `src/renderer/module.js` Zeile 117 hat `sandbox="allow-scripts allow-forms allow-same-origin"`. Der frühere Fortschritts-iframe ist **nicht lokalisiert** und nicht behoben. `allow-scripts` zusammen mit `allow-same-origin` bleibt ein bekannter, nicht neu bewerteter Hinweis.

`publisherThumbprint` leer in `main.js` ist ein ROBOCOP-Hinweis, in diesem Lauf von Rick nicht erneut gelesen. Kein Stable-Urteil daraus.

## 10. Was Phase A nicht ist

- Keine inhaltliche Erweiterung der Lernmodule.
- Keine Installation, kein Update, kein Push, kein Merge.
- Keine WCAG-Freigabe. GLADOS hat nicht geklickt.
- Kein Nachweis, dass Lernstand einen Neustart überlebt. Das bleibt Abnahmekriterium einer späteren Phase.
- Keine automatische Folgephase.

## 11. Freigabe, die der Commander noch geben muss

1. Richtung bestätigen: separates Gerüst, Altstände bleiben liegen.
2. Abschnitt 3 der Kurskorrektur erneut senden. Ohne den Text kein Referenzmodul.
3. Theme-Zusatzvertrag ja oder nein. Ohne ihn bleiben nur Hell, Dunkel und Kontrast.
4. Die sieben Paletten ablehnen, ändern oder als nächste Studie freigeben. Nicht als Academy-Themes.
5. Sagen, welcher Rahmen der offene Fortschritts-iframe ist.
6. Erst danach Phase B erwägen. Auch dann ohne Veröffentlichung.


## Nachtrag 26.11.2026 – Planung vervollständigt, nichts gebaut

Die ab Abschnitt 3 abgeschnittene Kurskorrektur ist geplant, nicht umgesetzt. Entscheidungsvorlage: `docs/operation-academy/identity/NEXT-GEN-PLANUNG.md`.

Ergänzt, nicht ersetzt:

- `identity/NEXT-GEN-REFERENZMODUL.md`
- `identity/NEXT-GEN-KOMPONENTEN.md`
- `identity/NEXT-GEN-ABNAHME.md`
- `identity/NEXT-GEN-SICHERHEIT.md`
- `identity/NEXT-GEN-SICHERHEIT-NACHPRUEFUNG.md`

Urteil bleibt BEDINGTES GO für die Richtung. Phase B ist nicht freigegeben. Die Studie ist unverändert. ROBOCOP: Planung eingeschränkt, kein Produktzeichen. GLADOS: Matrix ohne Ausführung, keine Abnahme.


## Nachtrag 29.11.2026 – Nicht verfügbare Aktionen

Nicht verfügbare Aktionen bleiben sichtbar. Sie werden nativ mit `disabled` deaktiviert, nicht nur blasser gefärbt.

Verbindlich:

- Maus und Tastatur lösen die Aktion nicht aus.
- Der Rahmen ist gestrichelt. Der Text ist gedämpft. Der Cursor ist `not-allowed`.
- Der Grund steht im zugänglichen Namen, nicht nur in der Farbe.
- Die Bedeutung gilt in Hell, Dunkel, hohem Kontrast und unabhängig von der Akzentfarbe.
- Sicherheits- und zerstörende Bestätigungen bleiben. Dieser Standard gilt nicht als Ersatz dafür.

Angewendet auf die Updateaktionen, die Sicherungswiederherstellung und die Modulkarten. Eine Aktion ohne technischen Gegenstand bleibt aus, auch wenn die Schaltfläche vorher optisch aktiv war.
