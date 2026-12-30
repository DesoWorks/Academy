# ATHENA DEV.20 – Lernassistent und Provider

Stand 31.12.2026 · Technischer Teilnachweis im Worktree `Academy-athena-dev20-terminus`, keine Produktabnahme.

## Befund und Korrektur

DEV.19 aktivierte die Vorschau über die Versionskennung. Die Shell kannte für Lernfragen nur den Testadapter; der Live-Kanal erlaubte ausschließlich den festen Verbindungstest. Ein erfolgreicher Test sagte deshalb nichts über die Tutor-Anbindung aus.

Die Shell öffnet `oeffneTutor` im Modus `echt`, sobald das gewählte Konto angemeldet, die Plan-Nutzung erlaubt und die aktuelle Zustimmung vorhanden ist. Die Vorschau erfordert jetzt ausdrücklich `ACADEMY_ATHENA_VORSCHAU=1` oder eine interne Testoption. Bei aktivem Konto ist sie kein Ersatzweg. Nach einem Neustart bleibt die Kontowahl wie bisher ausdrücklich beim Nutzer.

`kiLiveTutor` → `academy:ki-live-tutor` → `live.tutorNachAnmeldung` → Modellabgleich → POST `https://api.openai.com/v1/responses` mit `store: false`. Die gespeicherte Wahl bestimmt Modell und Reasoning. Kein Wechsel auf ein anderes Modell oder einen anderen Abrechnungsweg. „Verbindung testen“ bleibt ein separater Auftrag ohne Lernfrage und Verlauf.

## Datenschutz und Grenzen

**Erneute Zustimmung erforderlich:** Der geänderte Hinweis hat eine neue Hash-Fassung. Alte Annahmen reichen nicht aus. Die Eingabe umfasst eine feste Tutor-Anweisung, die Lernfrage (1–400 Zeichen), maximal zwölf frühere Nachrichten à 400 Zeichen und begrenzte Lernmetadaten aus dem geprüften Modulkontext bzw. dem aktiven Katalogeintrag. Keine Kontrollantworten, Ergebniswerte oder Zugangsdaten im Prompt. Die Authentifizierung nutzt den bestehenden Header. Kontowechsel, Abmeldung und Widerruf leeren die Sitzung. Während der Lernzielkontrolle bleiben Verlauf und beide Sendewege gesperrt.

`subscription_sharing_usage_unavailable` bezeichnet nicht verfügbare Nutzung, keinen Nachweis eines erschöpften Kontingents. Die gemeldeten 85 % der ChatGPT-Oberfläche belegen nicht, wie viel Token-Sharing verfügbar ist. Der konkrete Vorfall ist ohne originale Fehlerantwort nicht abschließend zuzuordnen. Explizite Erschöpfung, Anfragelimit, Berechtigung, Modell, Verbindung und sonstige Anbieterfehler werden getrennt ausgewiesen. Nur der begrenzte Rohcode und ein deutscher Hinweis gelangen zurück, kein unkontrollierter Fehlertext.

## Nachweis und Übergabe

`node --test tests/athena-liveweg.test.js tests/athena-live-konten.test.js tests/athena-tutor-ansicht.test.js tests/athena-foundation.test.js tests/athena-kontrolle.test.js tests/athena-kursabgleich.test.js` (über den Testprüfer mit absoluten Pfaden): **51 bestanden, 0 fehlgeschlagen, 0 übersprungen, Exit 0**. Der neue Test führt die Shell im VM-Kontext mit abgefangenem Fensteraufruf aus und prüft den realen IPC- und Inferenzcode mit künstlichem Konto B, `gpt-6.3-astra`, `high`, Fake-Transport und SSE. Keine Netzverbindung zu OpenAI.

Für die Zusammenführung: Fensteroptionen `modus: "echt"`, `modell`, `verbindung`, `effort`, Fehlerrückgabe `code`, `rohcode`, `message` und `meldung`. Die parallele UI-Arbeit muss die alten Testadapter-Aussagen in `home.html`, `about.html`, `ki.html` und den bisherigen positiven Testadapter-Texttest in `tests/athena-kursabgleich.test.js` gemeinsam ersetzen. Die Gesamtsuite und die Abnahme des paketierten Kandidaten stehen außerhalb dieses Teilnachweises. Keine persönliche Anmeldung, echte Inferenz, Paketierung oder Installation.
