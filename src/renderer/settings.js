(function () {
  "use strict";

  var api = window.academyDesktop;
  var shell = window.AcademyShell;
  var meldung = document.getElementById("meldung");
  var THEME_TITEL = { hell: "Hell", dunkel: "Dunkel", kontrast: "Hoher Kontrast" };
  var ACCENT_TITEL = {
    standard: "DesoWorks Standard",
    "industrial-dark": "Industrial Dark",
    "steel-blue": "Steel Blue",
    "forest-green": "Forest Green",
    "champagne-sand": "Champagne Sand",
    "bordeaux-pearl": "Bordeaux Pearl",
    "comic-breeze": "Comic Breeze",
    retro: "Retro"
  };
  var MINI = {
    hell: { nav: "#e7edf5", canvas: "#f4f7fb", surface: "#ffffff", text: "#1b2430", accent: "#1d5fb4" },
    dunkel: { nav: "#24171c", canvas: "#070708", surface: "#141114", text: "#f7f4f5", accent: "#ff5369" },
    kontrast: { nav: "#000", canvas: "#fff", surface: "#fff", text: "#000", accent: "#003a70" }
  };
  var ACCENT_SWATCH = {
    standard: "",
    "industrial-dark": "#e1a15a",
    "steel-blue": "#7eb0c9",
    "forest-green": "#7d9a62",
    "champagne-sand": "#c6a37a",
    "bordeaux-pearl": "#c46b7a",
    "comic-breeze": "#5ebeb0",
    retro: "#e07a3d"
  };
  var draft = {
    theme: shell.activeTheme(),
    accent: shell.activeAccent(),
    reading: shell.activeReading()
  };
  var info = document.getElementById("darstellung-info");

  function mini(colors) {
    var box = document.createElement("span");
    box.className = "dw-mini";
    box.setAttribute("aria-hidden", "true");
    box.style.setProperty("--mini-nav", colors.nav);
    box.style.setProperty("--mini-canvas", colors.canvas);
    box.style.setProperty("--mini-surface", colors.surface);
    box.style.setProperty("--mini-text", colors.text);
    box.style.setProperty("--mini-accent", colors.accent);
    var nav = document.createElement("i");
    nav.className = "dw-mini__nav";
    var body = document.createElement("span");
    body.className = "dw-mini__body";
    var panel = document.createElement("span");
    panel.className = "dw-mini__panel";
    panel.appendChild(document.createElement("i"));
    panel.appendChild(document.createElement("b"));
    body.appendChild(panel);
    box.appendChild(nav);
    box.appendChild(body);
    return box;
  }

  function card(name, value, label, colors, current) {
    var labelNode = document.createElement("label");
    labelNode.className = "dw-card";
    var input = document.createElement("input");
    input.type = "radio";
    input.name = name;
    input.value = value;
    input.checked = current;
    if (current) labelNode.setAttribute("aria-current", "true");
    var title = document.createElement("span");
    title.className = "dw-card__titel";
    title.textContent = label;
    // Fester Indikator: belegt immer denselben Platz, nur sein Inhalt wechselt.
    var marker = document.createElement("span");
    marker.className = "dw-card__marke";
    marker.setAttribute("aria-hidden", "true");
    marker.textContent = current ? "\u2713" : "";
    var foot = document.createElement("span");
    foot.className = "dw-card__fuss";
    foot.appendChild(title);
    foot.appendChild(marker);
    labelNode.appendChild(mini(colors));
    labelNode.appendChild(foot);
    labelNode.appendChild(input);
    input.addEventListener("change", function () {
      if (name === "darstellung") draft.theme = value;
      if (name === "akzent") draft.accent = value;
      persist(draft);
    });
    return labelNode;
  }

  function paintCards() {
    var modes = document.getElementById("modus-karten");
    var accents = document.getElementById("akzent-karten");
    modes.replaceChildren();
    accents.replaceChildren();
    Object.keys(THEME_TITEL).forEach(function (id) {
      modes.appendChild(card("darstellung", id, THEME_TITEL[id], MINI[id], draft.theme === id));
    });
    shell.ACCENTS.forEach(function (id) {
      var base = MINI[draft.theme] || MINI.hell;
      var colors = {
        nav: base.nav,
        canvas: base.canvas,
        surface: base.surface,
        text: base.text,
        accent: ACCENT_SWATCH[id] || base.accent
      };
      accents.appendChild(card("akzent", id, ACCENT_TITEL[id], colors, draft.accent === id));
    });
    document.getElementById("lese-groesse").value = draft.reading.scale;
    document.getElementById("lese-abstand").value = draft.reading.leading;
    document.getElementById("lese-schrift").value = draft.reading.font;
  }

  function applyDraft() {
    shell.applyTheme(draft.theme);
    shell.applyAccent(draft.accent);
    shell.applyReading(draft.reading);
    paintCards();
  }

  function fromSaved() {
    draft.theme = shell.readTheme();
    draft.accent = shell.readAccent();
    draft.reading = shell.readReading();
    applyDraft();
  }

  function savedText() {
    var reading = draft.reading;
    return "Gespeichert: " + THEME_TITEL[draft.theme] + ", " + ACCENT_TITEL[draft.accent]
      + ", Schrift " + reading.scale + " Prozent, Zeilenabstand " + (reading.leading === "weit" ? "weit" : "normal") + ".";
  }

  function persist(next) {
    var previous = {
      theme: shell.readTheme(),
      accent: shell.readAccent(),
      reading: shell.readReading()
    };
    var themeResult = shell.writeTheme(next.theme);
    var accentResult = shell.writeAccent(next.accent);
    var readingResult = shell.writeReading(next.reading);
    var themeOk = themeResult === true;
    var accentOk = Boolean(accentResult && accentResult.ok === true);
    var readingOk = Boolean(readingResult && readingResult.ok === true);
    if (themeOk && accentOk && readingOk) {
      fromSaved();
      info.className = "ok";
      shell.text(info, savedText());
      return true;
    }
    var failed = [];
    if (!themeOk) failed.push("Farbmodus");
    if (!accentOk) failed.push("Akzentfarbe");
    if (!readingOk) failed.push("Leseinstellungen");
    var rollbackFailed = [];
    if (themeOk && shell.writeTheme(previous.theme) !== true) rollbackFailed.push("Farbmodus");
    var accentRollback = accentOk ? shell.writeAccent(previous.accent) : null;
    if (accentOk && !(accentRollback && accentRollback.ok === true)) rollbackFailed.push("Akzentfarbe");
    var readingRollback = readingOk ? shell.writeReading(previous.reading) : null;
    if (readingOk && !(readingRollback && readingRollback.ok === true)) rollbackFailed.push("Leseinstellungen");
    fromSaved();
    info.className = "fehler";
    var detail = ((accentResult && accentResult.message) || (readingResult && readingResult.message) || "Speichern fehlgeschlagen.");
    if (rollbackFailed.length) {
      shell.text(info, "Die Darstellung wurde nicht gespeichert (" + failed.join(", ") + "). Der vorherige Stand konnte nicht zurückgeschrieben werden (" + rollbackFailed.join(", ") + "). " + detail + " Lernstände wurden nicht verändert.");
    } else {
      shell.text(info, "Die Darstellung wurde nicht gespeichert (" + failed.join(", ") + "). " + detail + " Der bisherige Stand bleibt gültig. Lernstände wurden nicht verändert.");
    }
    return false;
  }

  ["lese-groesse", "lese-abstand", "lese-schrift"].forEach(function (id) {
    document.getElementById(id).addEventListener("change", function (event) {
      if (id === "lese-groesse") draft.reading.scale = event.target.value;
      if (id === "lese-abstand") draft.reading.leading = event.target.value;
      if (id === "lese-schrift") draft.reading.font = event.target.value;
      persist(draft);
    });
  });
  fromSaved();
  info.className = "ok";
  shell.text(info, savedText());

  document.getElementById("darstellung-zuruecksetzen").addEventListener("click", function () {
    persist({
      theme: "hell",
      accent: "standard",
      reading: { scale: "100", leading: "normal", font: "standard" }
    });
  });

  if (!api || typeof api.status !== "function") {
    shell.text(document.getElementById("version"), "Diese Seite läuft nur in der Desktop-Anwendung.");
    return;
  }
  api.status().then(function (result) {
    if (!result || result.ok !== true) {
      shell.text(meldung, (result && result.message) || "Status nicht lesbar.");
      meldung.className = "fehler";
      return;
    }
    var versions = result.versions || {};
    shell.text(document.getElementById("version"), (versions.name || "DesoWorks Academy") + " " + (versions.desktop || "?") + " · Core " + (versions.core || "?"));
    shell.text(document.getElementById("kanal"), "Installierter Build: Version " + (versions.desktop || "?") + " · Herkunftskanal " + (versions.channel || "unbekannt"));
  }).catch(function () {
    shell.text(meldung, "Status konnte nicht gelesen werden.");
    meldung.className = "fehler";
  });

  var TITEL = { dev: "DEV – Aktuelle Entwicklung", beta: "BETA – Vorabversionen", stable: "STABLE – Freigegebene Versionen" };
  var radios = document.querySelectorAll("input[name=updatekanal]");
  var gewaehlt = "stable";

  function zeigeWahl(kanal) {
    gewaehlt = kanal;
    Array.prototype.forEach.call(radios, function (radio) { radio.checked = radio.value === kanal; });
    shell.text(document.getElementById("kanalwahl-info"), "Gewählter Kanal: " + TITEL[kanal] + ". Die Quelle bleibt gesperrt, bis sie erreichbar und freigegeben ist.");
  }

  if (typeof api.updateChannel === "function") {
    api.updateChannel().then(function (result) {
      zeigeWahl(result && result.ok === true ? result.preferred : "stable");
    }).catch(function () { zeigeWahl("stable"); });
    Array.prototype.forEach.call(radios, function (radio) {
      radio.addEventListener("change", function () {
        api.setUpdateChannel(radio.value).then(function (result) {
          if (result && result.ok === true) {
            zeigeWahl(result.preferred);
            shell.text(meldung, "Updatekanal gespeichert. Es wurde nichts installiert.");
            meldung.className = "ok";
          } else {
            zeigeWahl(gewaehlt);
            shell.text(meldung, (result && result.message) || "Der Kanal wurde nicht gewechselt.");
            meldung.className = "fehler";
          }
        });
      });
    });
  }
})();
