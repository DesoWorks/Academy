/* LF11b Lernzielkontrolle: 24 Fragen, getrennt von den Übungen der acht Lektionen.
 * Abgabe sperrt den Versuch. Zurücksetzen nur mit dem Passwort der Lernzielkontrolle. Hier steht nur der SHA-256-Hash.
 * Gespeichert wird je Frage-ID die feste Options-ID, nie die Beschriftung oder die angezeigte Position.
 * Kein Server, keine Fernverbindung. Alle Fälle sind erfunden. */
(function (g) {
  "use strict";
  var KEY = "it-ausbildung.lf11b-kontrolle.v1";
  var HASH = "15fb2a9581621437953d399ad3e4eb44e51c9df2d10c19b9754dba7d432fcd84";
  function f(id, quelle, text, richtig, optionen, hinweis) {
    return { id: id, quelle: quelle, text: text, richtig: richtig, optionen: optionen.map(function (o) { return { id: o[0], text: o[1] }; }), hinweis: hinweis };
  }
  var FRAGEN = [
    f("k01", "lf11b-stoerung", "Ein Dienst ist erreichbar, jede zweite Anfrage bricht aber ab. Welche Art von Störung liegt vor?", "beeintraechtigung", [
      ["ausfall", "Ein Ausfall, weil Anfragen abbrechen."],
      ["beeintraechtigung", "Eine Beeinträchtigung, weil der Dienst erreichbar, aber fehlerhaft ist."],
      ["keine", "Keine Störung, solange der Dienst erreichbar ist."]
    ], "Erreichbar heißt nicht störungsfrei. Abbrüche bei erreichbarem Dienst sind eine Beeinträchtigung."),
    f("k02", "lf11b-stoerung", "Welche Angabe gehört als Beobachtung in eine Störungsmeldung?", "messwert", [
      ["vermutung", "„Vermutlich ist die Datenbank kaputt.“"],
      ["messwert", "„Seit 08:30 Uhr liegt die Antwortzeit bei 9 Sekunden.“"],
      ["schuld", "„Das letzte Update war sicher schuld.“"]
    ], "Messwerte mit Uhrzeit sind Beobachtungen. Ursachen ohne Prüfung sind Vermutungen."),
    f("k03", "lf11b-stoerung", "Wenige Personen sind betroffen, aber Kundschaft wartet gerade. Welche Priorität ergibt die Lernregel?", "p2", [
      ["p1", "Priorität 1"],
      ["p2", "Priorität 2"],
      ["p3", "Priorität 3"]
    ], "Ein Merkmal ist hoch, eines nicht: Priorität 2."),
    f("k04", "lf11b-ueberwachung", "Die Antwortzeit liegt bei 5 Sekunden. Warnung ab 2 s, kritisch ab 5 s. Welcher Zustand gilt?", "kritisch", [
      ["ok", "In Ordnung"],
      ["warnung", "Warnung, weil 5 s die kritische Grenze erst erreichen, nicht überschreiten."],
      ["kritisch", "Kritisch, denn das Erreichen der Grenze zählt schon zur schlechteren Stufe."]
    ], "Nach der Lernregel zählt das Erreichen einer Grenze bereits zur schlechteren Stufe."),
    f("k05", "lf11b-ueberwachung", "Bei welcher Kennzahl ist ein niedriger Wert schlecht?", "speicher", [
      ["antwortzeit", "Antwortzeit"],
      ["fehlerrate", "Fehlerrate"],
      ["speicher", "Freier Speicherplatz"]
    ], "Bei freiem Speicher und Zertifikatslaufzeit ist wenig schlecht, bei Antwortzeit und Fehlerrate viel."),
    f("k06", "lf11b-ueberwachung", "Die Überwachung meldet täglich dutzende unwichtige Warnungen. Was ist die Gefahr?", "untergehen", [
      ["untergehen", "Wichtige Meldungen gehen in der Menge unter."],
      ["langsam", "Der Server wird durch die Meldungen langsamer."],
      ["keine", "Es gibt keine, mehr Meldungen sind immer besser."]
    ], "Eine Alarmflut verdeckt wichtige Meldungen. Grenzen werden begründet festgelegt."),
    f("k07", "lf11b-protokolle", "Die Uhr eines Servers geht vier Minuten nach. Was folgt für die Auswertung?", "reihenfolge", [
      ["reihenfolge", "Die Reihenfolge der Einträge kann verfälscht sein, muss es aber nicht."],
      ["nichts", "Nichts, Protokolle zeigen immer die richtige Zeit."],
      ["loeschen", "Die Einträge dieses Servers müssen gelöscht werden."]
    ], "Eine abweichende Uhr kann die Reihenfolge verfälschen. Ob sie es in einem konkreten Fall tut, zeigt erst der Vergleich."),
    f("k08", "lf11b-protokolle", "Welcher Bestandteil macht einen Protokolleintrag zeitlich auswertbar?", "zeitstempel", [
      ["schweregrad", "Der Schweregrad"],
      ["zeitstempel", "Der Zeitstempel"],
      ["laenge", "Die Länge des Meldungstexts"]
    ], "Der Zeitstempel ordnet den Eintrag ein. Schweregrad und Text beschreiben ihn."),
    f("k09", "lf11b-protokolle", "Ein Fehler tritt eine Minute nach einem Neustart eines anderen Dienstes auf. Wie wird das gemeldet?", "hinweis", [
      ["ursache", "Als festgestellte Ursache der Störung."],
      ["weglassen", "Gar nicht, weil es nur ein Zufall sein kann."],
      ["hinweis", "Als beobachteter zeitlicher Zusammenhang, gekennzeichnet als ungeprüft."]
    ], "Ein zeitlicher Zusammenhang ist ein Hinweis, aber kein Beweis."),
    f("k10", "lf11b-schutzziele", "Eine Bestellung wird beim Speichern unvollständig abgelegt. Welches Schutzziel ist berührt?", "integritaet", [
      ["vertraulichkeit", "Vertraulichkeit"],
      ["integritaet", "Integrität"],
      ["verfuegbarkeit", "Verfügbarkeit"]
    ], "Integrität verlangt vollständige und unverfälschte Daten."),
    f("k11", "lf11b-schutzziele", "Welche Aussage beschreibt eine Bedrohung?", "wasser", [
      ["wasser", "Ein Rohrbruch über dem Serverraum könnte die Technik beschädigen."],
      ["passwort", "Das Verwaltungskonto hat ein Passwort aus vier Ziffern."],
      ["tuer", "Die Tür zum Serverraum hat kein Schloss."]
    ], "Der Rohrbruch ist ein mögliches schädigendes Ereignis. Schwaches Passwort und fehlendes Schloss sind Schwachstellen."),
    f("k12", "lf11b-schutzziele", "Eine Mitarbeiterin löscht versehentlich einen Ordner. Wie lässt sich diese Bedrohung einordnen?", "intern", [
      ["extern", "Von außen und absichtlich"],
      ["intern", "Von innen, menschlich und versehentlich"],
      ["umgebung", "Durch die Umgebung verursacht"]
    ], "Bedrohungen werden nach Herkunft, Absicht und Art unterschieden."),
    f("k13", "lf11b-risiko", "Wahrscheinlichkeit 2, Schaden 2. Welche Stufe ergibt die Lernregel?", "mittel", [
      ["gering", "Gering"],
      ["mittel", "Mittel"],
      ["hoch", "Hoch"]
    ], "2 × 2 = 4. Die Stufen 3 bis 4 sind mittel."),
    f("k14", "lf11b-risiko", "Ein Betrieb schließt für einen Brandschaden eine Versicherung ab. Wie geht er mit dem Risiko um?", "uebertragen", [
      ["vermeiden", "Er vermeidet es."],
      ["uebertragen", "Er überträgt es."],
      ["tragen", "Er trägt es bewusst."]
    ], "Eine Versicherung überträgt die Folgen auf eine andere Stelle. Der Brand wird dadurch nicht verhindert."),
    f("k15", "lf11b-risiko", "Welche Maßnahme ist technisch?", "verschluesselung", [
      ["vieraugen", "Wichtige Änderungen nur nach dem Vier-Augen-Prinzip freigeben."],
      ["regel", "Eine schriftliche Regel zum Umgang mit Wechseldatenträgern einführen."],
      ["verschluesselung", "Die Festplatten der Notebooks verschlüsseln."]
    ], "Verschlüsselung wirkt im System. Vier-Augen-Prinzip und schriftliche Regeln ordnen das Arbeiten."),
    f("k16", "lf11b-zugriff", "Was leistet eine zweite Anmeldestufe?", "zusatz", [
      ["zusatz", "Sie schützt zusätzlich, wenn ein Passwort in falsche Hände geraten ist."],
      ["rechte", "Sie legt fest, welche Daten eine Person lesen darf."],
      ["ersatz", "Sie macht Passwörter überflüssig."]
    ], "Die zweite Stufe ergänzt die Anmeldung. Rechte regelt die Berechtigung."),
    f("k17", "lf11b-zugriff", "Warum werden Rechte über Rollen statt einzeln vergeben?", "rollen", [
      ["rollen", "Gleiche Aufgaben erhalten gleiche Rechte, das bleibt überschaubar und prüfbar."],
      ["mehr", "Rollen geben jeder Person automatisch mehr Rechte."],
      ["passwort", "Rollen ersetzen die Anmeldung mit Passwort."]
    ], "Rollen bündeln die nötigen Rechte einer Aufgabe und erleichtern Rechteprüfungen."),
    f("k18", "lf11b-zugriff", "Ein Auszubildender wechselt aus der Buchhaltung in den Einkauf. Was passiert mit seinen Rechten?", "anpassen", [
      ["behalten", "Er behält alle bisherigen Rechte und erhält die neuen dazu."],
      ["anpassen", "Die Rechte der Buchhaltung werden entzogen, die für den Einkauf nötigen vergeben."],
      ["sperren", "Sein Konto wird dauerhaft gesperrt."]
    ], "Bei einem Wechsel werden Rechte zeitnah an die neue Aufgabe angepasst."),
    f("k19", "lf11b-sicherung", "Was sichert eine differenzielle Sicherung?", "seitvoll", [
      ["alles", "Alle ausgewählten Daten, jedes Mal vollständig."],
      ["seitvoll", "Alle Änderungen seit der letzten Vollsicherung."],
      ["seitletzter", "Nur die Änderungen seit der letzten Sicherung gleich welcher Art."]
    ], "Differenziell bezieht sich immer auf die letzte Vollsicherung, inkrementell auf die letzte Sicherung."),
    f("k20", "lf11b-sicherung", "Was beschreibt die 3-2-1-Regel?", "regel", [
      ["regel", "Drei Kopien, zwei verschiedene Medien, eine Kopie an einem anderen Standort."],
      ["tage", "Drei Vollsicherungen in zwei Wochen, eine davon am Monatsende."],
      ["platten", "Drei Platten im Spiegel, zwei davon im Server, eine als Ersatz."]
    ], "Die dritte Kopie liegt räumlich getrennt. Eine vom Netz getrennte Kopie ist zusätzlicher Schutz, kein Ersatz für den anderen Standort."),
    f("k21", "lf11b-sicherung", "Vollsicherung am Sonntag, differenziell Montag bis Samstag um 22 Uhr. Ausfall Freitag 08 Uhr. Was wird gebraucht?", "sodo", [
      ["sodo", "Die Vollsicherung vom Sonntag und die differenzielle vom Donnerstag."],
      ["kette", "Die Vollsicherung vom Sonntag und alle Sicherungen von Montag bis Donnerstag."],
      ["fr", "Nur die Sicherung vom Freitag."]
    ], "Die Freitagssicherung läuft erst um 22 Uhr. Differenziell braucht nur Vollsicherung und letzte differenzielle."),
    f("k22", "lf11b-verfuegbarkeit", "Vereinbart sind 99,5 % auf 30 Tage. Wie viel Ausfallzeit ist erlaubt?", "m216", [
      ["m21", "21,6 Minuten"],
      ["m216", "216 Minuten"],
      ["m2160", "2 160 Minuten"]
    ], "43 200 Minuten × 0,005 = 216 Minuten."),
    f("k23", "lf11b-verfuegbarkeit", "Zwei gleichwertige Netzteile versorgen einen Server, eines genügt. Wie wirkt das?", "parallel", [
      ["parallel", "Der Server fällt nur aus, wenn beide Netzteile zugleich ausfallen."],
      ["reihe", "Die Verfügbarkeit sinkt, weil zwei Bauteile ausfallen können."],
      ["gleich", "Es ändert nichts, ein Netzteil ist ein Netzteil."]
    ], "Nebeneinander geschaltete Bausteine entschärfen einen einzelnen Ausfallpunkt."),
    f("k24", "lf11b-verfuegbarkeit", "Eine Vereinbarung sagt nichts über geplante Wartung. Der Dienst ist während der gesamten Wartung 30 Minuten nicht nutzbar. Wie zählt diese Zeit?", "ausfall", [
      ["frei", "Gar nicht, Wartung ist immer ausgenommen."],
      ["halb", "Zur Hälfte."],
      ["ausfall", "Als 30 Minuten Ausfallzeit, weil der Dienst nicht nutzbar war und die Vereinbarung Wartung nicht ausnimmt."]
    ], "Gezählt wird die Zeit ohne Nutzbarkeit. Ohne Regelung in der Vereinbarung ist das Ausfallzeit.")
  ];
  FRAGEN.forEach(function (q) { q.optionen.forEach(Object.freeze); Object.freeze(q.optionen); Object.freeze(q); });
  Object.freeze(FRAGEN);

  function frage(id) { return FRAGEN.filter(function (q) { return q.id === id; })[0]; }
  function gueltig(q, wert) { return q.optionen.some(function (o) { return o.id === wert; }); }
  function normalize(raw) {
    var s = { answers: {}, finish: false };
    if (!raw || typeof raw !== "object") return s;
    FRAGEN.forEach(function (q) { if (raw.answers && gueltig(q, raw.answers[q.id])) s.answers[q.id] = raw.answers[q.id]; });
    s.finish = raw.finish === true; return s;
  }
  function evaluate(answers) {
    answers = answers || {};
    var correct = 0, empty = 0;
    FRAGEN.forEach(function (q) { if (!gueltig(q, answers[q.id])) empty++; else if (answers[q.id] === q.richtig) correct++; });
    return { correct: correct, empty: empty, wrong: FRAGEN.length - correct - empty, allCorrect: correct === FRAGEN.length };
  }
  /* Nur die sichtbare Reihenfolge wird gemischt (Fisher-Yates, einmal je Seitenbesuch). */
  function mischen(n, rnd) {
    var order = [], i, j, t, r = rnd || (typeof g.LF11B_ZUFALL === "function" ? g.LF11B_ZUFALL : Math.random);
    for (i = 0; i < n; i++) order.push(i);
    for (i = n - 1; i > 0; i--) { j = Math.min(i, Math.floor(r() * (i + 1))); t = order[i]; order[i] = order[j]; order[j] = t; }
    return order;
  }
  var api = { mischen: mischen, ID: "lf11b-kontrolle", KEY: KEY, FRAGEN: FRAGEN, frage: frage, evaluate: evaluate, normalize: normalize };
  g.LF11B_KONTROLLE = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document || !g.document.body || g.document.body.getAttribute("data-page") !== "lf11b-kontrolle") return;

  var d = g.document, state = normalize();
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
        input.addEventListener("change", function () {
          if (state.finish) return;
          var gewaehlt = d.querySelector('input[name="' + q.id + '"]:checked');
          if (gewaehlt && gueltig(q, gewaehlt.value)) state.answers[q.id] = gewaehlt.value;
          save(); statusText();
        });
        label.appendChild(input); label.appendChild(d.createTextNode(" " + option.text)); field.appendChild(label);
      });
      if (state.finish) { var feedback = d.createElement("p"); feedback.textContent = (state.answers[q.id] === q.richtig ? "Richtig. " : "Nicht richtig. ") + q.hinweis; field.appendChild(feedback); }
      host.appendChild(field);
    });
    $("lernziel-abgeben").hidden = state.finish; statusText();
  }
  function statusText() {
    var ev = evaluate(state.answers), n = FRAGEN.length;
    $("lernziel-status").textContent = !state.finish ? ev.empty ? "Noch " + ev.empty + " von " + n + " Antworten offen." : "Alle " + n + " Antworten sind gewählt. Noch nicht abgegeben." : ev.allCorrect ? "Bestanden. Alle " + n + " Antworten sind richtig. Die Kontrolle bleibt gesperrt, bis sie mit dem Passwort zurückgesetzt wird." : ev.correct + " von " + n + " richtig. Die Kontrolle ist nicht bestanden und bleibt gesperrt. Ein neuer Versuch braucht das Passwort.";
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
