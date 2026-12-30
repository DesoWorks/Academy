# DEV.20 – lokale Abnahme

Lokaler Entwicklungskandidat. Keine öffentliche Produktfreigabe. Nichts ist gepusht. Der OptiPlex wurde nicht installiert.

## Stand

- Academy Desktop `0.3.1-dev.20`
- FISI-Modul `1.0.20`
- Commit `d1e3b29` auf `feature/athena`, Liveweg in `adf5395`
- Installer: `dist/DesoWorks-Academy-Setup-0.3.1-dev.20.exe`
- SHA-256: `d151793ffad6aca74fdce1bd94e4d9427e2eb99ff329e01d76bb1a84f2d84725`
- Prüfdatei liegt daneben
- Gesamtsuite: 854 bestanden, 0 fehlgeschlagen, Exit 0

Der Installer ist die neuere DEV-Nummer `0.3.1-dev.20`. Eine bestehende lokale DEV.19-Installation wird durch den NSIS-Installer ersetzt. Es wird kein Update-Feed veröffentlicht.

## Was sich geändert hat

Der Lernassistent einer DEV-Fassung hing am Testadapter, weil jede Version mit `-dev.` die Vorschau einschaltete. Der Live-Kanal nahm nur den festen Verbindungstest an.

Im paketierten Kandidaten gilt:

- Nach verknüpftem Konto und bestätigtem aktuellem Datenschutzhinweis geht die Lernfrage an das gewählte Konto, Modell und Reasoning. `store` bleibt false.
- Ohne Konto sendet der Assistent keine Lernfrage. Der Testadapter erscheint nur in einer ausdrücklich gekennzeichneten internen Vorschau. Es gibt keinen stillen Wechsel auf eine simulierte Antwort.
- „Verbindung testen“ sendet weiter nur „Antworte nur mit OK.“
- Fehler unterscheiden Nutzung, ausgeschöpftes Kontingent, Anfragelimit, Berechtigung, Modell und Verbindung. Der Satz nennt den begrenzten Rohcode.
- Die 85 Prozent in der ChatGPT-Oberfläche sind nicht das Token-Sharing-Kontingent. `subscription_sharing_usage_unavailable` belegt keine Erschöpfung. Der gemeldete Vorfall bleibt ohne die Originalantwort ungeklärt.
- Der Datenschutztext beschreibt die tatsächlich gesendete Lernfrage, den kurzen Verlauf und den Lernkontext. Eine frühere Annahme gilt nicht weiter. Der Hinweis muss neu bestätigt werden.
- Während einer Lernzielkontrolle bleibt der Assistent gesperrt.
- Die zwölf Lernfelder heißen „Inhaltlich fertig“. Das ist keine Produktfreigabe.
- Das Fenster startet rechts unten, lässt sich verschieben und an den Rändern skalieren. Geschlossen bleibt geschlossen, minimiert bleibt minimiert. Enter sendet, Shift+Enter macht eine neue Zeile.

## Geprüft

- `node --test tests/*.test.js`: 854/854, Exit 0, nach dem Commit.
- Im gepackten `app.asar` steht `kiLiveTutor` und `0.3.1-dev.20`. Die alte Ablehnung `nur-verbindungstest` steht nicht mehr darin.
- Das mitgepackte Modul ist `1.0.20` und enthält „Inhaltlich fertig“.
- Das Fenster `DesoWorks Academy` ist gestartet. Menü Academy, Ansicht, Lernen, Aktualisierung, Hilfe war sichtbar. Die Webfläche kam in der Bildschirmaufnahme schwarz zurück. Ein Klickweg durch die laufende Fläche ist damit nicht belegt.

## Persönlich offen

1. Installer selbst starten. Der OptiPlex bleibt unangetastet, bis du ihn installierst.
2. Nach dem Start müssen Paket `0.3.1-dev.20` und Modul `1.0.20` angezeigt werden.
3. Den neuen Datenschutzhinweis lesen und bestätigen. Ohne diese Bestätigung sendet der Assistent nicht.
4. Eine Lernfrage im Fenster stellen. Die Academy meldet dich nicht an.
5. Fenster verschieben, verkleinern, minimieren, schließen und die Seite wechseln. Geschlossen muss geschlossen bleiben.
6. Eine Lernzielkontrolle öffnen. Der Assistent muss gesperrt bleiben.

Eine Live-Frage mit deinem Konto ist nicht ausgeführt worden.
