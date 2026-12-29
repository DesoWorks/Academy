/* Freies Üben am Leihpool. Die regulären Aufgaben und der Lernstand bleiben getrennt. */
(function () {
  "use strict";
  var form = document.querySelector("form.lf5-praxis");
  if (!form) return;
  var felder = Array.from(form.querySelectorAll("input[data-soll]"));
  var info = document.createElement("p");
  info.textContent = "Freie Übung: Deine Eingaben werden nicht gespeichert und zählen nicht zum Lernfortschritt.";
  form.prepend(info);
  var status = document.createElement("p");
  status.setAttribute("role", "status");
  status.setAttribute("aria-atomic", "true");
  form.appendChild(status);
  felder.forEach(function (feld, index) {
    var hinweis = document.createElement("span");
    hinweis.id = "praxis-hilfe-" + index;
    feld.setAttribute("aria-describedby", hinweis.id);
    feld.closest("label").after(hinweis);
  });

  function rueckmeldung(feld, text, fehler) {
    document.getElementById(feld.getAttribute("aria-describedby")).textContent = text;
    if (fehler) feld.setAttribute("aria-invalid", "true");
    else feld.removeAttribute("aria-invalid");
  }
  form.addEventListener("input", function (event) {
    status.textContent = "";
    if (felder.includes(event.target)) rueckmeldung(event.target, "", false);
  });
  form.addEventListener("reset", function () {
    status.textContent = "";
    felder.forEach(function (feld) { rueckmeldung(feld, "", false); });
  });
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var fehler = felder.filter(function (feld) {
      var wert = feld.value.trim();
      var richtig = feld.hasAttribute("data-exakt") ? wert === feld.dataset.soll : wert.toLowerCase() === feld.dataset.soll.toLowerCase();
      rueckmeldung(feld, richtig ? " Richtig." : wert ? " Noch nicht richtig. " + feld.dataset.tipp : " Bitte ausfüllen.", !richtig);
      return !richtig;
    });
    status.textContent = fehler.length ? (felder.length - fehler.length) + " von " + felder.length + " richtig. Prüfe die Hinweise an den Feldern." : "Alles richtig. " + form.dataset.erklaerung;
    if (fehler.length) fehler[0].focus();
  });
})();
