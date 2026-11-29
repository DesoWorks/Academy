# Operation CLASSROOM – Phase A / Datenmodell

SMITH an Rick · 29.11.2026. Entwurf zur Architekturprüfung, keine Implementierungsfreigabe.

Workspace: `D:\Desoworks\Workspace\Academy` · Branch: `feature/operation-classroom` · geprüfter Stand: `06d22f1c3f7e23f12661d8e2112c6efda02a1c1d`, Parent `446e229acf8613258120fce79b7405db08f9129a`. Installierte Referenz: `0.3.1-dev.10` laut `docs/operation-academy/identity/LF01-HOLD.md`. Diese Prüfung betrifft den Quellstand, nicht die installierte App oder deren Nutzerdaten.

## 1. Entscheidungsvorschlag

CLASSROOM übernimmt die vorhandene Lernmaschine und trennt **Bearbeitungsfortschritt** von **Lernerfolg**. Ein Entwurf darf sich ändern. Ein protokollierter Versuch bleibt unverändert. Ein Modulupdate darf weder beides verwechseln noch einen neuen Versuch aus alten Daten erfinden.

Die Plattform ergänzt einen Datenvertrag für die Navigation, ein lokales Speichermodell und klar begrenzte Schnittstellen. Der Core behält die Paketprüfung, die globalen Einstellungen und die Modulgrenzen. Das Ausbildungsmodul liefert die Fachinhalte und die Regeln für deren fachliche Bewertung. Normales Lernen, Auswerten und Speichern erfordern keine Verbindung. Lernfeld 1 bleibt bis zur Plattformabnahme fachlich unverändert. Das Altmodul bleibt getrennt.

Der Begleitbericht [CLASSROOM-ARCHITEKTUR.md](CLASSROOM-ARCHITEKTUR.md) beschreibt Aufbau und Bedienwege. Die dort vorgeschlagene Etappe `e1` ist ein Referenzschnitt zur Prüfung, keine Freigabe für `e2` bis `e6`.

## 2. Ist-Zustand und Verlustpfade

Alle Pfade beziehen sich auf das Repository. Die Aussagen in diesem Abschnitt beschreiben den Bestand, nicht den Entwurf.

| Bereich | Befund | Fundstelle |
| --- | --- | --- |
| Paket | `desoworks.fachinformatiker-systemintegration`, Version `0.1.0`, Paketformat `1`, `hosted-web`, Theme-Vertrag `1`. Berechtigungen: `content.read` und `progress.write`. Kein `tutor.context` im Manifest. | `modules/fachinformatiker-systemintegration/academy-module.json:2–39` |
| Inhaltsverzeichnis | `offer.id = fachinformatiker-systemintegration`, `path.id = ausbildung`, `area.id = it`. Die Kurshülle enthält `sections[].id = lf01`, eine Lektion `lf01-start` und den Textblock `lf01-etappen`. Kein Lehrjahr, kein eigener Testdatensatz und keine Paket-unabhängige Inhalts- oder Bewertungsversion. Der alte Core-Vertrag verwendet `sections` hier für das Lernfeld, nicht für Abschnitte innerhalb einer Lektion. | `modules/fachinformatiker-systemintegration/content/course.json:2–56`; `src/modules/manager.js:176–219` |
| LF01-Fachdaten | 6 Etappen (`e1`–`e6`), 10 Fallmappendokumente (`D1`–`D10`) mit dokumentlokalen Zeilen-IDs, 17 Wissensfragen (`q-e…`, `single`, `multi`, `match`), 6 Handlungsprodukte (`p1`–`p6`) mit 18 Feld-IDs und Kriterien `k1`–`k6`, `team`. Gezählt über `ETAPPEN`, `DOKUMENTE`, `FRAGEN`, `PRODUKTE` und `PRODUKTE[].felder`. Wissen besteht je Etappe aus Texten ohne eigene Abschnitts-ID. `auszug` und `quellen` adressieren Fallmappendokumente oder Zeilen, keine Wissensabschnitte. Antwortoptionen, Zuordnungszeilen und Belegmerkmale haben lokale IDs. | `modules/fachinformatiker-systemintegration/web/js/daten.js:11–180,184–474,475–677`; Auflösung in `modules/fachinformatiker-systemintegration/web/js/app.js:47–59,113–124,147–157` |
| Modulstand (Hosted Web) | Schlüssel `academy.desoworks.fachinformatiker-systemintegration.lf01` im `localStorage` der Modulherkunft. Das Format schreibt `schema`, `tasks`, `closed` und `lf01`. `lf01` hält `position` (Etappe, Vorgabe `e1`), `arbeitsform`, `hilfe` (Stufe pro Frage/Feld), `texte` und `geprueft` (letzter geprüfter Text pro Feld). `geprueft` ist kein gespeichertes Urteil. Das Urteil zum Text berechnet die Ansicht erneut. `closed` ist im Dokumentformat vorgesehen, die LF01-Ansicht führt darüber keinen Abschluss. Bei fehlendem Storage läuft die Ansicht im RAM weiter. Der heutige Reset entfernt nur diesen Schlüssel. | `modules/fachinformatiker-systemintegration/web/js/speicher.js:2–67`; `modules/fachinformatiker-systemintegration/web/js/app.js:10–28,61–86,147–188,195–232,270–306`; `src/renderer/learn/machine.js:155–192` |
| Wissensfragen: Speicherlücke | `render.mount` liest `store.tasks[spec.id]`. Bei Antwortänderung, Prüfung und Reset schreibt `persist()` aber nur bei vorhandenem `store.save()`. LF01 übergibt `dok = speicher.lese()` ohne `save`. Der Aufruf speichert deshalb neue Änderungen in diesen Standardfragen nicht über `dok.tasks`, auch nicht bei einem späteren Etappenwechsel. Der vorhandene Speichertest setzt `dok.tasks` direkt und testet den Speicheradapter, nicht den produktiven Aufruf. Die Oberfläche zählt richtige Zustände aus `dok.tasks`, nicht aus den Komponenten-Handles. | `src/renderer/learn/render.js:123–132,171–176,229–269`; `modules/fachinformatiker-systemintegration/web/js/app.js:27–41,113–144,270–299`; `modules/fachinformatiker-systemintegration/web/js/speicher.js:21–42`; `tests/lf01-identity.test.js:404–434` |
| Bewertung und Historie | `academy.learn.v1` hält aktuelle Antwort, letzte geprüfte Antwort und letztes Urteil pro Aufgabe (`value`, `parts`, `checkedValue`, `verdict`, `partVerdicts`). `check()` ersetzt die geprüfte Momentaufnahme, `reset()` verwirft sie im Arbeitsstand. Für LF01 liefern Wissensfragen fachliche Urteile und Handlungsprodukte Belegstatus. Weder der Adapter noch die Regeln protokollieren Versuchslisten, Prüfzeitpunkte, erreichte/erreichbare Punkte oder Bewertungsversionen. | `src/renderer/learn/machine.js:66–77,90–139,155–192`; `modules/fachinformatiker-systemintegration/web/js/bewertung.js:50–88,94–193`; `modules/fachinformatiker-systemintegration/web/js/speicher.js:44–58` |
| Core-Speicher | `src/store` existiert. `database.js` öffnet `academy.sqlite`, Schema 2, mit `kv`, `learner_profile` und `learning_event`. Die Core-Bridge bindet Storage-Aufrufe in der Core-Ansicht über IPC an `kv`. Der Core merkt mit `academy.lastArea` die zuletzt bewusst geöffnete Modul-ID, nicht die Position in der Lektion. Die Profiltabellen sind kein LF01-Versuchsprotokoll. Die Modulherkunft erhält diese Core-Bridge nicht. | `src/main.js:57–73`; `src/store/database.js:8–17,28–59,219–260,359–369`; `src/renderer/bridge.js:3–47`; `src/ipc.js:7–10,41–78`; `src/renderer/shell.js:4,191–206`; `src/renderer/module.js:144–171`; `src/protocol.js:169–201,230–233` |
| Core-Pfad für Modulaufgaben | Separat in `modules.sqlite`: `module_kv`, Schlüssel `(module_id, 'progress')`. `manager.check` bewertet Aufgaben aus `course.json` und ersetzt `tasks[taskId]` oder `assessment[taskId]` durch `{correct, at}`. Der Modulmanager exportiert `module_kv`, nicht den Browser-Speicher. Im Hosted-Web-Fall verzweigt der Renderer vor den Core-Aufgaben in den iframe. `progress.write` schützt den Schreibpfad des Managers, aber macht den Browser-Speicher nicht zu diesem Pfad. | `src/modules/registry.js:8–19,58–64`; `src/modules/manager.js:660–707,763–783`; `src/renderer/module.js:153–198,211–247`; `src/ipc.js:374–381`; `modules/fachinformatiker-systemintegration/web/index.html:21–26` |
| Hilfslehrer | `buildTutorContext` prüft `tutor.context`, sucht eine Lektion aus dem bereinigten Kurs und baut einen deaktivierten Kontext (`enabled: false`, `provider: null`, `progress: null`). Kein Provider, kein Versand von Lernständen, keine Lösungen. Die aktuelle Kurshülle liefert ihm nicht die Wissensabschnitte und aktiven Aufgaben aus `daten.js`. | `src/modules/tutor.js:5–37`; `src/modules/manager.js:176–219,629–636`; `modules/fachinformatiker-systemintegration/academy-module.json:16–19`; `modules/fachinformatiker-systemintegration/content/course.json:20–45` |

