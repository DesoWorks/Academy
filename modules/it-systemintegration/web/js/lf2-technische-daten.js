/* LF2.4 – Technische Daten lesen. Vollständig fiktive Vergleichsdaten, keine echten Produkte, Preise oder Marken. */
(function (g) {
  "use strict";
  var ID = "lf2-technische-daten";
  var KEY = "it-ausbildung.lf2-technische-daten.v1";
  var STEPS = ["start", "case", "exercise", "finish"];
  var Q = [
    { id: "q1", correct: "erweiterbar",
      prompt: "Im Datenblatt von System A (Brisa M5) steht: „Memory: 16 GB, expandable up to 64 GB (1 free slot)“. Was bedeutet das?",
      options: [
        { id: "verbaut", label: "Es sind bereits 64 GB Arbeitsspeicher eingebaut.", feedback: "Eingebaut sind 16 GB. „Up to 64 GB“ nennt nur die Obergrenze, bis zu der man später erweitern könnte." },
        { id: "erweiterbar", label: "Eingebaut sind 16 GB. Der Speicher lässt sich bei einem freien Steckplatz bis auf 64 GB erweitern.", feedback: "Richtig. „Expandable“ heißt erweiterbar, „free slot“ ist ein freier Steckplatz. Die Obergrenze ist kein Lieferumfang." },
        { id: "verloetet", label: "Der Speicher ist fest verlötet und kann nicht erweitert werden.", feedback: "Das wäre die Aussage „not expandable“ wie bei System B. Bei System A steht das Gegenteil." }
      ] },
    { id: "q2", correct: "brisa",
      prompt: "Technische Mindestvorgaben der Vorauswahl: mindestens zwei Bildschirmanschlüsse und mindestens 16 GB Arbeitsspeicher. Welches System erfüllt beide?",
      options: [
        { id: "kern", label: "System B (Kern T7), weil es mit 180 W die höchste Spitzenleistung nennt.", feedback: "Die Leistungsaufnahme ist keine Leistungsfähigkeit und gehört nicht zu den technischen Mindestvorgaben der Vorauswahl. System B hat nur 1 Bildschirmanschluss und 8 GB." },
        { id: "keines", label: "Keines der beiden Systeme.", feedback: "System A nennt 3 Videoausgänge und 16 GB Speicher und erfüllt damit beide technischen Mindestvorgaben der Vorauswahl." },
        { id: "brisa", label: "System A (Brisa M5): 3 Videoausgänge und 16 GB. System B verfehlt beide Kriterien.", feedback: "Richtig. System B hat nur 1 × HDMI und 8 GB und scheidet an den technischen Mindestvorgaben der Vorauswahl aus." }
      ] },
    { id: "q3", correct: "typisch",
      prompt: "Du willst den Stromverbrauch im normalen Büroalltag vergleichen. Welche Angabe im Datenblatt ist dafür am besten geeignet?",
      options: [
        { id: "typisch", label: "Die Angabe „typical office load“: 28 W bei System A, 45 W bei System B.", feedback: "Richtig. Die typische Last beschreibt den Alltag am nächsten. Annahmen wie Nutzungsdauer nennst du beim späteren Energievergleich offen." },
        { id: "peak", label: "Die Angabe „peak“: 95 W bzw. 180 W.", feedback: "Der Spitzenwert tritt nur kurz auf. Er ist wichtig für die Auslegung des Netzteils, nicht für den normalen Verbrauch." },
        { id: "idle", label: "Die Angabe „idle“: 9 W bzw. 15 W.", feedback: "„Idle“ ist der Leerlauf. Im Büroalltag arbeitet das Gerät aber meist mit Last, daher bildet dieser Wert den Alltag nicht ab." }
      ] },
    { id: "q4", correct: "einsenden",
      prompt: "System A nennt „Warranty: 24 months, return to depot“. Was folgt daraus für den Alltag?",
      options: [
        { id: "vorort", label: "Bei einem Defekt kommt innerhalb von 24 Monaten ein Techniker an den Arbeitsplatz.", feedback: "Das wäre „on-site service“ (wie bei System B). „Return to depot“ bedeutet etwas anderes." },
        { id: "einsenden", label: "24 Monate Garantie. Im Garantiefall muss das Gerät zur Reparatur eingeschickt werden.", feedback: "Richtig. „Return to depot“ heißt Rückgabe an eine Servicestelle. Der Arbeitsplatz fällt dabei zeitweise aus, das gehört in die Abwägung." },
        { id: "ersatz", label: "Das Gerät wird nach 24 Monaten kostenlos durch ein neues ersetzt.", feedback: "Eine Garantiezeit sagt nicht, dass ein Ersatzgerät folgt. Sie beschreibt, wie lange der Hersteller Mängel behebt." }
      ] }
  ];

  // Eigene Fassung 1. Liegt nicht in QUESTIONS und nicht im Abschluss von q1 bis q4.
  var FASSUNG_QUELLEN = 2;
  var QUELLEN = [
    { id: "s0", correct: "modell",
      prompt: "Du willst wissen, wie viele Bildschirmanschlüsse das fiktive Modell Brisa M5 hat. Welche Suchanfrage schickst du zuerst los?",
      options: [
        { id: "modell", label: "Brisa M5 video outputs: Modell und das gesuchte Merkmal stehen in der Anfrage.", feedback: "Richtig. Erst die präzise Anfrage, dann der Treffer. Eine allgemeine Geräteklasse oder ein Symptom ersetzen das Modell nicht." },
        { id: "klasse", label: "Bürorechner Bildschirm: kürzer, und irgendwo wird schon ein Anschluss genannt.", feedback: "Nein. Die Anfrage nennt weder das Modell noch das Merkmal. Sie liefert keine belegte Anschlusszahl." },
        { id: "symptom", label: "HDMI Problem: Praxisberichte sind näher an der Werkstatt als eine Modellsuche.", feedback: "Nein. Die Anfrage sucht ein Symptom, kein Modell und keine Anschlusszahl." }
      ] },
    { id: "s0b", correct: "video",
      prompt: "Die Anfrage „Brisa M5 video outputs“ trifft das Hersteller-Datenblatt. In welchem Abschnitt des Treffers steht die Anschlusszahl?",
      options: [
        { id: "video", label: "Im Abschnitt Video, beim Modell Brisa M5: „3 video outputs“.", feedback: "Richtig. Die Zahl steht im passenden Abschnitt, nicht in der Überschrift und nicht bei der Garantie." },
        { id: "titel", label: "In der Überschrift „System A“, weil dort das Modell steht.", feedback: "Nein. Die Überschrift nennt das Modell, nicht die Anschlusszahl." },
        { id: "garantie", label: "Im Abschnitt Warranty, weil dort alle Zusagen stehen.", feedback: "Nein. Die Garantie ist eine andere Angabe. Die Anschlusszahl steht unter Video." }
      ] },
    { id: "s1", correct: "hersteller",
      prompt: "Du suchst für den Empfangsplatz, wie viele Bildschirmanschlüsse das fiktive Modell Brisa M5 hat. Welche Fundstelle wählst du als Grundlage, und warum?",
      options: [
        { id: "hersteller", label: "Quelle H, das Hersteller-Datenblatt: Es nennt das Modell, den Abschnitt Video und die Zahl „3 video outputs“.", feedback: "Richtig. Die Quelle ist dem Modell zugeordnet, zählt die Anschlüsse und stammt vom Hersteller. Händlerkarte und Forum nennen keine belegte Anschlusszahl zu diesem Modell." },
        { id: "haendler", label: "Quelle K, die Händlerkarte: „für zwei Monitore geeignet“ reicht, weil sie kürzer ist.", feedback: "Nein. Die Karte nennt keine Anschlusszahl und keinen Modellabschnitt. Kürze ist kein Grund, sie vor das Datenblatt zu stellen." },
        { id: "forum", label: "Quelle F, den Forumseintrag: Eine persönliche Erfahrung ist näher an der Praxis als ein Datenblatt.", feedback: "Nein. Der Eintrag nennt kein geprüftes Modell und keinen Beleg. Er ersetzt das Datenblatt nicht." }
      ] },
    { id: "s2", correct: "unzureichend",
      prompt: "Quelle H nennt für Brisa M5 im Abschnitt Video 3 video outputs. Quelle K schreibt nur „für zwei Monitore geeignet“, ohne Modellabschnitt und ohne Anschlusszahl. Was folgt daraus?",
      options: [
        { id: "unzureichend", label: "Kein nachgewiesener Widerspruch. Quelle K ist für die Anschlusszahl unzureichend. Quelle H bleibt die Grundlage.", feedback: "Richtig. Drei Anschlüsse und eine Eignung für zwei Monitore können gleichzeitig stimmen. Die Karte belegt keine abweichende Zahl." },
        { id: "widerspruch", label: "Es ist ein Widerspruch zwischen 3 und 2. Du notierst ihn und mittelst nicht.", feedback: "Nein. Quelle K nennt keine Anschlusszahl. Aus „für zwei Monitore geeignet“ folgt keine belegte 2." },
        { id: "mittel", label: "Beide mitteln: damit hat das Modell 2,5 Anschlüsse und erfüllt die Vorgabe knapp.", feedback: "Nein. Anschlusszahlen werden nicht gemittelt, und Quelle K liefert keine zweite Zahl." }
      ] }
  ];

  function evaluateQuellen(a) {
    a = a || {};
    var r = QUELLEN.map(function (q) {
      var o = q.options.find(function (x) { return x.id === a[q.id]; });
      return { id: q.id, status: !o ? "empty" : o.id === q.correct ? "correct" : "wrong", optionId: o ? o.id : "", feedback: o ? o.feedback : "" };
    });
    return {
      results: r,
      correct: r.filter(function (x) { return x.status === "correct"; }).length,
      wrong: r.filter(function (x) { return x.status === "wrong"; }).length,
      empty: r.filter(function (x) { return x.status === "empty"; }).length,
      allCorrect: r.every(function (x) { return x.status === "correct"; })
    };
  }

  function evaluate(a) {
    a = a || {};
    var r = Q.map(function (q) {
      var o = q.options.find(function (x) { return x.id === a[q.id]; });
      return { id: q.id, status: !o ? "empty" : o.id === q.correct ? "correct" : "wrong", optionId: o ? o.id : "", feedback: o ? o.feedback : "" };
    });
    return {
      results: r,
      correct: r.filter(function (x) { return x.status === "correct"; }).length,
      wrong: r.filter(function (x) { return x.status === "wrong"; }).length,
      empty: r.filter(function (x) { return x.status === "empty"; }).length,
      allCorrect: r.every(function (x) { return x.status === "correct"; })
    };
  }

  function progress(s) {
    s = s || {};
    return Math.round(((s.checked ? evaluate(s.answers).correct : 0) + (s.finish ? 1 : 0)) / (Q.length + 1) * 100);
  }

  function progressText(s) {
    s = s || {};
    var done = (s.checked ? evaluate(s.answers).correct : 0) + (s.finish ? 1 : 0);
    return "Fortschritt: " + done + " von " + (Q.length + 1) + " Schritten \u00b7 Abschluss " + (s.finish ? "ge\u00f6ffnet" : "noch nicht ge\u00f6ffnet");
  }

  var api = { ID: ID, KEY: KEY, STEPS: STEPS, QUESTIONS: Q, QUELLEN: QUELLEN, FASSUNG_QUELLEN: FASSUNG_QUELLEN, evaluate: evaluate, evaluateQuellen: evaluateQuellen, progress: progress, progressText: progressText };
  g.LF2_TECHNISCHE_DATEN = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document) return;

  var d = g.document;
  var s = { answers: {}, checked: false, finish: false };
  var EMPTY = "Noch nicht beantwortet. Wähle eine Antwort und prüfe erneut.";
  function $(id) { return d.getElementById(id); }
  function load() {
    try { var x = JSON.parse(g.localStorage.getItem(KEY) || "null"); if (x) s = x; } catch (e) {}
    if (!s.answers) s.answers = {};
    if (s.quellenFassung !== FASSUNG_QUELLEN) { s.quellen = {}; s.quellenChecked = false; }
    else if (!s.quellen) s.quellen = {};
  }
  function save() { try { g.localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function update() {
    var n = progress(s);
    $("bar").style.width = n + "%";
    $("pct").textContent = progressText(s);
  }
  function go(id) {
    STEPS.forEach(function (x) { $(x).hidden = x !== id; });
    d.querySelectorAll("[data-step]").forEach(function (b) {
      if (b.dataset.step === id) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    });
    if (id === "finish") {
      s.finish = true; save();
      $("done").textContent = s.checked && evaluate(s.answers).allCorrect
        ? "Lektion abgeschlossen. Du kannst sie jederzeit wiederholen."
        : "Du kannst die Datenblätter erneut ansehen und die Übung später bearbeiten.";
    }
    update();
    $("main").focus();
    g.scrollTo(0, 0);
  }
  function clearFeedback() {
    var b = $("result");
    b.hidden = true; b.textContent = "";
    Q.forEach(function (q) { var fb = $("fb-" + q.id); fb.hidden = true; fb.textContent = ""; });
    QUELLEN.forEach(function (q) { var fb = $("fb-" + q.id); if (fb) { fb.hidden = true; fb.textContent = ""; } });
  }
  function buildExtra(list, boxId) {
    var box = $(boxId);
    if (!box) return;
    list.forEach(function (q) {
      var f = d.createElement("fieldset"), l = d.createElement("legend"), group = d.createElement("div"), fb = d.createElement("p");
      f.className = "question";
      l.textContent = q.id + ". " + q.prompt;
      f.appendChild(l);
      group.className = "opts";
      q.options.forEach(function (o) {
        var label = d.createElement("label"), input = d.createElement("input"), span = d.createElement("span");
        input.type = "radio"; input.name = q.id; input.value = o.id;
        span.textContent = o.label;
        label.className = "opt";
        label.append(input, span);
        input.addEventListener("change", function () {
          if (s.quellenFassung !== FASSUNG_QUELLEN) s.quellen = {};
          s.quellen[q.id] = o.id;
          s.quellenFassung = FASSUNG_QUELLEN;
          s.quellenChecked = false;
          clearFeedback();
          save();
        });
        group.appendChild(label);
      });
      f.appendChild(group);
      fb.id = "fb-" + q.id; fb.hidden = true; fb.setAttribute("aria-live", "polite");
      f.appendChild(fb);
      box.appendChild(f);
    });
  }
  function build() {
    Q.forEach(function (q, i) {
      var f = d.createElement("fieldset"), l = d.createElement("legend"), group = d.createElement("div"), fb = d.createElement("p");
      f.className = "question";
      l.textContent = (i + 1) + ". " + q.prompt;
      f.appendChild(l);
      group.className = "opts";
      q.options.forEach(function (o) {
        var label = d.createElement("label"), input = d.createElement("input"), span = d.createElement("span");
        input.type = "radio"; input.name = q.id; input.value = o.id;
        span.textContent = o.label;
        label.className = "opt";
        label.append(input, span);
        input.addEventListener("change", function () { s.answers[q.id] = o.id; s.checked = false; clearFeedback(); save(); update(); });
        group.appendChild(label);
      });
      f.appendChild(group);
      fb.id = "fb-" + q.id; fb.hidden = true; fb.setAttribute("aria-live", "polite");
      f.appendChild(fb);
      $("questions").appendChild(f);
    });
    buildExtra(QUELLEN, "quellen-fragen");
  }
  function render() {
    var ev = evaluate(s.answers), box = $("result"), h = d.createElement("h3");
    box.textContent = "";
    h.textContent = ev.allCorrect ? "Alle Antworten richtig" : ev.correct ? "Teilweise richtig" : ev.empty === Q.length ? "Noch keine Antwort gewählt" : "Noch nicht richtig";
    box.appendChild(h);
    ev.results.forEach(function (r, i) {
      var q = Q[i], o = q.options.find(function (x) { return x.id === r.optionId; }), p = d.createElement("p");
      p.textContent = (r.status === "correct" ? "✓ Richtig: " : r.status === "wrong" ? "✗ Noch nicht richtig: " : "○ Nicht beantwortet: ") +
        "Aufgabe " + (i + 1) + " – " + q.prompt + " " + (o ? "Deine Antwort: " + o.label + " " : "") + (o ? o.feedback : EMPTY);
      box.appendChild(p);
      var fb = $("fb-" + q.id);
      fb.textContent = o ? o.feedback : EMPTY;
      fb.hidden = false;
    });
    var p = d.createElement("p");
    p.textContent = ev.empty ? ev.empty + " Aufgabe(n) sind unbeantwortet." : ev.allCorrect ? "Du hast die Datenblattangaben sicher ausgewertet." : "Lies die Erklärungen und versuche es erneut. Kein Zeitdruck.";
    box.appendChild(p);
    var evq = evaluateQuellen(s.quellen || {});
    evq.results.forEach(function (r) {
      var q = QUELLEN.find(function (x) { return x.id === r.id; });
      var o = q.options.find(function (x) { return x.id === r.optionId; });
      var fb = $("fb-" + q.id);
      if (fb) { fb.textContent = o ? o.feedback : EMPTY; fb.hidden = false; }
    });
    var pq = d.createElement("p");
    pq.textContent = "Quellenübung Fassung " + FASSUNG_QUELLEN + ": " + evq.correct + " von " + QUELLEN.length + " richtig. Sie ändert den Abschluss der Fragen q1 bis q4 nicht.";
    box.appendChild(pq);
    box.hidden = false;
  }
  function check() {
    s.answers = {};
    Q.forEach(function (q) { var i = d.querySelector('#questions input[name="' + q.id + '"]:checked'); if (i) s.answers[q.id] = i.value; });
    s.quellen = {};
    QUELLEN.forEach(function (q) { var i = d.querySelector('#quellen-fragen input[name="' + q.id + '"]:checked'); if (i) s.quellen[q.id] = i.value; });
    s.quellenFassung = FASSUNG_QUELLEN;
    s.quellenChecked = true;
    s.checked = true; render(); save(); update();
  }
  function reset() {
    s = { answers: {}, checked: false, finish: false, quellen: {}, quellenChecked: false };
    d.querySelectorAll('#questions input[type="radio"], #quellen-fragen input[type="radio"]').forEach(function (i) { i.checked = false; });
    clearFeedback();
    $("done").textContent = "";
    save(); update();
  }

  d.querySelectorAll("[data-step]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.step); }); });
  d.querySelectorAll("[data-next]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.next); }); });
  $("check").addEventListener("click", check);
  $("reset").addEventListener("click", reset);
  $("reset-all").addEventListener("click", function () {
    if (g.confirm("Gespeicherten Lernfortschritt dieser Lektion zurücksetzen?")) { reset(); go("start"); }
  });
  load();
  build();
  Q.forEach(function (q) {
    var o = q.options.find(function (x) { return x.id === s.answers[q.id]; });
    if (o) { var i = d.querySelector('#questions input[name="' + q.id + '"][value="' + o.id + '"]'); if (i) i.checked = true; }
  });
  if (s.quellenFassung === FASSUNG_QUELLEN) QUELLEN.forEach(function (q) {
    var o = q.options.find(function (x) { return x.id === (s.quellen || {})[q.id]; });
    if (o) { var i = d.querySelector('#quellen-fragen input[name="' + q.id + '"][value="' + o.id + '"]'); if (i) i.checked = true; }
  });
  if (s.checked) render();
  update();
})(typeof window !== "undefined" ? window : globalThis);
