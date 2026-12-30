/* Lernfeld 10b: gemeinsamer Ablauf der Lektionen aus lf10b-lektionen.js.
 * Fünf Schritte: Überblick, Theorie, Praxisbeispiel, Übung, Abschluss.
 * Gespeichert wird { answers, checked, finish, step } unter dem Schlüssel der Lektion.
 * Radios tragen als Wert die Options-ID. Nur die sichtbare Reihenfolge wird je Seitenbesuch gemischt. */
(function (g) {
  "use strict";
  var STEPS = ["start", "theorie", "case", "exercise", "finish"];

  function lektion(id) {
    var alle = g.LF10B_LEKTIONEN || {};
    if (!Object.prototype.hasOwnProperty.call(alle, id)) throw new Error("Unbekannte LF10b-Lektion: " + id);
    return alle[id];
  }
  function gueltig(frage, wert) {
    return frage.optionen.some(function (o) { return o.id === wert; });
  }
  function normalize(l, raw) {
    var s = { answers: {}, checked: false, finish: false, step: "start" };
    if (!raw || typeof raw !== "object") return s;
    var a = raw.answers && typeof raw.answers === "object" ? raw.answers : {};
    l.fragen.forEach(function (f) { if (gueltig(f, a[f.id])) s.answers[f.id] = a[f.id]; });
    s.checked = raw.checked === true;
    s.finish = raw.finish === true;
    s.step = STEPS.indexOf(raw.step) >= 0 ? raw.step : "start";
    return s;
  }
  function pruefeAntworten(l, antworten) {
    antworten = antworten || {};
    var e = {};
    l.fragen.forEach(function (f) { e[f.id] = antworten[f.id] === f.richtig; });
    return e;
  }
  function richtige(l, s) {
    s = s || {};
    if (!s.checked) return 0;
    var e = pruefeAntworten(l, s.answers);
    return l.fragen.filter(function (f) { return e[f.id]; }).length;
  }
  function abgeschlossen(l, s) {
    s = s || {};
    var e = pruefeAntworten(l, s.answers);
    return !!s.finish && !!s.checked && l.fragen.every(function (f) { return e[f.id]; });
  }
  function total(l) { return l.fragen.length + 1; }
  function progress(l, s) { s = s || {}; return richtige(l, s) + (s.finish ? 1 : 0); }
  function progressText(l, s) {
    s = s || {};
    return "Fortschritt: " + progress(l, s) + " von " + total(l) + " Schritten · Abschluss " + (s.finish ? "geöffnet" : "noch nicht geöffnet");
  }
  /* Fisher-Yates über Positionen. Werte und IDs bleiben unverändert. */
  function mischen(n, rnd) {
    var order = [], i, j, t, r = rnd || (typeof g.LF10B_ZUFALL === "function" ? g.LF10B_ZUFALL : Math.random);
    for (i = 0; i < n; i++) order.push(i);
    for (i = n - 1; i > 0; i--) { j = Math.min(i, Math.floor(r() * (i + 1))); t = order[i]; order[i] = order[j]; order[j] = t; }
    return order;
  }

  var api = { STEPS: STEPS, lektion: lektion, normalize: normalize, pruefeAntworten: pruefeAntworten, richtige: richtige,
    abgeschlossen: abgeschlossen, total: total, progress: progress, progressText: progressText, mischen: mischen };
  g.LF10B_LEKTION = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document) return;

  var d = g.document, page = d.body.getAttribute("data-page"), L = lektion(page), s = normalize(L);
  var anordnung = L.fragen.map(function (f) { return mischen(f.optionen.length); });
  function $(id) { return d.getElementById(id); }
  function load() {
    try { s = normalize(L, JSON.parse(g.localStorage.getItem(L.key) || "null")); }
    catch (e) { s = normalize(L); }
  }
  function save() {
    try { g.localStorage.setItem(L.key, JSON.stringify(s)); $("speicher-hinweis").textContent = ""; }
    catch (e) { $("speicher-hinweis").textContent = "Der Stand kann nicht gespeichert werden. Die Lektion bleibt für diesen Besuch bedienbar."; }
    if (g.LERNFORTSCHRITT && g.LERNFORTSCHRITT.benachrichtigen) g.LERNFORTSCHRITT.benachrichtigen();
  }
  function update() {
    $("bar").style.width = Math.round(progress(L, s) / total(L) * 100) + "%";
    $("pct").textContent = progressText(L, s);
  }
  function go(id, fromHistory) {
    if (STEPS.indexOf(id) < 0) id = "start";
    STEPS.forEach(function (x) { $(x).hidden = x !== id; });
    d.querySelectorAll("[data-step]").forEach(function (b) { if (b.dataset.step === id) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    s.step = id;
    if (!fromHistory && g.history && g.history.pushState) g.history.pushState({ lf10bStep: id }, "", "");
    if (id === "finish" && !s.finish) s.finish = true;
    save();
    if (id === "finish") {
      $("done").textContent = abgeschlossen(L, s) ? "Lektion abgeschlossen. Alle vier Antworten sind richtig ausgewertet."
        : "Du hast " + richtige(L, s) + " von " + L.fragen.length + " Fragen richtig ausgewertet. Du kannst die Übung jederzeit fortsetzen.";
    }
    update(); $("main").focus(); g.scrollTo(0, 0);
  }
  function baueFragen() {
    var ziel = $("questions"); ziel.textContent = "";
    L.fragen.forEach(function (frage, index) {
      var field = d.createElement("fieldset"), legend = d.createElement("legend"), group = d.createElement("div");
      field.className = "question"; legend.textContent = (index + 1) + ". " + frage.text; field.appendChild(legend); group.className = "opts";
      anordnung[index].forEach(function (pos) {
        var option = frage.optionen[pos];
        var label = d.createElement("label"), input = d.createElement("input"), span = d.createElement("span");
        input.type = "radio"; input.name = frage.id; input.value = option.id; input.checked = s.answers[frage.id] === option.id;
        span.textContent = option.text;
        label.className = "opt"; label.append(input, span);
        input.addEventListener("change", function () {
          if (input.checked) s.answers[frage.id] = input.value;
          s.checked = false; $("result").hidden = true;
          save(); update();
        });
        group.appendChild(label);
      });
      field.appendChild(group); ziel.appendChild(field);
    });
  }
  function auswerten() {
    var offen = L.fragen.filter(function (f) { return !s.answers[f.id]; });
    s.checked = true;
    var e = pruefeAntworten(L, s.answers), liste = $("feedback");
    liste.textContent = "";
    L.fragen.forEach(function (f, i) {
      var li = d.createElement("li");
      var gewaehlt = f.optionen.find(function (o) { return o.id === s.answers[f.id]; });
      var fach = f.hinweis || (gewaehlt ? gewaehlt.text : "Wähle eine Antwort.");
      li.textContent = (!s.answers[f.id] ? "○ Nicht beantwortet: " : (e[f.id] ? "✓ Richtig: " : "✗ Noch nicht richtig: ")) + fach;
      liste.appendChild(li);
    });
    $("result-titel").textContent = offen.length ? "Noch nicht alle Fragen beantwortet" : richtige(L, s) === L.fragen.length ? "Alle Antworten richtig" : richtige(L, s) + " von " + L.fragen.length + " richtig";
    $("result").hidden = false;
    save(); update();
  }
  function reset() {
    s = normalize(L); s.step = "exercise";
    baueFragen(); $("result").hidden = true; $("feedback").textContent = ""; $("done").textContent = "";
    save(); update();
  }

  d.querySelectorAll("[data-step]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.step); }); });
  d.querySelectorAll("[data-next]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.next); }); });
  if (g.addEventListener) g.addEventListener("popstate", function (event) { go(event && event.state ? event.state.lf10bStep : "start", true); });
  $("check").addEventListener("click", auswerten);
  $("reset").addEventListener("click", reset);
  $("reset-all").addEventListener("click", function () {
    if (g.confirm("Gespeicherten Lernfortschritt dieser Lektion zurücksetzen?")) { reset(); go("start"); }
  });
  load();
  baueFragen();
  if (s.checked) auswerten();
  go(s.step, true);
  if (g.history && g.history.replaceState) g.history.replaceState({ lf10bStep: s.step }, "", "");
})(typeof window !== "undefined" ? window : globalThis);
