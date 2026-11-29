"use strict";
/* Wiederverwendbarer Etappenabschluss.
   Kennt kein Lernfeld und keinen Beruf. Erfindet keine Punkte und kein Bestehen.
   Die Zählung kommt von außen. Diese Datei ordnet nur an und benennt. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.AcademyAbschluss = factory();
})(typeof self !== "undefined" ? self : this, function () {
  var FORMALE_SICHT = {
    belegt: "Angaben im Text erkannt",
    "teilweise belegt": "Nur ein Teil der Angaben erkannt",
    "noch nicht belegt": "Angaben im Text noch nicht erkannt",
    offen: "Noch nicht geprüft"
  };

  function sichtbaresUrteil(verdict) {
    if (Object.prototype.hasOwnProperty.call(FORMALE_SICHT, verdict)) return FORMALE_SICHT[verdict];
    return verdict == null ? "" : String(verdict);
  }

  function letzte(versuche) {
    var karte = {};
    (versuche || []).forEach(function (a) {
      if (a && a.taskId) karte[a.taskId] = a;
    });
    return karte;
  }

  /* tasks: bereits auf verfügbare Pflichtaufgaben gefiltert. attempts werden nicht verändert. */
  function baue(eingabe) {
    var lesson = eingabe.lesson;
    var karte = letzte(eingabe.attempts);
    var tasks = eingabe.tasks || [];
    var offen = [];
    var praxis = [];
    tasks.forEach(function (task) {
      var versuch = karte[task.id];
      if (task.taskType === "composite") {
        praxis.push({
          id: task.id,
          titel: task.title,
          geprueft: !!versuch,
          anzeige: versuch ? sichtbaresUrteil(versuch.verdict) : "Noch nicht geprüft",
          andereVersion: !!(versuch && eingabe.contentVersion && versuch.contentVersion !== eingabe.contentVersion)
        });
      }
      if (!versuch) {
        offen.push({
          id: task.id,
          titel: task.title,
          art: task.taskType === "composite" ? "Praxisaufgabe" : "Verständnisfrage"
        });
      }
    });
    var geschwister = (eingabe.lessons || []).filter(function (l) { return l.fieldId === lesson.fieldId; })
      .slice()
      .sort(function (a, b) { return a.order - b.order; });
    var naechste = null;
    for (var i = 0; i < geschwister.length; i++) {
      if (geschwister[i].id === lesson.id) {
        naechste = geschwister[i + 1] || null;
        break;
      }
    }
    var oeffenbar = eingabe.oeffenbar || function () { return { ok: false, reason: "Nicht verfügbar" }; };
    var naechsteModell;
    if (!naechste) {
      naechsteModell = {
        vorhanden: false, verfuegbar: false, id: null, label: "", title: "",
        grund: "Es gibt keine weitere Etappe in diesem Lernfeld."
      };
    } else {
      var o = oeffenbar(naechste.id) || { ok: false, reason: "" };
      naechsteModell = {
        vorhanden: true,
        verfuegbar: !!o.ok,
        id: naechste.id,
        label: naechste.label || "",
        title: naechste.title || "",
        grund: o.ok ? "" : (o.reason || "Noch nicht in der Lernplattform")
      };
    }
    var feld = eingabe.field || null;
    return {
      titel: (lesson.label ? lesson.label + ": " : "") + (lesson.title || ""),
      lessonId: lesson.id,
      fieldId: lesson.fieldId,
      yearId: feld ? feld.yearId : null,
      fortschritt: eingabe.fortschritt || null,
      wissen: eingabe.wissen || null,
      praxis: praxis,
      offen: offen,
      naechste: naechsteModell,
      hinweis: "Das ist kein fachliches Bestehen und keine Bescheinigung."
    };
  }

  return { FORMALE_SICHT: FORMALE_SICHT, sichtbaresUrteil: sichtbaresUrteil, baue: baue };
});