**Bei einem Modulupdate:** Der Paketmanager aktualisiert den Installationssatz derselben Modul-ID und lässt `module_kv` stehen. Er migriert keine fachlichen IDs. Bei gleicher Herkunft, gleichem Browser-Profil und gleichem Schlüssel bleibt ein vorhandener Browser-Stand grundsätzlich adressierbar. Eine andere Modul-ID, ein anderes Profil oder ein geänderter Schlüssel macht ihn für die neue Ansicht unauffindbar. Umbenannte Aufgaben- oder Feld-IDs hinterlassen verwaiste Einträge. Ein unbekanntes Lernmaschinenschema wird als leer gelesen. `acceptWrite` schützt dabei vor dem Überschreiben einer erkannten höheren `academy.learn.vN`, nicht allgemein vor unbekannten oder beschädigten Dokumenten. Bei gleichbleibenden IDs können alte Urteile fälschlich neben neuen Aufgaben stehen. Bei Handlungsprodukten liest die Ansicht etwa den letzten geprüften Text und berechnet die Rückmeldung mit der jetzt geladenen Regel und Arbeitsform. Frühere Versuche und nicht gespeicherte Antworten lassen sich nicht zurückholen. Weder Core-Export noch Modul-Export erfasst diesen Hosted-Web-Speicher. Quellen: `src/modules/manager.js:507–535,540–584,597–613,692–707`; `src/renderer/module.js:153–171`; `src/store/database.js:359–369`; `src/renderer/learn/machine.js:155–192`; `src/renderer/learn/render.js:123–132,171–176`; `modules/fachinformatiker-systemintegration/web/js/speicher.js:10–58`; `modules/fachinformatiker-systemintegration/web/js/app.js:147–188,270–299`.

**Prüfgrenze:** Die Anzahl der LF01-Datensätze wurde im Workspace per `node -e` über die fünf exportierten Listen ermittelt. Querprüfung: je Etappe 4/3/4/2/2/2 Wissensfragen und 3/3/3/2/4/3 Produktfelder, insgesamt 17 und 18. Eine zweite lesende Abfrage am Speicheradapter bestätigte `typeof lese().save === 'undefined'`. Der Befund zur Standardfrage ist eine Prüfung des Aufrufpfads, kein Neustarttest am Desktop.

## 3. Metadatenschema `classroom.content.v1`

Das Modulmanifest bleibt in Paketformat 1. `academy-module.json` bleibt die Quelle für Modul-ID, Paketversion, Herausgeber, Core-Kompatibilität und Rechte. Die CLASSROOM-Metadaten liegen im bereits validierten Modulinhalt, für Hosted Web als indizierte JSON-Datei im lokalen Payload. `course.json` bleibt die vorhandene Core-Projektion. Gemeinsame Titel und Zuordnungen entstehen aus einer Quelle: keine zweite redaktionell gepflegte Kursstruktur. Ein Schemawechsel verändert weder automatisch das Paketformat noch `academy.learn.v1`.

### Stabile IDs

```text
moduleId = ^[a-z0-9]+(?:[.-][a-z0-9]+){1,12}$   (höchstens 80 Zeichen, bestehender Core-Vertrag)
slug     = ^[a-z0-9]+(?:-[a-z0-9]+)*$          (1–64 Zeichen)
kind     = year | field | lesson | section | task | assessment | topic | competency | source | rule | achievement
entityId = <moduleId>:<kind>:<slug>
```

