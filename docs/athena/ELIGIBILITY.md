# ATHENA – Eligibility der Live-Anmeldung

Stand: 27.12.2026. Keine Produktfreigabe. Die Lizenzkennzeichnung ist lokal und nicht veröffentlicht. Keine Waitlist, keine Umgehung.

## Entscheidung

Der offizielle SIWC-Loopback bleibt unangeschlossen. Das ist fehlende belegte Eligibility, kein grundsätzlicher Ausschluss einer späteren kostenlosen lokalen Open-Source-Academy.

Die Produktausrichtung ist festgelegt: dauerhaft kostenlos, lokal installiert, Open Source, einschließlich aller DesoWorks-Module. Keine Monetarisierung der ChatGPT-Plan-Nutzung. Kein zentraler Hostingbetrieb. Externe Module nutzen denselben Vertrag, ohne SDK und ohne Distributionsplattform. Die Lizenz ist festgelegt und in docs/lizenz/ZUORDNUNG.md zugeordnet. Diese Festlegung öffnet den Live-Weg nicht.

Die Foundation läuft nur gegen den Testadapter. Der Testadapter ist kein ChatGPT-Dienst. In der normalen Anwendung bleibt die Tutorfläche unsichtbar.

## Was belegt ist

Cookbook, 27.12.2026: Plan-Nutzung gilt für Open-Source-Projekte, persönliche lokale Projekte und ausgewählte private Apps.

https://developers.openai.com/cookbook/articles/sign-in-with-chatgpt.md

Quickstart: Plan-Nutzung für Open-Source-Partner und ausgewählte private Clients. Die Formulierung ist nicht deckungsgleich mit einer bloßen Absicht.

https://developers.openai.com/siwc/quickstart.md

Bezahlte oder remote gehostete Apps gehören nicht auf den OSS-Pfad.

https://developers.openai.com/siwc/token-sharing-open-source.md

Terms, Abschnitt 3.1: Die Plan-Nutzung darf nicht an ein Entgelt der eigenen Anwendung gebunden werden.

https://openai.com/policies/sign-in-with-chatgpt-terms/

## Noch offen

Veröffentlichung, belastbarer Eligibility-Nachweis, eigene Client-Registrierung und ausdrückliche Freigabe. Die Liste steht in `docs/athena/LIVE-VORAUSSETZUNGEN.md`.

## Geschlossene Grenze

- Eigene Identität, falls später freigegeben: DesoWorks Academy, nicht die Codex-CLI
- Verfahren: `dynamic_agent_client`, PKCE, Callback nur `http://127.0.0.1`
- Nicht enthalten: Codex-CLI-Client, `auth.openai.com/codex/device`, StarNet-Tokens, Waitlist, Live-Netz
