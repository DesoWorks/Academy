# ATHENA – noch fehlende Live-Voraussetzungen

27.12.2026. Keine Produktfreigabe. Kein Push. Die Live-Anmeldung bleibt geschlossen.
Quellen gelesen am 27.12.2026, nicht als Freigabe gelesen.

- https://developers.openai.com/siwc/quickstart.md
- https://developers.openai.com/siwc/token-sharing-open-source.md
- https://developers.openai.com/siwc/token-sharing-open-source/sign-in.md
- https://developers.openai.com/cookbook/articles/sign-in-with-chatgpt.md

## Was nicht mehr fehlt

Die Lizenz ist zugeordnet. Core und Implementierung sind GPL-3.0-only. Die Nachrichtenfelder stehen in `docs/lizenz/MODULSPEZIFIKATION.md` unter Apache-2.0. Prüfung und Sperre bleiben im Core. Das ist keine Eligibility und keine Live-Freigabe.

## Was die gelesenen Seiten belegen

Plan-Nutzung ist für Open-Source-Projekte, persönliche lokale Projekte und ausgewählte private Apps beschrieben. Bezahlte oder remote gehostete Apps gehören auf das Interessenformular, nicht auf den OSS-Pfad. Ein lokaler Lizenzstempel beweist nicht, dass OpenAI diese Academy zugelassen hat. Die Seiten nennen keine Academy-spezifische Zulassung.

Die Registrierung, falls sie später freigegeben wird, startet mit `client_id=dynamic_agent_client`. Danach wird die ausgegebene Client-ID gespeichert. `dynamic_agent_client` ist nicht die ID für den Token-Tausch. Kein Client-Geheimnis, kein Partner-API-Schlüssel. Host-ID vor der ersten Anmeldung erzeugen und behalten. Name `DesoWorks Academy`. Callback nur `http://127.0.0.1`, nicht `localhost`. PKCE mit `S256`. Scopes `openid profile email` und `offline_access resource.invoke chatgpt.tokens.use.direct`. Ressource `https://api.openai.com/v1`.

Nicht enthalten: Codex-Client, `auth.openai.com/codex/device`, StarNet-Tokens, Waitlist.

## Noch konkret offen

1. Belastbarer Nachweis, dass diese kostenlose lokale Academy auf dem offiziellen Weg zugelassen ist. Die gelesenen Seiten beschreiben den Weg, sie nennen diese Anwendung nicht.
2. Die Veröffentlichung des Repositorys ist nicht beauftragt. Die Seiten verlangen in dem gelesenen Text keine öffentliche Adresse als Pflichtfeld. Eine Veröffentlichung bleibt eine eigene Commander-Entscheidung.
3. Die Client-Registrierung ist nicht gebaut. Sie darf erst nach ausdrücklicher Freigabe gebaut und angeschlossen werden.
4. Die ausdrückliche Live-Freigabe des Commanders fehlt.

## Nächster Umsetzungsschritt, noch nicht ausführen

Nach der Freigabe: geschlossener Loopback-Listener, persistente Host-ID, Anmeldung im Systembrowser, Token nur im Hauptprozess. Vorher kein Netz, kein Button in der normalen Anwendung, keine Installation.
