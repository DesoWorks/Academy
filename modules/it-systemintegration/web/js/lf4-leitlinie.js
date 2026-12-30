/* Lernfeld 4: Oberfläche zum Praxisauftrag „Nach Leitlinie analysieren und eine freigegebene Maßnahme selbst umsetzen“.
 * Nur Sitzungszustand, keine Speicherung, kein Freitext. Eigener Block. Die Übung der Lektion, ihre Fragen,
 * Schlüssel und der Fortschritt bleiben unverändert. */
(function (g) {
  "use strict";
  var K = g.LF4_LEITLINIE;
  var d = g.document;
  if (!K || !d) return;
  var start = d.getElementById("leitlinie-start");
  var host = d.getElementById("leitlinie-fall");
  if (!start || !host) return;
  var zustand = null;

  function el(tag, klasse, text) {
    var n = d.createElement(tag);
    if (klasse) n.className = klasse;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function liste(zeilen, klasse) {
    var ul = el("ul", klasse);
    zeilen.forEach(function (z) { ul.appendChild(el("li", null, z)); });
    return ul;
  }
  function radioGruppe(behaelter, name, optionen) {
    return optionen.map(function (opt) {
      var option = { id: opt.id || opt.wert, text: opt.text };
      var label = el("label", "quiz-option");
      var input = el("input");
      input.type = "radio"; input.name = name; input.value = option.id; input.id = name + "-" + option.id.replace(/[^a-z0-9]/gi, "-");
      label.setAttribute("for", input.id);
      label.appendChild(input);
      label.appendChild(d.createTextNode(" " + option.text));
      behaelter.appendChild(label);
      return input;
    });
  }
  function gewaehlt(inputs, name) {
    if (typeof d.querySelector === "function") {
      var input = d.querySelector('input[name="' + name + '"]:checked');
      if (input) return input.value;
    }
    var treffer = inputs.filter(function (i) { return i.checked; })[0];
    return treffer ? treffer.value : null;
  }
  function rueckmeldung() {
    var p = el("p", "rueckmeldung");
    p.setAttribute("aria-live", "polite");
    return p;
  }
  function knopf(text) {
    var b = el("button", "knopf knopf-haupt", text);
    b.type = "button";
    return b;
  }

  function starten() {
    zustand = { schritt: 0, erledigt: [], meldung: "" };
    zeichnen();
    var kopf = host.querySelector("h4");
    if (kopf) { kopf.setAttribute("tabindex", "-1"); kopf.focus(); }
  }
  function weiter(eintrag, meldung) {
    zustand.erledigt.push(eintrag);
    zustand.schritt += 1;
    zustand.meldung = meldung;
    zeichnen();
  }

  function zeichneFelder(aktuell) {
    var fs = el("fieldset", "frage");
    fs.appendChild(el("legend", null, (zustand.schritt + 1) + ". " + aktuell.frage));
    var gruppen = aktuell.felder.map(function (feld) {
      var gruppe = el("fieldset", "auftrag-feld");
      gruppe.appendChild(el("legend", null, feld.label));
      var name = "leitlinie-" + aktuell.id + "-" + feld.id;
      var inputs = radioGruppe(gruppe, name, feld.optionen);
      fs.appendChild(gruppe);
      return { id: feld.id, name: name, inputs: inputs };
    });
    host.appendChild(fs);
    var rueck = rueckmeldung();
    var pruefen = knopf(aktuell.id === "umsetzung" ? "Einstellung übernehmen" : "Auswahl prüfen");
    pruefen.addEventListener("click", function () {
      var werte = {};
      gruppen.forEach(function (gr) { var v = gewaehlt(gr.inputs, gr.name); if (v !== null) werte[gr.id] = v; });
      var r = K.pruefeFelder(aktuell.id, werte);
      rueck.textContent = r.text;
      if (!r.gueltig) return; /* Auswahl bleibt stehen, Wiederholung möglich. */
      zustand[aktuell.id] = werte;
      weiter({ id: aktuell.id, felder: true }, r.text);
    });
    host.appendChild(pruefen);
    host.appendChild(rueck);
  }

  function zeichneFrage(aktuell) {
    var fs = el("fieldset", "frage");
    fs.appendChild(el("legend", null, (zustand.schritt + 1) + ". " + aktuell.frage));
    if (aktuell.protokoll) {
      var box = el("div", "auftrag-ausgabe");
      box.appendChild(el("p", null, "Testprotokoll an TRESEN-01 mit deiner Einstellung (Simulation):"));
      box.appendChild(liste(K.wirkungsTest(zustand.umsetzung).zeilen));
      fs.appendChild(box);
    }
    if (aktuell.id === "dokumentation") {
      var doku = K.dokumentation(zustand);
      if (doku) {
        var dbox = el("div", "auftrag-ausgabe");
        dbox.appendChild(el("p", null, "Deine Analysedokumentation aus den geprüften Schritten:"));
        dbox.appendChild(liste(doku));
        fs.appendChild(dbox);
      }
    }
    var name = "leitlinie-" + aktuell.id;
    var inputs = radioGruppe(fs, name, aktuell.optionen.map(function (opt) { return { id: opt.id, text: opt.text }; }));
    host.appendChild(fs);
    var rueck = rueckmeldung();
    var pruefen = knopf("Entscheidung prüfen");
    pruefen.addEventListener("click", function () {
      var wert = gewaehlt(inputs, name);
      var r = K.bewerte(aktuell.id, wert, zustand);
      rueck.textContent = r.text;
      if (!r.richtig) return;
      var opt = aktuell.optionen.filter(function (x) { return x.id === wert; })[0];
      weiter({ id: opt.id, text: opt.text }, r.text);
    });
    host.appendChild(pruefen);
    host.appendChild(rueck);
  }

  function zusammenfassung(schritt) {
    return schritt.felder.map(function (f) {
      var opt = f.optionen.filter(function (x) { return x.wert === zustand[schritt.id][f.id]; })[0];
      return f.label + ": " + (opt ? opt.text : "");
    });
  }

  function zeichnen() {
    host.textContent = "";
    if (!zustand) return;
    host.appendChild(el("h4", null, "Praxisauftrag · Annahmetresen der Werkstatt"));
    host.appendChild(el("p", null, "Sicherheitsleitlinie von Nordlicht IT-Service (frei erfundene Übungsfassung):"));
    host.appendChild(liste(K.LEITLINIE.map(function (l) { return l.id + ": " + l.text; })));
    host.appendChild(el("p", null, "Freigabeliste zu L6:"));
    host.appendChild(liste(K.FREIGABELISTE));
    host.appendChild(el("p", null, "Dein Bereich: " + K.BEREICH.name + ". Verantwortlich: " + K.BEREICH.verantwortlich + "."));
    host.appendChild(liste(K.BEREICH.objekte));
    host.appendChild(el("p", null, "Beobachtungen am Tresen:"));
    host.appendChild(liste(K.BEOBACHTUNGEN.map(function (b, i) { return (i + 1) + ". " + b.text; })));

    zustand.erledigt.forEach(function (e, i) {
      var schritt = K.SCHRITTE[i];
      var feld = el("div", "auftrag-schritt");
      feld.appendChild(el("p", null, (i + 1) + ". " + schritt.frage));
      if (e.felder) {
        feld.appendChild(el("p", "hinweis", "Deine Wahl:"));
        feld.appendChild(liste(zusammenfassung(schritt)));
      } else {
        feld.appendChild(el("p", "hinweis", "Deine Wahl: " + e.text));
      }
      host.appendChild(feld);
    });

    if (zustand.meldung) {
      var letzte = el("p", "rueckmeldung", zustand.meldung);
      letzte.setAttribute("role", "status");
      host.appendChild(letzte);
    }

    if (zustand.schritt >= K.SCHRITTE.length) {
      var schluss = el("p", "rueckmeldung", "Auftrag abgeschlossen. Bereich abgegrenzt, Schutzbedarf begründet, Abweichungen bewertet, freigegebene Maßnahme selbst umgesetzt, Wirkung geprüft, dokumentiert und reflektiert.");
      schluss.setAttribute("role", "status");
      host.appendChild(schluss);
      var neu = el("button", "knopf", "Auftrag neu starten");
      neu.type = "button";
      neu.addEventListener("click", starten);
      host.appendChild(neu);
      return;
    }

    var aktuell = K.SCHRITTE[zustand.schritt];
    if (aktuell.optionen) zeichneFrage(aktuell);
    else zeichneFelder(aktuell);
  }

  var b = el("button", "knopf", "Praxisauftrag starten");
  b.type = "button";
  b.addEventListener("click", starten);
  start.appendChild(b);
})(typeof window !== "undefined" ? window : globalThis);
