# ATHENA – offizieller Zugangsweg

Gelesen am 27.12.2026. Keine Live-Anmeldung, kein Push, keine Installation, keine Produktfreigabe.

## Dokumentiert

Der passende Weg für die dauerhaft kostenlose, lokal installierte Academy ist die ChatGPT-Plan-Nutzung für Open-Source- und lokale Anwendungen. Die Erstanmeldung startet mit `client_id=dynamic_agent_client`. OpenAI gibt die Client-ID im Callback aus. Diese ID wird gespeichert und später für den Token-Tausch verwendet. Der Einstiegswert selbst wird nicht gespeichert. Ein Client-Geheimnis und ein Partner-API-Schlüssel sind auf diesem Weg nicht vorgesehen.

Quellen:

- https://developers.openai.com/siwc/quickstart.md
- https://developers.openai.com/siwc/token-sharing-open-source.md
- https://developers.openai.com/siwc/token-sharing-open-source/sign-in.md
- https://developers.openai.com/cookbook/articles/sign-in-with-chatgpt.md
- https://openai.com/policies/sign-in-with-chatgpt-terms/

Eine individuelle Vorabzulassung oder ein Antrag bei OpenAI ist auf den gelesenen OSS-Seiten nicht beschrieben. Die Seite „Request a client ID“ und das Interessenformular gelten für ausgewählte kommerzielle Partner beziehungsweise für bezahlte oder remote gehostete Apps. Das ist ein anderer Weg und für diese Academy nicht der dokumentierte Einstieg.

Die Formulierung „open-source partners“ im Quickstart ist nicht deckungsgleich mit „open-source projects, personal projects that run locally“ im Cookbook. Beide beschreiben den Plan-Nutzungsweg. Keine der Seiten nennt ein Antragsverfahren für diesen Weg oder diese Academy.

Dokumentiert als Laufzeitgrenze, nicht als Vorabantrag: Plus- und Pro-Konten für die Plan-Nutzung, mögliche Ablehnung mit `subscription_sharing_user_not_eligible`, Regions- oder Richtlinienprüfung mit HTTP 403 und vorübergehende Nichtverfügbarkeit mit HTTP 503. `force_reconsent=true` darf erst gesendet werden, nachdem OpenAI den Einsatz für diese Integration bestätigt hat. Die vorbereitete Anmeldung sendet diesen Parameter nicht.

Die Terms verlangen den eigenen Anwendungsnamen, lokale Token-Speicherung unter Kontrolle des Nutzers und einen Datenschutzhinweis, bevor echte Kontodaten verarbeitet werden. Ein Entgelt für die Plan-Nutzung ist ausgeschlossen. Das entspricht der festgelegten Produktausrichtung.

## Angenommen, nicht belegt

Nicht belegt ist, dass OpenAI diese Academy namentlich freigeschaltet hat. Nicht belegt ist, dass eine Veröffentlichung des Repositorys Pflichtfeld der OSS-Registrierung ist. Nicht belegt ist, dass die kommerzielle Waitlist für diesen Produktzuschnitt erforderlich oder zulässig als Ersatzweg ist.

## Gebaut, nicht angeschlossen

`src/core/athena/registrierung.js` baut die dokumentierte Anfrage, prüft den simulierten Callback und tauscht den Code nur über einen eingesetzten Transport. Ohne Transport bleibt der Tausch gesperrt. `liveStarten` öffnet weder Browser noch Netz. Die normale Anwendung bleibt ohne Live-Button.

## Kontrollierte Entwicklungsumgebung

Die spätere Live-Umsetzung hängt nicht an `liveStarten`. Sie bleibt hinter `ACADEMY_ATHENA_LIVE=1` und einer entpackten Academy. Der Ablauf und die Commander-Handlung stehen in `docs/athena/LIVE-VERSUCH.md`.

## Commander-Handlung vor einem echten Versuch

Die Live-Anmeldung bleibt zu, bis du sie ausdrücklich freigibst. Für diesen Versuch braucht das testende Konto einen dokumentierten Plus- oder Pro-Plan. Vorher muss der Datenschutzhinweis für die Kontodaten stehen. Eine Waitlist-Anmeldung ist nicht der nächste Schritt.
