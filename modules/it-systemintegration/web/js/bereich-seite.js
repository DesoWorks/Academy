/* Baut Start, Fachwissen, Übungen, Werkzeuge und Tests aus dem bestehenden Katalog. */
(function () {
  "use strict";
  var hilfe = window.KATALOG_HILFE;
  var body = document.body;
  var page = body.getAttribute("data-page") || "";
  var base = body.getAttribute("data-base") || "";
  var ziel = document.getElementById("bereich-inhalt");
  if (!hilfe || !ziel) return;

  var PIKTOGRAMM = {
    betrieb: '<path d="M8 44V18h10V8h12v10h10v26"/><path d="M18 44v-8h12v8M14 24h4M22 24h4M30 24h4M14 32h4M30 32h4"/>',
    hardware: '<rect x="10" y="8" width="28" height="20" rx="2"/><path d="M18 36h12M24 28v8"/>',
    netzwerke: '<circle cx="12" cy="34" r="4"/><circle cx="36" cy="34" r="4"/><circle cx="24" cy="12" r="4"/><path d="M15.2 30.2 20.6 15.4M32.8 30.2 27.4 15.4M16 34h16"/>',
    sicherheit: '<path d="M24 6 38 12v12c0 9-6 14-14 18-8-4-14-9-14-18V12z"/>',
    daten: '<rect x="8" y="10" width="32" height="28" rx="2"/><path d="M8 18h32M18 18v20M8 28h32"/>',
    support: '<path d="M8 12h22v12H16l-6 5v-5H8z"/><path d="M20 24h16v10h-6l-4 4v-4h-6z"/>'
  };
  var WERKZEUG = {
    "raid-labor": '<ellipse cx="24" cy="14" rx="14" ry="5"/><path d="M10 14v8c0 3 6 5 14 5s14-2 14-5v-8M10 22v8c0 3 6 5 14 5s14-2 14-5v-8"/>',
    "windows-werkzeugkiste": '<rect x="8" y="10" width="32" height="24" rx="2"/><path d="M8 18h32M22 18v16"/>',
    "lf3-zahlensysteme": '<path d="M10 16h8M10 24h8M10 32h8M28 14v20M36 14v20"/>',
    "lf3-einheiten": '<rect x="8" y="22" width="8" height="14"/><rect x="20" y="14" width="8" height="22"/><rect x="32" y="8" width="8" height="28"/>',
    "lf3-ipv4-rechner": '<circle cx="12" cy="34" r="4"/><circle cx="36" cy="34" r="4"/><circle cx="24" cy="12" r="4"/><path d="M15 31 21 16M33 31 27 16M16 34h16"/>',
    "bwl-werkstatt": '<rect x="10" y="8" width="28" height="32" rx="2"/><path d="M16 16h16M16 24h16M16 32h10"/>',
    "pc-explorer": '<rect x="10" y="8" width="28" height="20" rx="2"/><path d="M18 36h12M24 28v8"/>'
  };

  function el(tag, klasse, text) {
    var node = document.createElement(tag);
    if (klasse) node.className = klasse;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function fortschritt(id) {
    return window.LERNFORTSCHRITT && window.LERNFORTSCHRITT.abgeschlossen(id);
  }

  function begonnen(id) {
    return window.LERNFORTSCHRITT && window.LERNFORTSCHRITT.begonnen && window.LERNFORTSCHRITT.begonnen(id);
  }

  function lernstatus(id) {
    if (fortschritt(id)) return "Abgeschlossen";
    if (begonnen(id)) return "Begonnen";
    return "Offen";
  }

  function jahrUndFeld(row) {
    var jahr = row.year ? row.year.titel : "";
    var feld = row.field && row.field.lernfeld ? row.field.lernfeld : "";
    return [jahr, feld].filter(Boolean).join(", ");
  }

  function piktogramm(id) {
    var wrap = el("span", "thema-piktogramm");
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">' + (PIKTOGRAMM[id] || "") + "</svg>";
    return wrap;
  }

  function gesperrt(text) {
    var p = el("p", "bereich-gesperrt", text);
    return p;
  }

  function lektionLink(row, label, herkunft) {
    if (!hilfe.offen(row.lesson, row.field)) {
      return gesperrt(row.lesson.titel + " – noch nicht freigegeben");
    }
    var a = el("a", "bereich-link");
    a.href = hilfe.pfad(base, row.lesson.datei);
    a.setAttribute("data-progress-id", row.lesson.fortschritt === "isoliert" ? "" : row.lesson.id);
    a.setAttribute("data-herkunft", herkunft);
    a.appendChild(el("span", "bereich-link-titel", label || row.lesson.titel));
    a.appendChild(el("span", "bereich-meta", jahrUndFeld(row)));
    a.appendChild(el("span", "bereich-status", fortschritt(row.lesson.id) ? "Geschafft" : "Offen"));
    if (fortschritt(row.lesson.id) && window.LERNFORTSCHRITT.abschlusszeichen) {
      a.appendChild(window.LERNFORTSCHRITT.abschlusszeichen());
    }
    return a;
  }

  function zaehler(done, total, name) {
    var wrap = el("div", "bereich-zaehler");
    var text = done + " von " + total + " Lektionen in " + name + " geschafft.";
    wrap.appendChild(el("p", null, text));
    var meter = el("span", "bereich-meter");
    meter.setAttribute("role", "img");
    meter.setAttribute("aria-label", text);
    var fill = el("span");
    fill.style.width = (total ? Math.round(done / total * 100) : 0) + "%";
    meter.appendChild(fill);
    wrap.appendChild(meter);
    return wrap;
  }

  function start() {
    var board = el("div", "start-dashboard");
    var weiter = el("section", "start-spalte");
    weiter.setAttribute("aria-labelledby", "weiter-titel");
    var weiterTitel = el("h2", null, "Weiterlernen");
    weiterTitel.id = "weiter-titel";
    weiter.appendChild(weiterTitel);
    var zielStand = hilfe.weiterZiel();
    var row = zielStand.row;
    if (zielStand.art === "leer" || !row) {
      weiter.appendChild(el("p", "bereich-hinweis", "Gerade ist keine Lektion zum Starten da."));
    } else {
      var karte = el("article", "bereich-karte");
      karte.appendChild(el("p", "bereich-meta", jahrUndFeld(row)));
      karte.appendChild(el("h3", null, row.lesson.titel));
      var aktion = zielStand.art === "weiter" ? "Fortsetzen" : zielStand.art === "zuletzt" ? "Zuletzt bearbeitete Lektion ansehen" : "Nächste offene Lektion";
      var link = el("a", "bereich-hauptaktion", aktion);
      link.href = hilfe.pfad(base, row.lesson.datei);
      link.setAttribute("data-progress-id", row.lesson.id);
      link.setAttribute("data-herkunft", "start");
      karte.appendChild(link);
      karte.appendChild(el("p", "bereich-status", lernstatus(row.lesson.id)));
      var feldLink = el("a", "bereich-textlink", "Zum Lernfeld");
      feldLink.href = hilfe.pfad(base, "lernfelder.html") + "#feld-" + row.field.id;
      karte.appendChild(feldLink);
      weiter.appendChild(karte);
    }
    board.appendChild(weiter);

    var stand = el("section", "start-spalte");
    stand.setAttribute("aria-labelledby", "stand-titel");
    var standTitel = el("h2", null, "Lernfortschritt");
    standTitel.id = "stand-titel";
    stand.appendChild(standTitel);
    var offenFelder = hilfe.felder().filter(function (entry) {
      return (entry.field.unterthemen || []).some(function (lesson) {
        return lesson.typ === "lektion" && lesson.fortschritt !== "isoliert" && hilfe.offen(lesson, entry.field);
      });
    });
    if (!offenFelder.length) {
      stand.appendChild(el("p", "bereich-hinweis", "Noch kein freigegebenes Lernfeld."));
    }
    offenFelder.forEach(function (entry) {
      var imFeld = hilfe.lektionen().filter(function (item) {
        return item.field.id === entry.field.id && item.lesson.typ === "lektion" && item.lesson.fortschritt !== "isoliert" && hilfe.offen(item.lesson, item.field);
      });
      var done = imFeld.filter(function (item) { return fortschritt(item.lesson.id); }).length;
      var angefangen = imFeld.filter(function (item) { return begonnen(item.lesson.id); }).length;
      stand.appendChild(zaehler(done, imFeld.length, entry.field.lernfeld || entry.field.titel));
      stand.appendChild(el("p", "bereich-status", angefangen + " begonnen, " + done + " abgeschlossen."));
    });
    var geplant = hilfe.felder().length - offenFelder.length;
    if (geplant > 0) stand.appendChild(el("p", "bereich-hinweis", geplant + " Lernfelder sind noch nicht freigegeben."));
    board.appendChild(stand);
    ziel.appendChild(board);

    var schnell = el("section", "bereich-schnell");
    schnell.setAttribute("aria-labelledby", "schnell-titel");
    var schnellTitel = el("h2", null, "Schnellzugriff");
    schnellTitel.id = "schnell-titel";
    schnell.appendChild(schnellTitel);
    var liste = el("div", "schnell-leiste");
    [
      { id: "lf3-netzmaske", label: "Netzmaske nachlesen" },
      { id: "lf3-subnetting", label: "Subnetting üben" }
    ].forEach(function (eintrag) {
      var row = hilfe.findeId(eintrag.id);
      if (!row || !hilfe.offen(row.lesson, row.field)) return;
      var a = el("a", "ui-funktion", eintrag.label);
      a.href = hilfe.pfad(base, row.lesson.datei);
      a.setAttribute("data-progress-id", row.lesson.id);
      a.setAttribute("data-herkunft", "start");
      liste.appendChild(a);
    });
    var rechner = hilfe.werkzeug("lf3-ipv4-rechner");
    if (rechner) {
      var a = el("a", "ui-funktion", "IPv4-Subnetzrechner");
      a.href = hilfe.pfad(base, rechner.datei);
      liste.appendChild(a);
    }
    var g = el("a", "ui-funktion", "Glossar");
    g.href = hilfe.pfad(base, "glossar.html");
    liste.appendChild(g);
    schnell.appendChild(liste);
    ziel.appendChild(schnell);

    if (!localStorage.getItem(hilfe.LETZTE)) {
      var erst = el("section", "bereich-erstbesuch");
      erst.appendChild(el("h2", null, "Zum Einstieg"));
      var einstieg = hilfe.einstieg("computer-grundlagen");
      if (einstieg) {
        var a = el("a", "ui-funktion", "Den Computer kennenlernen");
        a.href = hilfe.pfad(base, einstieg.datei);
        a.setAttribute("data-progress-id", einstieg.id);
        a.setAttribute("data-herkunft", "start");
        erst.appendChild(a);
      }
      var jahr = el("a", "bereich-textlink", "Zum 1. Ausbildungsjahr");
      jahr.href = hilfe.pfad(base, "lernfelder.html") + "#jahr-1";
      erst.appendChild(jahr);
      ziel.appendChild(erst);
    }
  }

  function themaAusHash() {
    var hash = location.hash || "";
    if (hash.indexOf("#thema-") !== 0) return null;
    var id = hash.slice(7);
    return hilfe.themen.find(function (thema) { return thema.id === id; }) || null;
  }

  function fachwissen() {
    var thema = themaAusHash();
    if (!thema) {
      ziel.classList.add("ist-kacheln");
      ziel.appendChild(el("p", "bereich-hinweis", "Wähle ein Thema. Die Kachel öffnet die Übersicht dazu."));
      var raster = el("div", "thema-raster");
      hilfe.themen.forEach(function (eintrag) {
        var kachel = el("a", "thema-kachel");
        kachel.href = "#thema-" + eintrag.id;
        kachel.appendChild(piktogramm(eintrag.id));
        kachel.appendChild(el("span", "thema-titel", eintrag.titel));
        kachel.appendChild(el("span", "thema-frage", eintrag.frage));
        raster.appendChild(kachel);
      });
      ziel.appendChild(raster);
      return;
    }

    ziel.classList.remove("ist-kacheln");
    var zurueck = el("p", "bereich-pfad");
    var alle = el("a", null, "Alle Themen");
    alle.href = hilfe.pfad(base, "fachwissen.html");
    zurueck.appendChild(alle);
    ziel.appendChild(zurueck);
    ziel.appendChild(el("h2", null, thema.titel));
    ziel.appendChild(el("p", "bereich-hinweis", thema.frage));
    var liste = el("ul", "bereich-liste");
    thema.lektionen.forEach(function (id) {
      var row = hilfe.findeId(id);
      var li = el("li");
      if (!row && id === "computer-grundlagen") {
        var einstieg = hilfe.einstieg(id);
        if (einstieg) {
          var a = el("a", "bereich-link");
          a.href = hilfe.pfad(base, einstieg.datei);
          a.setAttribute("data-herkunft", "thema:" + thema.id);
          a.setAttribute("data-progress-id", einstieg.id);
          a.appendChild(el("span", "bereich-link-titel", einstieg.titel));
          li.appendChild(a);
        }
      } else if (row) {
        li.appendChild(lektionLink(row, row.lesson.titel, "thema:" + thema.id));
      }
      if (li.firstChild) liste.appendChild(li);
    });
    thema.werkzeuge.forEach(function (id) {
      var tool = hilfe.werkzeug(id);
      if (!tool) return;
      var li = el("li");
      var a = el("a", "bereich-link");
      a.href = hilfe.pfad(base, tool.datei);
      a.setAttribute("data-herkunft", "thema:" + thema.id);
      a.appendChild(el("span", "bereich-link-titel", tool.titel));
      a.appendChild(el("span", "bereich-meta", "Werkzeug, keine Lektion"));
      li.appendChild(a);
      liste.appendChild(li);
    });
    ziel.appendChild(liste);
  }

  function uebungen() {
    ziel.appendChild(el("p", "bereich-hinweis", "Hier übst du. Die Lernzielkontrollen stehen unter Tests."));
    var liste = el("ul", "bereich-liste");
    var subnet = hilfe.findeId("lf3-subnetting");
    if (subnet) {
      var li = el("li");
      var block = el("div", "bereich-karte");
      block.appendChild(el("h2", null, "Subnetting: Werte zuordnen"));
      block.appendChild(el("p", null, "Die Aufgabe steckt in der Lektion. Öffne sie und wähle Schritt 3."));
      block.appendChild(lektionLink(subnet, "Lektion öffnen", "uebung"));
      li.appendChild(block);
      liste.appendChild(li);
    }
    var labor = hilfe.findeId("lf3-diagnose-pilot");
    if (labor && hilfe.offen(labor.lesson, labor.field)) {
      var laborLi = el("li");
      var laborBlock = el("div", "bereich-karte");
      laborBlock.appendChild(el("h2", null, labor.lesson.titel));
      laborBlock.appendChild(el("p", null, "Eigenständige Übung. Sie zählt nicht als Lektion im Lernfeld."));
      var a = el("a", "bereich-link");
      a.href = hilfe.pfad(base, labor.lesson.datei);
      a.setAttribute("data-herkunft", "uebung");
      a.appendChild(el("span", "bereich-link-titel", "Diagnoselabor öffnen"));
      laborBlock.appendChild(a);
      laborLi.appendChild(laborBlock);
      liste.appendChild(laborLi);
    }
    ziel.appendChild(liste);
    var tests = el("p");
    var testLink = el("a", "bereich-textlink", "Zu den Tests");
    testLink.href = hilfe.pfad(base, "tests.html");
    tests.appendChild(testLink);
    ziel.appendChild(tests);
  }

  function werkzeuge() {
    ziel.appendChild(el("p", "bereich-hinweis", "Rechner und Labore zum Ausprobieren. Sie ersetzen keine Lektion."));
    var raster = el("div", "thema-raster");
    (window.MODULE_TOOLS || []).forEach(function (tool) {
      var a = el("a", "thema-kachel werkzeug-kachel");
      a.href = hilfe.pfad(base, tool.datei);
      var zeichen = el("span", "thema-piktogramm");
      zeichen.setAttribute("aria-hidden", "true");
      zeichen.innerHTML = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">' + (WERKZEUG[tool.id] || "") + "</svg>";
      a.appendChild(zeichen);
      a.appendChild(el("span", "thema-titel", tool.titel));
      if (tool.beschreibung) a.appendChild(el("span", "thema-frage", tool.beschreibung));
      raster.appendChild(a);
    });
    ziel.appendChild(raster);
    ziel.classList.add("ist-kacheln");
  }

  function tests() {
    ziel.appendChild(el("p", "bereich-hinweis", "Wähle eine Lernzielkontrolle. Sie startet erst, wenn du sie öffnest. Nach der Abgabe bleibt sie gesperrt."));
    var liste = el("ul", "bereich-liste");
    hilfe.lektionen().filter(function (row) { return row.lesson.typ === "lernzielkontrolle"; }).forEach(function (row) {
      var li = el("li");
      var block = el("div", "bereich-karte");
      block.appendChild(el("h2", null, row.lesson.titel));
      block.appendChild(el("p", "bereich-meta", jahrUndFeld(row)));
      if (hilfe.offen(row.lesson, row.field)) {
        var a = el("a", "bereich-hauptaktion", "Lernzielkontrolle öffnen");
        a.href = hilfe.pfad(base, row.lesson.datei);
        a.setAttribute("data-progress-id", row.lesson.id);
        a.setAttribute("data-herkunft", "tests");
        block.appendChild(a);
      } else {
        block.appendChild(gesperrt("Noch nicht freigegeben"));
      }
      li.appendChild(block);
      liste.appendChild(li);
    });
    ziel.appendChild(liste);
  }

  function zeichne() {
    ziel.replaceChildren();
    ziel.classList.remove("ist-kacheln");
    if (page === "start") start();
    else if (page === "fachwissen") fachwissen();
    else if (page === "uebungen") uebungen();
    else if (page === "werkzeuge") werkzeuge();
    else if (page === "tests") tests();
  }

  zeichne();
  if (page === "fachwissen") window.addEventListener("hashchange", zeichne);
})();
