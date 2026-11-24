/* Bindet die nächste Generation. Kein Speicher, kein fetch, kein Systemaufruf. */
(function () {
  "use strict";
  var kern = window.LF3_DIAGNOSE;
  var lab = window.NETWORK_LAB;
  if (!kern || !lab) return;

  var stand = lab.starten();
  var ansicht = "arbeitsplatz";
  var raum = document.getElementById("raum");
  var status = document.getElementById("status");
  var geraet = document.getElementById("geraet");
  var ort = document.getElementById("ort");
  var aktionen = document.getElementById("aktionen");
  var begriff = document.getElementById("begriff");
  var fortschritt = document.getElementById("fortschritt");
  var rueckblick = document.getElementById("rueckblick");
  var schirmText = document.getElementById("schirm-text");
  var osZustand = document.getElementById("os-zustand");
  var osWerte = document.getElementById("os-werte");

  var orte = {
    arbeitsplatz: "Arbeitsplatz",
    anschluesse: "Anschlüsse",
    schrank: "Netzwerkschrank",
    desktop: "Desktop, Vorschau"
  };

  function zeichne() {
    var bild = lab.zeichnung(stand);
    var feld = lab.feld(stand);
    raum.dataset.stecker = bild.stecker;
    raum.dataset.gesehen = stand.gesehen ? "ja" : "nein";
    raum.dataset.test = stand.test;
    raum.dataset.p12 = bild.ledP12;
    raum.dataset.p14 = bild.ledP14;
    raum.dataset.ansicht = ansicht;
    document.querySelector(".led-p12").dataset.stand = bild.ledP12;
    document.querySelector(".led-p14").dataset.stand = bild.ledP14;
    schirmText.textContent = bild.schirm === "Dienst erreichbar" ? "Erreichbar" : "Nicht erreichbar";
    osZustand.textContent = bild.schirm === "Dienst erreichbar"
      ? "Ethernet-Adapter. Der Dienst antwortet."
      : "Ethernet-Adapter. Der Dienst antwortet von hier aus noch nicht.";
    if (bild.configSichtbar) {
      osWerte.hidden = false;
      document.getElementById("os-adresse").textContent = "10.20.30.21";
      document.getElementById("os-maske").textContent = "255.255.255.0";
      document.getElementById("os-gateway").textContent = "10.20.30.1";
      document.getElementById("os-dns").textContent = "10.20.30.53";
    }
    geraet.textContent = feld.titel;
    status.textContent = feld.text;
    ort.textContent = orte[ansicht];
    begriff.hidden = !feld.begriff;
    begriff.textContent = feld.begriff ? feld.begriffName + ": " + feld.begriff : "";
    fortschritt.textContent = fortschrittText();
    aktionen.replaceChildren();
    feld.aktionen.forEach(function (aktion, index) {
      var knopf = document.createElement("button");
      knopf.type = "button";
      knopf.className = "aktion" + (aktion.neben || index > 0 ? "" : " haupt");
      if (!aktion.neben && index === 0) knopf.className = "aktion haupt";
      knopf.textContent = aktion.label;
      knopf.addEventListener("click", function () { fuehre(aktion.id); });
      aktionen.appendChild(knopf);
    });
    var rueck = lab.rueckblick(stand);
    rueckblick.hidden = !rueck;
    if (rueck) {
      rueckblick.replaceChildren();
      var titel = document.createElement("h3");
      titel.textContent = rueck.titel;
      var ursache = document.createElement("p");
      ursache.textContent = rueck.ursache;
      var weg = document.createElement("ul");
      rueck.weg.forEach(function (zeile) {
        var li = document.createElement("li");
        li.textContent = zeile;
        weg.appendChild(li);
      });
      var loesung = document.createElement("p");
      loesung.textContent = rueck.loesung;
      rueckblick.append(titel, ursache, weg, loesung);
    }
    document.querySelectorAll("[data-ziel]").forEach(function (el) {
      el.classList.toggle("is-gewaehlt", el.dataset.ziel === stand.gewaehlt && !el.dataset.stecke);
    });
    document.querySelectorAll("[data-viewtab]").forEach(function (tab) {
      var an = tab.dataset.viewtab === ansicht;
      tab.setAttribute("aria-selected", an ? "true" : "false");
    });
    document.querySelectorAll(".view").forEach(function (view) {
      view.hidden = view.id !== "view-" + ansicht;
    });
  }

  function fortschrittText() {
    if (lab.gewonnen(stand)) return "Behoben. Der Verbindungstest war erfolgreich.";
    if (stand.aufgegeben) return "Aufgegeben. Das gilt nicht als behoben.";
    if (stand.kabel === "gesteckt") return "Stecker sitzt. Der Verbindungstest fehlt noch.";
    if (stand.kabel === "hand") return "Kabelende ist aufgenommen.";
    if (stand.gesehen) return "Ein Befund liegt vor.";
    if (stand.aktionen.length) return "Untersuchung läuft.";
    return "Auftrag offen.";
  }

  function setAnsicht(name) {
    ansicht = name;
    if (name === "schrank" && stand.gewaehlt !== "dienst") stand = lab.waehle(stand, "switch");
    if (name === "desktop") stand = lab.waehle(stand, "mira");
    if (name === "anschluesse" && stand.gewaehlt === "mira") stand = lab.waehle(stand, "dose");
    zeichne();
  }

  function impuls() {
    raum.dataset.impuls = "an";
    window.setTimeout(function () { raum.dataset.impuls = ""; }, 1600);
  }

  function falschBlink() {
    raum.dataset.falsch = "ja";
    window.setTimeout(function () { raum.dataset.falsch = ""; }, 500);
  }

  function fuehre(id) {
    if (id === "config") stand = lab.untersuche(stand, "mira", kern);
    else if (id === "link") {
      var ziel = stand.gewaehlt === "switch" ? "switch" : (stand.gewaehlt === "kabel" ? "kabel" : "dose");
      stand = lab.untersuche(stand, ziel, kern);
      if (ziel !== "switch") setAnsichtOhneWahl("anschluesse");
      else setAnsichtOhneWahl("schrank");
    } else if (id === "nimm") {
      stand = lab.nimmKabel(stand);
      setAnsichtOhneWahl("anschluesse");
    } else if (id === "stecke-dose") stand = lab.stecke(stand, "dose");
    else if (id === "stecke-port12") {
      stand = lab.stecke(stand, "port12");
      falschBlink();
      setAnsichtOhneWahl("schrank");
    } else if (id === "stecke-port14") {
      stand = lab.stecke(stand, "port14");
      falschBlink();
      setAnsichtOhneWahl("schrank");
    } else if (id === "test") {
      stand = lab.verbindungstest(stand);
      impuls();
    } else if (id === "ping-ip" || id === "ping-name") stand = lab.untersuche(stand, id, kern);
    else if (id === "adresse" || id === "dienst" || id === "dns") stand = lab.falsch(stand, id, kern);
    else if (id === "hilfe") stand = lab.hilfeZeigen(stand, kern);
    else if (id === "aufgeben") stand = lab.aufgeben(stand, kern);
    zeichne();
  }

  function setAnsichtOhneWahl(name) {
    ansicht = name;
  }

  document.querySelectorAll("[data-viewtab]").forEach(function (tab) {
    tab.addEventListener("click", function () { setAnsicht(tab.dataset.viewtab); });
  });

  document.querySelectorAll("[data-theme]").forEach(function (knopf) {
    knopf.addEventListener("click", function () {
      document.documentElement.dataset.academyTheme = knopf.dataset.theme;
      document.querySelectorAll("[data-theme]").forEach(function (el) {
        el.setAttribute("aria-pressed", el === knopf ? "true" : "false");
      });
    });
  });

  document.getElementById("bewegung").addEventListener("click", function (event) {
    var aus = raum.dataset.bewegung !== "aus";
    raum.dataset.bewegung = aus ? "aus" : "an";
    event.currentTarget.setAttribute("aria-pressed", aus ? "true" : "false");
    event.currentTarget.textContent = aus ? "Bewegung aus" : "Bewegung an";
  });

  document.querySelectorAll("[data-ziel]").forEach(function (el) {
    el.addEventListener("click", function () {
      if (el.dataset.stecke && stand.kabel === "hand") {
        var vorher = stand.kabel;
        stand = lab.stecke(stand, el.dataset.stecke);
        if (stand.kabel === "hand" && vorher === "hand" && el.dataset.stecke !== "dose") falschBlink();
        if (el.dataset.stecke === "port12" || el.dataset.stecke === "port14") setAnsichtOhneWahl("schrank");
        zeichne();
        return;
      }
      stand = lab.waehle(stand, el.dataset.ziel);
      if (el.dataset.oeffne) ansicht = el.dataset.oeffne;
      zeichne();
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    if (event.target && event.target.closest && event.target.closest(".panel, .leiste")) return;
    stand = lab.waehle(stand, lab.naechstes(stand.gewaehlt, event.key === "ArrowLeft" ? -1 : 1));
    zeichne();
    var ziel = document.querySelector('.view:not([hidden]) [data-ziel="' + stand.gewaehlt + '"]');
    if (ziel) ziel.focus();
  });

  var portX = [10.7, 17.3, 23.9, 30.5, 37.0, 43.6, 50.2, 56.7, 63.3, 69.9, 76.5, 83.1];
  var switchBild = document.getElementById("switch-bild");
  portX.forEach(function (x, index) {
    [15, 49].forEach(function (y) {
      if ((index === 11 && y === 15) || (index === 1 && y === 49)) return;
      var kappe = document.createElement("i");
      kappe.className = "led";
      kappe.dataset.stand = "nicht geprüft";
      kappe.style.left = x + "%";
      kappe.style.top = y + "%";
      kappe.setAttribute("aria-hidden", "true");
      switchBild.appendChild(kappe);
    });
  });

  zeichne();
})();
