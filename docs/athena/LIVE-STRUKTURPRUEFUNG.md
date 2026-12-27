# ATHENA – Prüfakte zur strukturellen Zuordnung der Live-Anmeldung

27.12.2026 · `feature/athena` · Arbeitsstand auf Basis von `077f45d`

**Urteil: nicht zugeordnet.** Die IPC-Kette lässt den Live-Pfad auch dann zu, wenn die Entwicklungsumgebung nicht ausdrücklich feststeht. Bei `packaged: true` bleibt der Zugang gesperrt.

## Eine Abweichung: unbekannter Paketstatus gilt als Entwicklungsbetrieb

`src/main.js:136` und `src/ipc.js:72` prüfen auf `=== true`. `src/core/athena/ipc.js:19` wandelt auch ein als `undefined` weitergereichtes Feld in `false` um. Damit erreicht ein unbekannter Status `liveTor` als ausdrücklich ungepackte Anwendung. `tor.js:6–13` würde den unbekannten Wert selbst ablehnen. Der Start-Handler verwendet dieselbe Prüfung wie die Statusabfrage (`src/core/athena/ipc.js:28–30,112–126`).

**Lokaler Nachweis:** `node -e` mit `registerIpc`, IPC-Attrappe und Hauptframe `academy://app/`. Abgefragt wurden nur `academy:ki-status` und `academy:ki-live-hinweis`. Beide lieferten denselben Freigabestatus, Prozessende 0.

| `ACADEMY_ATHENA_LIVE` | `packaged: true` | `packaged: false` | Feld fehlt | `packaged: null` |
|---|---|---|---|---|
| `0` | gesperrt | gesperrt | gesperrt | gesperrt |
| `1` | gesperrt | erlaubt | erlaubt | erlaubt |

**Soll:** Nur die Kombination `1` und ausdrücklich boolesches `false` darf öffnen. Unbekannte Werte müssen bis zum Tor unverändert bleiben oder vorher abgewiesen werden.

## Übrige Zuordnung

- `eligibility.verbindungStarten()` und `registrierung.liveStarten()` lieferten beide `nicht-zulaessig`. In den geprüften Dateien gibt es keine Core-Abhängigkeit von der Apache-2.0-Spec.
- `live.js` verwendet die eigene dynamische Registrierung, `jwks.js` und den lokalen Speicher aus `speicher.js`. Der Anmeldepfad prüft die Annahme der Hinweisfassung aus `datenschutz.js`. Kein Codex- oder StarNet-Zugang, kein Waitlist-Aufruf; `force_reconsent` wird abgewiesen.
- Der über IPC verwendete HTTPS-Transport (`transport.js`) begrenzt Ziele auf `auth.openai.com` und `api.openai.com` und folgt keinen Umleitungen. `live.js:114–125` bereitet die Tutorfrage nur vor. Der Versand erfordert einen getrennten IPC-Aufruf; `inferenz.js` setzt `store: false`.

Umfang: Strukturprüfung der genannten Dateien, `src/main.js` nur am Aufruf von `registerIpc`. Kein Browserstart, keine Anmeldung, keine Tutor-Anfrage und keine allgemeine Lizenzprüfung.
