# POLARIS – Unabhängige QA-Nachprüfung Q1–Q3

**Datum:** 21.12.2026 · **Prüfung:** GLaDOS · **Worktree:** `D:\Desoworks\Workspace\Academy-nav-b`  
**Branch:** `feature/academy-nav-b` · **HEAD:** `46c6209af9fcd19d2025ee0aa1d3222df7f70272` · **Prüfgegenstand:** uncommitteter Arbeitsbaum, nicht der reine Commit und nicht die installierte Academy.

**Release-Gate: NICHT BESTANDEN.** Der OptiPlex-LabStudent-Test des Updatepfads fehlt. Diese lokale Nachprüfung ersetzt ihn nicht.

| Befund | Urteil | Unabhängiger Nachweis |
|---|---|---|
| Q1 – Feldzähler und Erledigt-Haken | **EINGESCHRÄNKT** | Sichtbare Zustände im Browser synchron, einschließlich echter Rückkehr aus dem Seiten-Cache. Der zugängliche Name der Lernfeld-Zeile meldet dagegen weiter den alten Zähler. |
| Q2 – Altdaten vs. neue DORA-Lösung | **BESTANDEN (Einzelbefund)** | Altwerte werden nicht akzeptiert. Neue IDs stimmen in Lektion und Fortschrittsprüfung überein; q1, q2, Fortschritts-ID und Speicherschlüssel bleiben gleich. |
| Q3 – Fokus nach Back-to-Top | **BESTANDEN (Einzelbefund)** | Beide Zielvarianten per Browserklick geprüft, keine HTML-Diffs im Arbeitsbaum. |

## Q1 – Feldzähler, Haken und zugänglicher Name synchron

**Aktuelles Urteil: BESTANDEN (Einzelbefund).** GLaDOS-Nachprüfung vom 21.12.2026 am uncommitteten Arbeitsbaum auf HEAD `46c6209`. Die Übersichtstabelle und die allgemeinen Prüfprotokolle geben für Q1 den historischen Erstlauf wieder: Damals blieb der zugängliche Name nach dem Abschluss und nach der Rückkehr aus dem Seiten-Cache auf `0 abgeschlossen`, obwohl sichtbar `1 abgeschlossen` stand. Dieser Widerspruch trat nach Jarvis’ Nachzug nicht mehr auf.

**Codebezug:** `startseite.js:123–144` aktualisiert nach dem sichtbaren Zähler auch `summary.dataset.baseLabel` und `aria-label` mit dem aktuellen Öffnen-/Schließen-Zusatz. Beide Ereignispfade (`lernfortschritt-geaendert` und `pageshow` mit `persisted=true`) nutzen dieselbe Funktion. Der von Rick gemeldete Quellmustertest (4/4, Exit 0) ist kein Laufzeitnachweis.

**Unabhängiger Laufzeitnachweis:** Headless Chrome `159.0.8154.108`, lokaler HTTP-Server, frisches isoliertes Profil. Auf `lernfelder.html#feld-lf3` den Chromium-Accessibility-Tree für `#feld-lf3 > summary` direkt per CDP (`Accessibility.getPartialAXTree`) abgefragt. Chrome meldete in allen vier Zuständen die Rolle `DisclosureTriangle`, aufgeklappt. Der Abschlussprädikator blieb unverändert. Kein künstlich ausgelöstes Fortschritts- oder `pageshow`-Ereignis.

| Prüfschritt | Sichtbarer Feldzähler | DHCP-Haken | Zugänglicher Name (Ende) |
|---|---|---|---|
| Frische Übersicht | `0 abgeschlossen` | fehlt | `0 abgeschlossen – schließen` |
| Gültigen DHCP-Abschluss im selben Dokument über `localStorage` speichern | `1 abgeschlossen` | sichtbar | `1 abgeschlossen – schließen` |
| DHCP-Speicherschlüssel wieder löschen, ohne Reload | `0 abgeschlossen` | fehlt | `0 abgeschlossen – schließen` |
| DHCP-Lektion über die Bedienelemente abschließen, über die Browserhistorie zurückkehren | `1 abgeschlossen` | sichtbar | `1 abgeschlossen – schließen` |

**Ergebnis:** 4/4 Zustände bestanden, Exit 0 (`node "%TEMP%\polaris-q1-1ed03798.cjs"` aus dem Worktree). Bei der Rückkehr meldete der Browser `pageshow.persisted === true` und `isTrusted === true`; der Dokumentmarker war unverändert. Damit ist die echte Wiederherstellung aus dem Back/Forward Cache belegt, nicht nur das Verhalten nach einem Neuladen. Kein separater Screenreader und kein gepackter Academy-Host geprüft. Das Release-Gate bleibt **NICHT BESTANDEN**.

