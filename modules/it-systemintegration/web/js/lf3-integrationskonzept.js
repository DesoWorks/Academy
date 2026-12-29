/* Lernfeld 3: Oberfläche zum Planungsauftrag „Vom Kundengespräch zum Integrationskonzept“.
 * Nur Sitzungszustand, keine Speicherung, kein Freitext. Eigener Block. Er gibt den Praxisauftrag auf derselben Seite
 * erst nach einem gültigen eigenen Konzept frei; die Anbindung selbst bleibt unverändert. */
(function (g) {
  "use strict";
  var K = g.LF3_KONZEPT;
  var d = g.document;
  if (!K || !d) return;
  var start = d.getElementById("konzept-start");
  var host = d.getElementById("konzept-fall");
  if (!start || !host) return;
  var zustand = null;

  function el(tag, klasse, text) {
    var n = d.createElement(tag);
    if (klasse) n.className = klasse;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  /* Reihenfolge zum Praxisauftrag: Die Praxisfälle bleiben gesperrt, bis in dieser Sitzung ein gültiges eigenes
   * Konzept geprüft wurde. Nur Sitzungszustand, keine Speicherung: Nach Neuladen ist die Sperre wieder aktiv.
   * Gesperrt wird über Sichtbarkeit, deaktivierte Fallknöpfe und einen vorgeschalteten Klickfilter am Behälter,
   * der auch dann greift, wenn ein Knopf wieder aktiviert wird oder die Knöpfe erst später entstehen. */
  var praxisWahl = d.getElementById("auftrag-wahl");
  var praxisFall = d.getElementById("auftrag-fall");
  var praxisFrei = false;
  var sperrHinweis = null;
  function praxisSetzen() {
    if (!praxisWahl) return;
    praxisWahl.hidden = !praxisFrei;
    if (praxisFall) praxisFall.hidden = !praxisFrei;
    Array.prototype.slice.call(praxisWahl.querySelectorAll("button")).forEach(function (b) { b.disabled = !praxisFrei; });
    if (sperrHinweis) sperrHinweis.hidden = praxisFrei;
  }
  if (praxisWahl) {
    sperrHinweis = el("p", "hinweis", "Erst den Planungsauftrag oben bearbeiten: Sobald dein eigenes Integrationskonzept gültig geprüft ist, sind die drei Praxisfälle frei.");
    sperrHinweis.id = "auftrag-sperre";
    sperrHinweis.setAttribute("role", "status");
    if (praxisWahl.parentNode) praxisWahl.parentNode.insertBefore(sperrHinweis, praxisWahl);
    praxisWahl.addEventListener("click", function (e) {
      if (praxisFrei) return;
      e.stopPropagation();
      if (e.preventDefault) e.preventDefault();
    }, true);
    praxisSetzen();
  }
  function liste(zeilen, klasse) {
    var ul = el("ul", klasse);
    zeilen.forEach(function (z) { ul.appendChild(el("li", null, z)); });
    return ul;
  }
  function radioGruppe(behaelter, name, optionen) {
    return optionen.map(function (opt) {
      var label = el("label", "quiz-option");
      var input = el("input");
      input.type = "radio"; input.name = name; input.value = opt.wert; input.id = name + "-" + opt.wert.replace(/[^a-z0-9]/gi, "-");
      label.setAttribute("for", input.id);
      label.appendChild(input);
      label.appendChild(d.createTextNode(" " + opt.text));
      behaelter.appendChild(label);
      return input;
    });
  }
  function gewaehlt(inputs) {
    var treffer = inputs.filter(function (i) { return i.checked; })[0];
    return treffer ? treffer.value : null;
  }

  function starten() {
    zustand = { schritt: 0, erledigt: [], meldung: "", anforderungen: null, konzept: null };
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

  /* Felderschritt: Zuordnung der Gesprächsaussagen oder Konzeptskizze. */
  function zeichneFelder(aktuell) {
    var fs = el("fieldset", "frage");
    fs.appendChild(el("legend", null, (zustand.schritt + 1) + ". " + aktuell.frage));
    var felder = aktuell.art === "anforderungen"
      ? K.GESPRAECH.map(function (gs, i) { return { id: gs.id, label: "Aussage " + (i + 1) + ": „" + gs.text + "“", optionen: K.ARTEN }; })
      : K.KONZEPT_FELDER;
    var gruppen = felder.map(function (feld) {
      var gruppe = el("fieldset", "auftrag-feld");
      gruppe.appendChild(el("legend", null, feld.label));
      var inputs = radioGruppe(gruppe, "konzept-" + aktuell.id + "-" + feld.id, feld.optionen);
      fs.appendChild(gruppe);
      return { id: feld.id, inputs: inputs };
    });
    host.appendChild(fs);
    var rueck = rueckmeldung();
    var pruefen = knopf(aktuell.art === "anforderungen" ? "Zuordnung prüfen" : "Konzept prüfen");
    pruefen.addEventListener("click", function () {
      var werte = {};
      gruppen.forEach(function (gr) { var v = gewaehlt(gr.inputs); if (v !== null) werte[gr.id] = v; });
      var r = aktuell.art === "anforderungen" ? K.pruefeAnforderungen(werte) : K.pruefeKonzept(werte);
      rueck.textContent = r.text;
      if (!r.gueltig) return; /* Auswahl bleibt stehen, Wiederholung möglich. */
      zustand[aktuell.art] = werte;
      /* Gültiges eigenes Konzept: Praxisfälle frei. Ein späterer Neustart der Planung sperrt sie nicht wieder. */
      if (aktuell.art === "konzept") { praxisFrei = true; praxisSetzen(); }
      weiter({ id: aktuell.id, felder: true }, r.text);
    });
    host.appendChild(pruefen);
    host.appendChild(rueck);
  }

  function zeichneFrage(aktuell) {
    var fs = el("fieldset", "frage");
    fs.appendChild(el("legend", null, (zustand.schritt + 1) + ". " + aktuell.frage));
    if (aktuell.id === "kosten") {
      var box = el("div", "auftrag-ausgabe");
      box.appendChild(el("p", null, "Angebot zu den Rechnern (frei erfunden):"));
      box.appendChild(liste(K.variantenZeilen()));
      fs.appendChild(box);
    }
    var inputs = radioGruppe(fs, "konzept-" + aktuell.id,
      aktuell.optionen.map(function (opt) { return { wert: opt.id, text: opt.text }; }));
    host.appendChild(fs);
    var rueck = rueckmeldung();
    var pruefen = knopf("Entscheidung prüfen");
    pruefen.addEventListener("click", function () {
      var wert = gewaehlt(inputs);
      var r = K.bewerte(aktuell.id, wert, { konzept: zustand.konzept });
      rueck.textContent = r.text;
      if (!r.richtig) return;
      var opt = aktuell.optionen.filter(function (x) { return x.id === wert; })[0];
      weiter({ id: opt.id, text: opt.text }, r.text);
    });
    host.appendChild(pruefen);
    host.appendChild(rueck);
  }

  function zusammenfassung(schritt) {
    if (schritt.art === "anforderungen") {
      return K.GESPRAECH.map(function (gs, i) { return "Aussage " + (i + 1) + ": " + K.ART_TEXT[zustand.anforderungen[gs.id]]; });
    }
    return K.KONZEPT_FELDER.map(function (f) {
      var opt = f.optionen.filter(function (x) { return x.wert === zustand.konzept[f.id]; })[0];
      return f.label + ": " + (opt ? opt.text : "");
    });
  }

  function zeichnen() {
    host.textContent = "";
    if (!zustand) return;
    host.appendChild(el("h4", null, "Planungsauftrag · Zwei Zeichner-Arbeitsplätze in Raum 3"));
    host.appendChild(el("p", null, "Ingenieurbüro Falkner (frei erfunden). Gesprächsnotiz mit der Büroleiterin:"));
    host.appendChild(liste(K.GESPRAECH.map(function (gs, i) { return (i + 1) + ". „" + gs.text + "“"; })));
    host.appendChild(el("p", null, "Bestand laut Netzplan:"));
    host.appendChild(liste(K.BESTAND));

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
      var schluss = el("p", "rueckmeldung", "Konzept begründet. Anforderungen abgeleitet, Komponenten gewählt, Varianten abgewogen und Grenzen benannt.");
      schluss.setAttribute("role", "status");
      host.appendChild(schluss);
      var neu = el("button", "knopf", "Planung neu starten");
      neu.type = "button";
      neu.addEventListener("click", starten);
      host.appendChild(neu);
      return;
    }

    var aktuell = K.SCHRITTE[zustand.schritt];
    if (aktuell.optionen) zeichneFrage(aktuell);
    else zeichneFelder(aktuell);
  }

  var b = el("button", "knopf", "Planungsauftrag starten");
  b.type = "button";
  b.addEventListener("click", starten);
  start.appendChild(b);
})(typeof window !== "undefined" ? window : globalThis);
