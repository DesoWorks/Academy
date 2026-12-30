/* Fiktives Lernbeispiel, keine reale Anlage und kein Produktivsystem. */
(function (g) {
  "use strict";
  var engine = typeof module !== "undefined" && module.exports ? require("./lf9-lektion.js") : g.LF9_LEKTION;
  var api = engine.create({
    id: "lf9-anforderung", title: "Anforderungen an das Netzwerk mit dem Kunden klären",
    goals: ["Den Bedarf im Kundengespräch erfragen und als prüfbare Kriterien festhalten.", "Eine Anforderung vom Wunsch und von der Lösung unterscheiden.", "Offene Punkte als Frage stehen lassen."],
    theory: [
      ["Der Auftrag", "Die Caféleitung will, dass Gäste im Besprechungsraum ins Netz kommen und die Kasse an der Theke davon getrennt bleibt. Das ist eine Anforderung, noch keine Kabelführung und kein Gerätekauf."],
      ["Wunsch und Grenze", "Samira fragt, wie viele Endgeräte gleichzeitig online sein sollen, ob das eine Mindestkapazität oder eine harte Obergrenze ist und ob die Kasse erreichbar sein darf. Die Antwort im Beispiel: Das Netz soll mindestens zehn gleichzeitige Endgeräte tragen. Das ist eine Planungskapazität, keine harte Sperre für das elfte Gerät. Genutzt wird es im Besprechungsraum; eine raumgenaue Funkgrenze ist nicht verlangt. Die Kasse bleibt unerreichbar. Was nicht gefragt wurde, erfindet sie nicht."],
      ["Nichts einrichten", "Samira schreibt die Anforderungen auf. Sie schließt kein Gerät an, vergibt kein Passwort und ändert kein bestehendes Netz. Das Café ist erfunden."],
    ],
    questions: [
      { id: "q1", prompt: "Was ist im Beispiel eine Anforderung?", correct: "trennung", options: [
        { id: "trennung", label: "Gästezugang ermöglichen und den Zugriff zur Kasse verhindern.", feedback: "Richtig. Das beschreibt den geforderten Nutzen und die Grenze, ohne schon ein Produkt festzulegen." },
        { id: "kabel", label: "Den Gästezugang über einen zusätzlichen Access Point lösen.", feedback: "Ein Access Point wäre eine mögliche Lösungswahl. Die Anforderung beschreibt zunächst Nutzen und Grenze." },
        { id: "kauf", label: "Einen Router mit separatem Gästeanschluss beschaffen.", feedback: "Das ist eine Beschaffungs- bzw. Lösungsvorgabe, nicht die hier zunächst zu klärende Kundenanforderung." },
      ] },
      { id: "q2", prompt: "Welche Kapazität nennt das Beispiel für das Gästenetz?", correct: "zehn", options: [
        { id: "unbegrenzt", label: "Zehn Gäste pro Tag, unabhängig von ihren Endgeräten.", feedback: "Tagesbesucherzahl ist nicht gleichzeitige Gerätekapazität. Eine Person kann mehrere Geräte verwenden." },
        { id: "zehn", label: "Mindestens zehn Endgeräte sollen gleichzeitig nutzbar sein.", feedback: "Richtig. Das ist die Planungskapazität, keine verbindliche Sperre für ein elftes Gerät." },
        { id: "einer", label: "Genau zehn Leases; eine elfte Verbindung muss gesperrt werden.", feedback: "Eine harte Obergrenze ist nicht beauftragt. Geplant werden mindestens zehn gleichzeitige Endgeräte." },
      ] },
      { id: "q3", prompt: "Darf die Kasse vom Gästenetz aus erreichbar sein?", correct: "nein", options: [
        { id: "ja", label: "Lesender Zugriff ist erlaubt, solange keine Umsätze geändert werden.", feedback: "Auch ein nur lesender Zugriff würde die geforderte Unerreichbarkeit der Kasse verletzen." },
        { id: "egal", label: "Der Zugriff darf nach erfolgreicher Gästeanmeldung möglich sein.", feedback: "Eine Gästeanmeldung ändert nichts an der vereinbarten Grenze zum Kassensystem." },
        { id: "nein", label: "Nein, die Kasse muss vom Gästenetz aus unerreichbar bleiben.", feedback: "Richtig. Diese Grenze gilt unabhängig davon, ob Gäste angemeldet sind oder nur lesen wollten." },
      ] },
      { id: "q4", prompt: "Was tut Samira in dieser Lektion nicht?", correct: "an", options: [
        { id: "an", label: "Den Gästeanschluss bereits am vorhandenen Router aktivieren.", feedback: "Richtig. Diese Lektion klärt Anforderungen. Eine reale Aktivierung gehört noch nicht dazu." },
        { id: "fragen", label: "Gleichzeitige Endgerätezahl und gewünschte Nutzungsorte klären.", feedback: "Diese Fragen konkretisieren den Bedarf und gehören deshalb zur Anforderungsklärung." },
        { id: "notiz", label: "Die Zugriffsgrenze zur Kasse als Abnahmekriterium festhalten.", feedback: "Die Grenze wird dokumentiert, damit spätere Lösungswahl und Prüfung am Auftrag messbar bleiben." },
      ] },
    ]
  });
  // Das Gespräch gehört zum Beispiel, nicht zu den gespeicherten vier Aufgaben.
  var punkte = [
    { id: "ort", titel: "Nutzungsort", antwort: "Wir vermieten den Besprechungsraum. Dort brauchen die Gäste Internet.",
      soll: "raum", wahl: { raum: "Den Gästezugang im Besprechungsraum prüfen.", theke: "Den Gästezugang nur an der Theke prüfen." } },
    { id: "last", titel: "Auslastung", antwort: "Manche bringen Laptop und Handy mit. Bei unseren Treffen sind das zehn Geräte gleichzeitig.",
      soll: "gleichzeitig", wahl: { gleichzeitig: "Zehn Endgeräte nutzen den Zugang gleichzeitig.", tag: "Zehn Gäste nutzen den Zugang über den Tag verteilt." } },
    { id: "grenze", titel: "Kapazität", antwort: "Mindestens so viele müssen wir versorgen können. Wenn noch jemand dazukommt, müssen Sie niemanden abweisen.",
      soll: "minimum", wahl: { minimum: "Mindestens zehn Geräte versorgen. Eine Sperre für das elfte ist nicht gefordert.", maximum: "Höchstens zehn Geräte zulassen. Das elfte muss abgewiesen werden." } },
    { id: "zugriff", titel: "Zugriffsgrenze", antwort: "Unsere Kasse an der Theke darf für Gäste nicht erreichbar sein, auch nicht zum Nachsehen.",
      soll: "gesperrt", wahl: { gesperrt: "Bei funktionierendem Gästezugang bleibt der Weg vom Gästenetz zur Kasse gesperrt.", lesen: "Vom Gästenetz aus ist nur lesender Zugriff auf die Kasse möglich." } }
  ];
  function fragenStellen(auswahl) {
    if (auswahl.indexOf("tageszahl") !== -1) return { antworten: [], hinweis: "Die Besucherzahl pro Tag sagt wenig über die Spitzenlast. Was müsstest du dafür erfragen?" };
    if (auswahl.some(function (id) { return ["kauf", "kabel", "passwort"].indexOf(id) !== -1; })) {
      return { antworten: [], hinweis: "Gerätekauf, Kabel und Passwort betreffen schon die Umsetzung. Frage zuerst, was der Zugang leisten soll." };
    }
    if (auswahl.length !== punkte.length || punkte.some(function (p) { return auswahl.indexOf(p.id) === -1; })) {
      return { antworten: [], hinweis: "Wähle vier verschiedene Fragen zum Bedarf der Gäste und zu den Grenzen des Zugangs." };
    }
    return { antworten: punkte.map(function (p) { return p.antwort; }) };
  }
  function vergleichen(notiz) {
    return punkte.filter(function (p) { return notiz[p.id] !== p.soll; }).map(function (p) { return p.id; });
  }
  api.fragenStellen = fragenStellen;
  api.vergleichen = vergleichen;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  var d = g.document;
  if (!d || d.body.dataset.page !== api.ID) return;
  function $(id) { return d.getElementById(id); }
  function zeile(parent, tag, text) {
    var el = d.createElement(tag);
    el.textContent = text;
    parent.appendChild(el);
    return el;
  }
  function uebungZeigen(offen) {
    $("gespraech-offen").hidden = offen;
    $("uebungsfragen").hidden = !offen;
    $("zur-uebung").hidden = !offen;
  }
  // Einen begonnenen Test auch nach dem Neuladen direkt fortsetzen lassen.
  uebungZeigen(!!d.querySelector("#questions input:checked") || !$("result").hidden);

  function kriterium(p) {
    var feld = zeile($("kriterien"), "fieldset", "");
    feld.className = "frage";
    zeile(feld, "legend", p.titel);
    var werte = Object.keys(p.wahl);
    api.mischen(werte.length).forEach(function (pos) {
      var label = zeile(feld, "label", "");
      label.className = "opt";
      var input = d.createElement("input");
      input.type = "radio";
      input.name = "kriterium-" + p.id;
      input.value = werte[pos];
      label.appendChild(input);
      label.appendChild(d.createTextNode(p.wahl[input.value]));
    });
  }
  $("rueckfragen").addEventListener("change", function () { $("fragen-hinweis").textContent = ""; });
  $("fragen-stellen").addEventListener("click", function () {
    var auswahl = Array.from(d.querySelectorAll("#rueckfragen input:checked"), function (input) { return input.value; });
    var gespraech = fragenStellen(auswahl);
    $("fragen-hinweis").textContent = gespraech.hinweis || "";
    if (!gespraech.antworten.length) return;
    gespraech.antworten.forEach(function (satz) { zeile($("aussagen"), "li", "„" + satz + "“"); });
    punkte.forEach(kriterium);
    $("gespraech-start").hidden = true;
    $("gespraech-notiz").hidden = false;
    $("gespraech-antwort").focus();
  });
  $("kriterien").addEventListener("change", function () { $("soll-ergebnis").textContent = ""; });
  $("soll-pruefen").addEventListener("click", function () {
    var notiz = {}, ergebnis = $("soll-ergebnis");
    d.querySelectorAll("#kriterien input:checked").forEach(function (input) { notiz[input.name.slice("kriterium-".length)] = input.value; });
    if (Object.keys(notiz).length !== punkte.length) {
      ergebnis.textContent = "Wähle für alle vier Punkte einen Eintrag, bevor du vergleichst.";
      return;
    }
    var fehler = vergleichen(notiz);
    ergebnis.textContent = "";
    zeile(ergebnis, "h3", "Sollvergleich: " + (punkte.length - fehler.length) + " von 4 richtig");
    punkte.forEach(function (p) {
      var status = fehler.indexOf(p.id) === -1 ? "Richtig. " : "Bitte korrigieren. Soll: ";
      zeile(ergebnis, "p", p.titel + ": " + status + p.wahl[p.soll]);
    });
    $("theory").hidden = false;
    uebungZeigen(true);
  });
  $("gespraech-neu").addEventListener("click", function () {
    d.querySelectorAll("#rueckfragen input").forEach(function (input) { input.checked = false; });
    ["aussagen", "kriterien", "soll-ergebnis"].forEach(function (id) { $(id).textContent = ""; });
    $("gespraech-notiz").hidden = true;
    $("theory").hidden = true;
    $("gespraech-start").hidden = false;
    uebungZeigen(false);
    d.querySelector("#rueckfragen input").focus();
  });
})(typeof window !== "undefined" ? window : globalThis);
