/* Sechs Bereiche oben. Eine Seitenleiste nur, wenn der Bereich sie braucht. */
(function () {
  "use strict";
  var body = document.body;
  var page = body.getAttribute("data-page") || "overview";
  var base = body.getAttribute("data-base") || "";
  if (window.UEBERSICHT_STATUS && !window.UEBERSICHT_STATUS.lektionAbnahme) {
    var abnahmeStatus = window.UEBERSICHT_STATUS;
    var abnahmeKey = "it-ausbildung.interne-abnahme.v1";
    abnahmeStatus.abnahmeKey = abnahmeKey;
    abnahmeStatus.abnahmeAktiv = function () {
      try { return localStorage.getItem(abnahmeKey) === "1"; }
      catch (e) { return false; }
    };
    abnahmeStatus.abnahmeSetzen = function (an) {
      try {
        if (an) localStorage.setItem(abnahmeKey, "1");
        else localStorage.removeItem(abnahmeKey);
        return abnahmeStatus.abnahmeAktiv() === !!an;
      } catch (e) { return false; }
    };
    abnahmeStatus.lektionAbnahme = function (lesson, field) {
      if (abnahmeStatus.lektionOffen(lesson, field)) return true;
      if (!abnahmeStatus.abnahmeAktiv()) return false;
      return !!(field && lesson && lesson.status === "verfuegbar" && lesson.datei);
    };
  }
  var hilfe = window.KATALOG_HILFE;
  var aktuelle = hilfe ? hilfe.findeSeite(page) : null;

  function el(tag, klasse, text) {
    var node = document.createElement(tag);
    if (klasse) node.className = klasse;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  var IKON = {
    start: '<path d="M4 11 12 4l8 7"/><path d="M6 10.5V20h4.2v-5h3.6v5H18V10.5"/>',
    lernfelder: '<path d="M5 6h14M5 12h14M5 18h10"/>',
    fachwissen: '<path d="M6 5h9a3 3 0 0 1 3 3v12H8a2 2 0 0 0-2 2z"/><path d="M6 5v14"/>',
    uebungen: '<path d="M5 17.5 13.5 9l3 3L8 20.5H5z"/><path d="M12 8.5l3 3"/>',
    werkzeuge: '<path d="M14.5 6.2a3.6 3.6 0 0 0-4.6 4.6L5 16l3 3 5.2-4.9a3.6 3.6 0 0 0 4.6-4.6L15 12.3 12.2 9.5z"/>',
    tests: '<rect x="5" y="4" width="14" height="16" rx="1.5"/><path d="M8 9h8M8 13h8M8 17h5"/>'
  };

  function ikon(name) {
    var span = el("span", "ui-ikon");
    span.setAttribute("aria-hidden", "true");
    span.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (IKON[name] || "") + "</svg>";
    return span;
  }

  function stylesheet() {
    var vorhanden = document.querySelector("link[href$='nav-b.css']");
    if (!vorhanden) {
      vorhanden = document.createElement("link");
      vorhanden.rel = "stylesheet";
      vorhanden.href = base + "css/nav-b.css";
    }
    document.head.appendChild(vorhanden);
  }
  stylesheet();

  var herkunft = hilfe ? hilfe.herkunft() : "";
  var bereichSeite = page === "overview" ? "start" : page;
  if (aktuelle && aktuelle.lesson) {
    if (herkunft.indexOf("thema:") === 0) bereichSeite = "fachwissen";
    else if (herkunft === "uebung") bereichSeite = "uebungen";
    else if (herkunft === "tests") bereichSeite = "tests";
    else bereichSeite = "lernfelder";
  }
  var werkzeugSeite = (window.MODULE_TOOLS || []).some(function (tool) { return tool.page === page; });
  if (werkzeugSeite) bereichSeite = "werkzeuge";

  var bereiche = [
    { label: "Start", page: "start", href: "index.html" },
    { label: "Lernfelder", page: "lernfelder", href: "lernfelder.html" },
    { label: "Fachwissen", page: "fachwissen", href: "fachwissen.html" },
    { label: "Übungen", page: "uebungen", href: "uebungen.html" },
    { label: "Werkzeuge", page: "werkzeuge", href: "werkzeuge.html" },
    { label: "Tests", page: "tests", href: "tests.html" }
  ];

  var leiste = el("nav", "bereich-leiste-nav");
  leiste.setAttribute("aria-label", "Hauptnavigation");
  var leisteListe = el("ul", "bereich-leiste");
  bereiche.forEach(function (bereich) {
    var li = el("li");
    var a = el("a", "ui-menue");
    a.href = base + bereich.href;
    a.appendChild(ikon(bereich.page));
    a.appendChild(el("span", null, bereich.label));
    if (bereich.page === bereichSeite) a.setAttribute("aria-current", "page");
    li.appendChild(a);
    leisteListe.appendChild(li);
  });
  leiste.appendChild(leisteListe);

  var werkzeuge = el("div", "kopf-werkzeuge");
  var glossar = el("a", "glossar-sprung ui-funktion", "Glossar");
  var dateiname = location.pathname.slice(location.pathname.lastIndexOf("/") + 1) || "index.html";
  glossar.href = base + "glossar.html?von=" + encodeURIComponent(dateiname);
  if (page === "glossary") glossar.setAttribute("aria-current", "page");
  var optionsHost = el("div", "nav-options");
  optionsHost.id = "nav-options";
  werkzeuge.append(glossar, optionsHost);

  function fertig(id) {
    return !!(id && window.LERNFORTSCHRITT && window.LERNFORTSCHRITT.abgeschlossen(id));
  }

  function mitStand(link, id) {
    if (fertig(id) && window.LERNFORTSCHRITT && window.LERNFORTSCHRITT.abschlusszeichen) {
      link.appendChild(window.LERNFORTSCHRITT.abschlusszeichen());
    }
  }

  function fachwissenLeiste() {
    var nav = el("nav", "kontext-nav");
    nav.setAttribute("aria-label", "Fachgebiete und Unterthemen");
    body.classList.add("hat-kontext");
    var aktiv = (location.hash || "").indexOf("#thema-") === 0 ? location.hash.slice(7) : "";
    var liste = el("ul", "kontext-liste");
    hilfe.themen.forEach(function (thema) {
      var li = el("li");
      var a = el("a", "ui-seite", thema.titel);
      a.href = "#thema-" + thema.id;
      if (thema.id === aktiv) a.setAttribute("aria-current", "true");
      li.appendChild(a);
      if (thema.id === aktiv) {
        var unter = el("ul");
        thema.lektionen.forEach(function (id) {
          var row = hilfe.findeId(id);
          var einstieg = !row && hilfe.einstieg ? hilfe.einstieg(id) : null;
          var sub = el("li");
          if (row && !hilfe.offen(row.lesson, row.field)) {
            sub.appendChild(el("span", "kontext-gesperrt", row.lesson.titel + " – noch nicht freigegeben"));
          } else if (row || einstieg) {
            var lesson = row ? row.lesson : einstieg;
            var link = el("a", "ui-seite", lesson.titel);
            link.href = hilfe.pfad(base, lesson.datei);
            link.setAttribute("data-progress-id", lesson.id);
            link.setAttribute("data-herkunft", "thema:" + thema.id);
            mitStand(link, lesson.id);
            sub.appendChild(link);
          }
          if (sub.firstChild) unter.appendChild(sub);
        });
        li.appendChild(unter);
      }
      liste.appendChild(li);
    });
    nav.appendChild(liste);
    return nav;
  }

  function lernfeldLeiste() {
    var nav = el("nav", "kontext-nav");
    nav.setAttribute("aria-label", "Ausbildungsjahre und Lernfelder");
    body.classList.add("hat-kontext");
    var liste = el("div", "kontext-liste");
    var hash = location.hash || "";
    (window.MODULE_DATEN || []).forEach(function (year) {
      var gruppe = el("details", "kontext-gruppe");
      gruppe.open = true;
      var jahr = el("summary", "kontext-jahr ui-seite", year.titel);
      gruppe.appendChild(jahr);
      var felder = el("ul");
      (year.module || []).forEach(function (field) {
        if (field.id === "computer-grundlagen" || field.typ === "werkzeug") return;
        var li = el("li");
        var name = (field.lernfeld ? field.lernfeld + ": " : "") + field.titel;
        var a = el("a", "ui-seite");
        a.href = "#feld-" + field.id;
        a.title = name;
        a.appendChild(el("span", "ui-seite-kurz", field.lernfeld || "Lernfeld"));
        a.appendChild(el("span", "ui-seite-lang", field.titel));
        if (hash === "#feld-" + field.id) {
          a.setAttribute("aria-current", "true");
          a.appendChild(el("span", "ui-aktiv", "Ausgewählt"));
        }
        li.appendChild(a);
        felder.appendChild(li);
      });
      gruppe.appendChild(felder);
      liste.appendChild(gruppe);
    });
    nav.appendChild(liste);
    return nav;
  }

  function lektionsLeiste() {
    var nav = el("nav", "kontext-nav");
    nav.setAttribute("aria-label", "Kapitel und Lernschritte");
    body.classList.add("hat-kontext");
    var zurueck = el("a", "kontext-zurueck ui-seite");
    if (herkunft.indexOf("thema:") === 0) {
      var themaId = herkunft.slice(6);
      var thema = (hilfe.themen || []).find(function (item) { return item.id === themaId; });
      zurueck.href = base + "fachwissen.html#thema-" + themaId;
      zurueck.textContent = thema ? "Zurück zu " + thema.titel : "Zurück zum Thema";
    } else if (herkunft === "uebung") {
      zurueck.href = base + "uebungen.html";
      zurueck.textContent = "Zurück zu den Übungen";
    } else {
      zurueck.href = base + "lernfelder.html#feld-" + aktuelle.field.id;
      zurueck.textContent = "Zum Lernfeld";
    }
    nav.appendChild(zurueck);
    var schritte = document.querySelector("nav.schritte");
    if (schritte) nav.appendChild(schritte);
    var liste = el("ul", "kontext-liste");
    (aktuelle.field.unterthemen || []).forEach(function (lesson) {
      if (lesson.typ === "werkzeug") return;
      var li = el("li");
      if (!hilfe.offen(lesson, aktuelle.field)) {
        li.appendChild(el("span", "kontext-gesperrt", lesson.titel + " – noch nicht freigegeben"));
      } else {
        var a = el("a", "ui-seite", lesson.titel);
        a.href = hilfe.pfad(base, lesson.datei);
        if (lesson.fortschritt !== "isoliert") a.setAttribute("data-progress-id", lesson.id);
        if (herkunft) a.setAttribute("data-herkunft", herkunft);
        if (lesson.page === page) a.setAttribute("aria-current", "page");
        if (window.LEKTION_ART) {
          var art = window.LEKTION_ART(lesson);
          if (art) a.appendChild(el("span", "ui-seite-art", " " + art));
        }
        mitStand(a, lesson.id);
        li.appendChild(a);
      }
      liste.appendChild(li);
    });
    nav.appendChild(liste);
    return nav;
  }

  function fachwissenSichtbar() {
    return (location.hash || "").indexOf("#thema-") === 0;
  }

  var seite = null;
  if (page === "lernfelder") seite = lernfeldLeiste();
  else if (page === "fachwissen" && hilfe && fachwissenSichtbar()) seite = fachwissenLeiste();
  else if (aktuelle && aktuelle.lesson && aktuelle.lesson.typ === "lektion") seite = lektionsLeiste();

  var header = body.querySelector("header.kopf");
  if (header) header.appendChild(werkzeuge);
  else body.insertBefore(werkzeuge, body.firstChild);

  function nachKopf(node) {
    if (!node) return;
    if (header && header.nextSibling) body.insertBefore(node, header.nextSibling);
    else if (header) header.insertAdjacentElement("afterend", node);
    else body.insertBefore(node, body.firstChild);
  }
  nachKopf(seite);
  nachKopf(leiste);

  if (hilfe && aktuelle && aktuelle.lesson && aktuelle.lesson.typ !== "lektion") {
    var testPfad = el("p", "bereich-pfad");
    var testZurueck = el("a", null, "Zurück zu den Tests");
    testZurueck.href = base + "tests.html";
    testPfad.appendChild(testZurueck);
    var testMain = document.getElementById("hauptinhalt");
    if (testMain) testMain.insertBefore(testPfad, testMain.firstChild);
  }
  if (werkzeugSeite) {
    var toolPfad = el("p", "bereich-pfad");
    var toolZurueck = el("a", null, "Zurück zu den Werkzeugen");
    toolZurueck.href = base + "werkzeuge.html";
    toolPfad.appendChild(toolZurueck);
    var toolMain = document.getElementById("hauptinhalt");
    if (toolMain) toolMain.insertBefore(toolPfad, toolMain.firstChild);
  }

  if (hilfe) {
    if (page) {
      var aktuelleLektion = hilfe.findeId(page) || hilfe.findeSeite(page);
      if (aktuelleLektion && aktuelleLektion.lesson.fortschritt !== "isoliert") hilfe.merkeLektion(aktuelleLektion.lesson.id);
    }
    document.addEventListener("click", function (event) {
      var link = event.target && event.target.closest ? event.target.closest("a[href]") : null;
      if (!link) return;
      var id = link.getAttribute("data-progress-id");
      if (id) hilfe.merkeLektion(id);
      if (link.hasAttribute("data-herkunft")) hilfe.merkeHerkunft(link.getAttribute("data-herkunft"));
      else if (id && !(link.closest && link.closest(".kontext-nav"))) hilfe.merkeHerkunft("");
    }, true);
    if (page === "fachwissen") {
      window.addEventListener("hashchange", function () {
        var alt = document.querySelector(".kontext-nav");
        if (alt) alt.remove();
        body.classList.remove("hat-kontext");
        var neu = fachwissenSichtbar() ? fachwissenLeiste() : null;
        if (neu) leiste.insertAdjacentElement("afterend", neu);
      });
    }
    if (page === "lernfelder") {
      /* Auswahl in der linken Navigation: Lernfeld sofort öffnen, dorthin scrollen, Eintrag markieren.
         Die Übersicht (startseite.js) baut ihre Blöcke als details#feld-<id>; hier wird nur geöffnet. */
      var ruhig = function () {
        return document.documentElement.classList.contains("ruhige-ansicht") ||
          !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      };
      var feldId = function (hashWert) {
        return (hashWert || "").indexOf("#feld-") === 0 ? hashWert.slice(6) : "";
      };
      var oeffneFeld = function (id) {
        var feld = id ? document.getElementById("feld-" + id) : null;
        if (!feld || feld.tagName !== "DETAILS") return false;
        var jahr = feld.closest ? feld.closest("details.overview-year") : null;
        if (jahr) jahr.open = true;
        feld.open = true;
        feld.scrollIntoView({ block: "start", behavior: ruhig() ? "auto" : "smooth" });
        return true;
      };
      var lernfeldNeu = function () {
        var alt = document.querySelector(".kontext-nav");
        if (alt) alt.remove();
        body.classList.remove("hat-kontext");
        var neu = lernfeldLeiste();
        if (neu) leiste.insertAdjacentElement("afterend", neu);
      };
      window.addEventListener("hashchange", function () {
        lernfeldNeu();
        oeffneFeld(feldId(location.hash));
      });
      document.addEventListener("click", function (event) {
        var link = event.target && event.target.closest ? event.target.closest(".kontext-nav a[href^='#feld-']") : null;
        if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey) return;
        var id = feldId(link.getAttribute("href"));
        if (!id) return;
        event.preventDefault();
        if (location.hash !== "#feld-" + id) { try { history.pushState(null, "", "#feld-" + id); } catch (e) { location.hash = "feld-" + id; return; } }
        lernfeldNeu();
        oeffneFeld(id);
        var neuerLink = document.querySelector('.kontext-nav a[href="#feld-' + id.replace(/"/g, "") + '"]');
        if (neuerLink && neuerLink.focus) neuerLink.focus({ preventScroll: true });
      });
      /* Direktaufruf mit #feld-…: erst nach dem Aufbau der Übersicht öffnen. */
      var beimStart = function () { oeffneFeld(feldId(location.hash)); };
      if (document.readyState === "complete") beimStart(); else window.addEventListener("load", beimStart);
    }

    /* Erledigt-Haken sofort aktualisieren, sobald ein Lernzustand gespeichert oder zurückgesetzt wird.
       Das Ereignis sendet fortschritt.js zentral; die Marken werden hier ohne Neuladen nachgeführt. */
    var stand = function () {
      if (!window.LERNFORTSCHRITT) return;
      document.querySelectorAll("a[data-progress-id]").forEach(function (a) {
        var id = a.getAttribute("data-progress-id");
        var marke = a.querySelector(".abschlusszeichen");
        var fertigJetzt = fertig(id);
        if (fertigJetzt && !marke) (a.querySelector(".modul-titelzeile") || a).appendChild(window.LERNFORTSCHRITT.abschlusszeichen());
        else if (!fertigJetzt && marke) marke.remove();
      });
    };
    window.addEventListener("lernfortschritt-geaendert", stand);
    window.addEventListener("pageshow", function (event) { if (event.persisted) stand(); });
  }

  /* Zurück nach oben: eine zentrale Schaltfläche für alle Seiten dieses Moduls.
     Erst nach spürbarem Scrollen sichtbar, am Rand, mit Platzreserve unten gegen Überdeckung. */
  (function nachOben() {
    var knopf = el("button", "nach-oben");
    knopf.type = "button";
    knopf.id = "nach-oben";
    knopf.hidden = true;
    knopf.title = "Nach oben";
    knopf.setAttribute("aria-label", "Zurück zum Seitenanfang");
    knopf.innerHTML = '<svg class="nach-oben-ring" viewBox="0 0 44 44" aria-hidden="true" focusable="false"><circle class="nach-oben-spur" cx="22" cy="22" r="20"/><circle class="nach-oben-fortschritt" cx="22" cy="22" r="20" pathLength="100"/></svg>' +
      '<svg class="nach-oben-pfeil" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V6M6 11.5l6-6 6 6"/></svg>';
    body.appendChild(knopf);
    body.classList.add("hat-nach-oben");
    var an = false, rueckweg = false, rueckStart = 0, ausblendTimer = 0;
    var ring = knopf.querySelector(".nach-oben-fortschritt");
    function ruhigAktiv() {
      return document.documentElement.classList.contains("ruhige-ansicht") ||
        !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }
    function scrollPos() {
      var s = scroller();
      return Math.max(window.pageYOffset || 0, document.documentElement.scrollTop || 0, s ? s.scrollTop || 0 : 0);
    }
    /* Ring: Anteil der noch verbleibenden Strecke. Beim Rückscrollen leert er sich vom Startpunkt bis zum Seitenanfang. */
    function ringSetzen(y) {
      if (!ring) return;
      var s = scroller();
      var gesamt = rueckweg && rueckStart > 0 ? rueckStart : Math.max(1, s.scrollHeight - s.clientHeight);
      var rest = Math.min(1, Math.max(0, y / gesamt));
      ring.style.strokeDashoffset = String(Math.round((1 - rest) * 1000) / 10);
    }
    function einblenden() {
      window.clearTimeout(ausblendTimer);
      knopf.hidden = false;
      void knopf.offsetWidth;
      knopf.classList.add("sichtbar");
    }
    function ausblenden() {
      knopf.classList.remove("sichtbar");
      window.clearTimeout(ausblendTimer);
      ausblendTimer = window.setTimeout(function () { if (!an) knopf.hidden = true; }, 260);
    }
    function ruecksetzen() {
      rueckweg = false;
      rueckStart = 0;
      if (lauf) { window.cancelAnimationFrame(lauf); lauf = 0; }
      fahrBehaelter = null;
      knopf.classList.remove("faehrt");
      knopf.removeAttribute("aria-busy");
    }
    var lauf = 0;
    var fahrBehaelter = null;
    /* Tatsächlich scrollender Behälter: das Dokument, sonst das erste Element mit Scrollstand (body, main). */
    function scroller() {
      var wurzel = document.scrollingElement || document.documentElement;
      if (wurzel.scrollTop > 0 || window.pageYOffset > 0) return wurzel;
      var kandidaten = [document.body, document.getElementById("main"), document.getElementById("hauptinhalt")];
      for (var i = 0; i < kandidaten.length; i++) {
        if (kandidaten[i] && kandidaten[i].scrollTop > 0) return kandidaten[i];
      }
      return wurzel;
    }
    function setY(y) {
      var elScroll = fahrBehaelter || scroller();
      if (elScroll === (document.scrollingElement || document.documentElement)) window.scrollTo(0, y);
      else elScroll.scrollTop = y;
    }
    function fokusNachOben() {
      var haupt = document.getElementById("hauptinhalt") || document.querySelector("main#main[tabindex]") || document.querySelector("main[tabindex='-1']");
      if (haupt && haupt.focus) haupt.focus({ preventScroll: true });
    }
    /* Smooth-Scroll der Plattform bricht im Electron-iframe ab, wenn im selben Takt der Fokus wandert.
       Der vorhandene Knopf fährt die Position deshalb selbst. Reduzierte Bewegung bleibt der harte Sprung. */
    function fahreNachOben() {
      if (lauf) window.cancelAnimationFrame(lauf);
      var start = scrollPos();
      fahrBehaelter = scroller();
      var t0 = 0;
      function schritt(now) {
        if (!t0) t0 = now;
        var p = Math.min(1, (now - t0) / 420);
        var ease = 1 - Math.pow(1 - p, 3);
        var y = Math.round(start * (1 - ease));
        setY(y);
        ringSetzen(y);
        if (p < 1 && rueckweg) lauf = window.requestAnimationFrame(schritt);
        else { lauf = 0; setY(0); ringSetzen(0); ruecksetzen(); fokusNachOben(); }
      }
      lauf = window.requestAnimationFrame(schritt);
    }
    function pruefen() {
      var y = scrollPos();
      var soll = y > Math.max(500, window.innerHeight * 0.8);
      if (rueckweg && y <= 1 && !lauf) ruecksetzen();
      ringSetzen(y);
      if (soll !== an) {
        an = soll;
        if (soll) einblenden(); else ausblenden();
      }
    }
    window.addEventListener("scroll", pruefen, { passive: true });
    /* Scrollt ein Elternelement statt des Fensters, kommt das Ereignis nur in der Erfassungsphase an. */
    document.addEventListener("scroll", pruefen, { passive: true, capture: true });
    window.addEventListener("resize", pruefen);
    /* Greift die Person selbst ein, endet der Rückweg und die Anzeige folgt wieder der Position. */
    ["wheel", "touchstart", "keydown"].forEach(function (name) {
      window.addEventListener(name, function () { if (rueckweg) { ruecksetzen(); ringSetzen(scrollPos()); } }, { passive: true });
    });
    knopf.addEventListener("click", function () {
      var ruhigScroll = ruhigAktiv();
      /* Laufzeitprüfung: zeigt im Inspektor, welcher Pfad gewählt wurde. */
      knopf.setAttribute("data-bewegung", ruhigScroll ? "ruhig" : "normal");
      rueckStart = scrollPos();
      rueckweg = !ruhigScroll && rueckStart > 1;
      if (rueckweg) { knopf.classList.add("faehrt"); knopf.setAttribute("aria-busy", "true"); }
      if (ruhigScroll) { setY(0); ringSetzen(0); ruecksetzen(); fokusNachOben(); return; }
      fahreNachOben();
    });
    pruefen();
  })();

  /* Antwortreihenfolge mischen: eine zentrale Komponente für die Übungsseiten mit statischer Optionsreihenfolge.
     Es wird nur die Anzeige umgeordnet. Options-IDs (input.value), Speicherschlüssel und Bewertung bleiben unverändert.
     Die Reihenfolge bleibt je Sitzung stabil (sessionStorage, nicht der Lernspeicher). Seiten mit eigener Mischung
     (LF3-Lektionen, LF8, LF9) und alle Lernzielkontrollen sind ausgenommen.
     Das Lernfeld folgt aus dem Seitennamen (lfN-...), weil nur wenige Seiten data-lernfeld tragen. Erfasst wird jede
     Radiogruppe, deren Optionen als label in einem gemeinsamen Container liegen (.opts, .options, .quiz-options,
     .answers, .rollen-optionen). Eine Gruppe mit positionsabhängigen Optionen (zum Beispiel "alle oben genannten")
     bleibt in der Datenreihenfolge. data-ohne-mischung am Container oder davor nimmt eine Gruppe ausdrücklich aus;
     data-gemischt zeigt eine bereits gemischte Gruppe an und verhindert eine zweite Mischung. */
  /*MISCH-START*/
  function mischOrdnung(werte, gespeichert, zufall) {
    var gleich = Array.isArray(gespeichert) && gespeichert.length === werte.length &&
      werte.every(function (w) { return gespeichert.indexOf(w) !== -1; }) &&
      gespeichert.every(function (w, i) { return gespeichert.indexOf(w) === i; });
    if (gleich) return gespeichert.slice();
    var rnd = typeof zufall === "function" ? zufall : Math.random;
    var ordnung = werte.slice();
    var verschieden = function () { return ordnung.some(function (w, k) { return w !== werte[k]; }); };
    for (var versuch = 0; versuch < 3 && (versuch === 0 || !verschieden()); versuch++) {
      for (var i = ordnung.length - 1; i > 0; i--) {
        var j = Math.floor(rnd() * (i + 1));
        var t = ordnung[i]; ordnung[i] = ordnung[j]; ordnung[j] = t;
      }
    }
    /* Rückfall: blieb die Reihenfolge trotzdem gleich, um eine Stelle drehen. */
    if (ordnung.length > 1 && !verschieden()) ordnung.push(ordnung.shift());
    return ordnung;
  }
  /* Positionsabhängig: eine Option verweist auf andere Optionen oder auf ihren Platz. Solche Gruppen werden nicht gemischt. */
  var POSITION_MUSTER = [
    /\b(alle|keine|beide|beides|nichts)\b[^.;:]{0,40}\b(oben|obigen|genannten|vorigen|vorherigen|anderen|davon|aussagen|antworten|optionen)\b/i,
    /\b(antwort|option|aussage|variante|auswahl)\s*[a-d1-4]\b/i,
    /^\s*[a-dA-D][.):]\s/,
    /\b[A-D]\s*(und|oder|sowie)\s*[A-D]\b/,
    /\b(siehe|wie)\s+oben\b|\bobige[nrsm]?\b|\boben\s+(genannt|stehend|aufgeführt)\w*/i,
    /\b(erste|zweite|dritte|letzte)[nrsm]?\s+(antwort|option|aussage|variante)\b/i
  ];
  function positionsabhaengig(texte) {
    return texte.some(function (text) {
      return POSITION_MUSTER.some(function (muster) { return muster.test(text); });
    });
  }
  /*MISCH-ENDE*/
  (function antwortenMischen() {
    var lernfeld = body.getAttribute("data-lernfeld") || (page.match(/^(lf\d+)-/) || [])[1] || "";
    var erlaubt = /^lf(1|2|4|5|6|7)$/.test(lernfeld) || page === "lf3-fehlerbild-protokoll";
    if (!erlaubt || /(lernziel|kontrolle|abnahme)/.test(page)) return;
    var wurzel = document.querySelector("main") || body;
    if (!window.MutationObserver) return;
    function lesen(schluessel) {
      try { return JSON.parse(window.sessionStorage.getItem(schluessel)); } catch (e) { return null; }
    }
    function schreiben(schluessel, wert) {
      try { window.sessionStorage.setItem(schluessel, JSON.stringify(wert)); } catch (e) { /* ohne Sitzungsspeicher: Reihenfolge nur für diesen Aufbau */ }
    }
    function ausnahme(gruppe, grund) {
      /* Nur eine Markierung für Diagnose und Tests. Sie löst keine neue Beobachtung aus und verhindert keine spätere Prüfung. */
      gruppe.setAttribute("data-gemischt-ausnahme", grund);
    }
    function gruppeMischen(gruppe) {
      /* Schon das Vorhandensein des Attributs zählt: ein leeres data-gemischt ist in JavaScript falsy und würde sonst nicht schützen. */
      if (gruppe.hasAttribute("data-gemischt")) return;
      if (gruppe.closest("[data-ohne-mischung]")) { ausnahme(gruppe, "ohne-mischung"); return; }
      var eintraege = Array.prototype.filter.call(gruppe.children, function (kind) {
        return kind.tagName === "LABEL" && kind.querySelectorAll('input[type="radio"]').length === 1;
      });
      if (eintraege.length < 2) { ausnahme(gruppe, "zu-wenige-optionen"); return; }
      var radio = function (kind) { return kind.querySelector('input[type="radio"]'); };
      var wert = function (kind) { return radio(kind).value; };
      var name = radio(eintraege[0]).getAttribute("name");
      var werte = eintraege.map(wert);
      var gleicheGruppe = eintraege.every(function (kind) { return radio(kind).getAttribute("name") === name; });
      var eindeutig = werte.every(function (w, i) { return w !== "" && werte.indexOf(w) === i; });
      if (!gleicheGruppe || !eindeutig) { ausnahme(gruppe, "uneindeutige-ids"); return; }
      if (positionsabhaengig(eintraege.map(function (kind) { return kind.textContent || ""; }))) { ausnahme(gruppe, "positionsabhaengig"); return; }
      var schluessel = "academy.antwortordnung." + page + "." + name;
      var ordnung = mischOrdnung(werte, lesen(schluessel));
      schreiben(schluessel, ordnung);
      /* Die Einträge wechseln nur ihre Plätze. Andere Geschwister (Legende, Hinweise) behalten ihre Stelle. */
      var platzhalter = eintraege.map(function (eintrag) {
        var marke = document.createComment("antwort");
        gruppe.replaceChild(marke, eintrag);
        return marke;
      });
      ordnung.forEach(function (w, i) {
        var treffer = eintraege.filter(function (eintrag) { return wert(eintrag) === w; })[0];
        gruppe.replaceChild(treffer, platzhalter[i]);
      });
      gruppe.removeAttribute("data-gemischt-ausnahme");
      gruppe.setAttribute("data-gemischt", "1");
    }
    function alle() {
      var gruppen = [];
      Array.prototype.forEach.call(wurzel.querySelectorAll('input[type="radio"]'), function (eingabe) {
        var zeile = eingabe.closest("label");
        var gruppe = zeile ? zeile.parentElement : null;
        if (gruppe && gruppen.indexOf(gruppe) === -1) gruppen.push(gruppe);
      });
      gruppen.forEach(gruppeMischen);
    }
    new MutationObserver(alle).observe(wurzel, { childList: true, subtree: true });
    alle();
  })();

  /* Darstellungsmodus der Academy (Design Harmony 2B).
     Nur in der Academy (data-academy-theme am <html>) wird der validierte Root-Wert an interne
     HTML-Ziele dieses Moduls weitergegeben. Kein Nachrichtenkanal, kein Skript im Host, keine externen Ziele. */
  var THEME_PARAM = "academy-theme";
  var THEMES = ["hell", "dunkel", "kontrast"];
  var rootTheme = (function () {
    var root = document.documentElement;
    if (!root.hasAttribute("data-academy-theme")) return null;
    var value = root.getAttribute("data-academy-theme");
    return THEMES.indexOf(value) !== -1 ? value : "hell";
  })();

  /* Die Shell überträgt außer dem Theme auch Akzent, Skalierung, Zeilenabstand und Schriftart per Query.
     Der Protokoll-Handler wertet bei jedem Seitenaufruf alle fünf Parameter aus. Ein Link ohne sie fiel bisher
     auf "standard" (Rot) zurück. Weitergegeben wird nur, was der Host selbst gesetzt hat, validiert gegen dieselben
     Listen wie src/protocol.js. Es wird nichts erfunden und nichts gespeichert. */
  var DISPLAY = [
    { param: "academy-accent", attr: "data-academy-accent", fallback: "standard",
      erlaubt: ["standard", "industrial-dark", "steel-blue", "forest-green", "champagne-sand", "bordeaux-pearl", "comic-breeze", "retro"] },
    { param: "academy-scale", attr: "data-academy-scale", fallback: "100", erlaubt: ["100", "125", "150", "200"] },
    { param: "academy-leading", attr: "data-academy-leading", fallback: "normal", erlaubt: ["normal", "weit"] },
    { param: "academy-font", attr: "data-academy-font", fallback: "standard", erlaubt: ["standard", "comic", "segoe"] }
  ];
  var rootDisplay = (function () {
    var root = document.documentElement, out = [];
    if (!rootTheme) return out;
    DISPLAY.forEach(function (d) {
      var value = root.getAttribute(d.attr);
      if (value === null) return;
      out.push({ param: d.param, wert: d.erlaubt.indexOf(value) !== -1 ? value : d.fallback });
    });
    return out;
  })();

  function withTheme(href) {
    if (!rootTheme || href == null) return null;
    var url, here;
    try { url = new URL(href, document.baseURI); here = new URL(location.href); } catch (e) { return null; }
    if (url.protocol !== "academy:" || here.protocol !== "academy:" || url.hostname !== here.hostname) return null;
    if (/\.[A-Za-z0-9]+$/.test(url.pathname) && !/\.html?$/i.test(url.pathname)) return null;
    var sameSearch = function (a, b) {
      var x = new URLSearchParams(a), y = new URLSearchParams(b);
      [x, y].forEach(function (p) {
        p.delete(THEME_PARAM);
        DISPLAY.forEach(function (d) { p.delete(d.param); });
      });
      return x.toString() === y.toString();
    };
    if (url.hash && url.pathname === here.pathname && sameSearch(url.search, here.search)) return null;
    url.searchParams.set(THEME_PARAM, rootTheme);
    rootDisplay.forEach(function (d) { url.searchParams.set(d.param, d.wert); });
    return url.href;
  }

  function rewriteLink(a) {
    if (!a || a.hasAttribute("download") || !a.hasAttribute("href")) return;
    var next = withTheme(a.getAttribute("href"));
    if (next && a.href !== next) a.setAttribute("href", next);
  }

  if (rootTheme) {
    document.querySelectorAll("a[href]").forEach(rewriteLink);
    ["click", "auxclick"].forEach(function (name) {
      document.addEventListener(name, function (event) {
        var link = event.target && event.target.closest ? event.target.closest("a[href]") : null;
        rewriteLink(link);
      }, true);
    });
    document.addEventListener("submit", function (event) {
      var form = event.target;
      if (!form || !form.hasAttribute || !form.hasAttribute("action")) return;
      var next = withTheme(form.getAttribute("action"));
      if (!next) return;
      if (String(form.method).toLowerCase() === "get") {
        [{ param: THEME_PARAM, wert: rootTheme }].concat(rootDisplay).forEach(function (d) {
          var field = form.querySelector('input[type="hidden"][name="' + d.param + '"]');
          if (!field) { field = document.createElement("input"); field.type = "hidden"; field.name = d.param; form.appendChild(field); }
          field.value = d.wert;
        });
        var target = new URL(next); target.search = ""; form.setAttribute("action", target.href);
      } else {
        form.setAttribute("action", next);
      }
    }, true);
  }
})();