## Q2 – Alte DHCP-Antworten gelten nicht als neue Lösung

**Codeprüfung:** `lf3-dhcp.js:4–37` bewertet q3 ausschließlich mit `dora` (Discover → Offer → Request → Acknowledgment) und q4 mit `ack` (Bestätigung durch den Server). Die alten IDs `vier` und `grenze` sind keine Optionen mehr und werden als unbeantwortet bewertet; die Wiederherstellung markiert nur noch vorhandene Optionen (`lf3-dhcp.js:111–113`). `fortschritt.js:35, 238–240` nutzt dieselben Antwort-IDs und verlangt zusätzlich `checked` und `finish`. Gegen `HEAD` unverändert: `q1=automatisch`, `q2=adresse`, Fortschritts-ID `lf3-dhcp` und Speicherschlüssel `it-ausbildung.lf3-dhcp.v1`.

**Browsertest:** Altdatensatz mit `finish=true`, `checked=true`, q1/q2 korrekt und q3=`vier`, q4=`grenze` im isolierten Profil hinterlegt. In der DHCP-Übung blieben q1/q2 ausgewählt, q3/q4 unbesetzt; die Auswertung zeigte `Teilweise richtig` und `60 %`, kein zentraler Abschluss. Nach Wahl von `dora` und `ack` und erneutem Prüfen: `Alle Antworten richtig`, `100 %`, zentraler Abschluss `true`. Die 60 % des Altdatensatzes sind Teilfortschritt und kein Abschluss.

## Q3 – Back-to-Top fokussiert den Seiteninhalt

**Codeprüfung:** `navigation.js:333–362` implementiert die Aktion zentral. Der Klick scrollt nach oben und fokussiert zuerst `#hauptinhalt`, dann `main#main[tabindex]`, zuletzt `main[tabindex='-1']`, jeweils mit `preventScroll: true`. Die bestehenden Zielknoten sind in `lernfelder.html:22` und `module/lf3-dhcp.html:50` vorhanden. `git diff HEAD --name-only -- "*.html"` war leer; auch der Status für die HTML-Pfade zeigte keine HTML-Änderungen.

**Browsertest:** Mit simulierter reduzierter Bewegung auf beiden Seiten so weit nach unten gescrollt, dass die Einblendschwelle überschritten war, und die sichtbare Schaltfläche per Mausereignis betätigt. Ergebnis: Auf `lernfelder.html` war `document.activeElement` `main#hauptinhalt`, in der DHCP-Lektion `main#main`; beide Male `window.scrollY === 0`. Der dritte, allgemeine Fallback sowie der animierte Scrollpfad wurden nur im Code geprüft.

## Selbst ausgeführte Prüfungen und Grenzen

| Prüfung | Ergebnis |
|---|---|
| `node --test tests/polaris-qa-q1-q3.test.js` | **3/3**, 0 Fehler, Exit 0. Die Tests prüfen Quellmuster, nicht den sichtbaren Zähler oder den Accessibility-Tree zur Laufzeit. |
| `node --test tests/polaris-stabilisierung.test.js` | **7/7**, 0 Fehler, Exit 0. Darunter der DHCP-Abschluss mit Alt-, Neu- und Mischdaten sowie fehlendem `checked` bzw. `finish`. |
| Headless Chrome 159, lokaler HTTP-Server, separates temporäres Profil | Browser-Assertions für DOM, Fokus, DHCP und Seiten-Cache erfolgreich. Keine unbehandelten JavaScript-Ausnahmen oder HTTP-Fehlerantworten erfasst. Der veraltete zugängliche Name wurde separat im Accessibility-Tree nachgewiesen. |
| `node --test` mit den beiden Projekt-Testdateien und dem temporären Browserprüfskript `polaris-qa-6949b90b.cjs` | **11/11**, 0 Fehler, Exit 0. Der kombinierte Lauf bestätigte auch den unverändert falschen zugänglichen Namen bei Q1. |
| `git diff --check HEAD -- modules/it-systemintegration/web/js tests/polaris-stabilisierung.test.js` | Exit 0. |

Nur dieser Bericht wurde im Projekt angelegt. Kein Produktcode oder Lektions-HTML geändert; kein Commit, Push, Packaging, OptiPlex-Test oder Release. OSI war nicht Teil der Prüfung. Der lokale Testserver wurde beendet. Die Prüfungen liefen nicht im gepackten Academy-Host; die DEV-Freigabe bleibt gesperrt.
