# BULKHEAD – Architektur und Entscheidungen

**Vorlage für den Commander · 29.11.2026 · alle vier Entscheidungen offen.** Bezugsstand laut Missionsübergabe: `feature/classroom-learning-flow`, `69b2577`, Electron 45.4.1. Grundlage: [bisherige Entscheidungsvorlage](ENTSCHEIDUNG.md) und technische Übergabe von Rick. Dies ist eine Bewertung, kein neuer Laufzeitnachweis und keine Sicherheitsfreigabe.

## Was die gepackte Prüfung jetzt begrenzt

`dataDirFrom` wählt im gepackten Betrieb das bekannte Windows-Roaming-Verzeichnis; `ACADEMY_DATA_DIR` trennt die Daten nur ungepackt. Ein neuer Profilname oder Fenstertitel schützt die produktiven Lernstände daher nicht zuverlässig. **Kein Start des Pakets im produktiven Windows-Profil.** Das ist eine nachgewiesene Grenze des Testaufbaus, kein Beleg dafür, dass Lernstände verändert wurden.

**Für einen internen Pakettest ist keine Architekturänderung erforderlich.** Vorzugsweg: dasselbe unveränderte `--dir`-Artefakt in einer bereits bereitgestellten, getrennten Windows-Test-VM ohne eingebundenes Produktivprofil, Profil-Synchronisierung oder beschreibbare Hostfreigaben prüfen. Nur synthetische Lernstände verwenden. Vor dem Start Artefakt-Hash und Zuordnung des Roaming-Verzeichnisses zum Gast dokumentieren; danach dort erzeugte Daten und Laufzeitergebnisse festhalten. Die Verfügbarkeit einer solchen VM ist nicht bestätigt. Eine Alternative ist ein bereits vorhandenes separates Standard-Testkonto, **nur** wenn sein eigenes Roaming-Verzeichnis, getrennte Instanz und fehlender Schreibzugriff auf Produktivdaten vorab feststehen. Kein Konto anlegen und keine Rechte erweitern. Fehlt diese Umgebung, bleibt der Pakettest offen; eine ungepackte Vorschau im QA-Profil ist kein Ersatznachweis. Erst wenn regelmäßig zwei gepackte Instanzen im selben Benutzerprofil nötig sind, lohnt eine gesonderte Entscheidung über getrennte, fest zugeordnete Datenwurzeln. Keine frei wählbare Produktionsumleitung als Schnelllösung.

## Navigation: Was die Rücksetzung leistet – und was nicht

Die Frame-Adresse wird nachträglich korrigiert. Das ist **nicht** gleichbedeutend mit „das Ziel wurde nie geladen“. Laut technischer Übergabe bietet Electron 45.4.1 für die betroffenen Fälle keine vollständige präventive Sperre allein durch `preventDefault` bei unveränderter CSP. Die CSP begrenzt zulässige Ressourcen und Skripte, Netzwerksperren begrenzen ausgehende Anfragen, getrennte Hosts trennen Modul- und Core-Origin. Ob ein privilegierter Aufruf zulässig ist, muss der IPC-Handler unabhängig davon anhand von Absender und Berechtigung entscheiden. Keine dieser Schichten beweist die jeweils andere; eine fehlende Bridge im Unterframe beweist insbesondere nicht die Ablehnung durch den Handler.

**Einordnung:** Ein sichtbarer Adresswechsel oder Fokusverlust wäre ein Bedienproblem. Das Zeitfenster bis zur Rücksetzung ist ein architektonisches Restrisiko; weder Skriptausführung noch Datenabfluss oder ein privilegierter Zugriff sind dadurch nachgewiesen. Ausstehende Paket- und IPC-Prüfungen sind fehlende Nachweise, keine bestätigten Durchbrüche. Eine präventive Navigationsgrenze wäre eine spätere Verbesserung, kein Grund, die CSP heute zu lockern. Isolierte interne Prüfläufe dienen gerade dem Schließen dieser Lücken; eine Verteilung als sicherheitsgeprüfte geschlossene Testversion ist davon zu unterscheiden. Ohne Paketnachweis und direkten IPC-Negativnachweis keine Empfehlung zur öffentlichen Veröffentlichung.

## D-1 – Muss die Modul-Origin vor einem Test geändert werden?

**Stand und Risiko:** Bestandsmodule laufen als `hosted-web`. Mit `allow-same-origin` bleibt ihr lokaler Lernstand unter der Modul-Origin lesbar. `academy://app` und `academy://modul-id` sind getrennt. Die Lösung hängt davon ab, dass Module niemals unter dem Core-Host laufen; das Flag selbst gewährt keinen Core-Zugriff.

**Optionen:** A – Flags beibehalten: Bestand bleibt lesbar, Origin-Trennung bleibt Voraussetzung. B – Zunächst Speichermigration mit Rückfallpfad entwerfen: erleichtert eine spätere Trennung, kostet Entwicklungs- und Testaufwand. C – Auf opake Origins ohne Migration wechseln: trennt den bisherigen Speicher, macht bestehende Lernstände aber unerreichbar; im Auftrag ausgeschlossen.

