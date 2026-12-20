# Operation DATAPACKET – Phase III-C: gezielte Nachprüfung

**Urteil: bestanden.** Beide Befunde aus [PHASE-III-C-QA.md](PHASE-III-C-QA.md) sind behoben. Keine Abnahme, keine Freigabe.

**Prüfstand:** 20.12.2026 · GLaDOS · Worktree `D:\Desoworks\Workspace\Academy-nav-b` · Branch `feature/academy-nav-b` · Basis `47a7e28` mit uncommitteten Änderungen. Geprüft wurde ausschließlich der Reiter **Netzmaske** in der [laufenden Vorschau](http://127.0.0.1:4183/module/ipv4-rechner.html?v=2). HTML und Rechner-JavaScript wurden mit HTTP 200 ausgeliefert und waren bytegleich zum Worktree.

## III-C-01 – Limited Broadcast: bestanden

- **`255.255.255.255/24`:** Die Ergebniszeile heißt **Blockende**, nicht **Broadcastadresse**. Sichtbarer Wert: „255.255.255.255 (Limited Broadcast, keine gerichtete Broadcastadresse)“.
- **`255.255.255.255/31`:** Die Zeile **Blockende** zeigt „255.255.255.255 ist Limited Broadcast und kein Endpunkt nach RFC 3021“. Unter **Nutzbare Adressen** steht „nicht zwei Endpunkte: 255.255.255.255 ist Limited Broadcast“. Der Rechenweg lautet: „Rechenweg: Blockgröße 2^1 = 2. 255.255.255.255 ist Limited Broadcast und kein Endpunkt. Nutzbar bleiben nicht zwei Endpunkte.“ **Gesamtadressen: 2** bezeichnet die Blockgröße; keine der geprüften Angaben bezeichnet beide Adressen als nutzbare Endpunkte.

## III-C-02 – Fehlermarkierung beim Ändern des anderen Felds: bestanden

Jeweils das Beispiel `192.168.1.20/24` geladen, ein Feld ungültig gemacht und danach nur das andere Feld geändert. In beiden Richtungen blieben der ungültige Rohtext, die sichtbare Fehlermeldung und `aria-invalid="true"` am betroffenen Feld vor und nach der Änderung erhalten. Das gültige Feld war nicht als ungültig markiert.

| Eingabe und Änderung | Sichtbarer Hinweis nach der Änderung | Tatsächlich berechnet |
|---|---|---|
| `192.168.001.20`; nur Präfix auf `/25` ändern | „IPv4-Adresse: Oktett 3 beginnt mit einer Null („001“).“ Der Hinweis endet mit „Gerechnet wird mit dem zuletzt gültigen Stand 192.168.1.20/25, nicht mit dem ungültigen Text im Feld.“ | `192.168.1.20/25`, Maske `255.255.255.128`, Netzadresse `192.168.1.0` |
| `/033`; nur Adresse auf `192.168.1.70` ändern | „Das Präfix beginnt mit einer Null („/033“). Schreibe 8 statt 08. Gerechnet wird mit dem zuletzt gültigen Stand 192.168.1.70/24, nicht mit dem ungültigen Text im Feld.“ | `192.168.1.70/24`, Maske `255.255.255.0`, Netzadresse `192.168.1.0` |

**Nachweis:** Chrome Headless `159.0.8154.108` unter Windows, mit deaktiviertem Browsercache. Klicks und Texteingaben über Chrome DevTools Protocol; sichtbare Ausgaben und `aria-invalid` aus dem DOM gelesen. **Vier gezielte Browserprüfungen bestanden, null fehlgeschlagen.** Die übrigen Prüfungen aus dem Erstbericht wurden nicht wiederholt. Kein Anwendungscode geändert, kein Commit, Push oder Merge. Der Vorschauserver blieb in Betrieb.
