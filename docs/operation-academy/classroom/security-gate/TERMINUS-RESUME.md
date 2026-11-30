# CLASSROOM – Entscheidungsvorlage für den Commander | 30.11.2026

**Für den nächsten Pakettest ist eine getrennte Windows-Umgebung nötig, keine Änderung am Produkt.** D-1 bis D-4 bleiben Entscheidungen des Commanders. Keiner dieser Punkte allein verbietet einen isolierten internen Prüflauf; das ist keine Freigabe zur Verteilung einer internen Testversion.

Bezugsstand: [Übergabe](UEBERGABE-2026-11-29.md), Code `69b2577`, Electron 45.4.1. Die folgenden Empfehlungen führen [ENTSCHEIDUNG.md](ENTSCHEIDUNG.md) und [TERMINUS-CLOSURE.md](TERMINUS-CLOSURE.md) fort. Alle unten genannten Tests sind Abnahmekriterien, keine neuen Testergebnisse.

## N-1 – Paket prüfen, ohne das produktive Profil zu öffnen

`dataDirFrom` (`src/config.js`, Z. 32–35) berücksichtigt `ACADEMY_DATA_DIR` nur ungepackt. Bei `app.isPackaged` verwendet es `app.getPath('appData')\DesoWorks\Academy`. Unter Windows bezeichnet `appData` den registrierten Roaming-Ordner des angemeldeten Benutzers (Known Folder). Das Setzen der Umgebungsvariablen `APPDATA` verlegt diesen Ordner nicht. Auch `--user-data-dir` ist kein Schutz: `src/main.js` setzt Electrons `userData` anschließend explizit auf den berechneten Pfad. Beim dokumentierten Versuch wurden Chromium-Dateien im produktiven Profil berührt; die beiden SQLite-Dateien blieben unverändert. **Eine Änderung dieser Pfadwahl wäre eine eigene Produktentscheidung und ist heute nicht freigegeben.**

**Anleitung für den Commander:**

1. Eine getrennte Hyper-V-Test-VM bereitstellen oder sich interaktiv an einem separaten Windows-Standardkonto anmelden, das Academy noch nie gestartet hat. Die Crew legt weder VM noch Konto an. Ohne bestätigte Umgebung hier anhalten; N-1 bleibt offen. Die laufende Identity-Vorschau bleibt unberührt.
2. **Vor jedem ersten Start** in der Testsitzung `whoami` prüfen und in PowerShell `[Environment]::GetFolderPath('ApplicationData')` anzeigen. Darunter darf `DesoWorks\Academy` noch nicht existieren. Benutzer und tatsächlichen Pfad notieren. Bei gemeinsamem oder umgeleitetem Profil, Verzeichnisverknüpfung, Profilsynchronisierung oder Schreibzugriff auf produktive Daten: nicht starten. In der VM keine produktiven Laufwerke oder beschreibbaren Hostfreigaben einbinden. Keine Kopie des Produktivprofils, auch nicht als Testbestand.
3. Den vollständigen Ordner `dist\win-unpacked` des vereinbarten Prüfstands in die Testumgebung übertragen, keinen Installer. Commit, Electron-Version und SHA-256-Prüfsummen der EXE und von `resources\app.asar` mit der Quelle vergleichen und protokollieren. Für eine N-2-Korrektur ausdrücklich das zugehörige **neue** Artefakt prüfen, nicht das Paket des Vortags. Bei unklarer Zuordnung stoppen.
4. Nur dort `DesoWorks Academy.exe` als Standardbenutzer ohne Debug-Schalter starten. Prozess-ID, tatsächlichen Profilpfad, neue Listener samt Bindeadresse und Vorhandensein von `DevToolsActivePort` erfassen. Bei unerwartetem Debug-Listener oder Portdatei: Befund sichern und Lauf beenden. Fehlt der sichere Profilnachweis, nicht weiterarbeiten. Ein Test ohne Schalter ersetzt nicht den gesonderten N-2-Negativtest der Sicherheitsteams.
5. GLaDOS prüft am identifizierten Paket CSP, Modulgrenze einschließlich Selbst-, Fremd- und verschachtelter Navigation, ausbleibende unerlaubte Skript-/Netzzugriffe und F12. Mit synthetischem Lernstand Lektion bearbeiten, Ansichten wechseln, App vollständig beenden und erneut öffnen. Fortschritt vergleichen; kein Rückschluss auf die nächste installierte Version. Nach Ende Prozesse und Listener des Prüflaufs kontrollieren. Nicht beobachtbare Ergebnisse ausdrücklich offen lassen.

