/* Aufbau nach LF9-Lernzielkontrolle: Abgabe sperrt den Versuch, Zurücksetzen nur mit dem Passwort der Lernzielkontrolle.
 * Hier steht nur der SHA-256-Hash. Abweichung zum LF9-Muster: Antworten werden über Frage-ID und Options-ID
 * gespeichert, nicht über Position oder Buchstabe. Die Fragen sind von den Lektionsübungen getrennt formuliert. */
(function (g) {
  "use strict";
  var KEY = "it-ausbildung.lf10b-kontrolle.v1";
  var HASH = "15fb2a9581621437953d399ad3e4eb44e51c9df2d10c19b9754dba7d432fcd84";
  function f(id, quelle, text, richtig, hinweis, optionen) {
    return Object.freeze({ id: id, quelle: quelle, text: text, richtig: richtig, hinweis: hinweis,
      optionen: Object.freeze(optionen.map(function (o) { return Object.freeze({ id: o[0], text: o[1] }); })) });
  }
  var FRAGEN = Object.freeze([
    f("k1", "lf10b-dienst", "Ein Dienst mit Startart manuell ist gestoppt. Wie bewertet die Prüfregel ihn?", "unauffaellig",
      "Auffällig ist nur ein Dienst, der automatisch starten soll und nicht läuft.",
      [["unauffaellig", "Unauffällig, weil ein manueller Dienst bis zum Bedarf gestoppt sein darf."], ["auffaellig", "Auffällig, weil jeder gestoppte Dienst gemeldet werden muss."], ["fehler", "Als Fehler, weil die Startart manuell auf einem Server unzulässig ist."]]),
    f("k2", "lf10b-dienst", "Was unterscheidet einen Prüfschritt von einer Reparatur?", "meldet",
      "Ein Prüfschritt liest und meldet. Eine Änderung braucht einen eigenen, bewussten Schritt.",
      [["schneller", "Ein Prüfschritt ist schneller, weil er mehrere Dienste auf einmal neu startet."], ["meldet", "Ein Prüfschritt liest Zustände und meldet Befunde, ohne etwas zu verändern."], ["rechte", "Ein Prüfschritt läuft ohne Berechtigung und darf deshalb mehr als eine Person."]]),
    f("k3", "lf10b-dienst", "Ein Dienst ist deaktiviert und gestoppt. Was ist daraus abzuleiten?", "gewollt",
      "Deaktiviert bedeutet, dass der Dienst absichtlich nicht laufen soll.",
      [["starten", "Er muss sofort gestartet werden, weil er nicht läuft."], ["loeschen", "Er ist defekt und muss vom Server entfernt werden."], ["gewollt", "Der Zustand entspricht der Vorgabe, eine Meldung ist nicht nötig."]]),
    f("k4", "lf10b-anforderung", "Welcher Dienst gehört zur Anforderung „Rechner sind im Lager über einen Namen erreichbar“?", "dns",
      "Namen in Adressen auflösen ist die Aufgabe der Namensauflösung.",
      [["dns", "DNS, die Namensauflösung."], ["dhcp", "DHCP, die automatische Adressvergabe."], ["datei", "Der Dateidienst mit seinen Freigaben."]]),
    f("k5", "lf10b-anforderung", "Was ist eine funktionale Anforderung?", "funktion",
      "Funktional heißt: Was soll das System tun?",
      [["zeit", "Der Server antwortet in der Hauptlast innerhalb von zwei Sekunden."], ["funktion", "Das Lager kann Inventarlisten im Browser anzeigen und ändern."], ["betrieb", "Der Server läuft an Werktagen von 6 bis 20 Uhr ohne Unterbrechung."]]),
    f("k6", "lf10b-anforderung", "Wie behandelt Samira einen Wunsch, den die Leitung noch nicht bestätigt hat?", "offen",
      "Unbestätigte Wünsche werden sichtbar festgehalten, aber nicht umgesetzt.",
      [["umsetzen", "Sie setzt ihn um, weil Nutzerwünsche Vorrang haben."], ["vergessen", "Sie verwirft ihn ohne Notiz, damit die Planung übersichtlich bleibt."], ["offen", "Sie führt ihn als offene Frage, bis eine Entscheidung vorliegt."]]),
    f("k7", "lf10b-rechte", "Die Freigabe erlaubt Lesen, das Dateisystem erlaubt Ändern. Was gilt beim Zugriff über das Netz?", "lesen",
      "Über eine Freigabe gilt die strengere der beiden Berechtigungen.",
      [["lesen", "Lesen."], ["aendern", "Ändern."], ["voll", "Vollzugriff."]]),
    f("k8", "lf10b-rechte", "Was beschreibt das Prinzip der minimalen Rechte?", "minimal",
      "Jede Person erhält genau die Rechte, die ihre Aufgabe erfordert.",
      [["alle", "Alle Personen erhalten gleiche Rechte, damit niemand benachteiligt ist."], ["minimal", "Jede Person erhält nur die Rechte, die ihre Aufgabe erfordert."], ["spaeter", "Rechte werden großzügig vergeben und später bei Bedarf eingeschränkt."]]),
    f("k9", "lf10b-rechte", "Warum werden Rechte an Gruppen statt an einzelne Personen vergeben?", "pflege",
      "Bei einem Aufgabenwechsel ändert sich die Mitgliedschaft, nicht jede einzelne Berechtigung.",
      [["schneller", "Weil Zugriffe über Gruppen im Netz schneller ausgeführt werden."], ["pflicht", "Weil ein Dateisystem einzelne Personen gar nicht berechtigen kann."], ["pflege", "Weil Rechte so nachvollziehbar bleiben und Wechsel nur die Mitgliedschaft ändern."]]),
    f("k10", "lf10b-skript", "Welcher Baustein entscheidet, ob eine Zeile übersprungen wird?", "bedingung",
      "Eine Bedingung prüft einen Zustand und wählt einen von zwei Wegen.",
      [["bedingung", "Die Bedingung."], ["schleife", "Die Schleife."], ["kommentar", "Der Kommentar."]]),
    f("k11", "lf10b-skript", "Ein Skript läuft zweimal mit derselben Liste. Woran erkennt man ein gutes Skript?", "gleich",
      "Ein wiederholbares Skript führt beim zweiten Lauf zum selben Ergebnis, ohne Doppelungen.",
      [["doppelt", "Es legt beim zweiten Lauf jedes Konto ein zweites Mal an."], ["gleich", "Das Ergebnis ist nach dem zweiten Lauf dasselbe wie nach dem ersten."], ["abbruch", "Es bricht beim zweiten Lauf ohne Meldung ab."]]),
    f("k12", "lf10b-skript", "Wozu dient das Protokoll eines Skriptlaufs?", "nachweis",
      "Das Protokoll belegt, was geschehen ist und was übersprungen wurde.",
      [["tempo", "Es beschleunigt den nächsten Lauf."], ["schutz", "Es ersetzt die Prüfung der Berechtigungen."], ["nachweis", "Es zeigt nachvollziehbar, welche Zeilen bearbeitet oder übersprungen wurden."]]),
    f("k13", "lf10b-ueberwachung", "Die Prozessorlast liegt bei 72 %. Warnung gilt ab 80 %, kritisch ab 95 %. Welche Stufe gilt?", "ok",
      "Erst ab dem ersten Schwellwert entsteht eine Meldung.",
      [["ok", "Keine Meldung."], ["warnung", "Warnung."], ["kritisch", "Kritisch."]]),
    f("k14", "lf10b-ueberwachung", "Wozu dienen zwei Schwellwerte statt einem?", "vorlauf",
      "Die Warnstufe verschafft Zeit, bevor es kritisch wird.",
      [["vorlauf", "Die Warnstufe meldet früh, sodass vor dem kritischen Zustand reagiert werden kann."], ["doppelt", "Jede Meldung wird so zweimal verschickt und geht nicht verloren."], ["pflicht", "Ein Überwachungsprogramm akzeptiert technisch keinen einzelnen Schwellwert."]]),
    f("k15", "lf10b-ueberwachung", "Was gehört zu einem verwertbaren Befund aus dem Ereignisprotokoll?", "angaben",
      "Zeit, Quelle, Ebene und Wortlaut machen einen Eintrag nachvollziehbar.",
      [["vermutung", "Eine Vermutung zur Ursache, ohne den Eintrag selbst."], ["angaben", "Zeitpunkt, Quelle, Ebene und Wortlaut des Eintrags."], ["loeschen", "Der Hinweis, dass das Protokoll danach geleert wurde."]]),
    f("k16", "lf10b-sicherung", "Was enthält eine differenzielle Sicherung?", "seitvoll",
      "Differenziell bezieht sich immer auf die letzte Vollsicherung.",
      [["seitvoll", "Alle Änderungen seit der letzten Vollsicherung."], ["seitletzt", "Nur die Änderungen seit der letzten Sicherung jeder Art."], ["alles", "Immer den vollständigen Datenbestand."]]),
    f("k17", "lf10b-sicherung", "Warum schützt eine zweite Festplatte im selben Server nicht ausreichend?", "ort",
      "Brand, Diebstahl oder Schadsoftware können Original und Kopie zugleich treffen.",
      [["tempo", "Weil sie zu langsam für eine Sicherung ist."], ["ort", "Weil ein Ereignis am selben Ort Original und Kopie gleichzeitig zerstören kann."], ["format", "Weil Festplatten grundsätzlich keine Sicherungsdateien speichern können."]]),
    f("k18", "lf10b-sicherung", "Wie belegt Samira, dass die Sicherung brauchbar ist?", "probe",
      "Erst eine gelungene, dokumentierte Probewiederherstellung belegt die Sicherung.",
      [["meldung", "Durch die Erfolgsmeldung des Sicherungsprogramms."], ["groesse", "Durch die Größe der Sicherungsdatei."], ["probe", "Durch eine dokumentierte Probewiederherstellung."]]),
    f("k19", "lf10b-verzeichnis", "Wozu dienen Organisationseinheiten in einem Verzeichnisdienst?", "struktur",
      "Organisationseinheiten bilden die Firmenstruktur ab und tragen Richtlinien. Rechte an Ordnern hängen an Gruppen.",
      [["struktur", "Sie ordnen Konten und Rechner nach der Firmenstruktur und sind Ziel für Richtlinien."], ["rechte", "Sie ersetzen Gruppen bei der Vergabe von Ordnerrechten."], ["netz", "Sie trennen das Netz physisch in einzelne Abschnitte."]]),
    f("k20", "lf10b-verzeichnis", "Welcher Dienst muss funktionieren, damit Arbeitsplätze den Verzeichnisserver finden?", "dns",
      "Der Verzeichnisserver wird über die interne Namensauflösung gefunden.",
      [["dns", "Die interne Namensauflösung."], ["druck", "Der Druckdienst."], ["web", "Ein Webserver."]]),
    f("k21", "lf10b-verzeichnis", "Welcher Vorteil ergibt sich aus der zentralen Anmeldung?", "einmal",
      "Ein zentrales Konto wird an einer Stelle angelegt, geändert und gesperrt.",
      [["kennwort", "Kennwörter werden überflüssig."], ["einmal", "Ein Konto gilt an allen angeschlossenen Rechnern und lässt sich an einer Stelle sperren."], ["offline", "Rechner brauchen nie wieder eine Netzverbindung."]]),
    f("k22", "lf10b-fernwartung", "Wo bleibt der private Schlüssel für die Fernadministration?", "geraet",
      "Der private Schlüssel wird nie weitergegeben.",
      [["server", "Auf dem verwalteten Server."], ["team", "Im Teamordner, damit Vertretungen ihn nutzen können."], ["geraet", "Auf dem Arbeitsgerät der Administratorin, geschützt durch eine Passphrase."]]),
    f("k23", "lf10b-fernwartung", "Warum ist Telnet für die Verwaltung ungeeignet?", "klartext",
      "Unverschlüsselte Anmeldedaten lassen sich unterwegs mitlesen.",
      [["klartext", "Es überträgt Anmeldedaten und Befehle unverschlüsselt."], ["langsam", "Es ist für Befehle zu langsam."], ["grafik", "Es zeigt keine grafische Oberfläche."]]),
    f("k24", "lf10b-fernwartung", "Was gehört zum Ende einer Fernwartungssitzung?", "abmelden",
      "Eine offene Sitzung ist ein offener Zugang. Änderungen müssen nachvollziehbar sein.",
      [["offen", "Die Sitzung für die nächste Wartung offen lassen."], ["abmelden", "Abmelden und Zeit, Konto und Änderung im Ticket festhalten."], ["notiz", "Das Kennwort im Ticket notieren, damit die Vertretung weiterarbeiten kann."]]),
    f("k25", "lf10b-haertung", "Warum wird ein nicht benötigter Dienst abgeschaltet, obwohl er niemanden stört?", "angriff",
      "Härten bedeutet, die Angriffsfläche zu verkleinern.",
      [["strom", "Weil er spürbar Strom verbraucht."], ["angriff", "Weil jeder laufende Dienst eine mögliche Angriffsstelle ist."], ["lizenz", "Weil jeder laufende Dienst eine eigene Lizenz braucht."]]),
    f("k26", "lf10b-haertung", "Ein Wartungskonto des Herstellers hat noch sein Standardkennwort. Was ist richtig?", "deaktivieren",
      "Standardkennwörter sind öffentlich bekannt.",
      [["deaktivieren", "Das Konto deaktivieren oder das Kennwort sofort ersetzen."], ["lassen", "Es so lassen, damit der Hersteller helfen kann."], ["notieren", "Das Kennwort für alle sichtbar am Server notieren."]]),
    f("k27", "lf10b-haertung", "Wozu wird ein Update zuerst auf einem Testsystem eingespielt?", "vertraeglich",
      "Ein Update kann selbst Fehler in einer Anwendung auslösen.",
      [["vertraeglich", "Um Unverträglichkeiten zu erkennen, bevor der Produktivserver betroffen ist."], ["pflicht", "Weil ein Update sonst nicht installiert werden kann."], ["lizenz", "Damit das Update auf zwei Systemen lizenziert ist."]]),
    f("k28", "lf10b-virtualisierung", "Was kennzeichnet einen Typ-2-Hypervisor?", "aufbs",
      "Typ 1 läuft direkt auf der Hardware, Typ 2 nicht.",
      [["aufbs", "Er läuft als Programm auf einem vorhandenen Betriebssystem."], ["hardware", "Er läuft direkt auf der Hardware ohne Betriebssystem."], ["kein", "Er braucht weder Hardware noch Betriebssystem."]]),
    f("k29", "lf10b-virtualisierung", "Ein Host hat 32 GB, 4 GB sind Reserve. Drei VMs haben je 8 GB. Wie viel bleibt frei?", "vier",
      "Verfügbar ist Host minus Reserve. Davon wird die Summe der Zuweisungen abgezogen.",
      [["acht", "8 GB."], ["vier", "4 GB."], ["null", "0 GB."]]),
    f("k30", "lf10b-virtualisierung", "Worin unterscheiden sich Container von virtuellen Maschinen?", "kern",
      "Eine VM bringt ein eigenes Betriebssystem mit.",
      [["kern", "Container teilen sich den Kern des Host-Betriebssystems, VMs haben ein eigenes Betriebssystem."], ["gleich", "Es gibt keinen Unterschied, beide Begriffe meinen dasselbe."], ["hardware", "Container brauchen eigene Hardware, VMs nicht."]]),
    f("k31", "lf10b-shell", "Das gelesene Skript endet mit exit 0, nachdem Liste und Bericht geprüft wurden. Was ist für dieses Skript vereinbart?", "erfolg",
      "0 ist hier der vereinbarte Erfolg dieses Skripts, nicht der Beweis für jeden beliebigen Befehl. Ein anderer Wert kann ein Fehler sein oder, je nach Befehl, ein negativer Test.",
      [["fehler", "Es ist immer ein Fehler, denn 0 zählt nicht."], ["erfolg", "Liste vorhanden und Bericht geschrieben. Ein Status ungleich null ist hier kein Erfolg."], ["leer", "Das Skript hat keine Zeile ausgeführt."]]),
    f("k32", "lf10b-shell", "Was geschieht bei echo \"Start\" > bericht.txt mit einem vorhandenen Bericht?", "ueberschreibt",
      "Ein einfaches > ersetzt den Inhalt, ein doppeltes hängt an.",
      [["ueberschreibt", "Der alte Inhalt wird durch die neue Zeile ersetzt."], ["haengt", "Die neue Zeile wird am Ende angehängt."], ["fragt", "Die Shell fragt nach, ob der Bericht ersetzt werden soll."]]),
    f("k33", "lf10b-shell", "Wie wird in einem Shellskript der Wert der Variablen NAME eingesetzt?", "dollar",
      "Gesetzt wird ohne Zeichen davor, gelesen mit einem Dollarzeichen.",
      [["dollar", "Mit \"$NAME\"."], ["prozent", "Mit %NAME%."], ["klammer", "Mit [NAME]."]])
  ]);
  function gueltig(q, wert) { return q.optionen.some(function (o) { return o.id === wert; }); }
  function normalize(raw) {
    var s = { answers: {}, finish: false };
    if (!raw || typeof raw !== "object") return s;
    var a = raw.answers && typeof raw.answers === "object" ? raw.answers : {};
    FRAGEN.forEach(function (q) { if (gueltig(q, a[q.id])) s.answers[q.id] = a[q.id]; });
    s.finish = raw.finish === true; return s;
  }
  function evaluate(answers) {
    answers = answers || {};
    var correct = 0, empty = 0;
    FRAGEN.forEach(function (q) { if (!gueltig(q, answers[q.id])) empty++; else if (answers[q.id] === q.richtig) correct++; });
    return { correct: correct, empty: empty, wrong: FRAGEN.length - correct - empty, allCorrect: correct === FRAGEN.length };
  }
  function bestanden(raw) { var s = normalize(raw); return s.finish && evaluate(s.answers).allCorrect; }
  function mischen(n, rnd) {
    var order = [], i, j, t, r = rnd || (typeof g.LF10B_ZUFALL === "function" ? g.LF10B_ZUFALL : Math.random);
    for (i = 0; i < n; i++) order.push(i);
    for (i = n - 1; i > 0; i--) { j = Math.min(i, Math.floor(r() * (i + 1))); t = order[i]; order[i] = order[j]; order[j] = t; }
    return order;
  }
  var api = { mischen: mischen, ID: "lf10b-kontrolle", KEY: KEY, FRAGEN: FRAGEN, evaluate: evaluate, normalize: normalize, bestanden: bestanden };
  g.LF10B_KONTROLLE = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document) return;
  var d = g.document, state = normalize(), ANZAHL = FRAGEN.length;
  var anordnung = FRAGEN.map(function (q) { return mischen(q.optionen.length); });
  function $(id) { return d.getElementById(id); }
  function notify() { if (g.LERNFORTSCHRITT && g.LERNFORTSCHRITT.benachrichtigen) g.LERNFORTSCHRITT.benachrichtigen(); }
  function save() {
    try { g.localStorage.setItem(KEY, JSON.stringify(state)); $("speicher-hinweis").textContent = ""; }
    catch (e) { $("speicher-hinweis").textContent = "Der Stand kann nicht gespeichert werden. Der Versuch bleibt nur für diesen Besuch erhalten."; }
    notify();
  }
  function load() {
    try { state = normalize(JSON.parse(g.localStorage.getItem(KEY) || "null")); }
    catch (e) { $("speicher-hinweis").textContent = "Der gespeicherte Stand ließ sich nicht lesen. Die Kontrolle beginnt ohne diesen Stand."; }
  }
  function render() {
    var host = $("lernziel-fragen"); host.textContent = "";
    FRAGEN.forEach(function (q, index) {
      var field = d.createElement("fieldset"), legend = d.createElement("legend"); field.className = "frage";
      legend.textContent = (index + 1) + ". " + q.text; field.appendChild(legend);
      anordnung[index].forEach(function (pos) {
        var option = q.optionen[pos];
        var label = d.createElement("label"), input = d.createElement("input");
        label.className = "quiz-option"; input.type = "radio"; input.name = q.id; input.value = option.id; input.id = q.id + "-" + option.id;
        label.setAttribute("for", input.id); input.checked = state.answers[q.id] === option.id; input.disabled = state.finish;
        input.addEventListener("change", function () { if (!state.finish && input.checked) { state.answers[q.id] = input.value; save(); statusText(); } });
        label.appendChild(input); label.appendChild(d.createTextNode(" " + option.text)); field.appendChild(label);
      });
      if (state.finish) { var feedback = d.createElement("p"); feedback.textContent = (state.answers[q.id] === q.richtig ? "Richtig. " : "Nicht richtig. ") + q.hinweis; field.appendChild(feedback); }
      host.appendChild(field);
    });
    $("lernziel-abgeben").hidden = state.finish; statusText();
  }
  function statusText() {
    var ev = evaluate(state.answers);
    $("lernziel-status").textContent = !state.finish
      ? (ev.empty ? "Noch " + ev.empty + " von " + ANZAHL + " Antworten offen." : "Alle " + ANZAHL + " Antworten sind gewählt. Noch nicht abgegeben.")
      : (ev.allCorrect ? "Bestanden. Alle " + ANZAHL + " Antworten sind richtig. Die Kontrolle bleibt gesperrt, bis sie mit dem Passwort zurückgesetzt wird."
        : ev.correct + " von " + ANZAHL + " richtig. Die Kontrolle ist nicht bestanden und bleibt gesperrt. Ein neuer Versuch braucht das Passwort.");
  }
  $("lernziel-form").addEventListener("submit", function (event) {
    event.preventDefault(); if (state.finish) return;
    var missing = FRAGEN.map(function (q, index) { return state.answers[q.id] ? null : index + 1; }).filter(Boolean);
    if (missing.length) { $("lernziel-status").textContent = "Noch offen: Frage " + missing.join(", ") + "."; $("lernziel-status").focus(); return; }
    state.finish = true; save(); render(); $("lernziel-status").focus();
  });
  function passwortPasst(wort) {
    if (!g.crypto || !g.crypto.subtle || typeof wort !== "string" || wort.length === 0) return Promise.resolve(false);
    return g.crypto.subtle.digest("SHA-256", new TextEncoder().encode(wort)).then(function (digest) {
      var hex = Array.from(new Uint8Array(digest)).map(function (byte) { return byte.toString(16).padStart(2, "0"); }).join("");
      return hex === HASH;
    });
  }
  var dialog = $("reset-dialog"), eingabe = $("reset-passwort"), resetHinweis = $("reset-hinweis"), beschaeftigt = false;
  $("lernziel-reset").addEventListener("click", function () {
    if (resetHinweis) resetHinweis.textContent = "";
    if (eingabe) eingabe.value = "";
    try { if (dialog && typeof dialog.showModal === "function") dialog.showModal(); }
    catch (e) { /* Sandbox ohne allow-modals. */ }
    if (dialog && !dialog.open && typeof dialog.show === "function") dialog.show();
    if (eingabe) eingabe.focus();
  });
  $("reset-abbrechen").addEventListener("click", function () { dialog.close(); });
  $("reset-form").addEventListener("submit", function (event) {
    event.preventDefault();
    if (beschaeftigt) return;
    var wort = eingabe ? eingabe.value : "";
    beschaeftigt = true;
    passwortPasst(wort).then(function (ok) {
      beschaeftigt = false;
      if (eingabe) eingabe.value = "";
      if (!ok) {
        if (resetHinweis) resetHinweis.textContent = wort.length === 0 ? "Kein Passwort eingegeben. Der Stand bleibt erhalten." : "Passwort nicht richtig. Der Stand bleibt erhalten.";
        if (eingabe) eingabe.focus();
        return;
      }
      state = normalize(); save(); render(); dialog.close(); $("lernziel-status").focus();
    }).catch(function () {
      beschaeftigt = false;
      if (resetHinweis) resetHinweis.textContent = "Prüfung nicht möglich. Der Stand bleibt erhalten.";
    });
  });
  g.addEventListener("pageshow", function (event) { if (event.persisted) { load(); render(); } });
  load(); render();
})(typeof window !== "undefined" ? window : globalThis);