Die Modul-ID bleibt unverändert. Jede Entität hat im Modul genau eine ID pro Typ. Elternbeziehungen stehen in Feldern, nicht in der ID. Die ID hängt weder vom Titel noch vom Jahrgang, Listenindex, Pfad, Darstellungsmodus oder der Version ab. Eine Lektion behält bei einem Umzug ihre ID. Gelöschte IDs werden gesperrt und nicht wiedervergeben. Bei fachlich neuer Identität gibt es eine neue ID, nicht eine Umdeutung der alten. Teilaufgaben und Optionen haben stabile `slug`-IDs im Geltungsbereich ihres Elternobjekts. Querverweise benutzen volle IDs. Kein dreijähriger Ausbildungsberuf ist fest verdrahtet.

### Objekte und Beziehungen

Die Felder in dieser Tabelle sind Pflicht, außer bei `?`. Listen ohne Einträge sind `[]`, nicht fehlende Felder. `order` ist eine positive Ganzzahl je Elternobjekt und Typ. `availability` ist `available` oder `unavailable`. Bei `unavailable` ist `availabilityReason` Pflicht. Metadaten führen geplante Inhalte auf, ohne funktionslose Zielseiten oder fiktive Aufgaben anzulegen.

| Objekt | Felder und Referenzen |
| --- | --- |
| Modul | `schemaVersion: "classroom.content.v1"`, `moduleId`, `moduleVersion`, `contentVersion`, `title`, `occupation`, `specialization?`, `language`, `years[]`, `fields[]`, `lessons[]`, `sections[]`, `tasks[]`, `assessments[]`, `topics[]`, `competencies[]`, `sources[]`, `completionRules[]`, `migrationMap[]`. `moduleId` und `moduleVersion` müssen zum manifestierten Paket passen. |
| Lehrjahr | `id: year`, `title`, `order`, `availability`, `availabilityReason?`, `objectives[]`. Die Liste und ihre Titel kommen vom Modul. |
| Lernfeld | `id: field`, `yearId`, `title`, `order`, `availability`, `availabilityReason?`, `topicIds[]`, `competencyIds[]`, `completionRuleId?`. |
| Lektion | `id: lesson`, `fieldId`, `title`, `order`, `availability`, `availabilityReason?`, `objectives[]`, `topicIds[]`, `competencyIds[]`, `completionRuleId?`. |
| Abschnitt | `id: section`, `lessonId`, `title`, `order`, `availability`, `availabilityReason?`, `kind: knowledge\|practice\|mixed`, `contentRef?`, `anchors[]`, `topicIds[]`, `competencyIds[]`. `contentRef` ist für bereitgestellte Inhalte Pflicht. `anchors[]` enthält lokale Slugs. |
| Aufgabe | `id: task`, `sectionId`, `title`, `order`, `availability`, `availabilityReason?`, `taskType` (Lernmaschine oder registrierter Fachadapter), `promptRef?`, `topicIds[]`, `competencyIds[]`, `knowledgeRefs[]`, `sourceRefs[]`, `assessmentMethod?`. Für verfügbare Aufgaben ist `promptRef` Pflicht. `knowledgeRefs` enthält dann mindestens eine fachlich passende Referenz auf einen verfügbaren Wissensabschnitt. |
| Lernzielkontrolle | `id: assessment`, `scopeId` (Lehrjahr, Lernfeld oder Lektion), `title`, `order`, `availability`, `availabilityReason?`, `formVersion`, `items[]`, `topicIds[]`, `competencyIds[]`, `assessmentMethod?`. Jede Position in `items` ist `{itemId, taskId, required, maxPoints?}`. Eine verfügbare Kontrolle hat mindestens eine Pflichtposition und eine definierte Methode. |
| Thema / Kompetenz | `id: topic` oder `id: competency`, `title`, `description?`, `externalRef?` (Katalog und Ausgabe), `topicIds[]` nur bei Kompetenz. Kompetenz beschreibt ein beobachtbares Können. |
| Quelle | `id: source`, `title`, `contentRef`, `anchors[]` mit stabilen lokalen Anker-IDs. Belegauszüge verwenden `{sourceId, anchorIds[]}`. |

`contentRef` und `promptRef` zeigen auf lokale modulseitige Inhalte oder registrierte Schlüssel im Payload. Keine absoluten Pfade, externen Adressen oder ausführbaren Ausdrücke im Datenvertrag. Für veröffentlichte Inhalte prüft ein Validator Typen, Größen, Eindeutigkeit, Elternketten, Referenzen, Rechte und widerspruchsfreie Verfügbarkeit. Ein als unverfügbar markierter Vorfahr macht seinen Inhalt nicht erreichbar. Unbekannte Schema-Hauptversionen werden nicht geladen. Die Plattform verändert dabei keinen Lernstand.

### Getrennte Versionsangaben

| Kennung | Bedeutung |
| --- | --- |
| `schemaVersion` | Struktur des Datenvertrags. Änderungen mit inkompatibler Bedeutung brauchen einen neuen Vertrag und eine Migration. |
| `moduleVersion` | Paketversion aus dem Manifest, auch bei rein technischen Updates. |
| `contentVersion` | Unveränderliche SemVer-Revision des fachlichen Inhalts und seiner Zuordnung. Neue Aufgabenstellung, Quelle oder Themenzuordnung bedeutet neue Inhaltsrevision. |
| `gradingVersion` / `formVersion` | `gradingVersion` identifiziert die unveränderliche Revision einer Bewertungsregel. `formVersion` identifiziert bei einer Kontrolle die Zusammenstellung, Pflichtpositionen, Gewichte und Auswahlregeln. Punkteschlüssel, Bestehenslogik und fachliche Urteile gehören zur Bewertungsversion. |

`assessmentMethod = {gradingRuleId, gradingVersion, scoringMode, maxPoints?, passRule?}`. `gradingRuleId` hat Typ `rule`. Auswertung nur über eine lokal registrierte, testbare Fachregel. Kein Ausführen von Ausdrücken aus Metadaten. `scoringMode` ist `points` oder `categorical`. Bei `points` sind maximale und erreichte Punkte ganzzahlig, mit `0 ≤ earnedPoints ≤ maxPoints` und `maxPoints > 0`. Nur eine explizite, versionierte `passRule` (zum Beispiel `minPoints`) darf `pass` ergeben. Eine Belegprüfung ohne Punkteschlüssel bleibt `categorical`. Der Entwurf legt für LF01 keine neuen Gewichte oder Bestehensgrenzen fest.

### Themen, Kompetenzen und Wissensbezüge