**Nicht tun:** EXE auf dem produktiven Windows-Konto nicht starten. Keine Profilpfade ändern, keine Installation, kein Release, keine Bitdefender-Ausnahme und keine Abschaltung. Blockiert der Schutz die Ausführung, Meldung protokollieren und stoppen.

## D-1 – `allow-same-origin` für den Bestand behalten?

**Ausgangslage und Sicherheitsrelevanz:** Die Flags `allow-scripts allow-forms allow-same-origin` erhalten den `localStorage` der jeweiligen Modul-Origin. `academy://app` und `academy://modul-id` sind verschiedene Origins. Entscheidend ist, dass kein Modul unter dem Core-Host ausgeliefert wird. Fiele die Origin-Bindung ohne Migration weg, wären vorhandene Lernstände nicht mehr lesbar.

**Wahl:** A – Flags unverändert lassen (kompatibel, Hosttrennung bleibt Voraussetzung). B – Migration samt Rückfallpfad entwerfen (späterer Wechsel möglich, Zusatzaufwand). C – Direkt auf opake Origins wechseln (kein Zugriff auf bisherigen Speicher; hier ausgeschlossen). **Empfehlung: A.**

**Folgen:** Bestandsmodule behalten ihren Speicher. Community-Module erhalten weder Zugriff auf andere Origins noch neue Skriptrechte. Ein späteres Phaser-Labor und der KI-Hilfslehrer dürfen keine Lernstände anderer Module voraussetzen.

**Tests und Restrisiko:** Synthetischen Altstand nach Neustart lesen und fortschreiben; Trennung zwischen zwei Modulen und Core prüfen. Vor jeder Migration zusätzlich Übernahme und Rückkehr testen. Fehler bei der Hostzuordnung bleiben sicherheitsrelevant. **Schwelle:** Keine Migration für interne Tests oder allein für eine öffentliche App nötig; wirksame Origin-Trennung am ausgelieferten Paket vor einer Freigabe nachweisen.

## D-2 – Wie weist ein öffentlicher Katalog die Herkunft von Modulen nach?

**Ausgangslage und Sicherheitsrelevanz:** Private `hosted-web`-Installationen sind auf bekannte Wurzeln, `publisher.desoworks`, IDs mit `desoworks.` und Vertrauen `private` beschränkt. Pfad und Metadaten begrenzen die Auswahl, beweisen aber keine Urheberschaft.

**Wahl:** A – Privaten Bestand geschlossen halten (wenig Aufwand, kein Community-Katalog). B – Herausgeberschlüssel im Core verankern, Paket und Updates prüfen, Schlüssel widerrufbar machen (prüfbare Herkunft, laufende Schlüsselpflege). C – Nur fest gebündelte Module ausliefern (kein offener Installationspfad, App-Update für jedes Modulupdate). **Empfehlung: B vor Öffnung des Katalogs; bis dahin A.**

**Folgen:** Einen Übergang für geprüfte Bestandsupdates festlegen, keinen Bestandsschutz für unbekannte Neuzugänge. Auch signierte Community-Pakete bekommen keine Skriptrechte. Für Phaser- und KI-Module weist eine Signatur nur den Herausgeber nach, nicht den Bedarf an Netzwerk-, Speicher- oder IPC-Rechten.

**Tests und Restrisiko:** Gültiges Bestandsupdate akzeptieren; verändertes Paket, unbekannten oder widerrufenen Schlüssel ablehnen. Signierte Inhalte können trotzdem schädlich sein. **Schwelle:** Kein Blocker für interne Tests mit kontrolliertem Bestand. Blockiert den öffentlichen Community-Katalog, nicht automatisch die Veröffentlichung einer App ohne diesen Katalog.

