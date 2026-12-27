/* Lernfeld 3: vereinfachte fiktive DHCP-Adressvergabe in einem Ablaufbild lesen. */
(function (g) {
  "use strict";
  var ID = "lf3-dhcp";
  var KEY = "it-ausbildung.lf3-dhcp.v1";
  var STEPS = ["start", "case", "exercise", "finish"];
  var Q = [
    { id: "q1", prompt: "Wozu dient DHCP in diesem Übungsfall?", correct: "automatisch", options: [
      { id: "automatisch", label: "Mira-01 erhält automatisch seine IPv4-Einstellungen.", feedback: "Richtig. DHCP liefert hier auch die Netzmaske und die Adressen von Gateway und DNS-Server." },
      { id: "kabel", label: "Mira-01 ermittelt die MAC-Adresse des Gateways.", feedback: "Dafür nutzt Mira-01 später ARP. DHCP teilt dem Laptop zunächst die IPv4-Adresse des Gateways mit." },
      { id: "name", label: "Mira-01 erfährt die IPv4-Adresse des Wikis zu dessen Namen.", feedback: "Das leistet DNS. DHCP nennt Mira-01 den DNS-Server, an den es die Frage richten kann." }
    ]},
    { id: "q2", prompt: "Welche Angabe liefert die Simulation für Mira-01 als IPv4-Adresse?", correct: "adresse", options: [
      { id: "adresse", label: "192.168.10.25", feedback: "Richtig. Das ist die Adresse in der simulierten Antwort. Präfix, Gateway und DNS-Server stehen daneben." },
      { id: "gateway", label: "192.168.10.1", feedback: "Nein. 192.168.10.1 ist in der Simulation das Gateway, nicht die Adresse des Clients." },
      { id: "dns", label: "192.168.10.2", feedback: "Nein. 192.168.10.2 ist in der Simulation der DNS-Server, nicht die Adresse des Clients." }
    ]},
    { id: "q3", prompt: "Welche Reihenfolge zeigt DORA beim ersten Start von Mira-01?", correct: "dora", options: [
      { id: "dora", label: "Discover → Offer → Request → Acknowledgment", feedback: "Richtig. Mira-01 sucht, der Server bietet an, Mira-01 fordert an und der Server bestätigt." },
      { id: "nur", label: "Discover → Request → Offer → Acknowledgment", feedback: "Mit dem Request wählt Mira-01 ein Angebot aus. Das Offer muss dafür bereits vorliegen." },
      { id: "wlan", label: "Request → Offer → Discover → Acknowledgment", feedback: "Beim ersten Start sucht Mira-01 zunächst mit Discover nach einem Server. Request bezieht sich hier schon auf ein bestimmtes Angebot." }
    ]},
    { id: "q4", prompt: "Woran erkennt Mira-01, dass der Server die Adresse 192.168.10.25 verbindlich zugeteilt hat?", correct: "ack", options: [
      { id: "ack", label: "Am Acknowledgment des Servers.", feedback: "Richtig. Mit dem ACK bestätigt der Server die Zuteilung für die Dauer der Lease." },
      { id: "zweck", label: "Am Offer des Servers.", feedback: "Das Offer enthält schon die Adresse. Es ist aber nur ein Angebot, das Mira-01 erst auswählen muss." },
      { id: "lesen", label: "Am gesendeten Request des Laptops.", feedback: "Mit dem Request fordert Mira-01 selbst die Adresse an. Die Bestätigung der Gegenseite steht noch aus." }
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
  g.LF3_DHCP = api;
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
    if (id === "finish") { s.finish = true; save(); $("done").textContent = s.checked && evaluate(s.answers).allCorrect ? "Lektion abgeschlossen. Du kannst sie jederzeit wiederholen." : "Du kannst den Ablauf erneut ansehen und die Übung später bearbeiten."; }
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
    var summary = d.createElement("p"); summary.textContent = ev.empty ? ev.empty + " Aufgabe(n) sind unbeantwortet." : ev.allCorrect ? "Du hast den simulierten DHCP-Ablauf passend gelesen." : "Lies die Erklärungen und versuche es erneut. Kein Zeitdruck."; box.appendChild(summary); box.hidden = false;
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