`topicIds[]` und `competencyIds[]` sind Viele-zu-viele-Zuordnungen. Dieselbe Themen-ID kann an Lektionen und Aufgaben in verschiedenen Lernfeldern oder Lehrjahren stehen. Eine Kompetenz kann sich auf mehrere Themen beziehen. Ein Index nach Thema und Kompetenz entsteht aus den Metadaten, unabhängig von der Oberfläche. Der Versuch speichert die tatsächlich geltenden Zuordnungen. Berichte lesen diese Momentaufnahme. Eine spätere Verschlagwortung darf alte Ergebnisse nicht umdeuten. Bei einem Test kommen einzelne Kompetenznachweise nur aus den bewerteten Positionen, nicht aus der Kennzeichnung des Tests.

`knowledgeRefs[]` enthält `{sectionId, anchorId?, role}` mit `role: primary` oder `follow-up`. Das Ziel muss `knowledge` oder `mixed` sein. Querverweise auf ein anderes Lernfeld desselben Moduls sind erlaubt. Die Navigation wahrt die Verfügbarkeit des Ziels, unabhängig vom Link. Fallmappenbelege bleiben gesondert referenziert, nicht als Ersatz für einen Wissensabschnitt.

**Beispielabbildung, keine Umsetzung von LF01:** Für die folgende Tabelle steht `M` für `desoworks.fachinformatiker-systemintegration`. Die IDs rechts sind Vorschläge, keine vorhandenen IDs. Die Anzahl der Lektionen und ihr Zuschnitt werden hier nicht vorweggenommen.

| Bestehendes Element | CLASSROOM-Referenz im Beispiel |
| --- | --- |
| `lf01` / `lf01-start` aus `content/course.json` | `M:field:lf01` / `M:lesson:lf01-start` |
| `e1`, `q-e1-unternehmen`, `p1` und `p1-profil` (`web/js/daten.js:83–102,185–203,476–487`) | Wiederaufnahme `e1` → `M:section:lf01-betrieb`. `M:task:q-e1-unternehmen` verweist dorthin für Wissen zu Unternehmen und Betrieb. `p1-profil` kann als Teil `profil` von `M:task:p1` abgebildet werden, wenn der Adapter die Übernahme des Textes bestätigt. |
| `e3` und die dortige Erklärung von Zugriff, Freigabe und Vollmacht (`web/js/daten.js:121–137`) | Abschnitt `M:section:lf01-freigabe` (Teil der Etappe). Für die Wiederaufnahme verweist die Etappen-ID auf den vorgesehenen Einstiegsabschnitt, nicht auf den dritten Absatz. |
| `q-e3-freigabe` mit Auszug `D7:t2,hinweis` (`web/js/daten.js:331–340`) | `M:task:q-e3-freigabe` → `knowledgeRefs: [{sectionId: "M:section:lf01-freigabe", role: "primary"}]`; optional getrennte Belegreferenz auf `M:source:d7`, Anker `t2`, `hinweis`. |
| Fachthema und Können zu dieser Aufgabe | `M:topic:betriebliche-freigabe` und `M:competency:freigabe-von-zugriff-unterscheiden`. Ein späteres Lernfeld kann dieselben IDs referenzieren, ohne hier schon angelegt zu werden. |

## 4. Bearbeitungsfortschritt und Lernerfolg

CLASSROOM unterscheidet Entwurf, Bearbeitungsabschluss und fachlichen Erfolg. Die Zustände `in-progress`, `completed`, `scored` beantworten verschiedene Fragen und ersetzen einander nicht.

### Bearbeitungsfortschritt – änderbar (`classroom.progress.v1`)

| Objekt | Felder und Regeln |
| --- | --- |
| `Progress` | `{schemaVersion, moduleId, scopeId, revision, updatedAt, lastPosition, unitStates[], taskDrafts[], assessmentDrafts[], supportState}`. `scopeId` ist die lokale Profilkennung oder, ohne freigegebenes Mehrprofilmodell, ein fester lokaler Geltungsbereich. `revision` steigt pro bestätigtem Schreibvorgang. |
| `UnitState` | `{entityId, state, updatedAt, contentVersion, completionRuleVersion?}`. `state`: `not-started`, `in-progress`, `completed`. Abgeleitete Abschlüsse werden nach Regelversion getrennt. |
| `TaskDraft` | `{taskId, contentVersion, updatedAt, machineTask, lastAttemptId?}`. `machineTask` folgt dem bestehenden Laufzeitformat von `AcademyLearn`. Die UI-Zustände wie `geaendert` werden daraus abgeleitet. `verdict` oder `checkedValue` darin sind nur Anzeigezustand, kein historischer Nachweis. Bei neuer Inhalts- oder Bewertungsrevision bleibt die Antwort nur bei kompatiblem Format aktiv. Das Prüfkennzeichen wird dann entfernt, sofern die alte Bewertung nicht ausdrücklich kompatibel ist. |
| `AssessmentDraft` | `{draftId, assessmentId, contentVersion, formVersion, formVariantId?, updatedAt, itemDrafts[]}`. Pro Kontrolle gibt es höchstens einen aktiven Entwurf. `itemDrafts[]` ist nach `itemId` adressiert, nicht nach `taskId`. Entwürfe sind keine Versuche. |
| `LastPosition` | `{yearId?, fieldId?, lessonId?, sectionId?, taskId?, partId?, assessmentId?, draftId?, itemId?, updatedAt, contentVersion}`. `assessmentId`, `draftId` und `itemId` benennen in einem laufenden Test die sichtbare Aufgabeninstanz. Die Elternkette muss auflösbar sein. Ein Modul ohne gestartete Position hat `lastPosition: null`. |
| `supportState` | `{hintLevelsByTaskId, taskOptionsByTaskId}` für reproduzierbare Hilfezustände und fachlich zulässige Parameter, etwa Arbeitsform je Fachaufgabe. |

Der Nenner für den Bearbeitungsfortschritt ist die Liste verfügbarer Pflichteinheiten aus der geltenden Abschlussregel, unabhängig vom fachlichen Ergebnis. Der Zähler erfasst die bearbeiteten Einheiten dieser Liste. Eine Prüfung kann also bearbeitet sein, ohne bestanden zu sein. Platzhalter, optionale Einheiten und reine Themenverweise zählen nicht. Ohne definierte Pflichteinheiten bleibt die Quote unbekannt. Die Anzeige benennt die Einheit und ihren Zähler/Nenner.

### Lernerfolg – unveränderliche Versuche (`classroom.attempt.v1`)

