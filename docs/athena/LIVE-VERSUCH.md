# ATHENA – kontrollierter Live-Versuch

27.12.2026. Kein Push, keine Installation, keine Produktfreigabe. Die Crew startet keine Anmeldung.

## Was gebaut ist

Die Produktgrenze bleibt geschlossen. `eligibility.verbindungStarten` und `registrierung.liveStarten` geben weiterhin `nicht-zulaessig` zurück, auch wenn die Entwicklungsflagge gesetzt ist.

Die Anmeldung ist nur erreichbar, wenn die Academy entpackt läuft und `ACADEMY_ATHENA_LIVE=1` gesetzt ist. Ohne diese beiden Bedingungen gibt es keinen Button und keinen Netzaufruf.

Vor dem ersten echten Aufruf muss der Datenschutzhinweis in der Oberfläche bestätigt werden. Der Text steht in `src/core/athena/datenschutz.js` und nennt die tatsächlich verarbeiteten Felder.

Der Transport spricht nur `https://auth.openai.com` und `https://api.openai.com` auf den dokumentierten Pfaden an. Umleitungen werden nicht verfolgt. ID-Token werden gegen `https://auth.openai.com/.well-known/jwks.json` geprüft. Token liegen verschlüsselt im Benutzerprofil unter `DesoWorks Academy\athena-dev-live`. Abmeldung löscht die Token und behält die Zuordnung. Entfernen löscht den Datensatz.

Eine Ablehnung, eine fehlende Berechtigung und eine vorübergehende Nichtverfügbarkeit werden eingeordnet. Es gibt keine Wiederholungsschleife und kein `force_reconsent`.

## Was der Commander auslöst

Im Worktree `Academy-harmony-geruest`:

```bat
set ACADEMY_ATHENA_LIVE=1
npm start
```

Dann den Hinweis lesen, bestätigen und Continue with ChatGPT selbst auslösen. Ein Plus- oder Pro-Konto ist die dokumentierte Nutzervoraussetzung. Nach der Anmeldung ist die minimale Tutor-Anfrage vorbereitet und wird erst mit dem zweiten Button gesendet.

Die installierte DEV.16 auf dem OptiPlex bleibt unangetastet.
