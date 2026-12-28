/* Lernfeld 3: Oberfläche zum Praxisauftrag. Nur Sitzungszustand, keine Speicherung, kein Freitext. */
(function (g) {
  "use strict";
  var K = g.LF3_ANBINDUNG;
  var d = g.document;
  if (!K || !d) return;
  var wahl = d.getElementById("auftrag-wahl");
  var host = d.getElementById("auftrag-fall");
  if (!wahl || !host) return;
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
  /* Gespeicherte Beispielausgabe oder, im Nachtest, die eigene gültige Konfiguration. */
  function ausgabe(schritt, fall) {
    if (!schritt.ausgabe) return null;
    var eigene = schritt.ausgabe.quelle === "korrektur";
    var daten = eigene ? zustand.konfig : schritt.ausgabe.daten;
    if (!daten) return null;
    var box = el("div", "auftrag-ausgabe");
    box.appendChild(el("p", null, eigene ? "Deine gültige Konfiguration im Nachtest (Simulation):" : "Gespeicherte Beispielausgabe (Simulation):"));
    var zeilen = schritt.ausgabe.art === "konfig" ? K.konfigZeilen(daten) : K.dienstZeilen(daten, fall.soll);
    box.appendChild(liste(zeilen));
    return box;
  }
  /* Eine Radiogruppe. Gibt die Eingabefelder zurück, damit die Wahl ohne Selektor gelesen wird. */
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

  function starten(fallId) {
    zustand = { fall: K.findeFall(fallId), schritt: 0, erledigt: [], meldung: "", konfig: null };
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

  function zeichneKorrektur(fall, aktuell) {
    var fs = el("fieldset", "frage");
    fs.appendChild(el("legend", null, (zustand.schritt + 1) + ". " + aktuell.frage));
    var gruppen = aktuell.felder.map(function (feld) {
      var gruppe = el("fieldset", "auftrag-feld");
      gruppe.appendChild(el("legend", null, feld.label));
      var inputs = radioGruppe(gruppe, "auftrag-" + fall.id + "-" + aktuell.id + "-" + feld.id, feld.optionen);
      fs.appendChild(gruppe);
      return { id: feld.id, inputs: inputs };
    });
    host.appendChild(fs);
    var rueck = el("p", "rueckmeldung");
    rueck.setAttribute("aria-live", "polite");
    var pruefen = el("button", "knopf knopf-haupt", "Konfiguration prüfen");
    pruefen.type = "button";
    pruefen.addEventListener("click", function () {
      var werte = {};
      gruppen.forEach(function (gr) { var v = gewaehlt(gr.inputs); if (v !== null) werte[gr.id] = v; });
      var r = K.pruefeKorrektur(fall.id, aktuell.id, werte);
      rueck.textContent = r.text;
      if (!r.gueltig) return; /* Auswahl bleibt stehen, Wiederholung möglich. */
      zustand.konfig = r.konfig;
      weiter({ id: aktuell.id, konfig: true, text: "eigene Konfiguration, gültig nach Plan" }, r.text);
    });
    host.appendChild(pruefen);
    host.appendChild(rueck);
  }

  function zeichneFrage(fall, aktuell) {
    var fs = el("fieldset", "frage");
    fs.appendChild(el("legend", null, (zustand.schritt + 1) + ". " + aktuell.frage));
    var aus = ausgabe(aktuell, fall); if (aus) fs.appendChild(aus);
    var inputs = radioGruppe(fs, "auftrag-" + fall.id + "-" + aktuell.id,
      aktuell.optionen.map(function (opt) { return { wert: opt.id, text: opt.text }; }));
    host.appendChild(fs);
    var rueck = el("p", "rueckmeldung");
    rueck.setAttribute("aria-live", "polite");
    var pruefen = el("button", "knopf knopf-haupt", "Entscheidung prüfen");
    pruefen.type = "button";
    pruefen.addEventListener("click", function () {
      var wert = gewaehlt(inputs);
      var r = K.bewerte(fall.id, aktuell.id, wert, { konfig: zustand.konfig });
      rueck.textContent = r.text;
      if (!r.richtig) return;
      var opt = aktuell.optionen.filter(function (x) { return x.id === wert; })[0];
      weiter({ id: opt.id, text: opt.text }, r.text);
    });
    host.appendChild(pruefen);
    host.appendChild(rueck);
  }

  function zeichnen() {
    host.textContent = "";
    if (!zustand) return;
    var fall = zustand.fall;
    host.appendChild(el("h4", null, fall.titel));
    host.appendChild(el("p", null, fall.auftrag));
    host.appendChild(el("p", null, "Netzplan und Abnahme:"));
    host.appendChild(liste(fall.plan));
    host.appendChild(el("p", null, "Anschlüsse und Zugänge:"));
    host.appendChild(liste(fall.zugaenge));

    zustand.erledigt.forEach(function (e, i) {
      var schritt = fall.schritte[i];
      var feld = el("div", "auftrag-schritt");
      feld.appendChild(el("p", null, (i + 1) + ". " + schritt.frage));
      if (e.konfig) {
        feld.appendChild(el("p", "hinweis", "Deine Konfiguration:"));
        feld.appendChild(liste(K.konfigZeilen(zustand.konfig)));
      } else {
        var a = ausgabe(schritt, fall); if (a) feld.appendChild(a);
        feld.appendChild(el("p", "hinweis", "Deine Wahl: " + e.text));
      }
      host.appendChild(feld);
    });

    if (zustand.meldung) {
      var letzte = el("p", "rueckmeldung", zustand.meldung);
      letzte.setAttribute("role", "status");
      host.appendChild(letzte);
    }

    if (zustand.schritt >= fall.schritte.length) {
      var schluss = el("p", "rueckmeldung", fall.ergebnis === "eskaliert"
        ? "Auftrag sachlich eskaliert. Die Client-Anbindung ist belegt, der offene Punkt liegt beim zuständigen Team."
        : "Auftrag abgeschlossen. Konfiguration nach Plan und Dienstnachweis bis zum richtigen Inhalt sind belegt.");
      schluss.setAttribute("role", "status");
      host.appendChild(schluss);
      var neu = el("button", "knopf", "Fall neu starten");
      neu.type = "button";
      neu.addEventListener("click", function () { starten(fall.id); });
      host.appendChild(neu);
      return;
    }

    var aktuell = fall.schritte[zustand.schritt];
    if (aktuell.art === "konfig") zeichneKorrektur(fall, aktuell);
    else zeichneFrage(fall, aktuell);
  }

  K.FAELLE.forEach(function (fall) {
    var b = el("button", "knopf", fall.titel);
    b.type = "button";
    b.addEventListener("click", function () { starten(fall.id); });
    wahl.appendChild(b);
  });
})(typeof window !== "undefined" ? window : globalThis);