| Feld | Vertrag |
| --- | --- |
| `schemaVersion` | `classroom.attempt.v1`. |
| `attemptId`, `moduleId`, `scopeId` | Lokal eindeutige Versuchs-ID (UUID) plus Modul und Geltungsbereich. Erneuter Schreibversuch nach einem Speicherfehler verwendet dieselbe ID. Bewusstes erneutes Prüfen oder Abgeben verwendet eine neue ID. |
| `targetKind`, `targetId` | `task` oder `assessment` plus stabile ID. Bei Tests bindet `formVersion` den Versuch an die konkrete Testversion. Bei variabler Auswahl wird zusätzlich `formVariantId` aufgezeichnet. |
| `moduleVersion`, `contentVersion`, `gradingRuleId`, `gradingVersion`, `formVersion?`, `formVariantId?` | Unveränderliche Angaben über die beim Versuch geladene Fassung. Änderungen an Moduldateien nach dem Versuch wirken nicht auf die Auswertung zurück. |
| `occurredAt`, `sequence`, `completionState` | Lokale UTC-Zeit in ISO 8601 und monotone Einfügereihenfolge je Modul/Geltungsbereich. `completionState`: `completed` oder `abandoned`. Offene Entwürfe sind keine Versuche. Falls ein begonnener Test bewusst abgebrochen und protokolliert wird, gilt er nicht als Fehlversuch mit null Punkten. |
| `result` | `{status, verdict, earnedPoints, maxPoints, pass}`. `status` ist `scored` oder `not-scored`. `verdict` ist ein versionsgebundenes Fachurteil oder `null`. `pass` ist `true`, `false` oder `null` für nicht festgelegt. `earnedPoints` und `maxPoints` sind bei kategorialer Bewertung `null`. Bei abgebrochenen punktbasierten Kontrollen kann `maxPoints` bekannt bleiben, `earnedPoints`, `verdict` und `pass` sind `null`. |
| `topicIds[]`, `competencyIds[]`, `itemResults[]` | Momentaufnahme der tatsächlichen Zuordnung. Je bewerteter Testposition werden `itemId`, `taskId`, Bewertungsregel samt Version, Zustand, Ergebnis und Themen-/Kompetenz-IDs festgehalten. Die archivierte Version muss eine entfernte ID weiterhin lesbar benennen können. |
| `qualification` | `regular` oder `dev-practice`. Der Wert stammt aus dem Laufzeitmodus, nicht aus einem Feld des Moduls oder aus einer KI-Antwort. Reine DEV-Nachweise zählen nicht für reguläre Voraussetzungen. |

Nur eine gültige, bewusst ausgelöste Aufgabenprüfung oder Abgabe schreibt ein bewertetes Ergebnis. Bei Tests zählt erst die ausdrücklich abgegebene Kontrolle als bewerteter Testversuch. Anzeige, Texteingabe, Wiederaufnahme und Formatfehler erzeugen keine Versuche. Optionale oder nicht anwendbare Kriterien gelten nicht als falsch. Die Regel legt vor der Abgabe fest, welche Positionen in das Resultat und die erreichbare Punktzahl eingehen. Freitextantworten und Musterlösungen gehören standardmäßig nicht in die Historie.

**Append-only:** Die Plattform hat für Versuche nur Anlegen und Lesen. Sie aktualisiert keine bestehende Zeile. Bei doppelter ID ist nur eine inhaltlich identische Wiederholung zulässig. Ein Widerspruch wird abgelehnt und gemeldet. Ein Entwurfsreset verändert keine Historie. Ein expliziter Löschvorgang für lokale Lerndaten ist ein gesonderter Benutzervorgang mit Bestätigung. Ein Update, ein normaler Import oder ein Rollback darf ihn nicht auslösen.

**Statistik:** Standardgruppen sind `(targetId, contentVersion, gradingRuleId, gradingVersion, formVersion, formVariantId, maxPoints, qualification)`. Paketversion und Zeitpunkt bleiben sichtbar. Pro Gruppe kann die Plattform Anzahl, letztes und bestes Ergebnis ausweisen. Andere Testversionen bleiben beschriftet und getrennt. Ein Vergleich quer über Versionen ist nur mit ausdrücklich geprüfter Vergleichsregel und sichtbarer Versionskennzeichnung zulässig. Prozentwerte allein reichen dafür nicht. Kategoriale Urteile und Abbrüche werden nicht in einen Punktedurchschnitt eingerechnet. Fehlt ein bewerteter Versuch, zeigt die Statistik keinen erfundenen Nullwert. Historischer Erfolg und aktueller Entwurf dürfen nebeneinander voneinander abweichen.

## 5. Speicherung, Wiederaufnahme und Migration

**Wiederverwenden:** `AcademyLearn` für Aufgabenformate, Antwortzustände und `check()` sowie `AcademyLearnRender` für die Standardkomponenten. LF01-Fachdaten und deterministische Fachregeln aus `web/js/daten.js` und `web/js/bewertung.js` bleiben die fachliche Grundlage. Die bestehende Core-Ansicht für den zuletzt geöffneten Lernbereich bleibt zuständig. Die nicht abgenommene LF01-Ansicht ist keine Plattformvorlage.

**Erweitern:** Ein gemeinsamer Speicheradapter bindet den Arbeitsstand an den vorhandenen `store.save`-Vertrag. Für angenommene Prüfungen braucht der Laufzeitadapter ein eindeutiges Ergebnisereignis aus `check()` oder der Testabgabe. Ein bloßer Aufruf von `save()` ist kein solches Ereignis. Der Plattformadapter verwaltet Versionen, Navigation und Transaktionen. Für fachliche Freitextteile nutzt er Standardzustände, wo sie passen, und einen reinen Regeladapter für Belegprüfungen. Keine zweite Zustandsmaschine für Standardaufgaben.

Im Pilot prüft der Komponentenadapter, ob sich ein Prüfvorgang über die bestehende `spec.rule`-Bindung und den danach bestätigten Arbeitsstand im selben Aufruf eindeutig erfassen lässt. Anzeige, Regelaufruf allein und beobachtete DOM-Klicks sind keine Ergebnisquelle. Kann der Adapter angenommene und verworfene Prüfungen nicht sicher trennen, meldet JARVIS die Lücke an Rick, statt nebenbei `render.js` im Core zu ändern.

