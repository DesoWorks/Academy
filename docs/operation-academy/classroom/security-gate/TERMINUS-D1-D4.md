# SECURITY GATE – Vier Entscheidungen für den Commander

**Stand:** `feature/classroom-learning-flow`, `e64f7af`. **D-1 bis D-4: offen.** Diese Vorlage unterscheidet den gelesenen Code von Empfehlungen. Sie ist weder Laufzeitnachweis noch Sicherheits- oder Veröffentlichungsfreigabe.

## D-1 – Soll das Modul seine eigene Speicherherkunft behalten?

**Heute:** `src/renderer/module.js:127,167` setzt `allow-scripts allow-forms allow-same-origin`. Letzteres erhält die *eigene* Herkunft des Moduls; es macht `academy://<modul-id>` nicht zu `academy://app`. Der Hauptprozess begrenzt Navigation zusätzlich (`src/window.js:107–177`). Der Fachinformatiker-Classroom nutzt nicht nur localStorage: `modules/fachinformatiker-systemintegration/web/js/classroom-speicher.js` sieht IndexedDB und ein versioniertes localStorage-Dokument als Rückfall vor. Persistenz nach vollständigem Neustart der installierten Version ist nicht bestätigt.

- **A – Empfehlung: Für bestehende private Module beibehalten.** Bestehende Speicher bleiben adressierbar. Restrisiko: Skripte eines Moduls können auf Daten ihrer eigenen Herkunft zugreifen; ein Update derselben Modul-ID ist deshalb auch eine Vertrauensentscheidung über vorhandene Daten.
- **B – Auf opake Herkunft umstellen.** Das entkoppelt Modulcode vom bisherigen Webspeicher. Ohne vorherigen Export unter der alten Herkunft sind Lernstände für das neue Modul nicht mehr lesbar. Vorher an QA-Kopien beide Speicherwege, Import, Neustart und Rückkehr zum alten Stand nachweisen; keine pauschale Speicher-IPC als Ersatz.
- **C – Opake Herkunft zunächst nur für einen neuen Modultyp erproben.** Kein Bestandsumzug, aber zwei Speicherregeln wären zu pflegen. Ein isoliertes Phaser-Labor wäre ein möglicher Kandidat, kein Grund für zusätzliche Rechte. Der KI-Hilfslehrer benötigt keinen direkten Zugriff auf Modulspeicher.

**Offene Wahl:** A für den Bestand bestätigen, B mit gesondertem Migrationsauftrag wählen oder C als begrenzten Versuch beauftragen.

## D-2 – Wer darf öffentlich ein Paket unter einer Herausgeber-ID anbieten oder ersetzen?

**Heute:** `src/modules/spec.js` (`validateRuntime`) erlaubt `hosted-web` nur für `publisher.desoworks`, eine `desoworks.`-Modul-ID und `private`. `src/main.js:72–75` nennt zwei Wurzeln: gebündelte Module (in Entwicklung `modules`) und `updates/modules/verified`. Der Manager begrenzt die Installation auf diese Wurzeln; beim manuellen Ordnerimport ist die Updatewurzel ausdrücklich ausgeschlossen (`src/modules/manager.js:501–515`, `src/ipc.js:274–279`). Für `reviewed`/`official` verlangt `verifyTrust` bereits eine gültige Signatur mit einem Schlüssel der jeweiligen Vertrauensliste; private Pakete benötigen keine Signatur (`manager.js:380–391`). Name, Ordner und eine mit eigenem Schlüssel gültige Signatur beweisen für sich keine öffentliche Herausgeberidentität.

- **A – Empfehlung: Öffentlichen Katalog an einen Herkunftsnachweis binden.** Herausgeber-ID und Modul-Namensraum im Core an vertrauenswürdige Schlüssel binden, Wechsel und Widerruf regeln. Vor Öffnung nachweisen: gültiges Update bleibt möglich; fremder oder widerrufener Schlüssel darf eine bestehende ID nicht übernehmen. Falsche Schlüsselzuordnung oder misslungener Wechsel kann legitime Updates blockieren.
- **B – Katalog privat lassen.** Kein neuer Vertrauensbetrieb, aber kein öffentlicher Vertrieb. Die heutigen Regeln unverändert auf einen offenen Katalog zu übertragen, ließe die Herkunft privater Pakete ungeklärt.
- **C – Kuratierter Katalog mit zentraler Gegenzeichnung.** Redaktion übernimmt Verantwortung für die Zuordnung; Prüfung und Schutz des zentralen Schlüssels werden zum Engpass.

