(function () {
  "use strict";

  var learn = globalThis.AcademyLearn;
  var render = globalThis.AcademyLearnRender;
  var daten = globalThis.LF01Daten;
  var bewertung = globalThis.LF01Bewertung;
  var speicherModul = globalThis.LF01Speicher;

  /* Eigener Herkunftsbereich academy://<modul-id>. Fällt der Speicher aus, läuft die Seite im Arbeitsspeicher weiter. */
  var storage = (function () {
    try {
      var probe = "__lf01_probe__";
      window.localStorage.setItem(probe, "1");
      window.localStorage.removeItem(probe);
      return window.localStorage;
    } catch (fehler) {
      var puffer = {};
      return {
        getItem: function (k) { return Object.prototype.hasOwnProperty.call(puffer, k) ? puffer[k] : null; },
        setItem: function (k, v) { puffer[k] = String(v); },
        removeItem: function (k) { delete puffer[k]; }
      };
    }
  })();

  var speicher = speicherModul.erzeuge(storage, learn);
  var dok = speicher.lese();
  var handles = {};

  function el(tag, klasse, textInhalt) {
    var n = document.createElement(tag);
    if (klasse) n.className = klasse;
    if (textInhalt != null) n.textContent = textInhalt;
    return n;
  }

  function sichere() {
    speicher.speichere(dok);
    zeigeStand();
  }

  function finde(liste, id) {
    return liste.filter(function (x) { return x.id === id; })[0];
  }

  /* Auszug: "D1:name,betriebe" zeigt nur diese Zeilen, "D3" das ganze Dokument. */
  function auszugKnoten(ref) {
    var teile = String(ref).split(":");
    var d = finde(daten.DOKUMENTE, teile[0]);
    var box = el("div", "lf-auszug");
    if (!d) { box.appendChild(el("p", null, "Auszug nicht gefunden: " + ref)); return box; }
    var ids = teile[1] ? teile[1].split(",") : null;
    box.appendChild(el("h4", null, "Auszug aus " + d.id + " – " + d.titel));
    d.zeilen.forEach(function (z) {
      if (!ids || ids.indexOf(z[0]) !== -1) box.appendChild(el("p", null, z[1]));
    });
    return box;
  }

  /* Hilfe in drei Stufen: Denkhinweis, Vertiefung, Musterlösung. Jede Stufe wird erst nach der vorigen frei. */
  function hilfeBox(schluessel, stufen) {
    var wrap = el("div", "lf-hilfe-box");
    var leiste = el("div", "lf-hilfe-leiste");
    var anzeige = el("div", "lf-hilfe");
    var namen = ["Denkhinweis", "Vertiefung", "Musterlösung"];
    var tasten = namen.map(function (name, i) {
      var b = el("button", null, name);
      b.type = "button";
      b.addEventListener("click", function () {
        var stand = dok.lf01.hilfe[schluessel] || 0;
        if (stand === i) { dok.lf01.hilfe[schluessel] = i + 1; sichere(); }
        male();
      });
      leiste.appendChild(b);
      return b;
    });
    function male() {
      var stand = dok.lf01.hilfe[schluessel] || 0;
      anzeige.replaceChildren();
      for (var i = 0; i < Math.min(stand, stufen.length); i++) {
        var p = el("p", null, namen[i] + ": " + stufen[i]);
        anzeige.appendChild(p);
      }
      anzeige.hidden = stand === 0;
      tasten.forEach(function (b, i) { b.disabled = i > stand; b.setAttribute("aria-disabled", String(i > stand)); });
    }
    male();
    wrap.appendChild(leiste);
    wrap.appendChild(anzeige);
    return wrap;
  }

  function optionen(paare) {
    return paare.map(function (p) { return { id: p[0], label: p[1] }; });
  }

  function frageSpec(frage) {
    var spec = { id: frage.id, type: frage.typ, prompt: frage.frage };
    if (frage.typ === "match") {
      spec.rows = optionen(frage.zeilen);
      spec.choices = optionen(frage.wahl);
    } else {
      spec.options = optionen(frage.optionen);
    }
    spec.rule = function (task) {
      var e = bewertung.bewerteFrage(frage, task.value);
      return { verdict: bewertung.urteilFuerMaschine(e) };
    };
    return spec;
  }

  function frageBlock(frage) {
    var block = el("section", "lf-aufgabe");
    block.setAttribute("aria-label", "Wissensfrage");
    frage.auszug.forEach(function (ref) { block.appendChild(auszugKnoten(ref)); });
    if (frage.zusatz) frage.zusatz.forEach(function (z) { block.appendChild(el("p", "lf-auszug", z)); });
    var host = el("div");
    block.appendChild(host);
    var rueck = el("div", "lf-rueckmeldung");
    rueck.setAttribute("role", "status");
    rueck.hidden = true;
    block.appendChild(rueck);
    var handle = render.mount(host, frageSpec(frage), dok);
    handles[frage.id] = handle;

    /* Rückmeldung nur zum geprüften Stand. Ändert sich die Antwort, verschwindet sie. */
    function aktualisiere() {
      var stand = learn.stateOf(handle.task);
      rueck.replaceChildren();
      if (stand !== "richtig" && stand !== "falsch" && stand !== "teilweise") { rueck.hidden = true; return; }
      var e = bewertung.bewerteFrage(frage, handle.task.checkedValue);
      var text = stand === "richtig" ? (e.begruendung || "") : (e.rueckmeldung || "");
      rueck.appendChild(el("p", null, text));
      rueck.hidden = !text;
    }
    host.addEventListener("click", function (ev) {
      if (ev.target && ev.target.tagName === "BUTTON") aktualisiere();
    });
    host.addEventListener("input", aktualisiere);
    host.addEventListener("change", aktualisiere);
    aktualisiere();
    block.appendChild(hilfeBox(frage.id, frage.hilfe));
    return block;
  }

  function produktFeld(produkt, feld) {
    var wrap = el("div", "lf-aufgabe");
    var kopf = el("p", null, feld.label);
    kopf.className = "lf-feld-frage";
    wrap.appendChild(kopf);
    feld.quellen.forEach(function (q) { wrap.appendChild(auszugKnoten(q)); });
    var eingabe = document.createElement("textarea");
    eingabe.rows = 4;
    eingabe.style.width = "100%";
    eingabe.setAttribute("aria-label", feld.label);
    eingabe.value = dok.lf01.texte[feld.id] || "";
    wrap.appendChild(eingabe);
    var knopf = el("button", null, "Belege prüfen");
    knopf.type = "button";
    wrap.appendChild(knopf);
    var ergebnis = el("div", "lf-rueckmeldung");
    ergebnis.setAttribute("role", "status");
    wrap.appendChild(ergebnis);

    function male() {
      ergebnis.replaceChildren();
      var geprueft = dok.lf01.geprueft[feld.id];
      if (geprueft === undefined || geprueft !== eingabe.value) { ergebnis.hidden = true; return; }
      var e = bewertung.bewerteFeld(feld, eingabe.value, { arbeitsform: dok.lf01.arbeitsform });
      ergebnis.hidden = false;
      ergebnis.appendChild(el("p", null, e.symbol + " " + e.titel));
      if (e.hinweis) ergebnis.appendChild(el("p", null, e.hinweis));
      if (!eingabe.value.trim() && !e.nichtAnwendbar) ergebnis.appendChild(el("p", null, "Noch keine Antwort. Das ist offen und nicht falsch."));
      var liste = el("ul", "lf-belege");
      e.elemente.forEach(function (x) {
        liste.appendChild(el("li", null, (x.belegt ? "✓ " : "○ ") + x.label + (x.belegt ? " (erkannt: „" + x.fundstelle + "“)" : " – noch nicht erkennbar")));
      });
      ergebnis.appendChild(liste);
      ergebnis.appendChild(el("p", null, "Nötiger Auszug: " + feld.quellen.join(", ")));
    }

    eingabe.addEventListener("input", function () { dok.lf01.texte[feld.id] = eingabe.value; sichere(); male(); });
    knopf.addEventListener("click", function () {
      dok.lf01.texte[feld.id] = eingabe.value;
      dok.lf01.geprueft[feld.id] = eingabe.value;
      sichere();
      male();
    });
    male();
    wrap.appendChild(hilfeBox(feld.id, feld.hilfe));
    return wrap;
  }

  function produktBlock(produkt, neuZeichnen) {
    var block = el("section", "lf-abschnitt");
    block.appendChild(el("h3", null, "Handlungsprodukt: " + produkt.titel));
    block.appendChild(el("p", null, produkt.auftrag));
    if (produkt.arbeitsform) {
      var form = el("div", "lf-arbeitsform");
      form.appendChild(el("span", null, "Arbeitsform: "));
      [["allein", "Alleinarbeit"], ["team", "Teamarbeit"]].forEach(function (p) {
        var b = el("button", null, p[1]);
        b.type = "button";
        b.setAttribute("aria-pressed", String(dok.lf01.arbeitsform === p[0]));
        b.addEventListener("click", function () { dok.lf01.arbeitsform = p[0]; sichere(); neuZeichnen(); });
        form.appendChild(b);
      });
      block.appendChild(form);
    }
    var kriterien = {};
    produkt.felder.forEach(function (f) { kriterien[f.kriterium] = true; });
    var klist = el("ul", "lf-kriterien");
    daten.KRITERIEN.forEach(function (k) {
      if (kriterien[k.id] && (k.id !== "team" || dok.lf01.arbeitsform === "team")) klist.appendChild(el("li", null, k.label));
    });
    block.appendChild(el("p", null, "Kriterien dieses Produkts:"));
    block.appendChild(klist);
    produkt.felder.forEach(function (f) { block.appendChild(produktFeld(produkt, f)); });
    var gesamtKnopf = el("button", null, "Gesamtbild des Produkts");
    gesamtKnopf.type = "button";
    var gesamt = el("div", "lf-rueckmeldung");
    gesamt.hidden = true;
    gesamtKnopf.addEventListener("click", function () {
      var e = bewertung.bewerteProdukt(produkt, dok.lf01.texte, { arbeitsform: dok.lf01.arbeitsform });
      gesamt.replaceChildren();
      gesamt.appendChild(el("p", null, "Gesamtbild: " + e.titel));
      e.felder.forEach(function (f) {
        gesamt.appendChild(el("p", null, f.ergebnis.symbol + " " + f.ergebnis.titel + ": " + f.kriterium));
      });
      gesamt.hidden = false;
    });
    block.appendChild(gesamtKnopf);
    block.appendChild(gesamt);
    return block;
  }

  function etappeSeite(etappe) {
    var seite = document.createDocumentFragment();
    var kopf = el("section", "lf-abschnitt");
    kopf.appendChild(el("h2", null, "Etappe " + etappe.nr + ": " + etappe.titel));
    kopf.appendChild(el("p", "lf-ziel", "Ziel: " + etappe.ziel));
    seite.appendChild(kopf);

    var wissen = el("section", "lf-abschnitt");
    wissen.appendChild(el("h3", null, "Wissen vor der Aufgabe"));
    etappe.wissen.forEach(function (t) { wissen.appendChild(el("p", null, t)); });
    var dl = el("dl", "lf-begriffe");
    etappe.begriffe.forEach(function (b) { dl.appendChild(el("dt", null, b[0])); dl.appendChild(el("dd", null, b[1])); });
    wissen.appendChild(el("h3", null, "Fachbegriffe"));
    wissen.appendChild(dl);
    seite.appendChild(wissen);

    var mappe = el("details", "lf-abschnitt lf-dokumente");
    mappe.appendChild(el("summary", null, "Fallmappe dieser Etappe: " + etappe.dokumente.join(", ")));
    etappe.dokumente.forEach(function (id) { mappe.appendChild(auszugKnoten(id)); });
    seite.appendChild(mappe);

    var fragen = el("section", "lf-abschnitt");
    fragen.appendChild(el("h3", null, "Wissensfragen"));
    daten.FRAGEN.filter(function (f) { return f.etappe === etappe.id; }).forEach(function (f) { fragen.appendChild(frageBlock(f)); });
    seite.appendChild(fragen);

    daten.PRODUKTE.filter(function (p) { return p.etappe === etappe.id; }).forEach(function (p) {
      seite.appendChild(produktBlock(p, zeigeEtappe));
    });
    return seite;
  }

  function zeigeNavigation() {
    var nav = document.getElementById("etappen");
    nav.replaceChildren();
    daten.ETAPPEN.forEach(function (e) {
      var b = el("button", null, e.nr + ". " + e.titel);
      b.type = "button";
      b.setAttribute("aria-current", String(dok.lf01.position === e.id));
      b.addEventListener("click", function () { dok.lf01.position = e.id; sichere(); zeigeEtappe(); });
      nav.appendChild(b);
    });
  }

  function zeigeEtappe() {
    var etappe = finde(daten.ETAPPEN, dok.lf01.position) || daten.ETAPPEN[0];
    dok.lf01.position = etappe.id;
    zeigeNavigation();
    var haupt = document.getElementById("inhalt");
    haupt.replaceChildren(etappeSeite(etappe));
    zeigeStand();
  }

  function zeigeStand() {
    var richtig = 0;
    daten.FRAGEN.forEach(function (f) {
      var t = dok.tasks && dok.tasks[f.id];
      if (t && learn.stateOf(t) === "richtig") richtig++;
    });
    document.getElementById("stand").textContent =
      "Gespeicherter Lernstand: " + richtig + " von " + daten.FRAGEN.length + " Wissensfragen richtig beantwortet. Der Stand bleibt in diesem Modul erhalten.";
  }

  document.getElementById("zuruecksetzen").addEventListener("click", function () {
    if (typeof window.confirm === "function" && !window.confirm("Den Lernstand dieses Moduls wirklich zurücksetzen? Andere Module bleiben unberührt.")) return;
    speicher.setzeZurueck();
    dok = speicher.lese();
    zeigeEtappe();
  });

  zeigeEtappe();
})();
