"use strict";
/* Katalog und Validator für classroom.content.v1.
   Der Katalog wird aus den vorhandenen Fachdaten (daten.js) abgeleitet. Es gibt keine zweite redaktionelle Kursstruktur.
   Nur die Etappe e1 ist verfügbar. Alles andere ist sichtbar, aber nicht verfügbar, mit festem Grund.
   Reine Daten und Prüflogik: kein DOM, kein Speicher. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.ClassroomKatalog = factory();
})(typeof self !== "undefined" ? self : this, function () {
  var SCHEMA = "classroom.content.v1";
  var MODULVERSION = "0.1.1";
  var INHALTSVERSION = "0.1.0";
  var GRUND = "Noch nicht in der Lernplattform";
  var MODULID = /^[a-z0-9]+(?:[.-][a-z0-9]+){1,12}$/;
  var SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  var SEMVER = /^\d+\.\d+\.\d+$/;

  /* Sammlung im Katalog -> Art der Entität. rule steht für Bewertungs- und Abschlussregeln. */
  var SAMMLUNGEN = [
    ["years", "year"], ["fields", "field"], ["lessons", "lesson"], ["sections", "section"],
    ["tasks", "task"], ["assessments", "assessment"], ["topics", "topic"], ["competencies", "competency"],
    ["sources", "source"], ["gradingRules", "rule"], ["completionRules", "rule"]
  ];
  var MIT_VERFUEGBARKEIT = ["year", "field", "lesson", "section", "task", "assessment"];
  /* Diese Schlüssel dürfen nie aus Metadaten kommen. Der Laufzeitmodus gehört dem Host. */
  var VERBOTENE_SCHLUESSEL = ["qualification", "dev", "devMode", "isDev"];

  /* Offizielle Titel: docs/operation-academy/KNOWLEDGE-FOUNDATION-CURRICULUM.md, Zeilen 41-52. */
  var LERNFELDER = [
    [1, "lf01", "LF 1", "Das Unternehmen und die eigene Rolle im Betrieb beschreiben"],
    [1, "lf02", "LF 2", "Arbeitsplätze nach Kundenwunsch ausstatten"],
    [1, "lf03", "LF 3", "Clients in Netzwerke einbinden"],
    [1, "lf04", "LF 4", "Schutzbedarfsanalyse im eigenen Arbeitsbereich durchführen"],
    [1, "lf05", "LF 5", "Software zur Verwaltung von Daten anpassen"],
    [2, "lf06", "LF 6", "Serviceanfragen bearbeiten"],
    [2, "lf07", "LF 7", "Cyber-physische Systeme ergänzen"],
    [2, "lf08", "LF 8", "Daten systemübergreifend bereitstellen"],
    [2, "lf09", "LF 9", "Netzwerke und Dienste bereitstellen"],
    [3, "lf10b", "LF 10b", "Serverdienste bereitstellen und Administrationsaufgaben automatisieren"],
    [3, "lf11b", "LF 11b", "Betrieb und Sicherheit vernetzter Systeme gewährleisten"],
    [3, "lf12b", "LF 12b", "Kundenspezifische Systemintegration durchführen"]
  ];

  /* Abschnitte der Referenzlektion e1. contentRef zeigt auf vorhandene Fachdaten, siehe loeseInhalt. */
  var E1_ABSCHNITTE = [
    { slug: "e1-orientierung", kurz: "Einstieg", titel: "Orientierung: Ziel und Praxisbeispiel", art: "knowledge", ref: "etappe:e1/ziel;praxis:4", themen: ["unternehmen-betrieb"], komp: ["unternehmen-betrieb-beschreiben"] },
    { slug: "e1-betrieb", kurz: "Grundlagen", titel: "Unternehmen, Betrieb und Rechtsform", art: "knowledge", ref: "etappe:e1/wissen:0,1;begriffe:0,1,2,3", themen: ["unternehmen-betrieb", "rechtsform"], komp: ["unternehmen-betrieb-beschreiben"] },
    { slug: "e1-organigramm", kurz: "Organigramm", titel: "Organigramm lesen", art: "knowledge", ref: "etappe:e1/wissen:2;begriffe:4;diagramm:d2", themen: ["organigramm"], komp: ["unternehmen-betrieb-beschreiben"] },
    { slug: "e1-ausbildung", kurz: "Ausbildung", titel: "Duale Ausbildung und Ansprechpersonen", art: "knowledge", ref: "etappe:e1/wissen:3;begriffe:5,6,7,8", themen: ["duale-ausbildung"], komp: ["ausbildung-ansprechpersonen"] },
    { slug: "e1-verstaendnis", kurz: "Wissenscheck", titel: "Verständnisfragen", art: "practice", ref: "etappe:e1/fragen", themen: [], komp: [] },
    { slug: "e1-handlung", kurz: "Praxis", titel: "Handlungsprodukt: Betriebsprofil und Ausbildungsrolle", art: "mixed", ref: "etappe:e1/produkt:p1", themen: [], komp: [] }
  ];
  var THEMEN = [
    ["unternehmen-betrieb", "Unternehmen und Betrieb"],
    ["rechtsform", "Rechtsform"],
    ["organigramm", "Organigramm"],
    ["duale-ausbildung", "Duale Ausbildung"]
  ];
  var KOMPETENZEN = [
    ["unternehmen-betrieb-beschreiben", "Unternehmen, Betrieb, Rechtsform und Aufbau eines Betriebs beschreiben"],
    ["ausbildung-ansprechpersonen", "Lernorte und Ansprechpersonen der Ausbildung benennen"]
  ];
  /* Welcher Wissensabschnitt gehört zu welcher Aufgabe. Fachlich begründet durch den Auszug der Aufgabe. */
  var WISSEN_ZU_AUFGABE = {
    "q-e1-unternehmen": ["e1-betrieb"],
    "q-e1-team": ["e1-organigramm"],
    "q-e1-ausbildung": ["e1-ausbildung"],
    "q-e1-luecke": ["e1-ausbildung"],
    p1: ["e1-betrieb", "e1-organigramm", "e1-ausbildung"]
  };

  function baue(daten) {
    var M = daten.MODUL_ID;
    var eid = function (art, slug) { return M + ":" + art + ":" + slug; };
    var ja = function (o) { o.availability = "available"; return o; };
    var nein = function (o) { o.availability = "unavailable"; o.availabilityReason = GRUND; return o; };

    var katalog = {
      schemaVersion: SCHEMA, moduleId: M, moduleVersion: MODULVERSION, contentVersion: INHALTSVERSION,
      title: "Fachinformatiker – Fachrichtung Systemintegration",
      occupation: "Fachinformatiker/Fachinformatikerin", specialization: "Systemintegration", language: "de",
      years: [], fields: [], lessons: [], sections: [], tasks: [], assessments: [],
      topics: [], competencies: [], sources: [], gradingRules: [], completionRules: [], migrationMap: []
    };

    [1, 2, 3].forEach(function (nr) {
      var jahr = { id: eid("year", String(nr)), title: nr + ". Lehrjahr", order: nr, objectives: [] };
      katalog.years.push(nr === 1 ? ja(jahr) : nein(jahr));
    });

    THEMEN.forEach(function (t) { katalog.topics.push({ id: eid("topic", t[0]), title: t[1] }); });
    KOMPETENZEN.forEach(function (c) { katalog.competencies.push({ id: eid("competency", c[0]), title: c[1], topicIds: [] }); });

    LERNFELDER.forEach(function (lf, i) {
      var feld = {
        id: eid("field", lf[1]), yearId: eid("year", String(lf[0])), label: lf[2], title: lf[3],
        order: LERNFELDER.filter(function (x, j) { return j < i && x[0] === lf[0]; }).length + 1,
        topicIds: [], competencyIds: []
      };
      katalog.fields.push(lf[1] === "lf01" ? ja(feld) : nein(feld));
    });

    /* Lektionen: die Etappen aus daten.js. Nur e1 ist verfügbar. */
    daten.ETAPPEN.forEach(function (e, i) {
      var lektion = {
        id: eid("lesson", e.id), fieldId: eid("field", "lf01"), label: "Etappe " + e.nr, title: e.titel, order: i + 1,
        objectives: [e.ziel], topicIds: [], competencyIds: []
      };
      if (e.id === "e1") {
        lektion.completionRuleId = eid("rule", "e1-abschluss");
        lektion.topicIds = THEMEN.map(function (t) { return eid("topic", t[0]); });
        lektion.competencyIds = KOMPETENZEN.map(function (c) { return eid("competency", c[0]); });
        katalog.lessons.push(ja(lektion));
      } else {
        katalog.lessons.push(nein(lektion));
      }
    });

    /* Quellen: nur die Fallmappendokumente der Etappe e1. */
    var e1 = daten.ETAPPEN.filter(function (e) { return e.id === "e1"; })[0];
    e1.dokumente.forEach(function (dokId) {
      var dok = daten.DOKUMENTE.filter(function (d) { return d.id === dokId; })[0];
      katalog.sources.push({
        id: eid("source", dokId.toLowerCase()), title: dok.titel, contentRef: "daten:DOKUMENTE:" + dokId,
        anchors: dok.zeilen.map(function (z) { return z[0]; })
      });
    });

    katalog.gradingRules.push({ id: eid("rule", "lf01-frage"), gradingVersion: "lf01-1", scoringMode: "categorical", registryKey: "LF01Bewertung.bewerteFrage" });
    katalog.gradingRules.push({ id: eid("rule", "lf01-beleg"), gradingVersion: "lf01-1", scoringMode: "categorical", registryKey: "LF01Bewertung.bewerteProdukt" });

    E1_ABSCHNITTE.forEach(function (a, i) {
      katalog.sections.push(ja({
        id: eid("section", a.slug), lessonId: eid("lesson", "e1"), title: a.titel, shortTitle: a.kurz || a.titel, order: i + 1, kind: a.art,
        contentRef: a.ref, anchors: [],
        topicIds: a.themen.map(function (t) { return eid("topic", t); }),
        competencyIds: a.komp.map(function (c) { return eid("competency", c); })
      }));
    });

    function quellenRefs(auszuege, quellen) {
      var liste = [];
      (auszuege || []).forEach(function (a) {
        var teile = String(a).split(":");
        liste.push({ sourceId: eid("source", teile[0].toLowerCase()), anchorIds: teile[1] ? teile[1].split(",") : [] });
      });
      (quellen || []).forEach(function (q) { liste.push({ sourceId: eid("source", q.toLowerCase()), anchorIds: [] }); });
      return liste;
    }
    function themenVon(slugs) {
      var t = {}; var k = {};
      slugs.forEach(function (s) {
        var abschnitt = E1_ABSCHNITTE.filter(function (a) { return a.slug === s; })[0];
        abschnitt.themen.forEach(function (x) { t[x] = true; });
        abschnitt.komp.forEach(function (x) { k[x] = true; });
      });
      return {
        topicIds: Object.keys(t).map(function (x) { return eid("topic", x); }),
        competencyIds: Object.keys(k).map(function (x) { return eid("competency", x); })
      };
    }

    var pflicht = [];
    var ordnung = 0;
    daten.FRAGEN.filter(function (q) { return q.etappe === "e1"; }).forEach(function (q) {
      var wissen = WISSEN_ZU_AUFGABE[q.id];
      var zuordnung = themenVon(wissen);
      ordnung += 1;
      pflicht.push(eid("task", q.id));
      katalog.tasks.push(ja({
        id: eid("task", q.id), sectionId: eid("section", "e1-verstaendnis"), title: q.frage, order: ordnung,
        taskType: q.typ, promptRef: "daten:FRAGEN:" + q.id,
        topicIds: zuordnung.topicIds, competencyIds: zuordnung.competencyIds,
        knowledgeRefs: wissen.map(function (s) { return { sectionId: eid("section", s), role: "primary" }; }),
        sourceRefs: quellenRefs(q.auszug, null),
        assessmentMethod: { gradingRuleId: eid("rule", "lf01-frage"), gradingVersion: "lf01-1", scoringMode: "categorical" }
      }));
    });
    daten.PRODUKTE.filter(function (p) { return p.etappe === "e1"; }).forEach(function (p) {
      var wissen = WISSEN_ZU_AUFGABE[p.id];
      var zuordnung = themenVon(wissen);
      var quellen = [];
      p.felder.forEach(function (f) { (f.quellen || []).forEach(function (q) { if (quellen.indexOf(q) === -1) quellen.push(q); }); });
      pflicht.push(eid("task", p.id));
      katalog.tasks.push(ja({
        id: eid("task", p.id), sectionId: eid("section", "e1-handlung"), title: p.titel, order: 1,
        taskType: "composite", promptRef: "daten:PRODUKTE:" + p.id,
        topicIds: zuordnung.topicIds, competencyIds: zuordnung.competencyIds,
        knowledgeRefs: wissen.map(function (s) { return { sectionId: eid("section", s), role: "primary" }; }),
        sourceRefs: quellenRefs(null, quellen),
        assessmentMethod: { gradingRuleId: eid("rule", "lf01-beleg"), gradingVersion: "lf01-1", scoringMode: "categorical" }
      }));
    });

    katalog.completionRules.push({
      id: eid("rule", "e1-abschluss"), scopeId: eid("lesson", "e1"), version: "e1-1", requiredTaskIds: pflicht,
      definition: "Bearbeitet heißt: mindestens ein protokollierter Versuch pro Pflichtaufgabe. Es ist kein Bestehen."
    });

    /* Lehrjahrestest und Lernfeldtest: sichtbar, nicht verfügbar, ohne Aufgaben. */
    katalog.years.forEach(function (j, i) {
      katalog.assessments.push(nein({
        id: eid("assessment", "jahrestest-" + (i + 1)), scopeId: j.id, title: "Lehrjahrestest " + (i + 1) + ". Lehrjahr",
        order: 1, formVersion: "0", items: [], topicIds: [], competencyIds: []
      }));
    });
    katalog.fields.forEach(function (f) {
      var slug = f.id.split(":")[2];
      katalog.assessments.push(nein({
        id: eid("assessment", "feldtest-" + slug), scopeId: f.id, title: "Lernfeldtest " + f.label,
        order: 2, formVersion: "0", items: [], topicIds: [], competencyIds: []
      }));
    });

    katalog.migrationMap.push({
      legacyStorageKey: "academy." + M + ".lf01", legacyPosition: "e1",
      yearId: eid("year", "1"), fieldId: eid("field", "lf01"), lessonId: eid("lesson", "e1"), sectionId: eid("section", "e1-orientierung")
    });
    return katalog;
  }

  /* contentRef lesen: "etappe:e1/ziel;praxis:4;wissen:0,1;begriffe:0,1;diagramm:d2;fragen;produkt:p1". */
  function loeseInhalt(daten, ref) {
    var treffer = /^etappe:([a-z0-9]+)\/(.+)$/.exec(String(ref || ""));
    if (!treffer) return null;
    var etappe = daten.ETAPPEN.filter(function (e) { return e.id === treffer[1]; })[0];
    if (!etappe) return null;
    var aus = { etappe: etappe, ziel: null, praxis: null, absaetze: [], begriffe: [], diagramm: null, fragen: false, produkt: null };
    treffer[2].split(";").forEach(function (teil) {
      var p = teil.split(":");
      var zahlen = (p[1] || "").split(",").filter(Boolean).map(Number);
      if (p[0] === "ziel") aus.ziel = etappe.ziel;
      else if (p[0] === "praxis") aus.praxis = String(etappe.wissen[zahlen[0]] || "").replace(/^Beispiel:\s*/, "");
      else if (p[0] === "wissen") zahlen.forEach(function (n) { if (etappe.wissen[n]) aus.absaetze.push(etappe.wissen[n]); });
      else if (p[0] === "begriffe") zahlen.forEach(function (n) { if (etappe.begriffe[n]) aus.begriffe.push(etappe.begriffe[n]); });
      else if (p[0] === "diagramm") aus.diagramm = p[1];
      else if (p[0] === "fragen") aus.fragen = true;
      else if (p[0] === "produkt") aus.produkt = p[1];
    });
    return aus;
  }

  function indexiere(k) {
    var karte = {};
    SAMMLUNGEN.forEach(function (paar) {
      (k[paar[0]] || []).forEach(function (e) { if (e && typeof e.id === "string") karte[e.id] = { art: paar[1], e: e, liste: paar[0] }; });
    });
    return karte;
  }

  function elternId(art, e) {
    if (art === "field") return e.yearId;
    if (art === "lesson") return e.fieldId;
    if (art === "section") return e.lessonId;
    if (art === "task") return e.sectionId;
    if (art === "assessment") return e.scopeId;
    return null;
  }

  /* Darf diese Einheit geöffnet werden? Ein nicht verfügbarer Vorfahr sperrt den ganzen Ast.
     Abschlussregeln und Versuche sperren nichts. Der DEV-Modus kommt vom Host, nicht aus diesem Katalog. */
  function oeffenbar(k, id) {
    var karte = indexiere(k);
    var eintrag = karte[id];
    if (!eintrag) return { ok: false, reason: "Unbekannte Einheit" };
    var gesehen = 0;
    while (eintrag && gesehen < 12) {
      if (MIT_VERFUEGBARKEIT.indexOf(eintrag.art) !== -1 && eintrag.e.availability !== "available") {
        return { ok: false, reason: eintrag.e.availabilityReason || GRUND };
      }
      var eltern = elternId(eintrag.art, eintrag.e);
      eintrag = eltern ? karte[eltern] : null;
      gesehen += 1;
    }
    return { ok: true, reason: "" };
  }

  function pruefe(k, optionen) {
    var opt = optionen || {};
    var fehler = [];
    var f = function (m) { fehler.push(m); };
    if (!k || typeof k !== "object") return { ok: false, errors: ["Katalog fehlt"] };
    if (k.schemaVersion !== SCHEMA) return { ok: false, errors: ["Unbekannte Schemaversion: " + String(k.schemaVersion)] };
    if (typeof k.moduleId !== "string" || !MODULID.test(k.moduleId) || k.moduleId.length > 80) f("Ungültige moduleId");
    if (opt.moduleId && opt.moduleId !== k.moduleId) f("moduleId passt nicht zum Paket");
    if (opt.moduleVersion && opt.moduleVersion !== k.moduleVersion) f("moduleVersion passt nicht zum Paket");
    if (!SEMVER.test(String(k.contentVersion))) f("contentVersion ist keine SemVer-Version");

    var karte = {};
    SAMMLUNGEN.forEach(function (paar) {
      var liste = k[paar[0]];
      if (!Array.isArray(liste)) { f("Sammlung fehlt: " + paar[0]); return; }
      liste.forEach(function (e) {
        if (!e || typeof e.id !== "string") { f("Eintrag ohne ID in " + paar[0]); return; }
        var teile = e.id.split(":");
        if (teile.length !== 3 || teile[0] !== k.moduleId || teile[1] !== paar[1] || teile[2].length > 64 || !SLUG.test(teile[2])) {
          f("Ungültige ID: " + e.id);
        }
        if (karte[e.id]) f("Doppelte ID: " + e.id);
        else karte[e.id] = { art: paar[1], e: e };
        VERBOTENE_SCHLUESSEL.forEach(function (s) { if (Object.prototype.hasOwnProperty.call(e, s)) f("Metadaten dürfen den Laufzeitmodus nicht setzen: " + e.id + "." + s); });
      });
    });

    var art = function (id) { return karte[id] ? karte[id].art : null; };
    var mussSein = function (id, erlaubt, wo) { if (art(id) === null || erlaubt.indexOf(art(id)) === -1) f("Verweis ohne Ziel (" + wo + "): " + id); };
    var reihen = {};

    Object.keys(karte).forEach(function (id) {
      var a = karte[id].art; var e = karte[id].e;
      if (MIT_VERFUEGBARKEIT.indexOf(a) !== -1) {
        if (e.availability !== "available" && e.availability !== "unavailable") f("availability fehlt: " + id);
        if (e.availability === "unavailable" && !(typeof e.availabilityReason === "string" && e.availabilityReason)) f("availabilityReason fehlt: " + id);
        if (!Number.isInteger(e.order) || e.order < 1) f("order ungültig: " + id);
        if (typeof e.title !== "string" || !e.title) f("title fehlt: " + id);
        var eltern = elternId(a, e);
        if (a !== "year") {
          if (a === "assessment") mussSein(eltern, ["year", "field", "lesson"], id);
          else mussSein(eltern, [{ field: "year", lesson: "field", section: "lesson", task: "section" }[a]], id);
          var schl = a + "|" + eltern;
          reihen[schl] = reihen[schl] || {};
          if (reihen[schl][e.order]) f("order doppelt unter " + eltern + ": " + e.order);
          reihen[schl][e.order] = true;
          if (e.availability === "available" && karte[eltern] && karte[eltern].e.availability === "unavailable") f("Verfügbar unter nicht verfügbarem Vorfahr: " + id);
        } else {
          var jr = "year|";
          reihen[jr] = reihen[jr] || {};
          if (reihen[jr][e.order]) f("order doppelt bei Lehrjahren: " + e.order);
          reihen[jr][e.order] = true;
        }
      }
      (e.topicIds || []).forEach(function (t) { mussSein(t, ["topic"], id); });
      (e.competencyIds || []).forEach(function (c) { mussSein(c, ["competency"], id); });
      ["contentRef", "promptRef"].forEach(function (feld) {
        var wert = e[feld];
        if (wert == null) return;
        if (typeof wert !== "string" || /^[a-zA-Z]:[\\/]|^[\\/]|:\/\/|\.\./.test(wert)) f("Unzulässiger " + feld + ": " + id);
      });
      if (a === "section" && e.availability === "available" && !e.contentRef) f("contentRef fehlt: " + id);
      if (a === "task") {
        if (e.availability === "available") {
          if (!e.promptRef) f("promptRef fehlt: " + id);
          if (!Array.isArray(e.knowledgeRefs) || e.knowledgeRefs.length === 0) f("Keine Wissensverknüpfung: " + id);
        }
        (e.knowledgeRefs || []).forEach(function (r) {
          mussSein(r.sectionId, ["section"], id);
          var ziel = karte[r.sectionId];
          if (ziel && ziel.e.kind !== "knowledge" && ziel.e.kind !== "mixed") f("Wissensverweis zeigt nicht auf Wissen: " + id);
          if (ziel && e.availability === "available" && ziel.e.availability !== "available") f("Wissensverweis auf nicht verfügbaren Abschnitt: " + id);
        });
        (e.sourceRefs || []).forEach(function (r) {
          mussSein(r.sourceId, ["source"], id);
          var q = karte[r.sourceId];
          (r.anchorIds || []).forEach(function (ank) { if (q && (q.e.anchors || []).indexOf(ank) === -1) f("Unbekannter Anker " + ank + " in " + id); });
        });
        var m = e.assessmentMethod;
        if (e.availability === "available" && !m) f("assessmentMethod fehlt: " + id);
        if (m) {
          mussSein(m.gradingRuleId, ["rule"], id);
          if (m.scoringMode !== "points" && m.scoringMode !== "categorical") f("scoringMode ungültig: " + id);
          if (m.scoringMode === "points" && !(Number.isInteger(m.maxPoints) && m.maxPoints > 0)) f("maxPoints ungültig: " + id);
        }
      }
      if (a === "assessment") {
        if (!Array.isArray(e.items)) f("items fehlt: " + id);
        else if (e.availability === "available" && !e.items.some(function (i) { return i.required; })) f("Verfügbare Kontrolle ohne Pflichtposition: " + id);
        else if (e.availability === "unavailable" && e.items.length > 0) f("Nicht verfügbare Kontrolle darf keine erfundenen Aufgaben tragen: " + id);
        (e.items || []).forEach(function (i) { mussSein(i.taskId, ["task"], id); });
      }
      if (a === "lesson" && e.completionRuleId) mussSein(e.completionRuleId, ["rule"], id);
    });

    (k.completionRules || []).forEach(function (r) {
      mussSein(r.scopeId, ["lesson", "field", "year"], r.id);
      (r.requiredTaskIds || []).forEach(function (t) {
        mussSein(t, ["task"], r.id);
        var o = oeffenbar(k, t);
        if (!o.ok) f("Pflichtaufgabe nicht verfügbar: " + t);
      });
    });
    (k.migrationMap || []).forEach(function (m) {
      ["yearId", "fieldId", "lessonId", "sectionId"].forEach(function (s) { mussSein(m[s], [s.replace("Id", "")], "migrationMap"); });
    });
    return { ok: fehler.length === 0, errors: fehler };
  }

  return {
    SCHEMA: SCHEMA, MODULVERSION: MODULVERSION, INHALTSVERSION: INHALTSVERSION, GRUND: GRUND, LERNFELDER: LERNFELDER,
    baue: baue, pruefe: pruefe, oeffenbar: oeffenbar, loeseInhalt: loeseInhalt, indexiere: indexiere, elternId: elternId
  };
});