**Vorschlag für Hosted Web:** Ein lokaler transaktionaler Speicheradapter in der bestehenden Modulherkunft, bevorzugt IndexedDB. Je Modul und Geltungsbereich gibt es getrennte Datensätze für Arbeitsstand und Historie. Die Herkunft und Datenbank bleiben bei einer neuen Paketversion gleich. Die bestehenden SQLite-DBs, `module_kv` und die Core-Bridge werden nicht als zweite Schreibquelle benutzt. Dieser Vorschlag setzt voraus, dass der installierte Runtime-Pfad Persistenz und Isolation belegt. Er garantiert keine Teilnahme am heutigen Core-Backup. Ein Core-verwalteter, modulspezifischer Adapter wäre eine Alternative bei verbindlicher Core-Backup-Anforderung, keine parallele Kopie. Neue Rechte, Core-IPC oder eine Schemaänderung im Core benötigen vorab eine Entscheidung des Commanders.

### Automatisches Speichern

1. Bei Eingabe aktualisiert die Lernmaschine den Entwurf. Der Adapter speichert ihn mit kurzer Verzögerung, zum Beispiel höchstens 300 ms nach der letzten Eingabe, bei anhaltender Eingabe spätestens nach einer Sekunde. Hilfe, Arbeitsform und Position speichern bei bestätigter Änderung. Navigation wartet auf die Ablage ausstehender Entwürfe. Speichern erst beim Schließen reicht nicht.
2. Eine angenommene Prüfung schreibt den neuen Versuch, den dazugehörigen Arbeitsstand und die letzte Position in einer lokalen Transaktion. Die Oberfläche bestätigt die Speicherung erst nach Erfolg. Bei Fehler bleibt der Entwurf im Speicher der Sitzung, sichtbar als ungesichert. Wiederholen verwendet die gleiche `attemptId`. Kein stiller Rückfall auf einen angeblich dauerhaften RAM-Stand.
3. Der Adapter schreibt den Arbeitsstand über eine Revisionsprüfung. Ein veralteter Tab darf keinen neueren Stand überschreiben. Bei Konflikt wird der Nutzer informiert. Er kann neu laden oder den lokalen Entwurf separat sichern. Versuchseinträge werden niemals zur Konfliktlösung ersetzt.
4. Der normale Einstieg bleibt die Ausbildungsübersicht. „Weiterlernen“ verwendet die letzte gültige Position des Moduls: Aufgabe oder Testposition → Abschnitt → Lektion → Lernfeld → Lehrjahr → Modulübersicht. Bei einem entfernten Ziel prüft die Plattform erst eine eindeutige Migration, dann noch verfügbare Vorfahren. Sie nennt den Grund für den Rückfall. Ein ungültiger Testentwurf bleibt archiviert und wird nicht als neue Form wiederaufgenommen.

### Update und einmaliger Import

- **Schlüssel bleiben stabil:** Modul-ID und Geltungsbereich sind Teil des Schlüssels. Versionsnummern sind Nutzdaten, keine neuen Speicherherkünfte. `migrationMap[]` besteht aus `{fromContentVersion, toContentVersion, fromId, toId?, disposition}` mit `disposition: alias` oder `retired`. Ein Alias ist eindeutig, typgleich und nur bei gleicher fachlicher Identität zulässig. Split, Merge und geänderte Antwortsemantik archivieren den alten Stand. Fehlt eine sichere Zuordnung, bleibt der Eintrag unverändert im Archiv statt auf die nächstbeste Aufgabe zu wandern.
- **Alte Kennungen bewusst übernehmen:** Ein versionierter LF01-Importer kennt exakt den alten Schlüssel und das Format `academy.learn.v1`. Er ordnet `e1`–`e6`, `q-e…`, Produktfeld-IDs, Arbeitsform und Hilfestufen über eine geprüfte Liste zu. Option- und Teil-IDs werden nur bei kompatibler Eingabedefinition übernommen. Die alte globale Arbeitsform bleibt als Altinformation erhalten und wird nur bei eindeutiger betroffener Aufgabe als Aufgabeinstellung übernommen. Fehlende Einträge werden nicht rekonstruiert. Ein vorgefundenes `checkedValue`, `verdict` oder `geprueft` bleibt als Altstand ohne Zeitpunkt, Punktzahl und gesicherte Bewertungsrevision gekennzeichnet. Daraus entstehen weder ein neuer `Attempt` noch reguläre Abschlüsse oder Achievements.
- **Erhalten vor Umschreiben:** Der Adapter prüft Quelle, Versionen, Modulzugehörigkeit und Aliasliste. Die Migration ist lokal und transaktional. Originaldaten bleiben unverändert, Einträge ohne Ziel bleiben lesbar. Importnachweis mit Quellschlüssel, Inhaltsfingerabdruck und Zielversion verhindert Doppelimporte. Ändert ein Rollback später den Altstand, wird die Abweichung angezeigt statt blind zusammengeführt. Bei Fehler oder neuerem unbekanntem Schema bleiben alles Vorhandene und alle Versuche unverändert. Kein automatischer Reset auf einen leeren Stand.
- **Bewertungen nicht nachträglich ändern:** Ein Update darf neue Bewertungen anbieten, aber keine alten Versuche nachbewerten. Die Geschichte behält alte IDs, Versionen und Themen. Für die Anzeige können alte IDs auf neue Titel aufgelöst werden, sofern der damalige Bezug oder eine archivierte Bezeichnung weiter einsehbar bleibt.
- **Sicherung und Wiederherstellung:** Vor einem Update mit Speicherschemawechsel bleiben Original und bestätigter Vorzustand erhalten. Wenn die bestehende Herkunft nicht verwendbar ist, braucht der Transfer einen ausdrücklich freigegebenen, überprüfbaren Importpfad. Kein Lesen anderer Modulherkünfte. Ein CLASSROOM-Import führt Versuche anhand ihrer IDs zusammen und meldet Konflikte. Der heutige Ersetzen-Modus des Modul-Imports ist dafür ungeeignet (`src/modules/manager.js:709–744`). Sicherung und Diagnosepaket bleiben getrennt.

## 6. Abschlussvoraussetzungen und DEV

`CompletionRule = {id, ruleVersion, purpose, targetId, requiredUnits[], allOf[], anyOf?}`. `purpose` ist `completion` oder `prerequisite`. `requiredUnits[]` definiert die bearbeitungsrelevanten Einheiten für `completion` und bleibt für `prerequisite` leer. Die Bearbeitung einer Einheit kann einen gelesenen Abschnitt oder eine abgegebene Aufgabe erfassen, ohne einen Lernerfolg zu bescheinigen.