**Empfehlung: A.** Geschlossen ist keine Migration nötig; öffentlich ist die Migration ebenfalls keine pauschale Voraussetzung, der Nachweis der Hosttrennung dagegen schon. **Bei späterem Wechsel:** erst an synthetischen Altständen Übernahme, Fortschreiben und Rückkehr prüfen, dann über eine Umstellung entscheiden. Mit wachsendem Bestand steigen Reichweite und Kosten einer Fehlmigration.

## D-2 – Wie soll die Herkunft öffentlicher Module belegt werden?

**Stand und Risiko:** Bekannte Wurzeln, `publisher.desoworks`, Präfix `desoworks.` und Vertrauen `private` begrenzen heute private `hosted-web`-Installationen. Metadaten und Ablageort belegen nicht kryptografisch, wer ein Paket erstellt hat.

**Optionen:** A – Privaten Bestand geschlossen halten: keine Migration, aber kein öffentlicher Katalog. B – Herausgeberschlüssel im Core verankern, Updates und Widerruf prüfen: belastbarer Herkunftsnachweis bei zusätzlicher Schlüsselpflege. C – Ausschließlich fest mit der Anwendung gebündelte Module ausliefern: kein separater Katalogpfad, aber jedes Modulupdate braucht eine neue App-Auslieferung.

**Empfehlung: B vor Öffnung des Katalogs.** Für einen geschlossenen Test mit kontrolliert bereitgestelltem Bestand nicht nötig. Eine öffentliche App ohne offenen Katalog benötigt diese Katalogfunktion nicht; ein öffentlicher Community-Katalog dagegen schon. **Bestand und spätere Umsetzung:** Vertrauensübergang für geprüfte Altmodule vorsehen, ohne unsignierten Neuzugängen Bestandsschutz zu geben. Abnahme: gültiges Bestandsupdate akzeptiert; unbekannter oder widerrufener Schlüssel abgewiesen. Nach Katalogöffnung wäre der Übergang teurer und bereits verteilte Pakete wären rückwirkend nicht authentifiziert. Herkunft ist kein Skriptrecht.

## D-3 – Wie wird Skriptfähigkeit ohne zusätzliches Recht verständlich?

**Stand und Risiko:** Das Recht `script` ist nicht erteilt. Die private `hosted-web`-Laufzeit führt mitgelieferte Modulskripte dennoch aus. Wer nur die Rechteliste liest, könnte fälschlich ein skriptfreies Modul erwarten. Diese Diskrepanz ist kein Beleg für freigegebene Community-Skripte.

**Optionen:** A – Fähigkeit vor der Installation anzeigen: präzise Information ohne Rechteänderung, erfordert UI-Arbeit. B – Nur in internen Testhinweisen erklären: sofort verfügbar, bei der Installation leicht zu übersehen. C – Für öffentliche Nutzer keine separat installierbaren `hosted-web`-Module anbieten: vermeidet diese Installationsentscheidung, beschränkt das Angebot.

**Empfehlung: A.** Im geschlossenen Kreis genügt vorerst ein ausdrücklicher Testhinweis. Vor öffentlicher Selbstinstallation solcher Module die tatsächliche Skriptausführung sichtbar machen; ohne diesen Installationsweg ist die Anzeige kein Release-Hindernis. Bestandsmodule laufen unverändert. **Bei späterer Anzeige:** Bereits erfolgte Installationen waren nicht entsprechend erläutert; die Information auch im Bestandsdetail zugänglich machen. Abnahme: Hinweis vor Bestätigung sichtbar, kein neues `script`-Recht, keine Community-Freischaltung.

## D-4 – Welchen Herkunftsnachweis erhält der Windows-Installer?

**Stand und Risiko:** `signExecutable` steht auf `false`. Ein intern verglichener Hash identifiziert ein bestimmtes Artefakt, ersetzt öffentlich aber nicht die prüfbare Herausgeberidentität. Umgekehrt belegt eine gültige Signatur weder sichere Module noch wirksame IPC-Prüfungen.

**Optionen:** A – Eigenes Zertifikat mit geschützter Schlüsselverwaltung: direkte Kontrolle, eigener Betriebsaufwand. B – Verwalteten Signierdienst einsetzen: weniger eigener Schlüsselbetrieb, dafür Anbieterbindung und Kosten. C – Vorerst nur kontrolliert intern verteilen: kein Signieraufwand, keine öffentliche Windows-Auslieferung.

**Empfehlung: B für die öffentliche Auslieferung**, vorbehaltlich Kosten- und Anbieterentscheidung des Commanders. Geschlossener lokaler `--dir`-Test: kein Installer, daher keine Installer-Signatur nötig. Öffentliche Windows-Auslieferung: erst nach Prüfung des fertig signierten Installers auf erwarteten Herausgeber, intakte Signatur und Zeitstempel. Bestandsmodule und Lernstände bleiben unverändert. **Bei späterem Einstieg:** Frühere unsignierte Downloads erhalten keine rückwirkende Signatur; signierte Artefakte müssen neu verteilt werden.

**Übergabe an Rick:** Diese Entscheidungen betreffen Speicher, Modulherkunft, Nutzerinformation und Windows-Verteilung. Keine davon schließt die offenen Laufzeitnachweise. Keine Produktivdatei, Berechtigung oder Konfiguration ist Gegenstand dieser Vorlage.