(function () {
  "use strict";

  var PAGES = [
    ["index.html", "Orientierung"],
    ["leseseite.html", "Leseseite"],
    ["einfach.html", "Einfachauswahl"],
    ["mehrfach.html", "Mehrfachauswahl"],
    ["richtig-falsch.html", "Richtig oder falsch"],
    ["freitext.html", "Freitext"],
    ["zahl.html", "Zahl"],
    ["ip.html", "IP-Adresse"],
    ["zuordnung.html", "Zuordnung"],
    ["mehrteilig.html", "Mehrteilige Aufgabe"],
    ["auswertung.html", "Auswertung"],
    ["abschluss.html", "Abschluss"],
    ["hilfslehrer.html", "Hilfslehrer (Konzept)"]
  ];

  var KEY = "intern.referenzwerkstatt.learn.v1";
  var learn = globalThis.AcademyLearn;
  var render = globalThis.AcademyLearnRender;

  function store() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (error) { raw = null; }
    var doc = learn.readDocument(raw);
    doc.save = function (next) {
      var encoded = JSON.stringify({ schema: next.schema, example: true, tasks: next.tasks || {}, closed: next.closed || {} });
      try {
        if (!learn.acceptWrite(localStorage.getItem(KEY), next)) return false;
        localStorage.setItem(KEY, encoded);
        return true;
      } catch (error) {
        return false;
      }
    };
    return doc;
  }

  var nav = document.getElementById("nav");
  document.body.classList.add("dw-werkstatt");
  if (nav) {
    var list = document.createElement("ul");
    var query = location.search || "";
    PAGES.forEach(function (page) {
      var item = document.createElement("li");
      var link = document.createElement("a");
      link.href = page[0] + query;
      link.textContent = page[1];
      if (location.pathname.endsWith(page[0]) || (page[0] === "index.html" && /\/$/.test(location.pathname))) {
        link.setAttribute("aria-current", "page");
      }
      item.appendChild(link);
      list.appendChild(item);
    });
    nav.appendChild(list);
  }

  var demo = document.body.getAttribute("data-demo");
  var host = document.getElementById("aufgabe");
  var memory = store();

  function ruleExact(expected) {
    return function (task) {
      return { verdict: String(task.value).trim() === expected ? "richtig" : "falsch" };
    };
  }

  if (demo === "einfach" && host) {
    render.mount(host, {
      id: "einfach",
      type: "single",
      prompt: "Beispieldaten. Welche Fläche ist die Fragenfläche?",
      hint: "Sie ist gestrichelt und abgerundet. Das ist kein Fachurteil.",
      explanation: "Die Fragenfläche ist der gestrichelte Rahmen. Das ist ein Beispielsatz.",
      options: [
        { id: "rahmen", label: "Der gestrichelte Rahmen" },
        { id: "leiste", label: "Die Navigationsleiste" }
      ],
      rule: ruleExact("rahmen")
    }, memory);
  }

  if (demo === "mehrfach" && host) {
    render.mount(host, {
      id: "mehrfach",
      type: "multi",
      prompt: "Beispieldaten. Welche zwei Zustände sind vor der Prüfung neutral?",
      options: [
        { id: "offen", label: "Nicht beantwortet" },
        { id: "wartet", label: "Beantwortet, nicht geprüft" },
        { id: "gruen", label: "Schon grün vor dem Knopf" }
      ],
      rule: function (task) {
        var value = (task.value || []).slice().sort().join(",");
        if (value === "offen,wartet") return { verdict: "richtig" };
        if (value === "offen" || value === "wartet") return { verdict: "teilweise", parts: [{ id: "auswahl", label: "Auswahl", title: "Unvollständig", symbol: "◐", verdict: "teilweise" }] };
        return { verdict: "falsch" };
      }
    }, memory);
  }

  if (demo === "bool" && host) {
    render.mount(host, {
      id: "bool",
      type: "bool",
      prompt: "Beispieldaten. Eine reguläre Übung bewertet erst nach dem Prüfknopf.",
      options: [{ id: "ja", label: "Richtig" }, { id: "nein", label: "Falsch" }],
      rule: ruleExact("ja")
    }, memory);
  }

  if (demo === "text" && host) {
    render.mount(host, {
      id: "text",
      type: "text",
      prompt: "Beispieldaten. Schreibe das Wort Werkstatt. Die Rechtschreibung anderer Wörter wird hier nicht benotet.",
      rule: function (task) { return { verdict: String(task.value).trim().toLowerCase() === "werkstatt" ? "richtig" : "falsch" }; }
    }, memory);
  }

  if (demo === "zahl" && host) {
    render.mount(host, {
      id: "zahl",
      type: "number",
      prompt: "Beispieldaten. Wie viele Vorführseiten hat diese Werkstatt?",
      rule: function (task) {
        var value = String(task.value).trim().replace(",", ".");
        return { verdict: value === "12" ? "richtig" : "falsch" };
      }
    }, memory);
  }

  if (demo === "ip" && host) {
    render.mount(host, {
      id: "ip",
      type: "ip",
      prompt: "Beispieldaten. Trag die Beispieladresse 10.8.0.12 ein.",
      rule: ruleExact("10.8.0.12")
    }, memory);
  }

  if (demo === "match" && host) {
    render.mount(host, {
      id: "match",
      type: "match",
      prompt: "Beispieldaten. Ordne die Beispielpaare zu.",
      rows: [{ id: "rahmen", label: "Fragenfläche" }, { id: "knopf", label: "Prüfknopf" }],
      choices: [{ id: "gestrichelt", label: "Gestrichelt" }, { id: "pruefen", label: "Antworten prüfen" }],
      rule: function (task) {
        var value = task.value || {};
        var a = value.rahmen === "gestrichelt";
        var b = value.knopf === "pruefen";
        if (a && b) return { verdict: "richtig" };
        if (a || b) return { verdict: "teilweise", parts: [{ id: "zuordnung", label: "Zuordnung", title: "Ein Paar stimmt", symbol: "◐", verdict: "teilweise" }] };
        return { verdict: "falsch" };
      }
    }, memory);
  }

  if (demo === "mix" && host) {
    render.mount(host, {
      id: "mix",
      type: "composite",
      prompt: "Beispieldaten. Netz und Auswahl werden getrennt bewertet.",
      parts: [
        { id: "netz", type: "ip", label: "Beispielnetz 10.1.1.1" },
        { id: "wahl", type: "bool", label: "Getrennte Bewertung bleibt", options: [{ id: "ja", label: "Ja" }, { id: "nein", label: "Nein" }] }
      ],
      rule: function (task) {
        var parts = task.parts || [];
        var net = parts.find(function (part) { return part.id === "netz"; });
        var choice = parts.find(function (part) { return part.id === "wahl"; });
        var netOk = net && net.value === "10.1.1.1";
        var choiceOk = choice && choice.value === "ja";
        var rows = [
          { id: "netz", label: "Netz", title: netOk ? "Richtig" : "Falsch", symbol: netOk ? "✓" : "✕", verdict: netOk ? "richtig" : "falsch" },
          { id: "wahl", label: "Auswahl", title: choiceOk ? "Richtig" : "Falsch", symbol: choiceOk ? "✓" : "✕", verdict: choiceOk ? "richtig" : "falsch" }
        ];
        var verdict = netOk && choiceOk ? "richtig" : (!netOk && !choiceOk ? "falsch" : "teilweise");
        return { verdict: verdict, parts: rows };
      }
    }, memory);
  }

  var close = document.getElementById("abschliessen");
  if (close) {
    close.addEventListener("click", function () {
      memory.closed = memory.closed || {};
      memory.closed.werkstatt = { at: new Date().toISOString(), example: true };
      var ok = memory.save(memory);
      var note = document.getElementById("speicherstand");
      if (note) note.textContent = ok ? "Gespeichert. Beispieldaten dieser Werkstatt, nicht der Ausbildung." : "Nicht gespeichert.";
    });
  }

  var wipe = document.getElementById("zuruecksetzen");
  if (wipe) {
    wipe.addEventListener("click", function () {
      try { localStorage.removeItem(KEY); } catch (error) { /* Anzeige bleibt ehrlich. */ }
      var note = document.getElementById("speicherstand");
      if (note) note.textContent = "Werkstattstand gelöscht. Ausbildungsdaten wurden nicht angefasst.";
    });
  }
})();
