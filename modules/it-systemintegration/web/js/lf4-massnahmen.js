/* Lernfeld 4: Schutzmaßnahmen aus dem Schutzbedarf fiktiver Beispiele ableiten. */
(function (g) {
  "use strict";
  var ID = "lf4-massnahmen";
  var KEY = "it-ausbildung.lf4-massnahmen.v1";
  var STEPS = ["start", "case", "exercise", "finish"];
  var Q = [
    { id: "q1", prompt: "Die Kundenliste hat einen hohen Schutzbedarf. Welcher Vorschlag passt dazu?", correct: "kombiniert", options: [
      { id: "kombiniert", label: "Ablage in einem Ordner, auf den nur berechtigte Personen zugreifen, dazu die Regel, Ausdrucke nicht offen liegen zu lassen.", feedback: "Richtig. Bei hohem Schutzbedarf werden Maßnahmen kombiniert: eine technische (eingeschränkte Zugriffsrechte) und eine organisatorische (Regel für Ausdrucke)." },
      { id: "teamordner", label: "Ablage im allgemeinen Teamordner, damit alle schnell an die Nummern kommen.", feedback: "Im allgemeinen Teamordner sehen auch Personen die Kundendaten, die sie nicht brauchen. Für einen hohen Schutzbedarf ist das zu schwach." },
      { id: "aushang", label: "Ein Ausdruck am Schwarzen Brett im Flur, damit niemand eine Nummer suchen muss.", feedback: "Ein Aushang macht personenbezogene Daten für alle sichtbar, auch für Besuch. Das schützt nichts und passt nicht zu einem hohen Schutzbedarf." }
    ] },
    { id: "q2", prompt: "Der interne Terminplan hat einen mittleren Schutzbedarf. Welcher Vorschlag passt dazu?", correct: "intern", options: [
      { id: "tresor", label: "Ein einziger Ausdruck im Tresor, den nur die Geschäftsführung öffnen darf.", feedback: "Das ist übertrieben. Das Team braucht den Terminplan für die tägliche Arbeit. Kommt es nicht mehr daran, entsteht ein neuer Schaden." },
      { id: "intern", label: "Ablage im internen Teamordner, nicht in einem öffentlichen Bereich.", feedback: "Richtig. Der Terminplan bleibt im Team erreichbar, wird aber nicht öffentlich gezeigt. Das passt zu einem mittleren Schutzbedarf." },
      { id: "website", label: "Veröffentlichung auf der Website von Nordlicht IT-Service, damit alle Bescheid wissen.", feedback: "Der Terminplan ist nur für das Team gedacht. Eine Veröffentlichung ist zu schwach für einen mittleren Schutzbedarf." }
    ] },
    { id: "q3", prompt: "Der öffentliche Raumplan dient der Orientierung im Alltag. Der Empfang hilft bei Rückfragen sofort. Welcher Vorschlag passt dazu?", correct: "aktuell", options: [
      { id: "verschluesseln", label: "Der Raumplan wird nur noch verschlüsselt gespeichert und auf Anfrage herausgegeben.", feedback: "Das ist übertrieben. Die ausschließliche Herausgabe auf Anfrage erschwert die Orientierung. Der Raumplan soll Besuchern unmittelbar zur Verfügung stehen. Diese Einordnung gilt nur für diesen Übungsfall." },
      { id: "entfernen", label: "Der Raumplan wird abgehängt, weil jede Information ein Risiko sein kann.", feedback: "Ohne Aushang müssten Besucher beim Empfang nachfragen, obwohl sie die Raumangaben lesen dürfen." },
      { id: "aktuell", label: "Der Raumplan darf aushängen. Jemand ist dafür zuständig, ihn aktuell zu halten.", feedback: "Richtig. Der Empfang gleicht den Plan nach Umzügen mit der freigegebenen Raumliste ab. So kann er falsche Angaben erkennen und berichtigen lassen." }
    ] },
    { id: "q4", prompt: "Welche dieser Maßnahmen ist organisatorisch?", correct: "regel", options: [
      { id: "sperre", label: "Der Bildschirm sperrt sich nach kurzer Zeit ohne Eingabe automatisch.", feedback: "Das ist eine technische Maßnahme. Eine Einstellung am Rechner sorgt für den Schutz, nicht eine Regel im Team." },
      { id: "regel", label: "Im Team gilt: Ausdrucke mit Kundendaten werden sofort vom Drucker geholt.", feedback: "Richtig. Das ist eine Regel für das Verhalten im Team und damit eine organisatorische Maßnahme." },
      { id: "schrank", label: "Ausdrucke mit Kundendaten liegen in einem abschließbaren Schrank.", feedback: "Das ist eine räumliche Maßnahme. Ein Möbelstück schützt die Ausdrucke, nicht eine Regel." }
    ] },
    { id: "q5", prompt: "Samira hat ihren Vorschlag fertig. Was tut sie als Nächstes?", correct: "vorschlagen", options: [
      { id: "selbst", label: "Sie ändert die Zugriffsrechte des Ordners selbst, damit es schneller geht.", feedback: "Zugriffsrechte ändert nur, wer dafür zuständig und freigegeben ist. Eine eigenmächtige Änderung kann anderen den Zugang nehmen oder neue Lücken öffnen." },
      { id: "vorschlagen", label: "Sie schreibt den Vorschlag auf und bespricht ihn mit der ausbildenden Person, bevor etwas umgestellt wird.", feedback: "Richtig. Samira schlägt vor, die zuständige Person entscheidet. So bleibt nachvollziehbar, wer welche Maßnahme freigegeben hat." },
      { id: "behalten", label: "Sie behält den Vorschlag für sich, weil Schutzmaßnahmen nicht ihre Aufgabe sind.", feedback: "Ein guter Vorschlag hilft dem Betrieb nur, wenn er ausgesprochen wird. Auch in der Ausbildung darfst du Maßnahmen vorschlagen." }
    ] }
  ];
  function evaluate(a) {
    a = a || {};
    var results = Q.map(function (q) {
      var o = q.options.find(function (x) { return x.id === a[q.id]; });
      return { id: q.id, status: !o ? "empty" : o.id === q.correct ? "correct" : "wrong", optionId: o ? o.id : "", feedback: o ? o.feedback : "" };
    });
    return { results: results, correct: results.filter(function (x) { return x.status === "correct"; }).length, wrong: results.filter(function (x) { return x.status === "wrong"; }).length, empty: results.filter(function (x) { return x.status === "empty"; }).length, allCorrect: results.every(function (x) { return x.status === "correct"; }) };
  }
  function progress(s) { s = s || {}; var done = (s.checked ? evaluate(s.answers).correct : 0) + (s.finish ? 1 : 0); return done; }
  function progressText(s) { s = s || {}; var done = progress(s); var total = Q.length + 1; return "Fortschritt: " + done + " von " + total + " Schritten · Abschluss " + (s.finish ? "geöffnet" : "noch nicht geöffnet"); }
  var api = { ID: ID, KEY: KEY, STEPS: STEPS, QUESTIONS: Q, evaluate: evaluate, progress: progress, progressText: progressText };
  g.LF4_MASSNAHMEN = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document) return;
  var d = g.document, s = { answers: {}, checked: false, finish: false };
  function $(id) { return d.getElementById(id); }
  function load() { try { var x = JSON.parse(g.localStorage.getItem(KEY) || "null"); if (x) s = x; } catch (e) { /* Speicher kann gesperrt sein. */ } }
  function save() { try { g.localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* Lektion bleibt ohne Speicherung bedienbar. */ } if (g.LERNFORTSCHRITT) g.LERNFORTSCHRITT.benachrichtigen(); }
  function update() { var n = Math.round(progress(s) / (Q.length + 1) * 100); $("bar").style.width = n + "%"; $("pct").textContent = progressText(s); }
  function go(id) {
    STEPS.forEach(function (x) { $(x).hidden = x !== id; });
    d.querySelectorAll("[data-step]").forEach(function (b) { if (b.dataset.step === id) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    if (id === "finish") { s.finish = true; save(); $("done").textContent = s.checked && evaluate(s.answers).allCorrect ? "Lektion abgeschlossen. Du kannst sie jederzeit wiederholen." : "Du kannst den Auftrag erneut ansehen und die Übung später bearbeiten."; }
    update(); $("main").focus(); g.scrollTo(0, 0);
  }
  function hide() {
    var b = $("result");
    b.hidden = true;
    b.textContent = "";
    Q.forEach(function (q) {
      var fb = $("fb-" + q.id);
      if (!fb) return;
      fb.hidden = true;
      fb.textContent = "";
    });
  }
  function build() {
    Q.forEach(function (q, index) {
      var field = d.createElement("fieldset"), legend = d.createElement("legend"), group = d.createElement("div"), feedback = d.createElement("p");
      field.className = "question"; legend.textContent = (index + 1) + ". " + q.prompt; field.appendChild(legend); group.className = "opts";
      q.options.forEach(function (o) {
        var label = d.createElement("label"), input = d.createElement("input"), span = d.createElement("span");
        input.type = "radio"; input.name = q.id; input.value = o.id; span.textContent = o.label; label.className = "opt"; label.append(input, span);
        input.addEventListener("change", function () { s.answers[q.id] = o.id; s.checked = false; hide(); save(); update(); }); group.appendChild(label);
      });
      field.appendChild(group); feedback.id = "fb-" + q.id; feedback.hidden = true; feedback.setAttribute("aria-live", "polite"); field.appendChild(feedback); $("questions").appendChild(field);
    });
  }
  function render() {
    var ev = evaluate(s.answers), box = $("result"), heading = d.createElement("h3"); box.textContent = "";
    heading.textContent = ev.allCorrect ? "Alle Antworten richtig" : ev.correct ? "Teilweise richtig" : ev.empty === Q.length ? "Noch keine Antwort gewählt" : "Noch nicht richtig"; box.appendChild(heading);
    ev.results.forEach(function (r, index) {
      var q = Q[index], option = q.options.find(function (x) { return x.id === r.optionId; }), p = d.createElement("p");
      p.textContent = (r.status === "correct" ? "✓ Richtig: " : r.status === "wrong" ? "✗ Noch nicht richtig: " : "○ Nicht beantwortet: ") + "Aufgabe " + (index + 1) + " – " + q.prompt + " " + (option ? "Deine Antwort: " + option.label + " " : "") + (option ? option.feedback : "Noch nicht beantwortet. Wähle eine Antwort und prüfe erneut."); box.appendChild(p);
      var fb = $("fb-" + q.id); fb.textContent = option ? option.feedback : "Noch nicht beantwortet. Wähle eine Antwort und prüfe erneut."; fb.hidden = false;
    });
    var summary = d.createElement("p"); summary.textContent = ev.empty ? ev.empty + " Aufgabe(n) sind unbeantwortet." : ev.allCorrect ? "Du hast zu jedem Schutzbedarf eine passende Maßnahme gewählt." : "Lies die Erklärungen und versuche es erneut. Kein Zeitdruck."; box.appendChild(summary); box.hidden = false;
  }
  function check() {
    s.answers = {};
    Q.forEach(function (q) { var input = d.querySelector('input[name="' + q.id + '"]:checked'); if (input) s.answers[q.id] = input.value; });
    s.checked = true; render(); save(); update();
  }
  function reset() {
    s = { answers: {}, checked: false, finish: false }; d.querySelectorAll('#questions input[type="radio"]').forEach(function (input) { input.checked = false; }); hide();
    Q.forEach(function (q) { $("fb-" + q.id).hidden = true; $("fb-" + q.id).textContent = ""; }); $("done").textContent = ""; save(); update();
  }
  d.querySelectorAll("[data-step]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.step); }); });
  d.querySelectorAll("[data-next]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.next); }); });
  $("check").addEventListener("click", check); $("reset").addEventListener("click", reset);
  $("reset-all").addEventListener("click", function () { if (g.confirm("Gespeicherten Lernfortschritt dieser Lektion zurücksetzen?")) { reset(); go("start"); } });
  load(); build();
  Q.forEach(function (q) { var option = q.options.find(function (o) { return o.id === s.answers[q.id]; }); if (option) { var input = d.querySelector('input[name="' + q.id + '"][value="' + option.id + '"]'); if (input) input.checked = true; } });
  if (s.checked) render(); update();
})(typeof window !== "undefined" ? window : globalThis);