## D-3 – Wie wird die Skriptfähigkeit privater Module sichtbar?

**Ausgangslage und Sicherheitsrelevanz:** Das Recht `script` ist nicht erteilt. Dennoch führt die private `hosted-web`-Laufzeit mitgelieferte Skripte aus. Wer nur die Rechteliste sieht, kann sie mit einer Zusage „skriptfrei“ verwechseln.

**Wahl:** A – Laufzeitfähigkeit vor der Installationsbestätigung und im Bestandsdetail anzeigen (klare Information, UI-Arbeit). B – Nur im internen Testhinweis erläutern (sofort möglich, leicht zu übersehen). C – Keine öffentliche Selbstinstallation solcher Module anbieten (kein irreführender Installationsdialog, kleineres Angebot). **Empfehlung: A vor öffentlicher Selbstinstallation; intern vorerst B.**

**Folgen:** Bestandsmodule laufen unverändert. Community-Skripte bleiben ausgeschlossen. Phaser 3 ist eine bevorzugte Labortechnik, keine Berechtigung; eine Anzeige aktiviert weder diese Laufzeit für Dritte noch Modell-, Netzwerk- oder Bridge-Zugriff für den KI-Hilfslehrer.

**Tests und Restrisiko:** Anzeige vor Bestätigung und für Bestandsmodule prüfen. Rechteliste vorher/nachher identisch; Community-Skriptmodul bleibt unzulässig. Eine verständliche Anzeige ersetzt keine technische Durchsetzung. **Schwelle:** Interner Test mit ausdrücklichem Hinweis möglich. Blockiert öffentliche Selbstinstallation betroffener Module, nicht eine App ohne diesen Weg.

## D-4 – Wer signiert den öffentlichen Windows-Installer?

**Ausgangslage und Sicherheitsrelevanz:** `signExecutable` steht auf `false`. Für interne QA identifiziert der Vergleich mit einer vertrauenswürdigen Prüfsumme das Artefakt. Ein Hash allein weist gegenüber öffentlichen Nutzern keinen Herausgeber nach.

**Wahl:** A – Eigenes Authenticode-Zertifikat (direkte Kontrolle, eigener Schlüsselbetrieb). B – Verwalteten Signierdienst nutzen (geringerer eigener Betriebsaufwand, Kosten und Anbieterbindung). C – Nur kontrollierte interne Tests (kein Signieraufwand, keine öffentliche Windows-Auslieferung). **Empfehlung: heute C; für die öffentliche Auslieferung B nach Kosten- und Anbieterentscheidung des Commanders.**

**Folgen:** Signiert wird die Windows-Auslieferung, nicht das Vertrauensmodell ihrer Module. Bestandsdaten bleiben unberührt. Für Community, Phaser und KI entstehen weder Herkunftsnachweise für spätere Moduldownloads noch zusätzliche Rechte.

**Tests und Restrisiko:** Vor öffentlicher Auslieferung Signaturkette, erwarteten Herausgeber und Zeitstempel am fertigen Installer prüfen; eine veränderte Testkopie darf nicht als gültig erscheinen. Ein korrekt signierter Installer kann weiterhin Fehler enthalten. Frühere unsignierte Artefakte werden nicht rückwirkend signiert. **Schwelle:** Kein Installer für den internen `win-unpacked`-Test nötig; öffentliche Windows-Auslieferung bis zur Signierung zurückstellen.

## Empfehlung für den nächsten Einsatz

1. Commander: Getrennte Windows-Umgebung bereitstellen und den tatsächlichen Roaming-Ordner bestätigen.
2. Rick und Jarvis: Prüfcommit sowie zugehöriges Paket eindeutig benennen; Hashes an GLaDOS übergeben.
3. GLaDOS: Normalstart, Modulgrenzen und Lernstand nach Neustart am isolierten Paket prüfen.
4. ROBOCOP: N-2-Belege und Paketbefunde bewerten; fehlende Nachweise ausdrücklich offenlassen.
5. Rick: Ergebnisse mit D-1 bis D-4 vorlegen; keine Rechte vorziehen und keine Freigabe ableiten.
