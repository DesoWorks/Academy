/* Lernfeld 11b: Eine Störung an einem fiktiven Dienst einordnen, ohne etwas zu verändern.
 * Läuft vollständig im Browser bzw. in Node. Kein echter Server, keine Fernverbindung, keine Zugangsdaten.
 * Alle Messwerte sind feste Übungswerte. Die Einordnungsregeln sind vereinfachte Lernregeln dieser Lektion. */
(function (g) {
  "use strict";
  var ID = "lf11b-stoerung";
  var KEY = "it-ausbildung.lf11b-stoerung.v1";
  var STEPS = ["start", "case", "exercise", "finish"];

  /* Fester Messstand des fiktiven Buchungsportals auf SRV-HAFEN-02 um 08:40 Uhr. */
  var MESSUNG = Object.freeze({
    dienst: "Buchungsportal",
    server: "SRV-HAFEN-02",
    seit: "08:10",
    erreichbar: true,
    antwortzeitSek: 9,
    grenzwertSek: 2,
    versuche: 20,
    abbrueche: 3,
    betroffen: 12,
    team: 12,
    kundschaftWartet: true
  });

  /* Was im Ticket steht. Typ trennt Beobachtung von Vermutung und ungeprüfter Behauptung. */
  var AUSSAGEN = Object.freeze([
    { id: "antwortzeit", text: "Die Startseite braucht im Mittel 9 Sekunden. Der vereinbarte Richtwert liegt bei 2 Sekunden.", typ: "beobachtung" },
    { id: "abbrueche", text: "3 von 20 Buchungsversuchen seit 08:10 Uhr endeten mit einer Fehlermeldung.", typ: "beobachtung" },
    { id: "anmeldung", text: "Die Anmeldung am Portal funktioniert für alle Mitarbeitenden.", typ: "beobachtung" },
    { id: "datenbank", text: "Wahrscheinlich ist die Datenbank überlastet.", typ: "vermutung" },
    { id: "update", text: "Das liegt bestimmt am Update von gestern.", typ: "vermutung" }
  ].map(Object.freeze));

  /* Art der Störung: nicht erreichbar ist ein Ausfall; erreichbar, aber zu langsam oder fehlerhaft ist eine Beeinträchtigung. */
  function stoerungsart(m) {
    if (!m || typeof m.erreichbar !== "boolean") throw new Error("Unvollständige Messung");
    if (!m.erreichbar) return "ausfall";
    if (m.antwortzeitSek > m.grenzwertSek || m.abbrueche > 0) return "beeintraechtigung";
    return "keine";
  }

  /* Auswirkung: viele, wenn mindestens die Hälfte des Teams betroffen ist. */
  function auswirkung(m) {
    if (!m || !(m.team > 0)) throw new Error("Unvollständige Messung");
    return m.betroffen * 2 >= m.team ? "viele" : "wenige";
  }

  /* Dringlichkeit: hoch, wenn Kundschaft gerade auf die Leistung wartet. */
  function dringlichkeit(m) {
    return m && m.kundschaftWartet ? "hoch" : "niedrig";
  }

  /* Priorität dieser Lektion: beide Merkmale hoch ergibt 1, eines hoch ergibt 2, keines ergibt 3. */
  function prioritaet(aus, dring) {
    if (["viele", "wenige"].indexOf(aus) < 0 || ["hoch", "niedrig"].indexOf(dring) < 0) throw new Error("Unbekannte Einordnung");
    var hoch = (aus === "viele" ? 1 : 0) + (dring === "hoch" ? 1 : 0);
    return hoch === 2 ? 1 : (hoch === 1 ? 2 : 3);
  }

  /* Die vollständige Einordnung. Sie liest nur und verändert die Messung nicht. */
  function einordnen(m) {
    m = m || MESSUNG;
    var aus = auswirkung(m), dring = dringlichkeit(m);
    return { art: stoerungsart(m), auswirkung: aus, dringlichkeit: dring, prioritaet: prioritaet(aus, dring) };
  }

  function beobachtungen() {
    return AUSSAGEN.filter(function (a) { return a.typ === "beobachtung"; }).map(function (a) { return a.id; });
  }

  var FRAGEN = Object.freeze([
    { id: "q1", text: "Welche Art von Störung liegt beim Buchungsportal vor?", richtig: "beeintraechtigung",
      optionen: [
        { id: "ausfall", text: "Ein Ausfall: Das Portal ist nicht erreichbar." },
        { id: "beeintraechtigung", text: "Eine Beeinträchtigung: Das Portal ist erreichbar, aber zu langsam und teilweise fehlerhaft." },
        { id: "keine", text: "Keine Störung: Die Anmeldung funktioniert doch." }
      ] },
    { id: "q2", text: "Welche Aussage gehört als Beobachtung in die Meldung?", richtig: "messwert",
      optionen: [
        { id: "datenbank", text: "Die Datenbank ist überlastet." },
        { id: "messwert", text: "Die Startseite braucht 9 statt 2 Sekunden, 3 von 20 Buchungen brechen ab." },
        { id: "update", text: "Das Update von gestern ist schuld." }
      ] },
    { id: "q3", text: "Alle 12 Mitarbeitenden der Buchung sind betroffen und Kundschaft wartet am Telefon. Welche Priorität ergibt die Regel der Lektion?", richtig: "p1",
      optionen: [
        { id: "p1", text: "Priorität 1: viele Betroffene und hohe Dringlichkeit." },
        { id: "p2", text: "Priorität 2: Das Portal ist ja noch erreichbar." },
        { id: "p3", text: "Priorität 3: Die Anmeldung funktioniert." }
      ] },
    { id: "q4", text: "Was ist dein nächster Schritt, ohne etwas am Dienst zu verändern?", richtig: "melden",
      optionen: [
        { id: "neustart", text: "Den Dienst neu starten, weil er langsam ist." },
        { id: "melden", text: "Beobachtungen, Einordnung und Uhrzeit notieren und an die zuständige Stelle weitergeben." },
        { id: "cache", text: "Den Zwischenspeicher auf dem Server leeren, damit es schneller wird." }
      ] }
  ]);

  function pruefeAntworten(antworten) {
    antworten = antworten || {};
    var ergebnis = {};
    FRAGEN.forEach(function (f) { ergebnis[f.id] = antworten[f.id] === f.richtig; });
    return ergebnis;
  }
  function alleRichtig(antworten) {
    var e = pruefeAntworten(antworten);
    return FRAGEN.every(function (f) { return e[f.id] === true; });
  }

  function richtigeAnzahl(s) { s = s || {}; var e = pruefeAntworten(s.answers); return s.checked ? FRAGEN.filter(function (f) { return e[f.id]; }).length : 0; }
  function total() { return FRAGEN.length + 1; }
  function progress(s) { s = s || {}; return richtigeAnzahl(s) + (s.finish ? 1 : 0); }
  function barWidth(s) { return Math.round(progress(s) / total() * 100); }
  function progressText(s) { s = s || {}; return "Fortschritt: " + progress(s) + " von " + total() + " Schritten · Abschluss " + (s.finish ? "geöffnet" : "noch nicht geöffnet"); }
  function abgeschlossen(s) { s = s || {}; return !!s.finish && !!s.checked && alleRichtig(s.answers); }

  var api = { ID: ID, KEY: KEY, STEPS: STEPS, MESSUNG: MESSUNG, AUSSAGEN: AUSSAGEN, FRAGEN: FRAGEN,
    stoerungsart: stoerungsart, auswirkung: auswirkung, dringlichkeit: dringlichkeit, prioritaet: prioritaet,
    einordnen: einordnen, beobachtungen: beobachtungen,
    pruefeAntworten: pruefeAntworten, alleRichtig: alleRichtig, progress: progress, barWidth: barWidth,
    progressText: progressText, abgeschlossen: abgeschlossen };
  g.LF11B_STOERUNG = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document) return;

  var d = g.document, s = { answers: {}, checked: false, finish: false, step: "start" };
  function $(id) { return d.getElementById(id); }
  function load() { try { var x = JSON.parse(g.localStorage.getItem(KEY) || "null"); if (x) s = x; } catch (e) { /* Speicher kann gesperrt sein. */ } if (!s.answers) s.answers = {}; }
  function save() { try { g.localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* Lektion bleibt ohne Speicherung bedienbar. */ } if (g.LERNFORTSCHRITT) g.LERNFORTSCHRITT.benachrichtigen(); }
  function update() { $("bar").style.width = barWidth(s) + "%"; $("pct").textContent = progressText(s); }

  var ANZEIGE = { ausfall: "Ausfall", beeintraechtigung: "Beeinträchtigung", keine: "keine Störung", viele: "viele Betroffene", wenige: "wenige Betroffene", hoch: "hoch", niedrig: "niedrig", beobachtung: "Beobachtung", vermutung: "Vermutung" };

  function tabelle(ziel, spalten, zeilen) {
    ziel.textContent = "";
    var tab = d.createElement("table"), kopf = d.createElement("tr");
    spalten.forEach(function (k) { var th = d.createElement("th"); th.scope = "col"; th.textContent = k; kopf.appendChild(th); });
    tab.appendChild(kopf);
    zeilen.forEach(function (werte) {
      var tr = d.createElement("tr");
      werte.forEach(function (w) { var td = d.createElement("td"); td.textContent = w; tr.appendChild(td); });
      tab.appendChild(tr);
    });
    ziel.appendChild(tab);
  }

  function messTabelle() {
    tabelle($("messung"), ["Merkmal", "Wert um 08:40 Uhr"], [
      ["Dienst", MESSUNG.dienst + " auf " + MESSUNG.server],
      ["Gemeldet seit", MESSUNG.seit + " Uhr"],
      ["Erreichbar", MESSUNG.erreichbar ? "ja" : "nein"],
      ["Antwortzeit der Startseite", MESSUNG.antwortzeitSek + " s (Richtwert " + MESSUNG.grenzwertSek + " s)"],
      ["Abgebrochene Buchungen", MESSUNG.abbrueche + " von " + MESSUNG.versuche],
      ["Betroffene Mitarbeitende", MESSUNG.betroffen + " von " + MESSUNG.team],
      ["Kundschaft wartet", MESSUNG.kundschaftWartet ? "ja, am Telefon" : "nein"]
    ]);
    tabelle($("aussagen"), ["Aussage im Ticket"], AUSSAGEN.map(function (a) { return [a.text]; }));
  }

  function einordnungsTabelle() {
    var e = einordnen();
    tabelle($("einordnung"), ["Merkmal", "Einordnung", "Regel"], [
      ["Art", ANZEIGE[e.art], "erreichbar, aber zu langsam oder fehlerhaft"],
      ["Auswirkung", ANZEIGE[e.auswirkung], "mindestens die Hälfte des Teams betroffen"],
      ["Dringlichkeit", ANZEIGE[e.dringlichkeit], "Kundschaft wartet gerade"],
      ["Priorität", String(e.prioritaet), "beide Merkmale hoch"],
      ["Veränderung am Dienst", "keine", "erst einordnen und melden"]
    ]);
    tabelle($("aussagen-ergebnis"), ["Aussage", "Art"], AUSSAGEN.map(function (a) { return [a.text, ANZEIGE[a.typ]]; }));
  }

  function go(id, fromHistory) {
    if (STEPS.indexOf(id) < 0) id = "start";
    STEPS.forEach(function (x) { $(x).hidden = x !== id; });
    d.querySelectorAll("[data-step]").forEach(function (b) { if (b.dataset.step === id) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    s.step = id;
    if (!fromHistory && g.history && g.history.pushState) g.history.pushState({ lf11bStep: id }, "", "");
    if (id === "finish" && !s.finish) { s.finish = true; save(); }
    if (id === "finish") $("done").textContent = abgeschlossen(s) ? "Lektion abgeschlossen. Du hast die Störung eingeordnet und nichts am Dienst verändert." : "Du hast " + richtigeAnzahl(s) + " von " + FRAGEN.length + " Fragen richtig beantwortet. Du kannst die Übung jederzeit fortsetzen.";
    update(); $("main").focus(); g.scrollTo(0, 0);
  }

  function baueFragen() {
    var ziel = $("questions"); ziel.textContent = "";
    FRAGEN.forEach(function (frage) {
      var field = d.createElement("fieldset"), legend = d.createElement("legend"), group = d.createElement("div");
      field.className = "question"; legend.textContent = frage.text; field.appendChild(legend); group.className = "opts";
      frage.optionen.forEach(function (option) {
        var label = d.createElement("label"), input = d.createElement("input"), span = d.createElement("span");
        input.type = "radio"; input.name = frage.id; input.value = option.id; input.checked = s.answers[frage.id] === option.id;
        span.textContent = option.text;
        label.className = "opt"; label.append(input, span);
        input.addEventListener("change", function () {
          var gewaehlt = d.querySelector('input[name="' + frage.id + '"]:checked');
          s.answers[frage.id] = gewaehlt ? gewaehlt.value : undefined;
          s.checked = false; $("result").hidden = true;
          save(); update();
        });
        group.appendChild(label);
      });
      field.appendChild(group); ziel.appendChild(field);
    });
  }

  function auswerten() {
    s.checked = true;
    var e = pruefeAntworten(s.answers), liste = $("feedback");
    liste.textContent = "";
    FRAGEN.forEach(function (f, i) {
      var li = d.createElement("li");
      var gewaehlt = f.optionen.find(function (o) { return o.id === s.answers[f.id]; });
      var fach = f.hinweis || (gewaehlt ? gewaehlt.text : "Wähle eine Antwort.");
      li.textContent = (!s.answers[f.id] ? "○ Nicht beantwortet: " : (e[f.id] ? "✓ Richtig: " : "✗ Noch nicht richtig: ")) + fach;
      liste.appendChild(li);
    });
    $("result").hidden = false;
    einordnungsTabelle();
    save(); update();
  }

  function reset() {
    s = { answers: {}, checked: false, finish: false, step: s.step || "start" };
    baueFragen(); $("result").hidden = true; $("feedback").textContent = ""; $("done").textContent = "";
    save(); update();
  }

  d.querySelectorAll("[data-step]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.step); }); });
  d.querySelectorAll("[data-next]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.next); }); });
  if (g.addEventListener) g.addEventListener("popstate", function (event) { go(event && event.state ? event.state.lf11bStep : "start", true); });
  $("check").addEventListener("click", auswerten);
  $("reset").addEventListener("click", reset);
  $("reset-all").addEventListener("click", function () { if (g.confirm("Gespeicherten Lernfortschritt dieser Lektion zurücksetzen?")) { reset(); go("start"); } });
  load();
  messTabelle();
  baueFragen();
  if (s.checked) auswerten();
  if (STEPS.indexOf(s.step) < 0) s.step = "start";
  go(s.step, true);
  if (g.history && g.history.replaceState) g.history.replaceState({ lf11bStep: s.step }, "", "");
})(typeof window !== "undefined" ? window : globalThis);
