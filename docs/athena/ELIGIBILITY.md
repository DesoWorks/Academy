# ATHENA – Eligibility der Live-Anmeldung

Stand: 27.12.2026. Keine Produktfreigabe. Keine Waitlist, keine Umgehung.

## Entscheidung

Der offizielle SIWC-Loopback bleibt unangeschlossen. Das ist keine fehlende Antragsstelle. Die gelesenen OSS-Seiten beschreiben die dynamische Registrierung ohne Vorab-Client-ID. Sie belegen nicht, dass OpenAI diese Academy bereits angenommen hat. Ein Laufzeitfehler bleibt möglich.

Die Produktausrichtung bleibt: dauerhaft kostenlos, lokal installiert, Open Source. Keine Monetarisierung der ChatGPT-Plan-Nutzung. Kein zentraler Hostingbetrieb. Die Lizenzzuordnung bleibt geschlossen und ist keine Eligibility.

Die Foundation läuft nur gegen den Testadapter. Die Registrierung in `src/core/athena/registrierung.js` tauscht Tokens nur über einen eingesetzten Transport. In der normalen Anwendung bleibt die Tutorfläche unsichtbar. Die kontrollierte Anmeldung hängt nicht an dieser Produktgrenze. Sie steht in `docs/athena/LIVE-VERSUCH.md`.

## Geschlossene Grenze

- Eigene Identität: DesoWorks Academy
- Verfahren: `dynamic_agent_client`, PKCE, Callback nur `http://127.0.0.1`
- Nicht enthalten: Codex-Client, Gerätecode, StarNet-Tokens, Waitlist, Live-Netz
