/* Lernfeld 3: vorgegebene Beobachtungen zu einer fiktiven Verbindung ordnen und eingrenzen. */
(function (g) {
  "use strict";
  var ID = "lf3-verbindung-eingrenzen";
  var KEY = "it-ausbildung.lf3-verbindung-eingrenzen.v1";
  var STEPS = ["start", "case", "exercise", "finish"];
  var Q = [
    { id: "q1", prompt: "Was zeigt die Simulation für Mira-01 bereits?", correct: "adresse", options: [
      { id: "nurname", label: "Die DNS-Anfrage zu wiki.lernnetz.test liefert eine Adresse, der Ping an 192.168.10.40 bleibt ohne Echo-Antwort.", feedback: "Vergleiche Zeile 2 mit Zeile 3. Die Echo-Antwort gehört zum Ping. Bei der DNS-Anfrage fehlt die Antwort." },
      { id: "adresse", label: "Von 192.168.10.40 kommt eine ICMP-Echo-Antwort, die DNS-Anfrage zu wiki.lernnetz.test bleibt ohne Antwort.", feedback: "Richtig. Weil die IP-Adresse für den Ping schon feststand, war dafür keine DNS-Antwort nötig. Die Echo-Antwort belegt nur ICMP, nicht den Webdienst." },
      { id: "keins", label: "Weder der Ping an 192.168.10.40 noch die DNS-Anfrage zu wiki.lernnetz.test erhalten eine Antwort.", feedback: "Sieh noch einmal in Zeile 2 nach: Von 192.168.10.40 kam eine ICMP-Echo-Antwort. Nur die DNS-Antwort fehlt." }
    ]},
    { id: "q2", prompt: "Warum sind Namensauflösung und IP-Erreichbarkeit verschiedene Beobachtungen?", correct: "getrennt", options: [
      { id: "gleich", label: "Ein erfolgreicher Ping bestätigt auch die Namensauflösung und den Webdienst.", feedback: "Der Ping an die IP-Adresse umgeht die Namensauflösung. Seine ICMP-Nachricht spricht auch keinen TCP-Port an. Für den Webdienst brauchst du einen eigenen Nachweis, etwa den geladenen Raumplan." },
      { id: "kabel", label: "Ohne DNS-Antwort kann auch ein Ping an die bekannte IP-Adresse nicht starten.", feedback: "Der Ping hat mit 192.168.10.40 schon ein Ziel. Nur wenn du stattdessen den Namen angibst, muss Mira-01 zuerst die Adresse ermitteln." },
      { id: "getrennt", label: "DNS liefert die Adresse zum Namen. Der Ping prüft, ob von der angegebenen Adresse eine Echo-Antwort kommt.", feedback: "Richtig. Die DNS-Anfrage geht hier an 192.168.10.2. Das Ziel des Pings ist dagegen 192.168.10.40." }
    ]},
    { id: "q3", prompt: "Welche Beobachtung ist in dieser Übung als Nächstes sinnvoll?", correct: "tabelle", options: [
      { id: "tabelle", label: "Nachsehen, welchen Antwortwert die Übungstabelle dem Namen zuordnet.", feedback: "Richtig. Vergleiche die erwartete Adresse mit dem Ping-Ziel. Die Tabelle zeigt den Sollwert, keinen aktuellen DNS-Erfolg." },
      { id: "kabel", label: "Sofort das Netzwerkkabel tauschen, weil die DNS-Antwort fehlt.", feedback: "Die Echo-Antwort ist über dieses Kabel angekommen. Vergleiche zuerst das Ping-Ziel mit dem Eintrag für das Wiki, ohne etwas zu ändern." },
      { id: "firewall", label: "Den Ping an 192.168.10.40 wiederholen, um die DNS-Antwort zu prüfen.", feedback: "Auch der zweite Ping an die IP-Adresse kommt ohne den Namen aus. Eine DNS-Antwort lässt sich damit nicht prüfen." }
    ]},
    { id: "q4", prompt: "Welche Aussage ist durch die bisherigen Beobachtungen für das Supportprotokoll belegt?", correct: "echt", options: [
      { id: "ordnen", label: "Der DNS-Server ist ausgefallen.", feedback: "Mira-01 hat keine Antwort erhalten. Ob der Server ausgefallen ist oder die Nachricht unterwegs verloren ging, ist noch offen." },
      { id: "echt", label: "Die IP-Adresse antwortet auf Ping. Die Ursache der fehlenden DNS-Antwort ist offen.", feedback: "Richtig. Du hältst beide Ergebnisse fest, ohne aus der fehlenden Antwort eine Ursache abzuleiten." },
      { id: "trennen", label: "Der Wiki-Webdienst funktioniert, weil der Ping erfolgreich ist.", feedback: "Eine ICMP-Antwort zeigt nicht, ob der Webdienst den Raumplan liefert. Dafür fehlt noch der erfolgreiche Seitenaufruf." }
    ]}
  ];
  function evaluate(answers) {
    answers = answers || {};
    var results = Q.map(function (q) {
      var option = q.options.find(function (o) { return o.id === answers[q.id]; });
      return { id: q.id, status: !option ? "empty" : (option.id === q.correct ? "correct" : "wrong"), optionId: option ? option.id : "", feedback: option ? option.feedback : "" };
    });
    var correct = results.filter(function (r) { return r.status === "correct"; }).length;
    var empty = results.filter(function (r) { return r.status === "empty"; }).length;
    return { results: results, correct: correct, wrong: results.length - correct - empty, empty: empty, allCorrect: correct === Q.length };
  }
  function progress(s) { s = s || {}; return Math.round(((s.checked ? evaluate(s.answers).correct : 0) + (s.finish ? 1 : 0)) / (Q.length + 1) * 100); }
  function progressText(s) { return "Fortschritt: " + progress(s) + " %"; }
  var api = { ID: ID, KEY: KEY, STEPS: STEPS, QUESTIONS: Q, evaluate: evaluate, progress: progress, progressText: progressText };
  g.LF3_VERBINDUNG_EINGRENZEN = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document) return;
  var d = g.document, s = { answers: {}, checked: false, finish: false };
  function $(id) { return d.getElementById(id); }
  function load() { try { var x = JSON.parse(g.localStorage.getItem(KEY) || "null"); if (x) s = x; } catch (e) { /* Speicher kann gesperrt sein. */ } }
  function save() { try { g.localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* Lektion bleibt ohne Speicherung bedienbar. */ } if (g.LERNFORTSCHRITT) g.LERNFORTSCHRITT.benachrichtigen(); }
  function update() { var n = progress(s); $("bar").style.width = n + "%"; $("pct").textContent = progressText(s); }
  function go(id) {
    STEPS.forEach(function (x) { $(x).hidden = x !== id; });
    d.querySelectorAll("[data-step]").forEach(function (b) { if (b.dataset.step === id) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    if (id === "exercise") save();
    if (id === "finish") { s.finish = true; save(); $("done").textContent = s.checked && evaluate(s.answers).allCorrect ? "Lektion abgeschlossen. Du kannst sie jederzeit wiederholen." : "Du kannst die Beobachtungen erneut ansehen und die Übung später bearbeiten."; }
    update(); $("main").focus(); g.scrollTo(0, 0);
  }
  function hide() { var b = $("result"); b.hidden = true; b.textContent = ""; }
  // Nur die Anzeige mischen. Die Bewertung und alte Lernstände verwenden weiterhin die Options-IDs.
  function displayOptions(q) {
    var ids = q.options.map(function (o) { return o.id; });
    var order = s.orders[q.id];
    if (!Array.isArray(order) || order.length !== ids.length || !ids.every(function (id) { return order.includes(id); })) {
      order = ids.slice();
      if (!s.checked && !s.finish && !Object.keys(s.answers).length) {
        for (var i = order.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var tmp = order[i]; order[i] = order[j]; order[j] = tmp;
        }
      }
      s.orders[q.id] = order;
    }
    return order.map(function (id) { return q.options.find(function (o) { return o.id === id; }); });
  }
  function build() {
    if (!s.orders || typeof s.orders !== "object" || Array.isArray(s.orders)) s.orders = {};
    $("questions").textContent = "";
    Q.forEach(function (q, index) {
      var field = d.createElement("fieldset"), legend = d.createElement("legend"), group = d.createElement("div"), feedback = d.createElement("p");
      field.className = "question"; legend.textContent = (index + 1) + ". " + q.prompt; field.appendChild(legend); group.className = "opts";
      displayOptions(q).forEach(function (o) {
        var label = d.createElement("label"), input = d.createElement("input"), span = d.createElement("span");
        input.type = "radio"; input.name = q.id; input.value = o.id; span.textContent = o.label; label.className = "opt"; label.append(input, span);
        input.addEventListener("change", function () { s.answers[q.id] = o.id; s.checked = false; feedback.hidden = true; group.querySelectorAll("[data-feedback-state]").forEach(function (node) { node.removeAttribute("data-feedback-state"); }); hide(); save(); update(); }); group.appendChild(label);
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
      d.querySelectorAll('input[name="' + q.id + '"]').forEach(function (input) { var node = input.closest("label"); if (node) node.removeAttribute("data-feedback-state"); });
      var chosen = d.querySelector('input[name="' + q.id + '"]:checked');
      if (chosen && chosen.closest("label") && (r.status === "correct" || r.status === "wrong")) chosen.closest("label").setAttribute("data-feedback-state", r.status === "correct" ? "richtig" : "falsch");
    });
    var summary = d.createElement("p"); summary.textContent = ev.empty ? ev.empty + " Aufgabe(n) sind unbeantwortet." : ev.allCorrect ? "Du hast die Beobachtungen passend geordnet und die nächste sinnvolle Beobachtung gewählt." : "Lies die Erklärungen und versuche es erneut. Kein Zeitdruck."; box.appendChild(summary); box.hidden = false;
  }
  function check() {
    s.answers = {};
    Q.forEach(function (q) { var input = d.querySelector('input[name="' + q.id + '"]:checked'); if (input) s.answers[q.id] = input.value; });
    s.checked = true; render(); save(); update();
  }
  function reset() {
    s = { answers: {}, checked: false, finish: false };
    build(); hide(); $("done").textContent = ""; save(); update();
  }
  d.querySelectorAll("[data-step]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.step); }); });
  d.querySelectorAll("[data-next]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.next); }); });
  $("check").addEventListener("click", check); $("reset").addEventListener("click", reset);
  $("reset-all").addEventListener("click", function () { if (g.confirm("Gespeicherten Lernfortschritt dieser Lektion zurücksetzen?")) { reset(); go("start"); } });
  load(); build();
  Q.forEach(function (q) { var option = q.options.find(function (o) { return o.id === s.answers[q.id]; }); if (option) { var input = d.querySelector('input[name="' + q.id + '"][value="' + option.id + '"]'); if (input) input.checked = true; } });
  if (s.checked) render(); update();
})(typeof window !== "undefined" ? window : globalThis);
