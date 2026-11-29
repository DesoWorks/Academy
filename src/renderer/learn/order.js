"use strict";
/* Wiederverwendbare Antwortreihenfolge. Reine Funktion, kein DOM, keine Fachregel.
   Die Bewertung bleibt an stabilen Antwort-IDs. Die sichtbare Reihenfolge ist davon getrennt.
   Eine gespeicherte Runde wird nicht neu gemischt. Nur eine ausdrücklich neue Runde mischt neu. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.AcademyLearnOrder = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function gleicheMenge(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    var gesehen = {};
    for (var i = 0; i < a.length; i++) {
      if (gesehen[a[i]]) return false;
      gesehen[a[i]] = true;
      if (b.indexOf(a[i]) === -1) return false;
    }
    var gegen = {};
    for (var j = 0; j < b.length; j++) {
      if (gegen[b[j]]) return false;
      gegen[b[j]] = true;
    }
    return true;
  }

  /* Fisher-Yates. random liefert Werte in [0, 1). Standard ist Math.random.
     Dieselbe Ausgangsreihenfolge darf gelegentlich wieder entstehen. */
  function fisherYates(ids, random) {
    var list = (ids || []).slice();
    var rand = typeof random === "function" ? random : Math.random;
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      if (j < 0 || j > i) j = i;
      var tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  }

  /* canonical: stabile IDs in Datenreihenfolge.
     stored: { round, order } oder null.
     opts.fixed: fachlich feste Reihenfolge, kein Mischen.
     opts.preserveCanonical: bestehende Runde ohne gespeicherte Ordnung behält die Datenreihenfolge.
     opts.forceNew: ausdrücklich neue Aufgabenrunde.
     Rückgabe: { round, order, created }. created heißt: diese Ordnung muss gespeichert werden. */
  function reihenfolge(canonical, stored, opts) {
    opts = opts || {};
    var ids = (canonical || []).slice();
    var bisher = stored && typeof stored === "object" ? stored : null;
    if (opts.fixed) {
      return { round: bisher && bisher.round ? bisher.round : 1, order: ids, created: false };
    }
    if (opts.forceNew) {
      return {
        round: ((bisher && bisher.round) || 0) + 1,
        order: fisherYates(ids, opts.random),
        created: true
      };
    }
    if (bisher && gleicheMenge(bisher.order, ids)) {
      return { round: bisher.round || 1, order: bisher.order.slice(), created: false };
    }
    if (opts.preserveCanonical) {
      return { round: bisher && bisher.round ? bisher.round : 1, order: ids, created: true };
    }
    return { round: 1, order: fisherYates(ids, opts.random), created: true };
  }

  function wendeAn(optionen, order) {
    var nachId = {};
    (optionen || []).forEach(function (opt) { if (opt && opt.id != null) nachId[opt.id] = opt; });
    return (order || []).map(function (id) { return nachId[id]; }).filter(Boolean);
  }

  return {
    fisherYates: fisherYates,
    reihenfolge: reihenfolge,
    wendeAn: wendeAn,
    gleicheMenge: gleicheMenge
  };
});
