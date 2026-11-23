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
  var impulsTimer = 0;

  function lageText() {
    if (lab.gewonnen(stand)) return "Rückblick";
    if (stand.aufgegeben) return "Aufgegeben";
    if (stand.kabel === "gesteckt") return "Verbindung prüfen";
    if (stand.kabel === "hand") return "Kabelende in der Hand";
    if (stand.gesehen) return "Befund da";
    if (stand.aktionen.length) return "Untersuchen";
    return "Auftrag";
  }

  function impuls(name) {
    raum.dataset.impuls = name;
    window.clearTimeout(impulsTimer);
    impulsTimer = window.setTimeout(function () {
      raum.dataset.impuls = "";
    }, 700);
  }

  function fortschritt() {
    var schritte = [
      ["schritt-untersucht", stand.aktionen.length > 0],
      ["schritt-befund", stand.gesehen === true],
      ["schritt-kabel", stand.kabel === "hand" || stand.kabel === "gesteckt"],
      ["schritt-test", stand.test === "ok"]
    ];
    var offen = "";
    schritte.forEach(function (paar) {
      var el = document.getElementById(paar[0]);
      el.dataset.stand = paar[1] ? "erledigt" : "offen";
      if (!paar[1] && !offen) offen = paar[0];
    });
    if (offen && !lab.gewonnen(stand) && !stand.aufgegeben) {
      document.getElementById(offen).dataset.stand = "jetzt";
    }
  }

  function knopfBauen(ein, haupt) {
    var knopf = document.createElement("button");
    knopf.type = "button";
    knopf.textContent = ein.label;
    knopf.dataset.aktion = ein.id;
    if (ein.neben) knopf.dataset.neben = "1";
    if (haupt) knopf.className = "haupt";
    knopf.addEventListener("click", function () { fuehre(ein.id); });
    return knopf;
  }

  function zeichne() {
    var bild = lab.zeichnung(stand);
    raum.dataset.gesehen = stand.gesehen ? "ja" : "nein";
    raum.dataset.kabel = stand.kabel;
    raum.dataset.test = stand.test;
    raum.dataset.p12 = bild.ledP12;
    raum.dataset.p14 = bild.ledP14;
    document.getElementById("schirm-status").textContent = bild.schirm;
    document.getElementById("led-dose").textContent = bild.ledDose;
    document.getElementById("led-p12").textContent = "12: " + bild.ledP12;
    document.getElementById("led-p14").textContent = "14: " + bild.ledP14;
    document.querySelectorAll(".hot[data-id]").forEach(function (knopf) {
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
    var hauptVergeben = false;
    var hauptId = stand.kabel === "gesteckt" ? "test" : "";
    feldsicht.aktionen.forEach(function (ein) {
      var haupt = hauptId
        ? ein.id === hauptId
        : (!ein.neben && ein.id !== "hilfe" && ein.id !== "aufgeben" && !hauptVergeben);
      if (haupt) hauptVergeben = true;
      aktionen.appendChild(knopfBauen(ein, haupt));
    });
    document.getElementById("bedienung").textContent = stand.gesehen
      ? "Pfeiltasten wechseln das Gerät. Das Kabelende lässt sich jetzt ziehen."
      : "Klicke ein Gerät oder nutze die Pfeiltasten.";
    fortschritt();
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
    if (id === "nimm") impuls("nimm");
    else if (id === "stecke-dose") impuls(stand.kabel === "gesteckt" ? "steck" : "falsch");
    else if (id === "stecke-port12" || id === "stecke-port14") {
      raum.dataset.falsch = id === "stecke-port12" ? "port12" : "port14";
      impuls("falsch");
    } else if (id === "test") impuls(stand.test === "ok" ? "ok" : "test");
    else if (id === "config" || id === "link" || id === "ping-ip" || id === "ping-name") impuls("pruefen");
    zeichne();
  }

  document.querySelectorAll(".hot[data-id]").forEach(function (knopf) {
    knopf.addEventListener("click", function () {
      stand = lab.waehle(stand, knopf.getAttribute("data-id"));
      if (stand.kabel === "hand" && knopf.getAttribute("data-id") === "dose") {
        stand = lab.stecke(stand, "dose");
        impuls(stand.kabel === "gesteckt" ? "steck" : "falsch");
      } else if (!lab.gewonnen(stand) && !stand.aufgegeben) {
        var id = knopf.getAttribute("data-id");
        var ziel = id === "dienst" ? "ping-ip" : id;
        stand = lab.untersuche(stand, ziel, kern);
        impuls("pruefen");
      }
      zeichne();
      knopf.focus();
    });
  });

  function portKlick(id) {
    if (lab.gewonnen(stand) || stand.aufgegeben) return;
    if (stand.kabel === "hand") {
      stand = lab.stecke(stand, id);
      raum.dataset.falsch = id;
      impuls(stand.kabel === "gesteckt" ? "steck" : "falsch");
    } else {
      stand = lab.waehle(stand, "switch");
      stand = lab.untersuche(stand, "switch", kern);
      impuls("pruefen");
    }
    zeichne();
  }
  document.getElementById("ziel-port12").addEventListener("click", function () { portKlick("port12"); });
  document.getElementById("ziel-port14").addEventListener("click", function () { portKlick("port14"); });

  document.addEventListener("keydown", function (ev) {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (ev.target && (ev.target.tagName === "SELECT" || ev.target.tagName === "INPUT")) return;
    if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft" && ev.key !== "ArrowDown" && ev.key !== "ArrowUp") return;
    ev.preventDefault();
    var richtung = ev.key === "ArrowLeft" || ev.key === "ArrowUp" ? -1 : 1;
    stand = lab.waehle(stand, lab.naechstes(stand.gewaehlt, richtung));
    zeichne();
    var ziel = document.querySelector('.hot[data-id="' + stand.gewaehlt + '"]');
    if (ziel) ziel.focus();
  });

  var stecker = document.getElementById("stecker");
  stecker.addEventListener("pointerdown", function (ev) {
    if (!lab.darfZiehen(stand)) {
      stand = lab.nimmKabel(stand);
      zeichne();
      return;
    }
    stand = lab.nimmKabel(stand);
    impuls("nimm");
    zeichne();
    ziehen = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
    try { stecker.setPointerCapture(ev.pointerId); } catch (e) { /* Button ohne Capture bleibt klickbar. */ }
    ev.preventDefault();
  });
  stecker.addEventListener("pointerup", function (ev) {
    if (!ziehen) return;
    var dx = ev.clientX - ziehen.x;
    var dy = ev.clientY - ziehen.y;
    ziehen = null;
    if ((dx * dx + dy * dy) < 36) {
      zeichne();
      return;
    }
    var stapel = document.elementsFromPoint(ev.clientX, ev.clientY);
    var ziel = null;
    for (var i = 0; i < stapel.length; i += 1) {
      var knoten = stapel[i];
      if (!knoten || knoten.id === "stecker") continue;
      if (knoten.closest) {
        ziel = knoten.closest("#ziel-port12, #ziel-port14, #hot-dose, #hot-mira, #hot-dienst, #hot-switch");
        if (ziel) break;
      }
    }
    var id = "";
    if (ziel) {
      if (ziel.id === "ziel-port12") id = "port12";
      else if (ziel.id === "ziel-port14") id = "port14";
      else if (ziel.id === "hot-dose") id = "dose";
      else if (ziel.id === "hot-mira") id = "mira";
      else if (ziel.id === "hot-dienst") id = "dienst";
      else if (ziel.id === "hot-switch") id = "switch";
    }
    if (id) {
      stand = lab.stecke(stand, id);
      raum.dataset.falsch = id;
      impuls(stand.kabel === "gesteckt" ? "steck" : "falsch");
    }
    zeichne();
  });

  document.getElementById("darstellung").addEventListener("change", function (ev) {
    document.documentElement.setAttribute("data-academy-theme", ev.target.value);
  });
  var bewegung = document.getElementById("bewegung");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    bewegung.checked = false;
    document.documentElement.dataset.bewegung = "aus";
  }
  bewegung.addEventListener("change", function () {
    document.documentElement.dataset.bewegung = bewegung.checked ? "an" : "aus";
  });

  zeichne();
})();