**Offene Wahl:** Vertrauensmodell und Verantwortlichen für Schlüsselpflege festlegen oder öffentliche Öffnung zurückstellen. Keine rückwirkende Sperre privater Bestandsmodule ohne Übergangsprüfung. Herkunft allein gewährt weder Phaser-Skripten noch einem Tutor Zugriff auf weitere Daten oder Dienste.

## D-3 – Wie wird lokal ausgeführtes JavaScript bei der Installation sichtbar?

**Heute:** `src/modules/spec.js` unterscheidet normale Moduldateien von Web-Nutzlasten: Nur Letztere dürfen `.js` enthalten. Die private `hosted-web`-Laufzeit erlaubt Skripte im Frame; das Manifestrecht `script` bleibt `granted: false`. Der manuelle Bestätigungsdialog listet Herausgeber, Vertrauen und angeforderte Rechte, aber keine eigene Zeile für diese Laufzeiteigenschaft (`src/ipc.js:287–295`).

- **A – Empfehlung: Vor Installation und Ersatz die vom Core geprüfte Laufzeit anzeigen.** Beispiel: „Dieses Modul führt mitgeliefertes JavaScript im Modulfenster aus.“ Getrennt von der Rechteliste, nicht als Zustimmung zu einem zusätzlichen Recht. Risiko der Änderung: Erscheint der Hinweis pauschal oder wie eine Sicherheitsgarantie, führt er erneut in die Irre. Abnahmekriterium: Hinweis bei Web-Laufzeit, nicht beim reinen Inhaltsmodul; `script` bleibt abgewiesen.
- **B – Nur in den Moduldaten erläutern.** Geringere Dialoglast, aber Nutzer können die Information vor einer Installation übersehen. Unverändert suggeriert die reine Rechteliste, dass gar keine Skripte laufen.
- **C – Ausschließlich skriptfreie Inhaltsmodule zulassen.** Einfach zu erklären, aber mit vorhandenen interaktiven Webmodulen und geplanten Phaser-Laboren nicht kompatibel. Ein allgemeines `script`-Recht ist für lokal gebündeltes Phaser nicht erforderlich; der Hinweis ist auch keine Freigabe für Tutor-, Netzwerk- oder Core-Zugriffe.

**Offene Wahl:** Hinweis im Bestätigungsdialog, nur in den Moduldaten oder Beschränkung des unterstützten Modultyps. Eine Ausweitung der Rechte wird nicht empfohlen.

## D-4 – Wer signiert den öffentlichen Windows-Installer?

**Heute:** `package.json` setzt `build.win.signExecutable: false` und nennt NSIS als Ziel. `src/updates/service.js:559,621` prüft den SHA-256-Wert des Downloads und erneut den gespeicherten Installer. Das vergleicht Bytes mit dem erwarteten Artefakt; es weist Windows keinen Herausgeber per Authenticode nach. Der tatsächliche Signaturstatus eines fertigen Installers wurde hier nicht geprüft.

- **A – Empfehlung: Vor öffentlicher Auslieferung über einen verwalteten Dienst signieren.** Das reduziert die eigene Schlüsselverwaltung. Kosten, Anbieterbindung und Ausfälle können Veröffentlichungen verzögern. Voraussetzung: verantwortliches Konto und Budget; am finalen Installer gültige Authenticode-Kette, erwarteten Herausgeber und Zeitstempel nachweisen. Update-Hash erst für die endgültigen signierten Bytes erzeugen.
- **B – Eigenes Code-Signing-Zertifikat betreiben.** Mehr Kontrolle über den Ablauf; sichere Schlüsselverwahrung, Erneuerung und Notfallvertretung liegen bei DesoWorks. Dasselbe Prüfkriterium am Endartefakt gilt.
- **C – Interne QA ohne öffentliche Auslieferung fortführen.** Kein sofortiger Beschaffungsaufwand. Unsigned öffentlich auszuliefern ließe Nutzer ohne überprüfbaren Windows-Herausgeber und kann Warnungen auslösen. Eine gültige Signatur garantiert umgekehrt weder Warnungsfreiheit noch sicheren Code.

**Offene Wahl:** Öffentliche Windows-Auslieferung an dieses Kriterium binden und Dienst oder Eigenbetrieb samt Budget und Verantwortung bestimmen – oder intern bleiben. Die Installer-Signatur betrifft die Verteilung des Core, nicht die Rechte bestehender Module, von Phaser oder des KI-Hilfslehrers.
