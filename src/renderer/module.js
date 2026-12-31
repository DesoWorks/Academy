(function () {
  "use strict";

  var api = window.academyDesktop;
  var shell = window.AcademyShell;
  var meldung = document.getElementById("meldung");
  var liste = document.getElementById("liste");
  var lastResult = null;
  var wechsel = document.getElementById("modul-wechsel");
  var text = shell.text;
  var duel = document.getElementById("duel-stand");
  if (duel && api && typeof api.duelStand === "function") {
    var stand = api.duelStand();
    if (stand) {
      text(duel, stand);
      duel.hidden = false;
    }
  }

  function say(value, fehler) {
    text(meldung, value);
    meldung.className = fehler ? "fehler" : "ok";
  }

  function rahmenJetzt() {
    var inhalt = document.getElementById("inhalt");
    var frame = inhalt ? inhalt.querySelector("iframe.modul-frame") : null;
    if (!frame || !inhalt.dataset.modulId) return null;
    return { modulId: inhalt.dataset.modulId, contentWindow: frame.contentWindow };
  }

  function ansichtVerlassen() {
    document.getElementById("academy-tutor")?.athenaAbbrechen?.();
    document.getElementById("academy-kontrolle")?.athenaSchliessen?.();
  }

  function vertragVergessen() {
    ansichtVerlassen();
    if (api && typeof api.kiAngebotVergessen === "function") api.kiAngebotVergessen().catch(function () {});
  }

  if (window.AcademyModulvertrag) {
    window.AcademyModulvertrag.beobachte(window, rahmenJetzt, function (anfrage) {
      var kontrolle = anfrage.kontext.modus === "pruefung" || anfrage.kontext.ort === "kontrolle" || ["vorbereitung", "laufend"].includes(anfrage.kontext.kontrolle);
      if (kontrolle) {
        document.getElementById("academy-tutor")?.athenaAbbrechen?.();
        document.getElementById("academy-live")?.athenaAbbrechen?.();
        // DEV.21: Oberfläche sofort pausieren. Die maßgebliche Sperre bleibt die des Kerns.
        tutorPause(true);
      }
      if (api && typeof api.kiAngebot === "function") {
        api.kiAngebot(anfrage).then(function (antwort) {
          // Aufheben nur, wenn der Kern ausdrücklich nicht mehr sperrt.
          if (antwort && antwort.ok === true && typeof antwort.gesperrt === "boolean") tutorPause(antwort.gesperrt);
        }).catch(function () {});
      }
    });
  }

  function tutorPause(an) {
    var ziel = document.getElementById("academy-tutor") || document.getElementById("academy-tutor-ruf");
    if (ziel && typeof ziel.athenaPause === "function") ziel.athenaPause(an === true);
  }

  function renderList(result) {
    liste.replaceChildren();
    var installed = shell.visibleModules(result);
    if (!installed.length) {
      var leer = document.createElement("p");
      text(leer, "Noch kein Lernbereich installiert. Im Modul-Katalog findest du Lernangebote, die du bewusst installieren kannst.");
      liste.appendChild(leer);
      return;
    }
    installed.forEach(function (entry) {
      var box = document.createElement("article");
      box.className = "modul";
      var title = document.createElement("h3");
      text(title, entry.name + " " + entry.version);
      var meta = document.createElement("p");
      meta.className = "meta";
      text(meta, entry.publisher + " · Installiert: " + entry.version + " · Verfügbar: " + shell.availableLabel(entry) + " · " + shell.statusReason(entry) + " · " + entry.sizeBytes + " Bytes");
      if (entry.description) {
        var beschreibung = document.createElement("p");
        text(beschreibung, entry.description);
        box._beschreibung = beschreibung;
      }
      var actions = document.createElement("div");
      actions.className = "zeile";
      var open = null;
      if (shell.canOpen(entry)) {
        open = document.createElement("button");
        open.type = "button";
        text(open, "Öffnen");
        open.addEventListener("click", function () { show(entry.id); });
      }
      var toggle = document.createElement("button");
      toggle.type = "button";
      text(toggle, entry.state === "disabled" ? "Aktivieren" : "Deaktivieren");
      toggle.addEventListener("click", function () {
        api.moduleSetState(entry.id, entry.state === "disabled" ? "active" : "disabled").then(refresh);
      });
      var remove = document.createElement("button");
      remove.type = "button";
      text(remove, "Deinstallieren");
      remove.addEventListener("click", function () {
        api.moduleUninstall(entry.id).then(function (response) {
          say(response && response.ok ? "Dateien entfernt. Lernstände bleiben liegen." : (response && response.message) || "Deinstallation abgebrochen.", !(response && response.ok));
          refresh();
        });
      });
      if (open) actions.appendChild(open);
      if (entry.canUpdate === true) {
        var update = document.createElement("button");
        update.type = "button";
        text(update, "Aktualisieren");
        update.addEventListener("click", function () {
          update.disabled = true;
          say("Aktualisierung läuft.", false);
          api.moduleInstallCatalog(entry.id).then(function (response) {
            say(response && response.ok ? "Aktualisiert. Lernstände bleiben liegen." : ((response && response.message) || "Aktualisierung abgebrochen. Es wurde nichts verändert."), !(response && response.ok));
            refresh();
          }).catch(function () {
            say("Aktualisierung fehlgeschlagen. Es wurde nichts verändert.", true);
            update.disabled = false;
          });
        });
        actions.appendChild(update);
      }
      actions.append(toggle, remove);
      box.append(title, meta);
      if (box._beschreibung) box.appendChild(box._beschreibung);
      box.appendChild(actions);
      liste.appendChild(box);
    });
  }

  function openWorkshop() {
    if (!api || typeof api.status !== "function") {
      say("Die Komponentenwerkstatt ist hier nicht verfügbar.", true);
      return;
    }
    api.status().then(function (result) {
      if (!result || result.workshop !== true) {
        say("Die Komponentenwerkstatt ist in dieser Installation nicht verfügbar.", true);
        return;
      }
      mountWorkshop();
    }).catch(function () {
      say("Die Komponentenwerkstatt ist hier nicht verfügbar.", true);
    });
  }

  function lockModuleFrame(frame) {
    var lockedUrl = "";
    var restoring = false;
    function hostOf(url) {
      try {
        var parsed = new URL(String(url || ""));
        return parsed.protocol === "academy:" ? parsed.hostname : "";
      } catch (error) {
        return "";
      }
    }
    function allowed(url) {
      if (!url || url === "about:blank") return true;
      var host = hostOf(url);
      if (!host || host === "app") return false;
      var lockedHost = hostOf(lockedUrl);
      return !lockedHost || host === lockedHost;
    }
    var proto = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "src");
    if (proto && proto.set && proto.get) {
      Object.defineProperty(frame, "src", {
        configurable: true,
        enumerable: true,
        get: function () { return proto.get.call(frame); },
        set: function (value) {
          var next = String(value || "");
          if (!restoring && !allowed(next)) {
            if (lockedUrl) proto.set.call(frame, lockedUrl);
            return;
          }
          var host = hostOf(next);
          if (host && host !== "app") lockedUrl = next;
          proto.set.call(frame, next);
        }
      });
    }
    var observer = new MutationObserver(function () {
      var current = frame.getAttribute("src") || "";
      if (restoring || allowed(current) || !lockedUrl) return;
      restoring = true;
      frame.src = lockedUrl;
      restoring = false;
    });
    observer.observe(frame, { attributes: true, attributeFilter: ["src"] });
  }

  function mountWorkshop() {
    var view = document.getElementById("ansicht");
    var inhalt = document.getElementById("inhalt");
    inhalt.replaceChildren();
    view.hidden = false;
    document.body.classList.add("modul-offen");
    text(document.getElementById("modul-titel"), "Komponentenwerkstatt");
    if (wechsel) {
      var wechselLabel = wechsel.closest("label");
      if (wechselLabel) wechselLabel.hidden = true;
    }
    var frame = document.createElement("iframe");
    frame.className = "modul-frame";
    frame.title = "Komponentenwerkstatt";
    frame.setAttribute("sandbox", "allow-scripts allow-forms allow-same-origin");
    frame.referrerPolicy = "no-referrer";
    lockModuleFrame(frame);
    var frameUrl = new URL("academy://werkstatt/index.html");
    frameUrl.search = shell.displayQuery();
    frame.src = frameUrl.href;
    inhalt.appendChild(frame);
  }

  function show(id) {
    api.moduleOpen(id).then(function (response) {
      var view = document.getElementById("ansicht");
      var inhalt = document.getElementById("inhalt");
      inhalt.replaceChildren();
      if (!response || !response.ok) {
        vertragVergessen();
        document.body.classList.remove("modul-offen");
        view.hidden = true;
        say((response && response.message) || "Das Modul lässt sich nicht öffnen.", true);
        return;
      }
      if (response.kind !== "module") {
        vertragVergessen();
        document.body.classList.remove("modul-offen");
        view.hidden = true;
        say("Dieser Lernbereich lässt sich nicht öffnen.", true);
        return;
      }
      // Nur das bewusste Öffnen durch den Nutzer merkt sich den letzten Lernbereich.
      shell.writeLastArea(id);
      // Auch bei Kursen ohne iframe kann der Wechsel vom ursprünglichen URL-Anker abweichen.
      inhalt.dataset.modulId = response.module.id;
      vertragVergessen();
      view.hidden = false;
      text(document.getElementById("modul-titel"), response.module.name);
      if (wechsel) {
        var wechselLabel = wechsel.closest("label");
        if (wechselLabel) wechselLabel.hidden = false;
      }
      fillSwitcher(id);
      var hosted = Boolean(response.runtime && response.runtime.kind === "hosted-web" && response.runtime.entry);
      document.body.classList.toggle("modul-offen", hosted);
      if (response.runtime && response.runtime.kind === "hosted-web" && response.runtime.entry) {
        var frame = document.createElement("iframe");
        frame.className = "modul-frame";
        frame.title = response.module.name;
        frame.setAttribute("sandbox", "allow-scripts allow-forms allow-same-origin");
        frame.referrerPolicy = "no-referrer";
        lockModuleFrame(frame);
        // Interne Navigation wechselt das Dokument, nicht das src-Attribut.
        frame.addEventListener("load", ansichtVerlassen);
        // Einziger Transport des Darstellungsmodus: Query-Parameter, vorhandene Query und Fragment bleiben.
        var frameUrl = new URL("academy://" + response.module.id + "/" + String(response.runtime.entry).replace(/^\/+/, ""));
        frameUrl.searchParams.set("academy-theme", shell.activeTheme());
        frameUrl.searchParams.set("academy-accent", shell.activeAccent());
        var reading = shell.activeReading();
        frameUrl.searchParams.set("academy-scale", reading.scale);
        frameUrl.searchParams.set("academy-leading", reading.leading);
        frameUrl.searchParams.set("academy-font", reading.font);
        try {
          var lernstart = new URLSearchParams(window.location.search).get("lernstart");
          if (lernstart === "e1" || lernstart === "e1-verstaendnis" || lernstart === "e1-abschluss") frameUrl.searchParams.set("lernstart", lernstart);
        } catch (lernstartFehler) { /* ohne Parameter bleibt die Übersicht */ }
        frame.src = frameUrl.href;
        inhalt.appendChild(frame);
        return;
      }
      var course = response.course || {};
      var lead = document.createElement("p");
      text(lead, course.responsibility || "");
      inhalt.appendChild(lead);
      (course.sections || []).forEach(function (section) {
        var heading = document.createElement("h3");
        text(heading, section.title);
        inhalt.appendChild(heading);
        (section.lessons || []).forEach(function (lesson) {
          (lesson.blocks || []).forEach(function (block) {
            var paragraph = document.createElement("p");
            text(paragraph, block.text || block.prompt || "");
            inhalt.appendChild(paragraph);
            if (!block.id) return;
            var form = document.createElement("form");
            var field = document.createElement("input");
            field.type = "text";
            field.autocomplete = "off";
            field.setAttribute("aria-label", "Antwort");
            var button = document.createElement("button");
            button.type = "submit";
            text(button, "Prüfen");
            form.append(field, button);
            form.addEventListener("submit", function (event) {
              event.preventDefault();
              api.moduleCheck(id, block.id, field.value).then(function (response) {
                var node = document.getElementById("ergebnis");
                if (!response || !response.ok) {
                  text(node, (response && response.message) || "Prüfung fehlgeschlagen.");
                  return;
                }
                text(node, response.correct ? "Richtig. Eine Lösung wird hier nicht angezeigt." : ("Noch nicht richtig. " + (response.hint || "")));
              });
            });
            inhalt.appendChild(form);
          });
        });
      });
      var assessment = course.assessment;
      if (assessment && assessment.questions) {
        var heading = document.createElement("h3");
        text(heading, assessment.title || "Prüfung");
        inhalt.appendChild(heading);
        if (assessment.questions.length && api.kiStatus && api.kiKontrolle) {
          api.kiStatus().then(function (stand) {
            if (!stand?.vorschau || !heading.isConnected) return;
            var dynamisch = document.createElement("button");
            dynamisch.type = "button";
            text(dynamisch, "Dynamische Lernzielkontrolle üben (Testadapter)");
            dynamisch.onclick = function () {
              window.dispatchEvent(new CustomEvent("academy-kurskontrolle", { detail: id }));
            };
            heading.after(dynamisch);
          }).catch(function () { /* Statische Kursprüfung bleibt verfügbar. */ });
        }
        assessment.questions.forEach(function (question) {
          var paragraph = document.createElement("p");
          var chosen = "";
          text(paragraph, question.prompt || "");
          inhalt.appendChild(paragraph);
          (question.choices || []).forEach(function (choice, index) {
            var label = document.createElement("label");
            var radio = document.createElement("input");
            radio.type = "radio";
            radio.name = "pruefung-" + assessment.questions.indexOf(question);
            radio.value = String(index);
            radio.addEventListener("change", function () { chosen = radio.value; });
            label.append(radio, document.createTextNode(" " + choice));
            inhalt.appendChild(label);
          });
          var button = document.createElement("button");
          button.type = "button";
          text(button, "Prüfung prüfen");
          button.addEventListener("click", function () {
            api.moduleCheck(id, question.id, chosen).then(function (response) {
              var node = document.getElementById("ergebnis");
              if (!response || !response.ok) {
                text(node, (response && response.message) || "Prüfung fehlgeschlagen.");
                return;
              }
              text(node, response.correct ? "Richtig. Eine Lösung wird hier nicht angezeigt." : "Noch nicht richtig.");
            });
          });
          inhalt.appendChild(button);
        });
      }
    });
  }

  function refresh() {
    return api.modules().then(function (response) {
      text(document.getElementById("lade"), "");
      if (!response || !response.ok) {
        say((response && response.message) || "Die Modulverwaltung ist nicht verfügbar. Der Core bleibt nutzbar.", true);
        return;
      }
      lastResult = response;
      renderList(response);
    });
  }

  function fillSwitcher(currentId) {
    if (!wechsel) return;
    wechsel.replaceChildren();
    shell.visibleModules(lastResult || { modules: [] }).forEach(function (entry) {
      if (!entry || entry.state === "disabled" || entry.state === "uninstalled") return;
      var option = document.createElement("option");
      option.value = entry.id;
      text(option, entry.name);
      if (entry.id === currentId) option.selected = true;
      wechsel.appendChild(option);
    });
  }

  if (wechsel) {
    wechsel.addEventListener("change", function () {
      if (wechsel.value) show(wechsel.value);
    });
  }

  if (!api || typeof api.modules !== "function") {
    text(document.getElementById("lade"), "");
    say("Diese Seite läuft nur in der Desktop-Anwendung.", true);
    return;
  }

  document.getElementById("installieren").addEventListener("click", function () {
    api.moduleInstall().then(function (response) {
      say(response && response.ok ? "Modul installiert." : (response && response.message) || "Installation abgebrochen.", !(response && response.ok));
      refresh();
    });
  });

  refresh().then(function () {
    // Ein Link von der Startseite oder Lernbereichsliste trägt die Modul-ID im Anker.
    var wanted = window.location.hash ? decodeURIComponent(window.location.hash.slice(1)) : "";
    if (wanted === "werkstatt") openWorkshop();
    else if (wanted) show(wanted);
  });
})();
