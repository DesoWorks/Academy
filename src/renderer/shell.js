(function () {
  "use strict";

  var LAST_KEY = "academy.lastArea";

  var NAV_KEY = "academy.navCollapsed";
  var SVG_NS = "http://www.w3.org/2000/svg";

  // Lernen und System tragen die Arbeitsnavigation.
  // Eine leere Kategorie wird nicht angezeigt. Ausbildungswerkzeuge gehören ins Modul.
  var NAV_GROUPS = [
    { id: "lernen", title: "Lernen" },
    { id: "system", title: "System" },
    { id: "entwicklung", title: "Entwicklung" }
  ];
  var NAV = [
    { id: "home", label: "Startseite", href: "/home.html", group: "lernen", icon: "home" },
    { id: "areas", label: "Meine Lernbereiche", href: "/module.html", group: "lernen", icon: "areas" },
    { id: "catalog", label: "Modul-Katalog", href: "/catalog.html", group: "lernen", icon: "catalog" },
    { id: "ki", label: "KI-Lernassistent", href: "/ki.html", group: "system", icon: "ki" },
    { id: "settings", label: "Einstellungen", href: "/settings.html", group: "system", icon: "settings" },
    { id: "verwaltung", label: "Daten und Updates", href: "/verwaltung.html", group: "system", icon: "verwaltung" },
    { id: "backup", label: "Datensicherung", href: "/verwaltung.html#sicherung", group: "system", icon: "backup" },
    { id: "about", label: "Über DesoWorks Academy", href: "/about.html", group: "system", icon: "about" }
  ];

  // Einheitliche Symbole: 24er Raster, nur Linien in currentColor. Keine Bilddateien, keine Farbwerte.
  var ICONS = {
    home: "M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6",
    areas: "M5 4h13a1 1 0 0 1 1 1v13H6a1 1 0 0 0-1 1zM5 19a1 1 0 0 0 1 1h13M9 8h6",
    catalog: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    settings: "M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6",
    verwaltung: "M20 12a8 8 0 1 1-2.3-5.6M20 4v4h-4",
    backup: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4",
    ki: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z",
    ide: "M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14",
    about: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5v.01",
    werkstatt: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5",
    report: "M5 21V4M5 5h14l-3 4 3 4H5",
    chevron: "M15 6l-6 6 6 6"
  };

  function text(node, value) {
    node.textContent = value == null ? "" : String(value);
  }

  function el(tag, className, value) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (value != null) text(node, value);
    return node;
  }

  function icon(name) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "nav-icon");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "20");
    svg.setAttribute("height", "20");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    var path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", ICONS[name] || ICONS.about);
    svg.appendChild(path);
    return svg;
  }

  // Zustand der Seitenleiste: data-academy-nav am Root, Werte "offen" und "eingeklappt".
  function navCollapsed() {
    return document.documentElement.getAttribute("data-academy-nav") === "eingeklappt";
  }

  // Liest nur. Fehlender oder unlesbarer Speicher ergibt "offen".
  function readNavCollapsed() {
    return storedItems()[NAV_KEY] === "1";
  }

  function applyNavCollapsed(value) {
    document.documentElement.setAttribute("data-academy-nav", value ? "eingeklappt" : "offen");
    return Boolean(value);
  }

  // Nutzt nur das vorhandene storageSet. Schlägt es fehl, gilt der Zustand nur für diese Seite.
  function writeNavCollapsed(value) {
    var api = window.academyDesktop;
    if (!api || typeof api.storageSet !== "function") return false;
    try {
      var result = api.storageSet(NAV_KEY, value ? "1" : "0");
      return Boolean(result && result.ok === true);
    } catch (error) {
      return false;
    }
  }

  function currentNavId() {
    var page = document.body.getAttribute("data-seite") || "";
    var hash = window.location && window.location.hash;
    if (page === "verwaltung" && hash === "#sicherung") return "backup";
    if (page === "areas" && hash === "#werkstatt") return "werkstatt";
    return page;
  }

  function markCurrent(host) {
    var current = currentNavId();
    Array.prototype.forEach.call(host.querySelectorAll("a[data-nav]"), function (link) {
      if (link.getAttribute("data-nav") === current) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function syncNavToggle(host) {
    var collapsed = navCollapsed();
    var toggle = document.getElementById("nav-umschalter");
    if (toggle) {
      toggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
      var label = toggle.querySelector(".nav-text");
      if (label) text(label, collapsed ? "Navigation ausklappen" : "Navigation einklappen");
    }
    // Eingeklappt trägt der Link seinen Namen zusätzlich als Tooltip. Der zugängliche Name bleibt der Text.
    Array.prototype.forEach.call(host.querySelectorAll("a[data-nav]"), function (link) {
      var name = link.querySelector(".nav-label");
      if (collapsed && name) link.setAttribute("title", name.textContent);
      else link.removeAttribute("title");
    });
  }

  function navLink(entry) {
    var item = document.createElement("li");
    var link = el("a", entry.planned ? "nav-link vorgesehen" : "nav-link");
    link.href = entry.href;
    link.setAttribute("data-nav", entry.id);
    link.appendChild(icon(entry.icon));
    link.appendChild(el("span", "nav-label", entry.label));
    if (entry.planned) link.appendChild(el("span", "nav-badge", "geplant"));
    item.appendChild(link);
    return item;
  }

  function navGroup(id, title, entries) {
    var group = el("div", "nav-gruppe");
    group.setAttribute("data-gruppe", id);
    group.setAttribute("role", "group");
    var heading = el("p", "nav-titel", title);
    heading.id = "nav-titel-" + id;
    group.setAttribute("aria-labelledby", heading.id);
    var list = el("ul", "navigation");
    entries.forEach(function (entry) { list.appendChild(navLink(entry)); });
    group.appendChild(heading);
    group.appendChild(list);
    return group;
  }

  function buildNavigation() {
    var host = document.getElementById("navigation");
    if (!host) return;
    host.setAttribute("aria-label", "Academy-Navigation");
    var groups = [];
    NAV_GROUPS.forEach(function (group) {
      var entries = NAV.filter(function (entry) {
        return entry.group === group.id;
      });
      if (!entries.length) return;
      groups.push(navGroup(group.id, group.title, entries));
    });
    host.replaceChildren.apply(host, groups);
    markCurrent(host);
    window.addEventListener("hashchange", function () { markCurrent(host); });

    var toggle = document.getElementById("nav-umschalter");
    if (toggle) {
      if (!document.getElementById("academy-meldung")) {
        var report = el("button", "nav-meldung");
        report.type = "button";
        report.id = "academy-meldung";
        report.title = "Fehler melden";
        report.setAttribute("aria-haspopup", "dialog");
        report.setAttribute("aria-controls", "academy-meldung-dialog");
        report.appendChild(icon("report"));
        report.appendChild(el("span", "nav-text", report.title));
        toggle.parentNode.insertBefore(report, toggle);
      }
      if (!toggle.querySelector("svg")) toggle.insertBefore(icon("chevron"), toggle.firstChild);
      toggle.addEventListener("click", function () {
        var next = !navCollapsed();
        applyNavCollapsed(next);
        writeNavCollapsed(next);
        syncNavToggle(host);
      });
    }
    syncNavToggle(host);

    var api = window.academyDesktop;
    if (!api || typeof api.status !== "function") return;
    api.status().then(function (result) {
      if (!result || result.workshop !== true || host.querySelector("[data-werkstatt]")) return;
      var group = host.querySelector('[data-gruppe="entwicklung"]');
      var list = group ? group.querySelector("ul") : null;
      if (!list) return;
      var item = navLink({ id: "werkstatt", label: "Komponentenwerkstatt", href: "/module.html#werkstatt", icon: "werkstatt" });
      item.querySelector("a").setAttribute("data-werkstatt", "1");
      list.appendChild(item);
      markCurrent(host);
      syncNavToggle(host);
    }).catch(function () {});
  }

  function readLastArea() {
    var api = window.academyDesktop;
    if (!api || typeof api.storageLoadAll !== "function") return null;
    var snapshot = api.storageLoadAll();
    if (!snapshot || snapshot.ok !== true || !snapshot.items) return null;
    var value = snapshot.items[LAST_KEY];
    return typeof value === "string" && value.length > 0 ? value : null;
  }

  // Wird nur aufgerufen, wenn der Nutzer ein Modul öffnet.
  function writeLastArea(moduleId) {
    var api = window.academyDesktop;
    if (!api || typeof api.storageSet !== "function") return false;
    var result = api.storageSet(LAST_KEY, String(moduleId));
    return Boolean(result && result.ok === true);
  }

  // Darstellungsmodus: die Shell ist der einzige Eigentümer (Design Harmony 2B).
  var THEME_KEY = "academy.theme";
  var THEMES = ["hell", "dunkel", "kontrast"];
  var THEME_FALLBACK = "hell";

  function validTheme(value) {
    return typeof value === "string" && THEMES.indexOf(value) !== -1 ? value : null;
  }

  // Liest nur. Fehlend, ungültig oder Lesefehler ergibt hell; der Speicher wird nicht überschrieben.
  function readTheme() {
    try {
      var api = window.academyDesktop;
      if (!api || typeof api.storageLoadAll !== "function") return THEME_FALLBACK;
      var snapshot = api.storageLoadAll();
      if (!snapshot || snapshot.ok !== true || !snapshot.items) return THEME_FALLBACK;
      return validTheme(snapshot.items[THEME_KEY]) || THEME_FALLBACK;
    } catch (error) {
      return THEME_FALLBACK;
    }
  }

  function applyTheme(value) {
    var theme = validTheme(value) || THEME_FALLBACK;
    document.documentElement.setAttribute("data-academy-theme", theme);
    return theme;
  }

  // Der aktuell wirksame Wert dieser Shell-Seite (Root-Attribut, validiert).
  function activeTheme() {
    return validTheme(document.documentElement.getAttribute("data-academy-theme")) || THEME_FALLBACK;
  }

  // Speichert nur erlaubte Werte. Erst bei ok:true wird der Wert wirksam.
  function writeTheme(value) {
    var theme = validTheme(value);
    var api = window.academyDesktop;
    if (!theme || !api || typeof api.storageSet !== "function") return false;
    var result;
    try {
      result = api.storageSet(THEME_KEY, theme);
    } catch (error) {
      return false;
    }
    if (!result || result.ok !== true) return false;
    applyTheme(theme);
    return true;
  }

  function writeStored(key, value) {
    var api = window.academyDesktop;
    if (!api || typeof api.storageSet !== "function") return { ok: false, message: "Die Darstellung kann hier nicht gespeichert werden." };
    var result;
    try {
      result = api.storageSet(key, value);
    } catch (error) {
      return { ok: false, message: "Die Darstellung konnte nicht gespeichert werden." };
    }
    if (!result || result.ok !== true) {
      return { ok: false, message: (result && result.message) || "Die Darstellung konnte nicht gespeichert werden." };
    }
    return { ok: true, message: "" };
  }

  function writeAccent(value) {
    if (ACCENTS.indexOf(value) === -1) return { ok: false, message: "Diese Akzentfarbe ist nicht erlaubt." };
    var stored = writeStored(ACCENT_KEY, value);
    if (!stored.ok) return stored;
    applyAccent(value);
    return stored;
  }

  function writeReading(value) {
    var reading = value || {};
    var next = {
      scale: allow(SCALES, reading.scale, "100"),
      leading: allow(LEADING, reading.leading, "normal"),
      font: allow(FONTS, reading.font, "standard")
    };
    if (SCALES.indexOf(reading.scale) === -1 || LEADING.indexOf(reading.leading) === -1 || FONTS.indexOf(reading.font) === -1) {
      return { ok: false, message: "Diese Leseinstellung ist nicht erlaubt." };
    }
    var stored = writeStored(READING_KEY, JSON.stringify(next));
    if (!stored.ok) return stored;
    applyReading(next);
    return stored;
  }

  var ACCENT_KEY = "academy.accent";
  var READING_KEY = "academy.reading";
  var ACCENTS = ["standard", "industrial-dark", "steel-blue", "forest-green", "champagne-sand", "bordeaux-pearl", "comic-breeze", "retro"];
  var SCALES = ["100", "125", "150", "200"];
  var LEADING = ["normal", "weit"];
  var FONTS = ["standard", "comic", "segoe"];

  function allow(list, value, fallback) {
    return list.indexOf(value) !== -1 ? value : fallback;
  }

  function storedItems() {
    try {
      var api = window.academyDesktop;
      if (!api || typeof api.storageLoadAll !== "function") return {};
      var snapshot = api.storageLoadAll();
      return snapshot && snapshot.ok === true && snapshot.items ? snapshot.items : {};
    } catch (error) {
      return {};
    }
  }

  function readAccent() {
    return allow(ACCENTS, storedItems()[ACCENT_KEY], "standard");
  }

  function readReading() {
    var raw = storedItems()[READING_KEY];
    var parsed = {};
    try { parsed = raw ? JSON.parse(raw) : {}; } catch (error) { parsed = {}; }
    return {
      scale: allow(SCALES, parsed.scale, "100"),
      leading: allow(LEADING, parsed.leading, "normal"),
      font: allow(FONTS, parsed.font, "standard")
    };
  }

  function applyAccent(value) {
    var accent = allow(ACCENTS, value, "standard");
    document.documentElement.setAttribute("data-academy-accent", accent);
    return accent;
  }

  function applyReading(value) {
    var reading = value || {};
    var next = {
      scale: allow(SCALES, reading.scale, "100"),
      leading: allow(LEADING, reading.leading, "normal"),
      font: allow(FONTS, reading.font, "standard")
    };
    document.documentElement.setAttribute("data-academy-scale", next.scale);
    document.documentElement.setAttribute("data-academy-leading", next.leading);
    document.documentElement.setAttribute("data-academy-font", next.font);
    return next;
  }

  function activeAccent() {
    return allow(ACCENTS, document.documentElement.getAttribute("data-academy-accent"), "standard");
  }

  function activeReading() {
    return {
      scale: allow(SCALES, document.documentElement.getAttribute("data-academy-scale"), "100"),
      leading: allow(LEADING, document.documentElement.getAttribute("data-academy-leading"), "normal"),
      font: allow(FONTS, document.documentElement.getAttribute("data-academy-font"), "standard")
    };
  }

  function displayQuery() {
    var reading = activeReading();
    return "academy-theme=" + encodeURIComponent(activeTheme())
      + "&academy-accent=" + encodeURIComponent(activeAccent())
      + "&academy-scale=" + encodeURIComponent(reading.scale)
      + "&academy-leading=" + encodeURIComponent(reading.leading)
      + "&academy-font=" + encodeURIComponent(reading.font);
  }

  function visibleModules(response) {
    var installed = response && response.installed ? response.installed : [];
    return installed.filter(function (entry) {
      if (!entry || entry.state === "uninstalled") return false;
      // Der kleine LF1-Schnitt bleibt auf der Platte für Classroom, erscheint aber nicht als zweites Modul.
      if (entry.id === "desoworks.fachinformatiker-systemintegration") return false;
      return true;
    });
  }

  function stateLabel(state) {
    if (state === "active") return "Installiert und aktiv";
    if (state === "disabled") return "Installiert, deaktiviert";
    if (state === "faulted") return "Installiert, gestört";
    return "Installiert";
  }

  function updateLabel(entry) {
    if (entry.updateAvailable === true) return "Aktualisierung verfügbar";
    return "Nicht geprüft";
  }

  function availableLabel(entry) {
    return entry.availableVersion ? String(entry.availableVersion) : "Nicht geprüft";
  }

  function canOpen(entry) {
    return entry.compatible !== false && entry.state === "active";
  }

  function updateFailure(entry) {
    return typeof entry.lastUpdateError === "string" && entry.lastUpdateError ? entry.lastUpdateError : null;
  }

  // Fünf Zustände, jeweils mit eigenem Satz. Der Installationszustand (aktiv, gestört) bleibt davon getrennt.
  function statusReason(entry) {
    var failure = updateFailure(entry);
    if (failure) return "Aktualisierung fehlgeschlagen: " + failure;
    if (entry.compatible === false) {
      var reason = entry.compatibilityReason || "Das Modul passt nicht zu dieser Academy.";
      if (entry.updateAvailable === true) return "Inkompatibel, Aktualisierung erforderlich: " + reason;
      if (entry.updateAvailable === false) return "Keine Aktualisierung verfügbar: " + reason;
      return "Inkompatibel: " + reason;
    }
    if (entry.state === "disabled") return "Deaktiviert: Aktivieren, um das Modul zu öffnen.";
    if (entry.state === "faulted") return "Gestört: " + (entry.faultReason || "Das Modul wurde angehalten.");
    if (entry.state === "active") return entry.updateAvailable === true ? "Aktualisierung verfügbar" : "Kompatibel und startbereit";
    return stateLabel(entry.state);
  }

  // Startet die vorhandene Katalog-Installation. Der Bestätigungsdialog der Anwendung bleibt davor.
  function updateButton(entry, status) {
    var button = el("button", "", "Aktualisieren");
    button.type = "button";
    button.addEventListener("click", function () {
      var api = window.academyDesktop;
      if (!api || typeof api.moduleInstallCatalog !== "function") {
        text(status, "Die Aktualisierung ist nur in der Desktop-Anwendung möglich.");
        return;
      }
      button.disabled = true;
      button.title = "Aktualisierung läuft.";
      text(status, "Aktualisierung läuft …");
      api.moduleInstallCatalog(entry.id).then(function (response) {
        if (response && response.ok) {
          text(status, "Aktualisiert. Die Ansicht wird neu geladen.");
          window.location.reload();
          return;
        }
        text(status, (response && response.message) || "Die Aktualisierung wurde abgebrochen. Es wurde nichts verändert.");
        button.disabled = false;
        button.title = "";
      }).catch(function () {
        text(status, "Die Aktualisierung ist fehlgeschlagen. Es wurde nichts verändert.");
        button.disabled = false;
        button.title = "";
      });
    });
    return button;
  }

  function disabledAction(label, reason) {
    var button = el("button", "", label);
    button.type = "button";
    button.disabled = true;
    button.title = reason;
    button.setAttribute("aria-label", label + ". Nicht verfügbar. " + reason);
    return button;
  }

  function progressLabel(entry) {
    if (!entry.progress || typeof entry.progress !== "object") return "";
    var tasks = entry.progress.tasks ? Object.keys(entry.progress.tasks).length : 0;
    var assessment = entry.progress.assessment ? Object.keys(entry.progress.assessment).length : 0;
    if (!tasks && !assessment) return "";
    return "Letzter Lernfortschritt: " + tasks + " Aufgaben, " + assessment + " Prüfungsfragen bearbeitet.";
  }

  function moduleCard(entry) {
    var card = el("article", "karte");
    card.appendChild(el("h3", "", entry.name + " " + entry.version));
    if (entry.description) card.appendChild(el("p", "", entry.description));
    card.appendChild(el("p", "meta", "Herausgeber: " + entry.publisher));
    card.appendChild(el("p", "meta", "Installiert: " + entry.version + " · Verfügbar: " + availableLabel(entry)));
    card.appendChild(el("p", "meta", statusReason(entry)));
    var progress = progressLabel(entry);
    if (progress) card.appendChild(el("p", "meta", progress));
    var openable = canOpen(entry);
    var updatable = entry.canUpdate === true;
    var actions = el("div", "zeile");
    if (openable) {
      var open = el("a", "knopf", "Öffnen");
      open.href = "/module.html#" + encodeURIComponent(entry.id);
      actions.appendChild(open);
    } else {
      actions.appendChild(disabledAction("Öffnen", statusReason(entry)));
    }
    if (updatable) {
      var status = el("p", "meta");
      status.setAttribute("role", "status");
      actions.appendChild(updateButton(entry, status));
      card.appendChild(status);
    } else {
      var updateReason = entry.updateAvailable === false
        ? "Keine Aktualisierung verfügbar."
        : "Aktualisierung nicht geprüft oder nicht möglich.";
      actions.appendChild(disabledAction("Aktualisieren", updateReason));
    }
    card.appendChild(actions);
    return card;
  }

  window.AcademyShell = {
    LAST_KEY: LAST_KEY,
    NAV: NAV,
    text: text,
    el: el,
    readLastArea: readLastArea,
    writeLastArea: writeLastArea,
    THEME_KEY: THEME_KEY,
    THEMES: THEMES,
    readTheme: readTheme,
    applyTheme: applyTheme,
    activeTheme: activeTheme,
    writeTheme: writeTheme,
    writeAccent: writeAccent,
    writeReading: writeReading,
    ACCENTS: ACCENTS,
    readAccent: readAccent,
    applyAccent: applyAccent,
    activeAccent: activeAccent,
    readReading: readReading,
    applyReading: applyReading,
    activeReading: activeReading,
    displayQuery: displayQuery,
    NAV_KEY: NAV_KEY,
    navCollapsed: navCollapsed,
    visibleModules: visibleModules,
    canOpen: canOpen,
    statusReason: statusReason,
    availableLabel: availableLabel,
    moduleCard: moduleCard
  };

  // Jede Shell-Seite setzt ihr Root-Attribut vor dem Aufbau, auch bevor ein Modul-iframe entsteht.
  applyTheme(readTheme());
  applyAccent(readAccent());
  applyReading(readReading());
  applyNavCollapsed(readNavCollapsed());

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", buildNavigation);
  else buildNavigation();

  var tutorStand = 0;
  function starteTutor() {
    var desktop = window.academyDesktop;
    if (!desktop || typeof desktop.kiStatus !== "function") return;
    var stand = ++tutorStand;
    desktop.kiStatus().then(function (status) {
      if (stand !== tutorStand) return;
      var echt = status?.echt === true;
      if (echt || status?.vorschau !== true) document.getElementById("academy-kontrolle-ruf")?.remove();
      if (echt ? !status.aktiv : status?.vorschau !== true) {
        document.getElementById("academy-tutor")?.remove();
        document.getElementById("academy-tutor-ruf")?.remove();
        return;
      }
      function oeffnen() {
        if (stand !== tutorStand || !window.AcademyTutor) return;
        var texte = [];
        function zeigen() {
          if (stand !== tutorStand) return;
          window.AcademyTutor.oeffneTutor(document, {
            modus: echt ? "echt" : "test",
            modell: status.model,
            effort: status.effort,
            verbindung: echt ? "Konto verbunden" : "Lokal",
            texte: texte,
            // DEV.21: Pause der Oberfläche nach dem Kernstatus. Die Kernsperre bleibt maßgeblich.
            pausiert: status?.gesperrt === true,
            verlaufHolen: typeof desktop.kiVerlauf === "function" ? function () { return desktop.kiVerlauf(); } : undefined,
            fragen: function (text) {
              if (!echt) return desktop.kiFrage(text);
              return desktop.kiLiveTutor({ ...status.aktiv, frage: text });
            },
            abbrechen: function () { return desktop.kiAbbrechen(); },
            neuerChat: function () {
              document.getElementById("academy-live")?.athenaAbbrechen?.();
              return desktop.kiNeuerChat();
            }
          });
        }
        // Ein Ansichtswechsel lädt das Dokument neu. Der Verlauf kommt aus dem Speicher des Hauptprozesses.
        if (typeof desktop.kiVerlauf !== "function" || typeof window.AcademyTutor.uebernimmVerlauf !== "function") {
          zeigen();
          return;
        }
        desktop.kiVerlauf().then(function (antwort) {
          window.AcademyTutor.uebernimmVerlauf(texte, antwort);
          zeigen();
        }).catch(function () { zeigen(); });
      }
      if (window.AcademyTutor) {
        oeffnen();
        return;
      }
      function tutorLaden() {
        if (stand !== tutorStand) return;
        var script = document.createElement("script");
        script.src = "/athena-tutor.js";
        script.onload = oeffnen;
        document.head.appendChild(script);
      }
      var markdown = document.createElement("script");
      markdown.src = "/athena-markdown.js";
      markdown.onload = tutorLaden;
      markdown.onerror = tutorLaden;
      document.head.appendChild(markdown);
    }).catch(function () {});
  }

  window.addEventListener?.("academy-tutor-aktualisieren", starteTutor);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", starteTutor);
  else starteTutor();

  // Lernzielkontrolle der Vorschau. Gleiche Bedingung wie der Testadapter, nie ohne Vorschau.
  function starteKontrolleVorschau() {
    var desktop = window.academyDesktop;
    if (!desktop || typeof desktop.kiStatus !== "function" || typeof desktop.kiKontrolle !== "function") return;
    desktop.kiStatus().then(function (status) {
      if (!status || status.vorschau !== true || status.echt === true) return;
      if (document.getElementById("academy-kontrolle-ruf")) return;
      var ruf = document.createElement("button");
      ruf.id = "academy-kontrolle-ruf";
      ruf.type = "button";
      ruf.className = "academy-kontrolle-ruf";
      ruf.textContent = "Lernzielkontrolle üben (Testadapter)";
      ruf.title = "Öffne eine freigegebene Lernzielkontrolle im Modul, um die zugehörigen Lernziele zu üben.";
      function oeffnen(kurs) {
        if (!window.AcademyKontrolle || document.getElementById("academy-kontrolle")) return;
        document.getElementById("academy-tutor")?.athenaAbbrechen?.();
        document.getElementById("academy-live")?.athenaAbbrechen?.();
        var flaeche = window.AcademyKontrolle.oeffneKontrolle(document, {
          starten: function () { return kurs ? desktop.kiKontrolle(kurs) : desktop.kiKontrolle(); },
          abbrechen: function (id) { return desktop.kiKontrolleAbbrechen(id); },
          abschliessen: function (versuchId, antworten) { return desktop.kiKontrolleAbschliessen(versuchId, antworten); }
        });
        flaeche.starten();
      }
      function starten(kurs) {
        if (window.AcademyKontrolle) {
          oeffnen(kurs);
          return;
        }
        var script = document.createElement("script");
        script.src = "/athena-kontrolle.js";
        script.onload = function () { oeffnen(kurs); };
        document.head.appendChild(script);
      }
      window.addEventListener("academy-kurskontrolle", function (event) { starten(event.detail); });
      ruf.onclick = function () { starten(); };
      document.body.appendChild(ruf);
    }).catch(function () {});
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", starteKontrolleVorschau);
  else starteKontrolleVorschau();

  function starteLiveDev() {
    if (!document.getElementById("academy-konto")) return;
    var desktop = window.academyDesktop;
    if (!desktop || typeof desktop.kiStatus !== "function" || typeof desktop.kiLiveHinweis !== "function") return;
    desktop.kiStatus().then(function (status) {
      if (!status || status.liveDev !== true) return;
      function oeffnen() {
        if (!window.AcademyLive) return;
        window.AcademyLive.zeichne(document, desktop);
      }
      if (window.AcademyLive) {
        oeffnen();
        return;
      }
      var script = document.createElement("script");
      script.src = "/athena-live.js";
      script.onload = oeffnen;
      document.head.appendChild(script);
    }).catch(function () {});
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", starteLiveDev);
  else starteLiveDev();
})();
