/* Bindet die Prototypfläche. Kein localStorage, kein fetch, kein Systemaufruf. */
(function () {
  "use strict";
  var kern = window.LF3_DIAGNOSE;
  var flaeche = window.LABOR_FLAECHE;
  if (!kern || !flaeche || kern.netzwerkzugriff !== false || flaeche.netzwerkzugriff !== false) return;

  var zustand = flaeche.starten();
  var main = document.getElementById("main");

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        if (key === "class") node.className = attrs[key];
        else node.setAttribute(key, attrs[key]);
      });
    }
    if (text) node.textContent = text;
    return node;
  }

  function leeren(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function fokusHalten(arbeit) {
    var id = document.activeElement && document.activeElement.id;
    arbeit();
    if (!id) return;
    var wieder = document.getElementById(id);
    if (wieder) wieder.focus();
  }

  function schrittIndex() {
    for (var i = 0; i < flaeche.SCHRITTE.length; i += 1) {
      if (flaeche.SCHRITTE[i].id === zustand.schritt) return i;
    }
    return 0;
  }

  function zeichneSchritte() {
    var liste = document.getElementById("schritte");
    leeren(liste);
    flaeche.SCHRITTE.forEach(function (schritt, index) {
      var item = el("li");
      var knopf = el("button", { type: "button", id: "schritt-" + schritt.id }, (index + 1) + " " + schritt.label);
      if (schritt.id === zustand.schritt) knopf.setAttribute("aria-current", "step");
      var gesperrt = (schritt.id === "diagnose" || schritt.id === "beheben") && !zustand.aktionen.length;
      if (schritt.id === "rueckblick" && !flaeche.loesungFrei(zustand) && !zustand.geprueft) gesperrt = true;
      knopf.disabled = gesperrt;
      knopf.addEventListener("click", function () {
        zustand = flaeche.oeffne(zustand, schritt.id);
        zeichnen();
      });
      item.appendChild(knopf);
      liste.appendChild(item);
    });
    document.getElementById("lage").textContent = "Schritt " + (schrittIndex() + 1) + " von 5 · " + flaeche.SCHRITTE[schrittIndex()].label;
  }

  function zeichneBoden() {
    var boden = document.getElementById("boden");
    leeren(boden);
    flaeche.KNOTEN.forEach(function (knoten) {
      var form = flaeche.formAm(zustand, knoten.id);
      var knopf = el("button", {
        type: "button",
        id: "knoten-" + knoten.id,
        class: "knoten",
        role: "listitem"
      });
      knopf.dataset.form = form;
      if (zustand.gewaehlt === knoten.id) knopf.setAttribute("aria-current", "true");
      knopf.appendChild(el("span", { class: "bild bild-" + bildKlasse(knoten.id), "aria-hidden": "true" }));
      if (knoten.pfad) knopf.appendChild(el("span", { class: "linie", "aria-hidden": "true" }));
      knopf.appendChild(el("span", { class: "name" }, knoten.name));
      knopf.appendChild(el("span", { class: "rolle" }, knoten.rolle));
      var texte = flaeche.texteAm(zustand, knoten.id);
      var status = knoten.pfad ? flaeche.statusWort(form) : kurzAmGeraet(knoten.id, texte);
      knopf.appendChild(el("span", { class: "status" }, status));
      knopf.addEventListener("click", function () {
        zustand = flaeche.waehleKnoten(zustand, knoten.id);
        if (knoten.aktionen.length === 1) zustand = flaeche.untersuche(zustand, knoten.aktionen[0], kern);
        zeichnen();
      });
      knopf.addEventListener("keydown", function (event) {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft" && event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        var richtung = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
        var neu = flaeche.naechsterKnoten(knoten.id, richtung);
        zustand = flaeche.waehleKnoten(zustand, neu);
        zeichnen();
        var ziel = document.getElementById("knoten-" + neu);
        if (ziel) ziel.focus();
      });
      boden.appendChild(knopf);
    });
  }

  function kurzAmGeraet(id, texte) {
    if (!texte.length) return "Noch nicht geprüft";
    if (id === "mira") return "Einstellungen gelesen";
    if (id === "switch" && texte.some(function (ein) { return ein.id === "link-mira02-up"; })) return "Nachbar hat Link";
    if (id === "dienst" && texte.some(function (ein) { return ein.id === "ping-ip-fail"; })) return "IP ohne Antwort";
    if (id === "dienst" && texte.some(function (ein) { return ein.id === "ping-ip-ok"; })) return "IP antwortet";
    if (id === "dienst" && texte.some(function (ein) { return ein.id === "ping-name-fail"; })) return "Name ohne Antwort";
    return "Gesehen";
  }

  function bildKlasse(id) {
    if (id === "mira") return "pc";
    if (id === "dose" || id === "kabel" || id === "strecke") return "dose";
    if (id === "switch") return "switch";
    return "dienst";
  }

  function zeichneAuswahl() {
    var knoten = flaeche.knotenVon(zustand.gewaehlt);
    var text = document.getElementById("ergebnis-text");
    var box = document.getElementById("aktionen");
    leeren(box);
    if (!knoten) {
      text.textContent = "Wähle ein Element im Plan.";
      return;
    }
    var texte = flaeche.texteAm(zustand, knoten.id);
    if (!texte.length) {
      text.textContent = knoten.name + " ist noch nicht geprüft. " + knoten.rolle + ".";
    } else {
      text.textContent = texte.map(function (ein) { return ein.text; }).join(" ");
      texte.forEach(function (ein) {
        if (!ein.begriff || !flaeche.BEGRIFFE[ein.begriff]) return;
        text.appendChild(document.createTextNode(" "));
        text.appendChild(el("span", { class: "klein" }, flaeche.BEGRIFFE[ein.begriff]));
      });
    }
    knoten.aktionen.forEach(function (aktion) {
      var knopf = el("button", { type: "button", class: "knopf", id: "aktion-" + aktion }, flaeche.AKTION_LABEL[aktion]);
      if (zustand.aktionen.indexOf(aktion) !== -1) knopf.appendChild(document.createTextNode(" · gesehen"));
      knopf.addEventListener("click", function () {
        zustand = flaeche.waehleKnoten(zustand, knoten.id);
        zustand = flaeche.untersuche(zustand, aktion, kern);
        zeichnen();
      });
      box.appendChild(knopf);
    });
  }

  function zeichneHilfen() {
    var box = document.getElementById("hilfen");
    var text = document.getElementById("hilfe-text");
    leeren(box);
    [1, 2, 3].forEach(function (stufe) {
      var knopf = el("button", { type: "button", class: "knopf", id: "hilfe-" + stufe }, flaeche.HILFE_LABEL[stufe]);
      knopf.disabled = stufe > zustand.hilfe + 1;
      knopf.setAttribute("aria-pressed", zustand.hilfeAngezeigt === stufe ? "true" : "false");
      knopf.addEventListener("click", function () {
        zustand = flaeche.zeigeHilfe(zustand, stufe, kern);
        zeichnen();
      });
      box.appendChild(knopf);
    });
    if (zustand.hilfeText && zustand.hilfeText.text) {
      text.hidden = false;
      text.textContent = zustand.hilfeText.text;
    } else {
      text.hidden = true;
      text.textContent = "";
    }
  }

  function zeichneDiagnose() {
    var form = document.getElementById("diagnose");
    var offen = zustand.schritt === "diagnose" || zustand.schritt === "beheben" || zustand.schritt === "rueckblick";
    form.hidden = !offen || !zustand.aktionen.length;
    document.getElementById("ursache-oeffnen").disabled = !zustand.aktionen.length || zustand.abgegeben || zustand.aufgegeben;
    var zitate = document.getElementById("zitate");
    var ursachen = document.getElementById("ursachen");
    var massnahmen = document.getElementById("massnahmen");
    leeren(zitate);
    leeren(ursachen);
    leeren(massnahmen);
    if (form.hidden) return;
    if (!zustand.befunde.length) {
      zitate.appendChild(el("p", null, "Noch keine Beobachtung. Untersuche zuerst ein Gerät."));
    }
    zustand.befunde.forEach(function (id) {
      var kurz = flaeche.KURZ[id];
      var label = el("label", { class: "wahl" });
      var input = el("input", { type: "checkbox", name: "zitat", value: id });
      if (zustand.zitiert.indexOf(id) !== -1) input.checked = true;
      input.disabled = zustand.abgegeben || zustand.aufgegeben;
      input.addEventListener("change", function () {
        zustand = flaeche.zitiere(zustand, id, input.checked);
      });
      label.appendChild(input);
      label.appendChild(document.createTextNode(kurz ? kurz.text : id));
      zitate.appendChild(label);
    });
    kern.ursachen.forEach(function (ein) {
      var label = el("label", { class: "wahl" });
      var input = el("input", { type: "radio", name: "ursache", value: ein.id });
      if (zustand.ursache === ein.id) input.checked = true;
      input.disabled = zustand.abgegeben || zustand.aufgegeben;
      input.addEventListener("change", function () {
        zustand = flaeche.waehleUrsache(zustand, ein.id, kern);
        zeichnen();
      });
      label.appendChild(input);
      label.appendChild(document.createTextNode(ein.text));
      ursachen.appendChild(label);
    });
    document.getElementById("massnahme-feld").hidden = !zustand.ursache;
    kern.massnahmen.forEach(function (ein) {
      var label = el("label", { class: "wahl" });
      var input = el("input", { type: "radio", name: "massnahme", value: ein.id });
      if (zustand.massnahme === ein.id) input.checked = true;
      input.disabled = zustand.abgegeben || zustand.aufgegeben;
      input.addEventListener("change", function () {
        zustand = flaeche.waehleMassnahme(zustand, ein.id, kern);
        zeichneSchritte();
      });
      label.appendChild(input);
      label.appendChild(document.createTextNode(ein.text));
      massnahmen.appendChild(label);
    });
  }

  function zeichneFeedback() {
    var box = document.getElementById("feedback");
    var rueck = document.getElementById("rueckblick");
    var rueckText = document.getElementById("rueckblick-text");
    if (!zustand.ergebnis) {
      box.hidden = true;
      rueck.hidden = true;
      return;
    }
    box.hidden = false;
    leeren(box);
    var titel = flaeche.URTEIL[zustand.ergebnis.urteil] || "Rückmeldung";
    box.dataset.lage = zustand.ergebnis.vollstaendig ? "gut" : "offen";
    box.appendChild(el("h2", null, titel));
    box.appendChild(el("p", null, zustand.ergebnis.erklaerung || ""));
    if (flaeche.loesungFrei(zustand) && zustand.loesung) {
      rueck.hidden = false;
      leeren(rueckText);
      rueckText.appendChild(el("p", null, "Entscheidend war: " + zustand.loesung.weg));
      rueckText.appendChild(el("p", null, "Ursache: " + zustand.loesung.ursache));
      rueckText.appendChild(el("p", null, "Behebung: " + zustand.loesung.massnahme));
    } else {
      rueck.hidden = true;
    }
  }

  function zeichneLernfrage() {
    document.getElementById("lernfrage-text").textContent = flaeche.LERNFRAGE.frage;
    var box = document.getElementById("lernfrage");
    if (box.childNodes.length) return;
    flaeche.LERNFRAGE.optionen.forEach(function (opt) {
      var label = el("label", { class: "wahl" });
      var input = el("input", { type: "radio", name: "lernfrage", value: opt.id });
      input.addEventListener("change", function () {
        zustand = flaeche.lernfrage(zustand, opt.id);
        document.getElementById("lernfeedback").textContent = zustand.lernfeedback;
      });
      label.appendChild(input);
      label.appendChild(document.createTextNode(opt.text));
      box.appendChild(label);
    });
    var liste = document.getElementById("begriffe");
    if (liste.childNodes.length) return;
    Object.keys(flaeche.BEGRIFFE).forEach(function (name) {
      liste.appendChild(el("dt", null, name));
      liste.appendChild(el("dd", null, flaeche.BEGRIFFE[name]));
    });
  }

  function zeichnen() {
    fokusHalten(function () {
      zeichneSchritte();
      zeichneBoden();
      zeichneAuswahl();
      zeichneHilfen();
      zeichneDiagnose();
      zeichneFeedback();
      zeichneLernfrage();
    });
  }

  document.getElementById("darstellung").addEventListener("change", function (event) {
    var wert = event.target.value;
    if (wert !== "hell" && wert !== "dunkel" && wert !== "kontrast") return;
    document.documentElement.setAttribute("data-theme", wert);
  });
  document.getElementById("ursache-oeffnen").addEventListener("click", function () {
    zustand = flaeche.oeffne(zustand, "diagnose");
    zeichnen();
    var form = document.getElementById("diagnose");
    if (!form.hidden) form.scrollIntoView({ block: "nearest" });
  });
  document.getElementById("aufgeben").addEventListener("click", function () {
    zustand = flaeche.aufgeben(zustand, kern);
    zeichnen();
    document.getElementById("rueckblick").focus();
  });
  document.getElementById("neu").addEventListener("click", function () {
    zustand = flaeche.starten();
    document.getElementById("lernfeedback").textContent = "";
    document.querySelectorAll('#lernfrage input').forEach(function (input) { input.checked = false; });
    zeichnen();
    main.focus();
  });
  document.getElementById("diagnose").addEventListener("submit", function (event) {
    event.preventDefault();
    zustand = flaeche.pruefen(zustand, kern);
    zeichnen();
    document.getElementById("feedback").focus();
  });

  var startThema = "hell";
  if (location.hash.indexOf("dunkel") !== -1) startThema = "dunkel";
  if (location.hash.indexOf("kontrast") !== -1) startThema = "kontrast";
  document.documentElement.setAttribute("data-theme", startThema);
  var auswahl = document.getElementById("darstellung");
  if (auswahl) auswahl.value = startThema;
  zeichnen();
  if (location.hash.indexOf("nach-pruefung") !== -1) {
    zustand = flaeche.untersuche(zustand, "link", kern);
    zustand = flaeche.untersuche(zustand, "ping-ip", kern);
    zustand = flaeche.waehleKnoten(zustand, "kabel");
    zeichnen();
  }
})();
