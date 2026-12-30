/* Baut die kompakte Themenübersicht aus dem zentralen MODULE_DATEN-Katalog. */
(function () {
  "use strict";
  var STORAGE_KEY = "it-ausbildung.uebersicht-aufklappzustand.v1";
  var RETURN_KEY = "it-ausbildung.uebersicht-letztes-lernfeld.v1";

  function erzeuge(tag, klasse, text) {
    var e = document.createElement(tag);
    if (klasse) e.className = klasse;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function readState() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); }
    catch (_) { return {}; }
  }
  function saveState(state) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) { /* Übersicht bleibt bedienbar. */ }
  }
  function allLessons(field) { return (field.unterthemen || []).filter(function (x) { return x.typ !== "werkzeug"; }); }
  function fieldAvailable(field) { return !!field && field.status === "verfuegbar"; }
  function isAvailable(lesson, field) {
    if (window.UEBERSICHT_STATUS && window.UEBERSICHT_STATUS.lektionAbnahme) {
      return window.UEBERSICHT_STATUS.lektionAbnahme(lesson, field);
    }
    return window.UEBERSICHT_STATUS
      ? window.UEBERSICHT_STATUS.lektionOffen(lesson, field)
      : fieldAvailable(field) && lesson.status === "verfuegbar" && !!lesson.datei;
  }
  function completionCount(lessons, field) {
    return lessons.filter(function (lesson) {
      return lesson.fortschritt !== "isoliert" && isAvailable(lesson, field) && window.LERNFORTSCHRITT && window.LERNFORTSCHRITT.abgeschlossen(lesson.id);
    }).length;
  }
  function coverage(field) {
    return window.UEBERSICHT_STATUS
      ? window.UEBERSICHT_STATUS.statusInfo(field)
      : { key: "geplant", label: "Geplant", hinweis: "", offen: false };
  }
  function makeLesson(lesson, field) {
    var li = erzeuge("li", isAvailable(lesson, field) ? "overview-lesson available" : "overview-lesson planned");
    if (isAvailable(lesson, field)) {
      var a = erzeuge("a", "overview-lesson-link");
      a.href = lesson.datei;
      if (lesson.fortschritt === "isoliert") a.setAttribute("data-herkunft", "");
      else a.setAttribute("data-progress-id", lesson.id);
      a.classList.add("unterthema-link");
      var line = erzeuge("span", "modul-titelzeile");
      line.appendChild(erzeuge("span", "unterthema-titel", lesson.titel));
      if (window.LERNFORTSCHRITT && window.LERNFORTSCHRITT.abgeschlossen(lesson.id)) line.appendChild(window.LERNFORTSCHRITT.abschlusszeichen());
      a.appendChild(line);
      if (lesson.beschreibung) a.appendChild(erzeuge("span", "modul-beschreibung", lesson.beschreibung));
      if (window.LEKTION_ART) {
        var art = window.LEKTION_ART(lesson);
        if (art) a.appendChild(erzeuge("span", "modul-status", art));
      }
      a.appendChild(erzeuge("span", "modul-status", "▸ Jetzt lernen"));
      li.appendChild(a);
    } else {
      li.setAttribute("aria-disabled", "true");
      li.appendChild(erzeuge("span", "unterthema-titel", lesson.titel));
      li.appendChild(erzeuge("span", "modul-status", coverage(field).label));
    }
    return li;
  }
  function configureDisclosure(details, summary, state, key, defaultOpen, forceOpen) {
    var saved = state[key];
    details.open = forceOpen || (typeof saved === "boolean" ? saved : defaultOpen);
    function update() {
      state[key] = details.open;
      summary.setAttribute("aria-expanded", String(details.open));
      summary.setAttribute("aria-label", summary.dataset.baseLabel + (details.open ? " – schließen" : " – öffnen"));
      saveState(state);
    }
    summary.dataset.baseLabel = summary.textContent.trim();
    update();
    details.addEventListener("toggle", update);
  }
  function makeField(field, year, state, forceOpen) {
    var details = erzeuge("details", "overview-field");
    details.dataset.fieldId = field.id;
    details.id = "feld-" + field.id;
    var summary = erzeuge("summary", "overview-field-summary");
    var title = erzeuge("span", "overview-field-title", (field.lernfeld ? field.lernfeld + " · " : "") + field.titel);
    summary.appendChild(title);
    var lessons = allLessons(field);
    var info = coverage(field);
    var completed = completionCount(lessons, field);
    var status = window.UEBERSICHT_STATUS
      ? window.UEBERSICHT_STATUS.feldzeile(field, completed)
      : info.label;
    summary.appendChild(erzeuge("span", "overview-field-count", status));
    details.dataset.coverage = info.key;
    details.dataset.access = info.offen ? "offen" : "gesperrt";
    details.appendChild(summary);
    if (lessons.length) {
      var list = erzeuge("ul", "overview-lessons");
      list.setAttribute("aria-label", "Lektionen: " + field.titel);
      lessons.forEach(function (lesson) { list.appendChild(makeLesson(lesson, field)); });
      details.appendChild(list);
    } else {
      var plannedBox = erzeuge("p", "overview-planned", coverage(field).label + " · noch keine Lerninhalte");
      plannedBox.setAttribute("aria-disabled", "true"); details.appendChild(plannedBox);
    }
    var hint = erzeuge("p", "overview-coverage-hint", coverage(field).hinweis);
    details.appendChild(hint);
    configureDisclosure(details, summary, state, "field:" + field.id, false, !!forceOpen);
    return details;
  }
  function makeYear(year, state, forceField) {
    var details = erzeuge("details", "overview-year");
    details.dataset.yearId = String(year.jahr);
    details.id = "jahr-" + year.jahr;
    var summary = erzeuge("summary", "overview-year-summary", year.titel);
    details.appendChild(summary);
    var list = erzeuge("div", "overview-fields");
    (year.module || []).filter(function (field) { return field.typ !== "werkzeug" && field.id !== "computer-grundlagen"; })
      .forEach(function (field) { list.appendChild(makeField(field, year, state, forceField === field.id)); });
    details.appendChild(list);
    configureDisclosure(details, summary, state, "year:" + year.jahr, year.jahr === 1, !!forceField);
    return details;
  }
  function makeEntry(entry) {
    var li = erzeuge("li", "modul modul-verfuegbar");
    var a = erzeuge("a", "modul-inhalt"); a.href = entry.datei;
    a.appendChild(erzeuge("span", "modul-titel", entry.titel));
    if (entry.beschreibung) a.appendChild(erzeuge("span", "modul-beschreibung", entry.beschreibung));
    a.appendChild(erzeuge("span", "modul-status", "▸ Jetzt lernen")); li.appendChild(a); return li;
  }
  /* Feldzähler ohne Neuladen nachführen: dieselbe Zählung wie beim Aufbau (completionCount/feldzeile). */
  function aktualisiereFeldzaehler() {
    var target = document.getElementById("jahre");
    if (!target || !window.UEBERSICHT_STATUS) return;
    var fields = {};
    (window.MODULE_DATEN || []).forEach(function (year) {
      (year.module || []).forEach(function (field) { fields[field.id] = field; });
    });
    target.querySelectorAll("details.overview-field[data-field-id]").forEach(function (details) {
      var field = fields[details.dataset.fieldId];
      var count = details.querySelector(".overview-field-count");
      if (!field || !count) return;
      count.textContent = window.UEBERSICHT_STATUS.feldzeile(field, completionCount(allLessons(field), field));
      /* Zugänglicher Name muss dem sichtbaren Zähler folgen, sonst widerspricht aria-label dem Lernstand. */
      var summary = count.closest("summary");
      if (summary) {
        summary.dataset.baseLabel = summary.textContent.trim();
        summary.setAttribute("aria-label", summary.dataset.baseLabel + (details.open ? " – schließen" : " – öffnen"));
      }
    });
  }
  window.addEventListener("lernfortschritt-geaendert", aktualisiereFeldzaehler);
  window.addEventListener("pageshow", function (event) { if (event.persisted) aktualisiereFeldzaehler(); });

  function init() {
    var target = document.getElementById("jahre");
    var years = window.MODULE_DATEN || [];
    if (!target) return;
    target.textContent = "";
    var state = readState();
    if (window.UEBERSICHT_STATUS && window.UEBERSICHT_STATUS.abnahmeSetzen) {
      var abnahme = erzeuge("section", "interne-abnahme");
      abnahme.setAttribute("aria-labelledby", "abnahme-titel");
      var an = window.UEBERSICHT_STATUS.abnahmeAktiv();
      var abnahmeTitel = erzeuge("h2", null, an ? "Interne Abnahme ist an" : "Interne Abnahme");
      abnahmeTitel.id = "abnahme-titel";
      abnahme.appendChild(abnahmeTitel);
      abnahme.appendChild(erzeuge("p", null, "Keine Produktfreigabe. Der Katalogstatus bleibt unverändert. Lernfortschritt und die Sperre nach einer Lernzielkontrolle bleiben. Das ATHENA-Live-Tor bleibt zu."));
      var schalter = erzeuge("button", "knopf", an ? "Interne Abnahme schließen" : "Interne Abnahme öffnen");
      schalter.type = "button";
      schalter.addEventListener("click", function () {
        window.UEBERSICHT_STATUS.abnahmeSetzen(!an);
        window.location.reload();
      });
      abnahme.appendChild(schalter);
      target.appendChild(abnahme);
    }
    var returningField = "";
    try { returningField = sessionStorage.getItem(RETURN_KEY) || ""; } catch (_) {}
    var entry = window.MODULE_EINSTIEG || [];
    if (entry.length) {
      var section = erzeuge("section", "overview-entry");
      section.setAttribute("aria-labelledby", "einstieg-titel");
      var h = erzeuge("h2", null, "Einstieg"); h.id = "einstieg-titel"; section.appendChild(h);
      var list = erzeuge("ul", "modul-liste"); entry.forEach(function (m) { list.appendChild(makeEntry(m)); }); section.appendChild(list); target.appendChild(section);
    }
    years.forEach(function (year) {
      var detail = makeYear(year, state, returningField);
      if (returningField) {
        var hasField = detail.querySelector('[data-field-id="' + returningField.replace(/"/g, "") + '"]');
        if (hasField) { detail.open = true; hasField.open = true; }
      }
      target.appendChild(detail);
    });
    if (window.UEBERSICHT_STATUS) {
      var legend = erzeuge("details", "overview-legend");
      var legendTitle = erzeuge("summary", null, "Was die Status bedeuten");
      legend.appendChild(legendTitle);
      legend.appendChild(erzeuge("p", null, "Noch nicht freigegebene Felder bleiben in der Reihe sichtbar. Starten kannst du sie noch nicht."));
      legend.appendChild(erzeuge("p", null, "Die interne Abnahme öffnet vorhandene Lektionen nur auf diesem Gerät. Das ist keine öffentliche Freigabe."));
      var definition = erzeuge("dl");
      Object.keys(window.UEBERSICHT_STATUS.abdeckung).forEach(function (key) {
        var item = window.UEBERSICHT_STATUS.abdeckung[key];
        var row = erzeuge("div");
        row.appendChild(erzeuge("dt", null, item.label));
        row.appendChild(erzeuge("dd", null, item.hinweis));
        definition.appendChild(row);
      });
      legend.appendChild(definition);
      target.appendChild(legend);
    }
    var tools = document.body.getAttribute("data-page") === "lernfelder" ? [] : (window.MODULE_TOOLS || []);
    if (tools.length) {
      var toolsSection = erzeuge("section", "overview-tools");
      toolsSection.setAttribute("aria-labelledby", "tools-titel");
      var toolsHeading = erzeuge("h2", null, "Tools & Nachschlagen");
      toolsHeading.id = "tools-titel";
      toolsSection.appendChild(toolsHeading);
      var toolsList = erzeuge("ul", "modul-liste");
      tools.forEach(function (tool) { toolsList.appendChild(makeEntry(tool)); });
      toolsSection.appendChild(toolsList);
      target.appendChild(toolsSection);
    }
    if (returningField) { try { sessionStorage.removeItem(RETURN_KEY); } catch (_) {} }
    target.addEventListener("click", function (event) {
      var link = event.target.closest("a[href]");
      if (!link) return;
      var path = link.getAttribute("href");
      var lesson = years.flatMap(function (y) { return y.module || []; }).flatMap(allLessons).find(function (x) { return x.datei === path; });
      if (lesson) {
        var field = years.flatMap(function (y) { return y.module || []; }).find(function (item) {
          return (item.unterthemen || []).some(function (topic) { return topic.id === lesson.id; });
        });
        if (field) { try { sessionStorage.setItem(RETURN_KEY, field.id); } catch (_) {} }
      }
      if (lesson) {
        var progressId = lesson.id;
        if (window.LERNFORTSCHRITT && window.LERNFORTSCHRITT.abgeschlossen(progressId)) {
          link.dataset.completed = "true";
        }
      }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