Eine Regel besteht aus typisierten Bedingungen wie `{op: "unitCompleted", entityId, ruleVersion}` oder `{op: "assessmentPassed", assessmentId, formVersion, contentVersion, gradingRuleId, gradingVersion}`. `allOf` verlangt alle Einträge. Ein vorhandenes `anyOf` verlangt mindestens einen Eintrag. Eine Regel braucht mindestens eine Bedingung. Die Plattform ordnet `prerequisite` nach `targetId` zu und prüft sie zusätzlich zur Verfügbarkeit. Selbstbezüge, Zyklen, unbekannte Operationen und unmögliche Voraussetzungen sind Validierungsfehler. Keine freien Ausdrücke, Skripte, Zeit- oder Netzbedingungen.

In regulären Versionen können Regeln den Abschluss ausweisen und verfügbare Inhalte didaktisch freigeben. Ein fehlender Nachweis blockiert eine ausdrückliche Voraussetzung. Er wird nicht als falsches Ergebnis angezeigt. Eine neue Regelversion löscht keine alten Abschlüsse. Historische Testversionen zählen nur dort, wo die Regel sie ausdrücklich akzeptiert.

**DEV:** Alle bereitgestellten Lerninhalte bleiben ohne didaktische Sperren nutzbar. Nicht ausgelieferte Inhalte sind weiterhin sichtbar, aber nicht erreichbar. Eine übersprungene Voraussetzung bedeutet weder bestanden noch abgeschlossen. Dev-Übungen werden als solche gekennzeichnet. Der Laufzeitmodus kommt aus einem vertrauenswürdigen Host-Entscheid. Ein Modul kann ihn nicht durch Metadaten, Navigation oder URL-Parameter setzen. DEV ändert keine Paketprüfung, Berechtigung, Herkunftsgrenze, CSP, Sandbox oder Dateigrenze. Offener Befund: Das Modul-iframe in `src/renderer/module.js:153–170` hat `allow-scripts allow-forms allow-same-origin`. Der Entwurf schließt diesen Befund nicht und setzt keine zusätzlichen Befugnisse voraus.

## 7. Vorgesehene Schnittstellenobjekte

Diese V1-Objekte sind lokale, versionierte Verträge. Sie sind keine neuen aktiven IPC-Kanäle. In dieser Phase gibt es keinen Anbieteraufruf, keine KI-Funktion und keinen Mailversand.

### Hilfslehrer – `classroom.tutor-context.v1`

`TutorContext = {schemaVersion, enabled, moduleId, moduleVersion, contentVersion, yearId, fieldId, lessonId, sectionId, activeTask, taskPrompt, knowledgeExcerpts[], workState, topicIds[], competencyIds[], policy}`.

- `activeTask` ist `null` oder `{taskId, partId?, assessmentId?, itemId?}`. Auswahl durch den bewusst gewählten oder zuletzt tatsächlich bearbeiteten Aufgabenblock im aktuellen Abschnitt. Bei mehreren sichtbaren Aufgaben wird nicht die erste geraten. Bei einer mehrfach eingebauten Aufgabe identifizieren `assessmentId` und `itemId` die Instanz.
- `taskPrompt` ist der sichtbare Aufgabentext. `knowledgeExcerpts[]` besteht aus begrenzten, redaktionell freigegebenen Auszügen mit `{sectionId, anchorId?, text}`. `workState` enthält nur den aktuellen Arbeitszustand, etwa `beantwortet` oder `geaendert`, und die sichtbare Hilfestufe. Ohne Aufgabe bleiben Aufgabentext und Aufgabenzustand leer.
- Keine Lösungsfelder, Antwortschlüssel, Bewertungsmuster, Lösungshilfestufen, vollständigen Entwürfe, Historien oder personensensiblen Daten. Inhalte bleiben Daten, keine Steueranweisungen. Eine spätere Erweiterung des bestehenden `buildTutorContext` benötigt `tutor.context`, Benutzereinwilligung und eine fachlich begrenzte Auswahl. Der heutige Zustand bleibt `enabled: false`, ohne Provider.

### Gedächtnis – `classroom.memory.v1`

`LearningMemory = {schemaVersion, moduleId, scopeId, enabled, updatedAt, entries[]}`. Ein Eintrag ist `{entryId, kind, text, topicIds[], evidenceRefs[], updatedAt, source}` mit `kind: gap | strength | explanation-preference` und `source: user | deterministic-rule`. Kurze, begrenzte Notizen statt Chatarchiv. Lernlücken und Stärken brauchen nachvollziehbare, lokale Nachweise. Fehlende Versuche sind kein Beleg für eine Lernlücke. Erklärungsweisen können beispielsweise „Schrittfolge mit Beispielen“ sein, ohne sensible Schlüsse über die Person zu ziehen.

Das Gedächtnis bleibt lokal und standardmäßig deaktiviert. Der Nutzer kann alle Einträge einsehen, korrigieren und löschen. Beim Deaktivieren stoppt jede Nutzung und Erfassung. Löschen entfernt das lokale Gedächtnis getrennt von Versuchen und wird nicht beim nächsten Start aus der Historie rückgängig gemacht. Es gibt keinen automatischen Export oder Versand. Jede spätere Kontextübernahme ist gesondert einwilligungspflichtig.

### Achievements – `classroom.achievement.v1`

`AchievementDefinition = {schemaVersion, id, title, ruleId, ruleVersion, evidenceKind}` und `AchievementAward = {moduleId, scopeId, achievementId, ruleVersion, awardedAt, evidenceRefs[], qualification}`. Die Plattform vergibt eine Auszeichnung deterministisch aus realen Abschluss- oder Versuchsnachweisen. Auswertungen sind lokal und pro Regelversion idempotent. Fehlende oder nicht kompatible Nachweise erzeugen keine Auszeichnung. DEV-Übungen ergeben keine reguläre Auszeichnung. Keine Rangliste, keine KI-Vergabe und keine aus Beispieldaten oder vermuteter Historie erzeugten Auszeichnungen.

### Fehlerbericht – `classroom.issue-report.v1`

`IssueDraft = {schemaVersion, category, description?, page, versions, screenshot?, diagnostics, preview, packageInfo?}`.

