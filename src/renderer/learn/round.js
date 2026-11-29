"use strict";
/* Gemeinsame Aufgabenrunde eines Wissenschecks.
   Reine Funktion: kein DOM, keine Fachregel, kein Versuchsspeicher.
   Nur die übergebenen Aufgaben werden zurückgesetzt. Geeignete Auswahlaufgaben
   werden unabhängig voneinander neu gemischt. Hilfestufen bleiben gespeichert,
   ihre Anzeige wird geschlossen. Andere Lernschritte bleiben außerhalb der Liste. */
(function (root, factory) {
  var learn = typeof module === "object" && module.exports ? require("./machine") : root.AcademyLearn;
  var ordnung = typeof module === "object" && module.exports ? require("./order") : root.AcademyLearnOrder;
  var api = factory(learn, ordnung);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.AcademyLearnRound = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (learn, ordnung) {
  function hatEingabe(task) {
    if (!task || typeof task !== "object") return false;
    if (task.type === "composite") {
      return (task.parts || []).some(function (part) {
        return learn.filled(part.type, part.value);
      });
    }
    return learn.filled(task.type, task.value);
  }

  function mischt(aufgabe) {
    return !aufgabe.fixed
      && (aufgabe.type === "single" || aufgabe.type === "multi")
      && Array.isArray(aufgabe.optionIds)
      && aufgabe.optionIds.length > 1;
  }

  /* Ohne Eingabe sofort. Mit Eingabe nur nach ausdrücklicher Bestätigung. */
  function darfStarten(hatEingaben, bestaetigt) {
    if (!hatEingaben) return true;
    return bestaetigt === true;
  }

  function starteRunde(zustand, aufgaben, opts) {
    opts = opts || {};
    zustand = zustand || {};
    var next = {
      tasks: Object.assign({}, zustand.tasks || {}),
      orders: Object.assign({}, zustand.orders || {}),
      hints: Object.assign({}, zustand.hints || {}),
      hintsView: Object.assign({}, zustand.hintsView || {})
    };
    (aufgaben || []).forEach(function (aufgabe) {
      var alt = next.tasks[aufgabe.id];
      var basis = alt && alt.type ? alt : { id: aufgabe.id, type: aufgabe.type };
      next.tasks[aufgabe.id] = learn.reset(basis);
      if (mischt(aufgabe)) {
        var meta = ordnung.reihenfolge(aufgabe.optionIds, next.orders[aufgabe.id], {
          forceNew: true,
          random: opts.random
        });
        next.orders[aufgabe.id] = { round: meta.round, order: meta.order.slice() };
      }
      next.hintsView[aufgabe.id] = "zu";
    });
    return next;
  }

  return {
    hatEingabe: hatEingabe,
    mischt: mischt,
    darfStarten: darfStarten,
    starteRunde: starteRunde
  };
});
