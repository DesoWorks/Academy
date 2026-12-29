/* Lernfeld 12b: Projektwerkstatt. Drei kleine Rechner für kundenspezifische Systemintegration.
 * Läuft vollständig im Browser bzw. in Node. Kein Server, keine Fernverbindung, keine Zugangsdaten.
 * Es wird nichts gespeichert und nichts an ein System gesendet. Die Regeln sind die Lernregeln aus LF12b. */
(function (g) {
  "use strict";

  function fehler(text) { return new Error("Ungültige Eingabe: " + text); }

  /* Deutsche Schreibweise zulassen: "1 400,50" und "1400.50" ergeben 1400.5. */
  function zahl(wert, name) {
    if (typeof wert === "number") { if (!isFinite(wert)) throw fehler(name); return wert; }
    var text = String(wert === undefined || wert === null ? "" : wert).trim().replace(/\s/g, "").replace(",", ".");
    if (!/^-?\d+(\.\d+)?$/.test(text)) throw fehler(name);
    return Number(text);
  }
  function nichtNegativ(wert, name) { var z = zahl(wert, name); if (z < 0) throw fehler(name + " darf nicht negativ sein"); return z; }
  function runden(wert, stellen) { var f = Math.pow(10, stellen); return Math.round(wert * f) / f; }
  /* Cent kaufmännisch, einmalig, ohne Zwischenrundung auf Tausendstel.
   * 1,5246 € wird 1,52 €, nicht erst 1,525 und dann 1,53. Mikro-Euro fängt den binären Rest. */
  function centGanz(wert) {
    var negativ = wert < 0;
    var mikro = Math.round(Math.abs(wert) * 1000000);
    var ganz = Math.floor(mikro / 10000);
    if (mikro % 10000 >= 5000) ganz += 1;
    return negativ ? -ganz : ganz;
  }
  function cent(wert) { return centGanz(wert) / 100; }
  function prozentAufCent(centBetrag, prozent) {
    var pMilli = Math.round(prozent * 1000);
    var produkt = Math.abs(centBetrag) * pMilli;
    var ganz = Math.floor(produkt / 100000);
    if (produkt % 100000 >= 50000) ganz += 1;
    return centBetrag < 0 ? -ganz : ganz;
  }
  function euro(wert) {
    var teile = cent(wert).toFixed(2).split(".");
    return teile[0].replace(/\B(?=(\d{3})+(?!\d))/g, " ") + "," + teile[1] + " €";
  }
  function deutsch(wert, stellen) { return runden(wert, stellen).toFixed(stellen).replace(".", ","); }

  /* 1. Kalkulation: Material + Arbeit = Zwischensumme, + Gewinnzuschlag = netto, + Umsatzsteuer = brutto. */
  function kalkulation(eingabe) {
    var posten = (eingabe.material || []).map(function (p, i) {
      var menge = nichtNegativ(p.menge, "Menge in Zeile " + (i + 1)), preis = nichtNegativ(p.preis, "Einzelpreis in Zeile " + (i + 1));
      return centGanz(menge * preis);
    });
    var stunden = nichtNegativ(eingabe.stunden, "Stunden"), satz = nichtNegativ(eingabe.satz, "Stundensatz");
    var zuschlagProzent = nichtNegativ(eingabe.zuschlag, "Gewinnzuschlag"), ustProzent = nichtNegativ(eingabe.ust, "Umsatzsteuer");
    if (zuschlagProzent > 100 || ustProzent > 100) throw fehler("Prozentsätze müssen zwischen 0 und 100 liegen");
    var material = posten.reduce(function (a, b) { return a + b; }, 0);
    var arbeit = centGanz(stunden * satz);
    var zwischensumme = material + arbeit;
    var zuschlag = prozentAufCent(zwischensumme, zuschlagProzent);
    var netto = zwischensumme + zuschlag;
    var steuer = prozentAufCent(netto, ustProzent);
    var brutto = netto + steuer;
    material /= 100; arbeit /= 100; zwischensumme /= 100; zuschlag /= 100; netto /= 100; steuer /= 100; brutto /= 100;
    return { material: material, arbeit: arbeit, zwischensumme: zwischensumme, zuschlag: zuschlag, netto: netto, steuer: steuer, brutto: brutto, weg: [
      "Material: " + euro(material),
      "Arbeit: " + deutsch(stunden, 2).replace(/,00$/, "") + " h × " + euro(satz) + " = " + euro(arbeit),
      "Zwischensumme: " + euro(material) + " + " + euro(arbeit) + " = " + euro(zwischensumme),
      "Gewinnzuschlag " + deutsch(zuschlagProzent, 2).replace(/,00$/, "") + " %: " + euro(zuschlag),
      "Nettobetrag: " + euro(netto),
      "Umsatzsteuer " + deutsch(ustProzent, 2).replace(/,00$/, "") + " %: " + euro(steuer),
      "Bruttobetrag: " + euro(brutto)
    ] };
  }

  /* 2. Nutzwertanalyse: Gewichte ergeben 100 %, Punkte 1 bis 10, wer ein Muss verfehlt, scheidet aus. */
  function nutzwert(eingabe) {
    var gewichte = (eingabe.gewichte || []).map(function (x, i) { return nichtNegativ(x, "Gewicht " + (i + 1)); });
    if (gewichte.length < 1) throw fehler("mindestens ein Kriterium");
    var summe = runden(gewichte.reduce(function (a, b) { return a + b; }, 0), 6);
    if (summe !== 100) throw fehler("die Gewichte ergeben " + deutsch(summe, 2) + " % statt 100 %");
    var varianten = eingabe.varianten || [];
    if (varianten.length < 2) throw fehler("mindestens zwei Varianten");
    var ergebnisse = varianten.map(function (v, i) {
      var name = String(v.name || "").trim();
      if (!name) throw fehler("Name der Variante " + (i + 1));
      var punkte = (v.punkte || []).map(function (p) { return zahl(p, "Punkte bei " + name); });
      if (punkte.length !== gewichte.length) throw fehler(name + " braucht " + gewichte.length + " Punktwerte");
      punkte.forEach(function (p) { if (p < 1 || p > 10) throw fehler("Punkte bei " + name + " müssen zwischen 1 und 10 liegen"); });
      var teile = punkte.map(function (p, k) { return runden(gewichte[k] / 100 * p, 4); });
      var wert = runden(teile.reduce(function (a, b) { return a + b; }, 0), 4);
      return { name: name, nutzwert: wert, teile: teile, zulaessig: v.muss !== false };
    });
    var zulaessig = ergebnisse.filter(function (e) { return e.zulaessig; });
    var besten = null;
    zulaessig.forEach(function (e) { if (!besten || e.nutzwert > besten.nutzwert) besten = e; });
    var gleichstand = besten ? zulaessig.filter(function (e) { return e.nutzwert === besten.nutzwert; }).length > 1 : false;
    var empfehlung = besten && !gleichstand ? besten.name : null;
    return { ergebnisse: ergebnisse, empfehlung: empfehlung, gleichstand: gleichstand, weg: ergebnisse.map(function (e) {
      var teile = (e.teile || []).map(function (t) { return deutsch(t, 4); }).join(" + ");
      return e.name + ": " + teile + " = " + deutsch(e.nutzwert, 4) + (e.zulaessig ? "" : " · scheidet aus, Muss nicht erfüllt");
    }).concat([empfehlung ? "Empfehlung: " + empfehlung + ". Die Entscheidung trifft die Kundschaft."
      : (gleichstand ? "Gleichstand: keine eindeutige Empfehlung, die Kundschaft wägt ab." : "Keine Variante erfüllt alle Muss-Anforderungen.")]) };
  }

  /* 3. Netzplan: frühester Anfang aus dem spätesten Vorgänger, Puffer = spätester − frühester Anfang. */
  function netzplan(eingabe) {
    var liste = eingabe.vorgaenge || [];
    if (liste.length < 1) throw fehler("mindestens ein Vorgang");
    var nach = {};
    liste.forEach(function (v) {
      var id = String(v.id || "").trim();
      if (!/^[A-Za-z0-9]{1,8}$/.test(id)) throw fehler("Vorgangs-ID „" + id + "“");
      if (nach[id]) throw fehler("Vorgang " + id + " ist doppelt");
      var dauer = nichtNegativ(v.dauer, "Dauer von " + id);
      var vor = (v.vor || []).map(function (x) { return String(x).trim(); }).filter(Boolean);
      nach[id] = { id: id, dauer: dauer, vor: vor };
    });
    var ids = Object.keys(nach);
    ids.forEach(function (id) { nach[id].vor.forEach(function (x) { if (!nach[x]) throw fehler("Vorgänger " + x + " von " + id + " fehlt"); if (x === id) throw fehler(id + " hängt von sich selbst ab"); }); });
    /* Reihenfolge so bilden, dass jeder Vorgänger vor seinem Nachfolger steht. Bleibt etwas übrig, gibt es einen Kreis. */
    var ordnung = [], erledigt = {};
    while (ordnung.length < ids.length) {
      var weiter = ids.filter(function (id) { return !erledigt[id] && nach[id].vor.every(function (x) { return erledigt[x]; }); });
      if (!weiter.length) throw fehler("die Abhängigkeiten bilden einen Kreis");
      weiter.forEach(function (id) { erledigt[id] = true; ordnung.push(id); });
    }
    ordnung.forEach(function (id) {
      var v = nach[id];
      v.fa = v.vor.reduce(function (m, x) { return Math.max(m, nach[x].fe); }, 0);
      v.fe = runden(v.fa + v.dauer, 4);
    });
    var dauer = ids.reduce(function (m, id) { return Math.max(m, nach[id].fe); }, 0);
    ordnung.slice().reverse().forEach(function (id) {
      var v = nach[id];
      var nachfolger = ids.filter(function (x) { return nach[x].vor.indexOf(id) >= 0; });
      v.se = nachfolger.reduce(function (m, x) { return Math.min(m, nach[x].sa); }, dauer);
      v.sa = runden(v.se - v.dauer, 4);
      v.puffer = runden(v.sa - v.fa, 4);
    });
    var vorgaenge = ordnung.map(function (id) { var n = nach[id]; return { id: n.id, dauer: n.dauer, fa: n.fa, fe: n.fe, sa: n.sa, se: n.se, puffer: n.puffer }; });
    function bindend(von, nachId) {
      return nach[von].puffer === 0 && nach[nachId].puffer === 0 && nach[nachId].vor.indexOf(von) >= 0 && nach[nachId].fa === nach[von].fe;
    }
    var starts = ordnung.filter(function (id) {
      return nach[id].puffer === 0 && !nach[id].vor.some(function (x) { return bindend(x, id); });
    });
    var pfade = [];
    function gehe(id, weg) {
      var weiter = ordnung.filter(function (x) { return bindend(id, x); });
      if (!weiter.length) pfade.push(weg.concat(id));
      else weiter.forEach(function (x) { gehe(x, weg.concat(id)); });
    }
    starts.forEach(function (id) { gehe(id, []); });
    var kritisch = ordnung.filter(function (id) { return nach[id].puffer === 0; });
    var pfadText = pfade.map(function (p) { return p.join(" → "); }).join("; ");
    var pfadLabel = pfade.length === 1 ? "kritischer Pfad: " : "kritische Pfade: ";
    return { dauer: dauer, kritisch: kritisch, pfade: pfade, vorgaenge: vorgaenge, weg: vorgaenge.map(function (v) {
      return v.id + ": frühester Anfang " + v.fa + ", frühestes Ende " + v.fe + ", Puffer " + v.puffer + (v.puffer === 0 ? " · kritisch" : "");
    }).concat(["Projektdauer: " + dauer + " · " + pfadLabel + pfadText]) };
  }

  /* Textzeilen der Seite in Eingaben umwandeln. */
  function zeilen(text) { return String(text || "").split(/\r?\n/).map(function (z) { return z.trim(); }).filter(Boolean); }
  function spalten(z, min, max, name) {
    var t = z.split(";").map(function (x) { return x.trim(); });
    if (t.length < min || t.length > max) throw fehler(name + "-Zeile „" + z + "“ hat " + t.length + " Felder, erwartet " + (min === max ? String(min) : min + " bis " + max));
    return t;
  }
  function leseMaterial(text) { return zeilen(text).map(function (z) { var t = spalten(z, 2, 2, "Material"); return { menge: t[0], preis: t[1] }; }); }
  function leseVarianten(text) {
    return zeilen(text).map(function (z) {
      var t = z.split(";").map(function (x) { return x.trim(); });
      var muss = t[1].toLowerCase();
      if (muss !== "ja" && muss !== "nein") throw fehler("Muss erfüllt bei " + t[0] + " muss ja oder nein sein");
      return { name: t[0], muss: muss === "ja", punkte: t.slice(2) };
    });
  }
  function leseVorgaenge(text) {
    return zeilen(text).map(function (z) {
      var t = spalten(z, 2, 3, "Vorgang");
      return { id: t[0], dauer: t[1], vor: (t[2] || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean) };
    });
  }

  var BEISPIELE = Object.freeze({
    kalkulation: Object.freeze({ material: Object.freeze([
      Object.freeze({ menge: "1", preis: "1400" }), Object.freeze({ menge: "2", preis: "160" }), Object.freeze({ menge: "1", preis: "260" })
    ]), stunden: "14", satz: "75", zuschlag: "10", ust: "19" }),
    nutzwert: Object.freeze({ gewichte: Object.freeze(["40", "25", "15", "20"]), varianten: Object.freeze([
      Object.freeze({ name: "NAS-Gerät", muss: true, punkte: Object.freeze(["8", "8", "5", "8"]) }),
      Object.freeze({ name: "Tower-Server", muss: true, punkte: Object.freeze(["5", "5", "9", "8"]) }),
      Object.freeze({ name: "Cloudspeicher", muss: false, punkte: Object.freeze(["7", "9", "9", "4"]) })
    ]) }),
    netzplan: Object.freeze({ vorgaenge: Object.freeze([
      Object.freeze({ id: "A", dauer: "2", vor: Object.freeze([]) }), Object.freeze({ id: "B", dauer: "1", vor: Object.freeze(["A"]) }),
      Object.freeze({ id: "C", dauer: "2", vor: Object.freeze(["B"]) }), Object.freeze({ id: "D", dauer: "1", vor: Object.freeze(["C"]) }),
      Object.freeze({ id: "E", dauer: "5", vor: Object.freeze(["D"]) }), Object.freeze({ id: "F", dauer: "2", vor: Object.freeze(["D"]) }),
      Object.freeze({ id: "G", dauer: "1", vor: Object.freeze(["E"]) }), Object.freeze({ id: "H", dauer: "1", vor: Object.freeze(["G"]) }),
      Object.freeze({ id: "I", dauer: "1", vor: Object.freeze(["H", "F"]) })
    ]) })
  });

  function pruefeEinrichtung(plan) {
    function probe(wert, soll, titel, erfolg, fehler) {
      var ok = wert === soll;
      return { ok: ok, text: titel + ": " + (!wert ? "Auswahl fehlt." : ok ? erfolg : fehler) };
    }
    return [
      probe(plan.ablage, "nas", "Aufträge", "Freigabe auf dem NAS in der Werkstatt.", "Die aktive Ablage verlässt die Werkstatt (M4)."),
      probe(plan.team, "schreiben", "Werkstattteam", "Probeauftrag gespeichert und wieder geöffnet.", "Speichern verweigert. Lesen allein reicht für M1 nicht."),
      probe(plan.gast, "kein", "Gast", "Öffnen wie gefordert abgewiesen.", "Kundendaten sind für Gäste lesbar. Entziehe das Leserecht."),
      probe(plan.kopie, "wechsel", "Sicherung", "Der Inhaber bewahrt die verschlüsselte Wechselplatte nach dem Tausch außer Haus auf.",
        plan.kopie === "nas" ? "Beim Ausfall des NAS fehlt auch die Kopie." : "M4 schließt eine Cloudkopie aus.")
    ];
  }

  var api = { pruefeEinrichtung: pruefeEinrichtung, zahl: zahl, euro: euro, kalkulation: kalkulation, nutzwert: nutzwert, netzplan: netzplan,
    leseMaterial: leseMaterial, leseVarianten: leseVarianten, leseVorgaenge: leseVorgaenge, BEISPIELE: BEISPIELE };
  g.LF12B_WERKSTATT = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document || !g.document.body || g.document.body.getAttribute("data-page") !== "lf12b-projektwerkstatt") return;

  var d = g.document;
  function $(x) { return d.getElementById(x); }
  function el(tag, text) { var e = d.createElement(tag); if (text !== undefined) e.textContent = text; return e; }
  function zeige(ziel, titel, zeilenListe) {
    var box = $(ziel); box.textContent = "";
    box.appendChild(el("p", titel)).className = "werkstatt-ergebnis";
    var ol = el("ol"); zeilenListe.forEach(function (z) { ol.appendChild(el("li", z)); }); box.appendChild(ol);
  }
  function sicher(ziel, rechnen) {
    try { rechnen(); } catch (e) { var box = $(ziel); box.textContent = ""; var p = el("p", e.message); p.setAttribute("role", "alert"); box.appendChild(p); }
  }
  function wert(id) { return $(id).value; }

  $("ka-form").addEventListener("submit", function (ev) { ev.preventDefault(); sicher("ka-ergebnis", function () {
    var r = kalkulation({ material: leseMaterial(wert("ka-material")), stunden: wert("ka-stunden"), satz: wert("ka-satz"), zuschlag: wert("ka-zuschlag"), ust: wert("ka-ust") });
    zeige("ka-ergebnis", "Bruttobetrag: " + euro(r.brutto), r.weg);
  }); });
  $("nw-form").addEventListener("submit", function (ev) { ev.preventDefault(); sicher("nw-ergebnis", function () {
    var r = nutzwert({ gewichte: wert("nw-gewichte").split(";"), varianten: leseVarianten(wert("nw-varianten")) });
    zeige("nw-ergebnis", r.empfehlung ? "Empfehlung: " + r.empfehlung : "Keine eindeutige Empfehlung", r.weg);
  }); });
  $("np-form").addEventListener("submit", function (ev) { ev.preventDefault(); sicher("np-ergebnis", function () {
    var r = netzplan({ vorgaenge: leseVorgaenge(wert("np-vorgaenge")) });
    zeige("np-ergebnis", "Projektdauer: " + r.dauer, r.weg);
  }); });

  $("kb-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var proben = pruefeEinrichtung({ ablage: wert("kb-ablage"), team: wert("kb-team"), gast: wert("kb-gast"), kopie: wert("kb-kopie") });
    zeige("kb-ergebnis", proben.every(function (p) { return p.ok; }) ? "Modellprüfung bestanden" : "Einstellungen nacharbeiten",
      proben.map(function (p) { return (p.ok ? "Erfüllt: " : "Offen: ") + p.text; }));
  });
  $("kb-form").addEventListener("change", function () { $("kb-ergebnis").textContent = ""; });

  $("ws-beispiel").addEventListener("click", function () {
    var b = BEISPIELE;
    $("ka-material").value = b.kalkulation.material.map(function (p) { return p.menge + ";" + p.preis; }).join("\n");
    $("ka-stunden").value = b.kalkulation.stunden; $("ka-satz").value = b.kalkulation.satz;
    $("ka-zuschlag").value = b.kalkulation.zuschlag; $("ka-ust").value = b.kalkulation.ust;
    $("nw-gewichte").value = b.nutzwert.gewichte.join(";");
    $("nw-varianten").value = b.nutzwert.varianten.map(function (v) { return [v.name, v.muss ? "ja" : "nein"].concat(v.punkte).join(";"); }).join("\n");
    $("np-vorgaenge").value = b.netzplan.vorgaenge.map(function (v) { return v.id + ";" + v.dauer + ";" + v.vor.join(","); }).join("\n");
    ["ka-form", "nw-form", "np-form"].forEach(function (f) { $(f).requestSubmit ? $(f).requestSubmit() : $(f).dispatchEvent(new g.Event("submit", { cancelable: true })); });
  });
  $("ws-leeren").addEventListener("click", function () {
    ["ka-form", "nw-form", "np-form", "kb-form"].forEach(function (f) { $(f).reset(); });
    $("kb-einweisung").checked = false;
    ["ka-ergebnis", "nw-ergebnis", "np-ergebnis", "kb-ergebnis"].forEach(function (z) { $(z).textContent = ""; });
  });
})(typeof window !== "undefined" ? window : globalThis);