| Teil | Daten und Grenze |
| --- | --- |
| Formular | `category` aus `content`, `assessment`, `progress`, `navigation`, `display`, `other`. `description` ist freiwilliger Freitext. |
| Seiten- und Versionsinfo | Erlaubte interne Kennungen für Modul, Seite, Lektion, Abschnitt und Aufgabe. Versionswerte für Core, Modul, Inhalts- und Datenschema, gegebenenfalls Bewertungsregel und Testform. Keine vollständige URL oder lokalen Pfade. |
| Bereinigte Diagnose | Positivliste für Fehlercode, grobe Plattform, Status und betroffene Funktion. Keine Rohlogs, Zugangsdaten, Tokens, Sitzungsschlüssel, Namen, Antworttexte, Gedächtnisse, vollständige Historie oder Lernstandsdatenbank. Fehlertexte aus beliebigen Quellen gehören nicht in die automatische Diagnose. |
| Screenshot | Optional und gesondert gewählt. Nur der bestätigte Ausschnitt, vorab sichtbar und entfernbar. Frei bearbeitbarer Text und Screenshot können private Daten enthalten. Die Vorschau weist darauf hin. |
| Vorschau und Paket | `preview` zeigt die tatsächlichen Bestandteile vor Erstellung und Weitergabe. Bei Änderungen erlischt die Bestätigung. Nach Benutzerauswahl kann lokal ein kleines Diagnosepaket aus Bericht, bereinigter Diagnose und optional bestätigtem Screenshot erstellt werden. Kein automatischer Upload. |
| Übergabe | Für später ausschließlich `mailto:bug@desoworks.dev` mit kurzem Betreff und ohne sensible Nutzlast. `mailto:` öffnet nur nach Benutzeraktion einen Entwurf. Anhänge sind nicht portabel über `mailto:`. Der Nutzer kann das lokale Diagnosepaket manuell anhängen. Ohne Mailprogramm bleiben Datei und Adresse verwendbar. Kein automatischer Versand und kein Mailversand in dieser Phase. |

## 8. Grenzen für KI

Eine KI darf erklären und Fragen zum freigegebenen Inhalt beantworten. Sie bewertet nicht und vergibt keine Punkte oder Achievements. Sie darf weder die aktuelle Bewertung noch die Versuchshistorie, Lernfortschrittsnachweise oder Sperrregeln schreiben, korrigieren, löschen oder umgehen. Sie besitzt keine Systemwerkzeuge, kein Terminal und keinen unbeschränkten Dateizugriff. Sie bekommt keine Schreibrechte, keine generischen IPC- oder Dateikanäle und keine Kontrolle über Paketregeln oder lokalen Speicher. Zugelassene Daten werden von der Plattform ausgewählt, nicht von der KI nachgeladen.

## 9. Offene Fragen vor Implementierung

| Blocker | Was vor der betroffenen Implementierung feststehen muss |
| --- | --- |
| B1 – Dauerhafter Speicher im Host | Bewahrt der bestehende Hosted-Web-Pfad modullokale Daten beim Offline-Neustart und beim Paketupdate mit gleicher Modul-ID? Nachweis zuerst im getrennten QA-Profil, einschließlich Herkunftstrennung. Der offene iframe-Befund bleibt bei der Sicherheitsprüfung. Falls der lokale Pfad nicht trägt, muss Rick einen erforderlichen Core-Eingriff dem Commander vorlegen, bevor ein neuer Schreibpfad entsteht. |
| B2 – Datenfreigabe des Prüfschnitts | Welche Ziel-IDs und Antwortformate gelten für die Übernahme von LF01-Altständen? Für die von TERMINUS vorgeschlagene Referenz `e1` muss Rick insbesondere Etappe → Einstiegsabschnitt, Aufgabe/Feld → Ziel-ID und Antwortkompatibilität prüfen lassen. Das blockiert die LF01-Migration, nicht den generischen DEV-Prototyp mit getrennten Testdaten. |
| B3 – Reguläre Bewertung und Abschlüsse | Welche Bewertungsversionen, Punkteschlüssel oder kategorialen Nachweise und Bestehensregeln gelten für echte Lernzielkontrollen? Das blockiert reguläre Abschlüsse und gegebenenfalls deren Achievements, nicht DEV-Speicherung, Versuchsprotokoll oder Historienanzeige. |

### Annahmen, keine Freigaben

- Phase B beginnt erst nach Ricks Architekturprüfung. Der Vorschlag benötigt keine Änderung der sichtbaren Core-Oberfläche und keinen zweiten Ausbildungsberuf. Der entschiedene CLASSROOM-Branch bleibt Arbeitsbasis.
- Die erste Ausbaustufe arbeitet offline und lokal. Ohne bestätigten Profilvertrag benutzt sie genau einen lokalen Geltungsbereich pro Modul. Cloud-Sync, Schulkonten, zentrale Prüfungsnachweise, KI und Mailversand sind nicht Teil dieses Entwurfs.
- Dieses Modell ist für Selbstlernen gedacht, nicht für amtliche Prüfungen oder manipulationssichere Fernnachweise. Wer lokale Profildateien außerhalb der App löscht, braucht eine zuvor erstellte Sicherung. Daraus folgt kein Recht auf Zugriff auf fremde Dateien.

## 10. Prüffälle für Rick und die spätere Umsetzung

| Prüfung | Erwartung |
| --- | --- |
| Standardaufgabe über die echte Komponentenbindung bearbeiten | Entwurf liegt nach Reload und Neustart vor. `store.save` ist angebunden. Ein bloßer Komponentenaufbau schreibt keinen Versuch. |
| Dieselbe Aufgabe zweimal gültig prüfen und danach ändern | Zwei unveränderte Versuche. Der aktuelle Entwurf steht auf `geaendert`. Ein gewöhnlicher Reset lässt beide Versuche stehen. Ein Retry verdoppelt keinen Versuch. |
| Offline wiederaufnehmen, dann Inhalte aktualisieren | Gültige Position bleibt erhalten. Entfernte Position führt über Alias oder Vorfahren zum nächsten gültigen Einstieg. Kein stiller Datenverlust und keine erneute Bewertung. |
| Gültigen, beschädigten und neueren Altstand behandeln | Gültige und eindeutig zugeordnete Daten werden genau einmal übernommen. Mehrdeutiges bleibt archiviert. Beschädigtes oder neueres Material wird nicht überschrieben. Fehlende Historie bleibt fehlend. |
| Zwei Testversionen mit unterschiedlichen Maximalpunkten anzeigen | Versionen sind sichtbar. Keine gemeinsame Bestenliste oder nicht gekennzeichnete Vergleichsgruppe. DEV-Übungen erfüllen keine reguläre Voraussetzung. |
| Hilfslehrer, Gedächtnis, Achievement und Fehlerbericht eingrenzen | Explizit aktive Aufgabe, keine Lösungen, lokale Kontrolle des Gedächtnisses, nachweisgebundene Auszeichnung, bereinigte Vorschau und keine automatische Übermittlung. |

Phase A endet mit der Prüfung dieses Vertrags. Vollständige LF01-Umsetzung, neue Core-Rechte und Veröffentlichungen folgen daraus nicht.