/* H15-03: window.confirm und showModal bleiben im Modulframe ohne allow-modals stumm.
   Die vorhandene Rücksetzfunktion läuft erst nach dieser sichtbaren Bestätigung.
   Es wird kein Lernstand gelöscht, den die jeweilige Funktion nicht schon gelöscht hat. */
(function () {
  var offen = null;

  function schliessen() {
    if (!offen) return;
    var knopf = offen._knopf;
    offen.remove();
    offen = null;
    if (knopf && knopf.focus) knopf.focus();
  }

  function zeige(knopf, frage, dann) {
    schliessen();
    var box = document.createElement("div");
    box.className = "reset-bestaetigung";
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", "Rücksetzen bestätigen");
    var text = document.createElement("p");
    text.textContent = frage;
    var ja = document.createElement("button");
    ja.type = "button";
    ja.className = "knopf knopf-warn";
    ja.textContent = "Zurücksetzen";
    var nein = document.createElement("button");
    nein.type = "button";
    nein.className = "knopf";
    nein.textContent = "Abbrechen";
    box.append(text, ja, nein);
    box._knopf = knopf;
    knopf.insertAdjacentElement("afterend", box);
    offen = box;
    ja.focus();
    nein.addEventListener("click", schliessen);
    ja.addEventListener("click", function () {
      var folge = dann;
      schliessen();
      folge();
    });
    box.addEventListener("keydown", function (event) {
      if (event.key === "Escape") schliessen();
    });
  }

  window.ACADEMY_BESTAETIGEN = function (knopf, frage, dann) {
    if (!knopf || typeof dann !== "function") return;
    zeige(knopf, frage, dann);
  };

  function ergebnisZeile(frage, antwortId, richtig) {
    var optionen = (frage && (frage.optionen || frage.options)) || [];
    var gewaehlt = optionen.find(function (option) {
      return option.id === antwortId || option.value === antwortId;
    });
    var fach = (frage && frage.hinweis) || (gewaehlt && (gewaehlt.feedback || gewaehlt.hinweis || gewaehlt.text || gewaehlt.label)) || "";
    if (!antwortId) return "○ Nicht beantwortet: " + (fach || "Wähle eine Antwort.");
    return (richtig ? "✓ Richtig: " : "✗ Noch nicht richtig: ") + fach;
  }
  window.ACADEMY_ERGEBNIS = { zeile: ergebnisZeile };

  function fragenBanken() {
    var out = [], gesehen = [];
    function nehmen(liste) {
      if (!Array.isArray(liste) || !liste.length || !liste[0] || !liste[0].id) return;
      if (liste[0].correct == null && liste[0].richtig == null) return;
      if (gesehen.indexOf(liste) >= 0) return;
      gesehen.push(liste);
      out.push(liste);
    }
    function betrachten(wert, tiefe) {
      if (!wert || typeof wert !== "object" || tiefe > 2) return;
      nehmen(wert.QUESTIONS); nehmen(wert.FRAGEN); nehmen(wert.Q); nehmen(wert.fragen);
      Object.keys(wert).forEach(function (schluessel) {
        var eintrag;
        try { eintrag = wert[schluessel]; } catch (e) { return; }
        if (eintrag && typeof eintrag === "object") {
          nehmen(eintrag.QUESTIONS); nehmen(eintrag.FRAGEN); nehmen(eintrag.Q); nehmen(eintrag.fragen);
          if (tiefe < 2) betrachten(eintrag, tiefe + 1);
        }
      });
    }
    Object.keys(window).forEach(function (schluessel) {
      if (schluessel === "window" || schluessel === "document" || schluessel === "parent" || schluessel === "frames") return;
      try { betrachten(window[schluessel], 0); } catch (e) {}
    });
    return out;
  }
  function frageZu(name) {
    var banken = fragenBanken();
    for (var i = 0; i < banken.length; i++) {
      var treffer = banken[i].find(function (frage) { return frage.id === name; });
      if (treffer) return treffer;
    }
    return null;
  }
  function istRichtig(frage, wert) {
    if (!frage) return null;
    var sol = frage.richtig != null ? frage.richtig : frage.correct;
    if (sol == null) return null;
    return Array.isArray(sol) ? sol.indexOf(wert) >= 0 : String(sol) === String(wert);
  }
  function kennzeichne() {
    var result = document.getElementById("result");
    var questions = document.getElementById("questions");
    if (!result || !questions) return;
    if (result.hidden) {
      questions.querySelectorAll("[data-feedback-state]").forEach(function (label) {
        label.removeAttribute("data-feedback-state");
      });
      return;
    }
    questions.querySelectorAll(".opt input:checked").forEach(function (input) {
      var label = input.closest(".opt");
      var frage = frageZu(input.name);
      var richtig = istRichtig(frage, input.value);
      if (!label || richtig === null) return;
      questions.querySelectorAll(".opt input").forEach(function (other) {
        if (other.name !== input.name) return;
        var andere = other.closest(".opt");
        if (andere) andere.removeAttribute("data-feedback-state");
      });
      label.dataset.feedbackState = richtig ? "richtig" : "falsch";
    });
  }
  function beobachteErgebnis() {
    var result = document.getElementById("result");
    if (!result || result.dataset.harmonyWatch === "1") return;
    result.dataset.harmonyWatch = "1";
    new MutationObserver(kennzeichne).observe(result, { attributes: true, attributeFilter: ["hidden"] });
    kennzeichne();
  }
  beobachteErgebnis();
  if (document.body) new MutationObserver(beobachteErgebnis).observe(document.body, { childList: true, subtree: true });

  document.addEventListener("click", function (event) {
    var knopf = event.target && event.target.closest ? event.target.closest("#reset-all, #reset-alles, #subnet-reset-progress, #raid-reset, #raid-reset-all, #raid-preset, [id^='remove-']") : null;
    if (!knopf || knopf.dataset.resetBestaetigt === "1") return;
    event.preventDefault();
    event.stopImmediatePropagation();
    var frage = knopf.getAttribute("data-reset-frage") ||
      (knopf.id.indexOf("remove-") === 0
        ? "Laufwerk aus dem Schacht entfernen? Dies ersetzt keinen Austausch und rekonstruiert keine Daten."
        : "Gespeicherten Lernfortschritt dieser Lektion zurücksetzen? Andere Lektionen bleiben erhalten.");
    zeige(knopf, frage, function () {
      var alt = window.confirm;
      window.confirm = function () { return true; };
      knopf.dataset.resetBestaetigt = "1";
      try { knopf.click(); }
      finally {
        window.confirm = alt;
        delete knopf.dataset.resetBestaetigt;
      }
    });
  }, true);
})();
