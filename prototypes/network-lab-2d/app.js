/* Bindet die Werkstatt. Kein Speicher, kein fetch, kein Systemaufruf. */
(function () {
  "use strict";
  var kern = window.LF3_DIAGNOSE;
  var lab = window.NETWORK_LAB;
  if (!kern || kern.simulation !== true || kern.netzwerkzugriff !== false || !lab) return;

  var stand = lab.starten();
  var raum = document.getElementById("raum");
  var meldung = document.getElementById("meldung");
  var titel = document.getElementById("feld-titel");
  var lage = document.getElementById("lage");
  var aktionen = document.getElementById("aktionen");
  var begriff = document.getElementById("begriff");
  var rueck = document.getElementById("rueckblick");
  var ziehen = null;

  function lageText() {
    if (lab.gewonnen(stand)) return "Rückblick";
    if (stand.aufgegeben) return "Aufgegeben";
    if (stand.kabel === "gesteckt") return "Verbindung prüfen";
    if (stand.kabel === "hand") return "Kabelende in der Hand";
    if (stand.gesehen) return "Befund da";
    if (stand.aktionen.length) return "Untersuchen";
    return "Auftrag";
  }

  function zeichne() {
    var bild = lab.zeichnung(stand);
    raum.dataset.gesehen = stand.gesehen ? "ja" : "nein";
    raum.dataset.kabel = stand.kabel;
    raum.dataset.test = stand.test;
    document.getElementById("schirm-status").textContent = bild.schirm;
    document.getElementById("led-dose").textContent = bild.ledDose;
    document.getElementById("led-p12").textContent = "12: " + bild.ledP12;
    document.getElementById("led-p14").textContent = "14: " + bild.ledP14;
    document.querySelectorAll(".hot").forEach(function (knopf) {
      var an = knopf.getAttribute("data-id") === stand.gewaehlt;
      knopf.setAttribute("aria-current", an ? "true" : "false");
    });
    var feldsicht = lab.feld(stand);
    titel.textContent = feldsicht.titel;
    meldung.textContent = feldsicht.text;
    lage.textContent = lageText();
    if (feldsicht.begriff) {
      begriff.hidden = false;
      begriff.textContent = feldsicht.begriffName + ": " + feldsicht.begriff;
    } else {
      begriff.hidden = true;
      begriff.textContent = "";
    }
    aktionen.replaceChildren();
    feldsicht.aktionen.forEach(function (ein) {
      var knopf = document.createElement("button");
      knopf.type = "button";
      knopf.textContent = ein.label;
      knopf.dataset.aktion = ein.id;
      if (ein.neben) knopf.dataset.neben = "1";
      knopf.addEventListener("click", function () { fuehre(ein.id); });
      aktionen.appendChild(knopf);
    });
    var blick = lab.rueckblick(stand);
    if (!blick) {
      rueck.hidden = true;
      return;
    }
    rueck.hidden = false;
    document.getElementById("rueck-titel").textContent = blick.titel;
    document.getElementById("rueck-ursache").textContent = blick.ursache;
    document.getElementById("rueck-loesung").textContent = blick.loesung;
    var liste = document.getElementById("rueck-weg");
    liste.replaceChildren();
    blick.weg.forEach(function (zeile) {
      var punkt = document.createElement("li");
      punkt.textContent = zeile;
      liste.appendChild(punkt);
    });
  }

  function fuehre(id) {
    if (id === "config") stand = lab.untersuche(stand, "mira", kern);
    else if (id === "link") stand = lab.untersuche(stand, stand.gewaehlt, kern);
    else if (id === "ping-ip" || id === "ping-name") stand = lab.untersuche(stand, id, kern);
    else if (id === "nimm") stand = lab.nimmKabel(stand);
    else if (id === "stecke-dose") stand = lab.stecke(stand, "dose");
    else if (id === "stecke-port12") stand = lab.stecke(stand, "port12");
    else if (id === "stecke-port14") stand = lab.stecke(stand, "port14");
    else if (id === "test") stand = lab.verbindungstest(stand);
    else if (id === "adresse" || id === "dienst" || id === "dns") stand = lab.falsch(stand, id, kern);
    else if (id === "hilfe") stand = lab.hilfeZeigen(stand, kern);
    else if (id === "aufgeben") stand = lab.aufgeben(stand, kern);
    zeichne();
  }

  document.querySelectorAll(".hot").forEach(function (knopf) {
    knopf.addEventListener("click", function () {
      stand = lab.waehle(stand, knopf.getAttribute("data-id"));
      if (stand.kabel === "hand" && knopf.getAttribute("data-id") === "dose") {
        stand = lab.stecke(stand, "dose");
      } else if (!lab.gewonnen(stand) && !stand.aufgegeben) {
        var id = knopf.getAttribute("data-id");
        var ziel = id === "dienst" ? "ping-ip" : id;
        stand = lab.untersuche(stand, ziel, kern);
      }
      zeichne();
      knopf.focus();
    });
  });

  document.addEventListener("keydown", function (ev) {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (ev.target && ev.target.tagName === "SELECT") return;
    if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft" && ev.key !== "ArrowDown" && ev.key !== "ArrowUp") return;
    ev.preventDefault();
    var richtung = ev.key === "ArrowLeft" || ev.key === "ArrowUp" ? -1 : 1;
    stand = lab.waehle(stand, lab.naechstes(stand.gewaehlt, richtung));
    zeichne();
    var ziel = document.querySelector('.hot[data-id="' + stand.gewaehlt + '"]');
    if (ziel) ziel.focus();
  });

  var stecker = document.getElementById("stecker");
  stecker.style.cursor = "grab";
  stecker.addEventListener("pointerdown", function (ev) {
    if (!lab.darfZiehen(stand)) {
      stand = lab.nimmKabel(stand);
      zeichne();
      return;
    }
    stand = lab.nimmKabel(stand);
    zeichne();
    ziehen = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
    stecker.setPointerCapture(ev.pointerId);
    ev.preventDefault();
  });
  stecker.addEventListener("pointerup", function (ev) {
    if (!ziehen) return;
    ziehen = null;
    var treffer = document.elementFromPoint(ev.clientX, ev.clientY);
    var ziel = treffer && treffer.closest ? treffer.closest("[data-id], #ziel-dose, #ziel-port12, #ziel-port14") : null;
    var id = "";
    if (ziel) {
      if (ziel.id === "ziel-dose" || ziel.getAttribute("data-id") === "dose") id = "dose";
      else if (ziel.id === "ziel-port12") id = "port12";
      else if (ziel.id === "ziel-port14" || ziel.getAttribute("data-id") === "switch") id = "port14";
      else if (ziel.getAttribute("data-id") === "mira") id = "mira";
      else if (ziel.getAttribute("data-id") === "dienst") id = "dienst";
    }
    if (id) stand = lab.stecke(stand, id);
    zeichne();
  });

  document.getElementById("darstellung").addEventListener("change", function (ev) {
    document.documentElement.setAttribute("data-academy-theme", ev.target.value);
  });

  zeichne();
})();
