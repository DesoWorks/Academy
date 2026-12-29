/* LF7-Messwerkstatt (Lernmodell, kein echtes Gerät).
   Der Prüfling wählt Betriebszustand und Messverfahren, liest die Anzeige seiner eigenen Messung ab und rechnet damit P und E.
   Eigene Fassung und eigener Speicherschlüssel. Zählt weder zum Lektionsfortschritt noch zur Lernzielkontrolle. */
(function (g) {
  "use strict";
  var FASSUNG = 1;
  var KEY = "it-ausbildung.lf7-messung-werkstatt.v1";
  var STUNDEN = 10;
  var PLAN_WH = 100;
  var TAKT = 60;
  var SPITZE_S = 2;

  /* Stromaufnahme der Station R1 im Modell: Grundstrom und kurze Funkspitze alle 60 Sekunden. */
  var ZUSTAENDE = {
    normal: { name: "Normalbetrieb: Leuchte aus, Sendetakt 60 s", grund: 0.180, spitze: 0.450 },
    leuchte: { name: "Hinweis aktiv: Leuchte an, Sendetakt 60 s", grund: 0.260, spitze: 0.530 },
    ohneFunk: { name: "Wartungsmodus: Funk abgeschaltet, Leuchte aus", grund: 0.180, spitze: 0.180 }
  };
  var SPANNUNG = {
    parallel: "Multimeter (Gleichspannung) parallel an den 5-V-Versorgungsklemmen der Station",
    reihe: "Multimeter (Gleichspannung) in Reihe in die 5-V-Zuleitung",
    netz: "Netzteil öffnen und auf der 230-V-Seite messen"
  };
  var STROM = {
    momentan: "Multimeter (Gleichstrom) in Reihe, einmal ablesen",
    mittel: "USB-Messadapter in Reihe, Mittelwert über die Messdauer",
    zange: "Wechselstromzange um das Netzkabel des Netzteils"
  };
  var DAUERN = { "10": "10 Sekunden", "60": "1 Minute", "300": "5 Minuten", "900": "15 Minuten" };

  function runden(wert, stellen) { var f = Math.pow(10, stellen); return Math.round(wert * f) / f; }
  function zahl(text) {
    var t = String(text == null ? "" : text).trim().replace(",", ".");
    return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
  }
  function wahlNormal(roh) {
    roh = roh && typeof roh === "object" ? roh : {};
    function aus(wert, menge) { return Object.prototype.hasOwnProperty.call(menge, wert) ? wert : ""; }
    return { zustand: aus(roh.zustand, ZUSTAENDE), spannung: aus(roh.spannung, SPANNUNG), strom: aus(roh.strom, STROM), dauer: aus(roh.dauer, DAUERN) };
  }
  function mittelstrom(zustand) {
    var z = ZUSTAENDE[zustand];
    return (z.grund * (TAKT - SPITZE_S) + z.spitze * SPITZE_S) / TAKT;
  }

  /* Prüfung vor der Messung: unsichere oder ungeeignete Messorte und fehlende Angaben stoppen die Messung. */
  function vorpruefung(wahl) {
    var w = wahlNormal(wahl), befunde = [];
    if (!w.zustand) befunde.push("Betriebszustand fehlt.");
    if (!w.spannung) befunde.push("Verfahren für die Spannung fehlt.");
    else if (w.spannung === "reihe") befunde.push("Ein Spannungsmessgerät hat einen sehr hohen Innenwiderstand. In Reihe bekommt die Station kaum Strom und läuft nicht in dem Zustand, den du messen willst.");
    else if (w.spannung === "netz") befunde.push("Stopp: Die 230-V-Seite des Netzteils zu öffnen ist nicht Teil des Auftrags und gehört in die Hand einer Elektrofachkraft. Gemessen wird nur auf der 5-V-Kleinspannungsseite.");
    if (!w.strom) befunde.push("Verfahren für den Strom fehlt.");
    else if (w.strom === "zange") befunde.push("Eine Wechselstromzange am Netzkabel erfasst nicht den Gleichstrom auf der 5-V-Seite und löst Ströme von wenigen hundert Milliampere nicht brauchbar auf.");
    else if (w.strom === "mittel" && !w.dauer) befunde.push("Messdauer für den Mittelwert fehlt.");
    return befunde;
  }

  /* Modellmessung. zufall liefert Werte in [0, 1); Tests übergeben eine feste Folge. */
  function messen(wahl, zufall) {
    var w = wahlNormal(wahl);
    zufall = typeof zufall === "function" ? zufall : Math.random;
    var befunde = vorpruefung(w);
    if (befunde.length) return { gestoppt: true, befunde: befunde };
    var z = ZUSTAENDE[w.zustand];
    var spannung = runden(5.02 + Math.floor(zufall() * 9) / 100, 2);
    var phase = Math.floor(zufall() * TAKT);
    var strom, dauer;
    if (w.strom === "momentan") {
      strom = phase < SPITZE_S ? z.spitze : z.grund;
      dauer = 0;
    } else {
      dauer = Number(w.dauer);
      var spitzen = 0;
      for (var s = 0; s < dauer; s++) if ((phase + s) % TAKT < SPITZE_S) spitzen++;
      strom = (z.grund * (dauer - spitzen) + z.spitze * spitzen) / dauer;
    }
    return { gestoppt: false, befunde: [], anzeige: { spannung: spannung, strom: runden(strom, 3), dauer: dauer, art: w.strom } };
  }

  function planUrteil(wh) {
    if (!Number.isFinite(wh)) return "";
    if (wh < PLAN_WH * 0.8) return "zu-hoch";
    if (wh > PLAN_WH * 1.2) return "zu-niedrig";
    return "plausibel";
  }
  function nahe(a, b, toleranz) { return Number.isFinite(a) && Math.abs(a - b) <= toleranz; }

  /* Auswertung der eigenen Messung. Rechnung und Urteil beziehen sich auf die selbst erfassten Werte. */
  function auswerten(wahl, messung, eingabe) {
    var w = wahlNormal(wahl);
    eingabe = eingabe || {};
    if (!messung || messung.gestoppt || !messung.anzeige) return { gueltig: false, hinweise: ["Führe zuerst eine Messung durch."] };
    var u = zahl(eingabe.u), i = zahl(eingabe.i), p = zahl(eingabe.p), e = zahl(eingabe.e);
    var a = messung.anzeige, hinweise = [];
    var erfassungOk = nahe(u, a.spannung, 0.005) && nahe(i, a.strom, 0.0005);
    if (!erfassungOk) hinweise.push("Erfassung: Deine Werte für U und I stimmen nicht mit der Anzeige deiner Messung überein. Übertrage die Anzeige genau.");
    var pSoll = u * i, eSoll = p * STUNDEN;
    var rechnungOk = nahe(p, pSoll, Math.max(0.01, pSoll * 0.01)) && nahe(e, eSoll, Math.max(0.05, eSoll * 0.01));
    if (!rechnungOk) hinweise.push("Rechnung: Prüfe P = U × I mit deinen erfassten Werten und E = P × " + STUNDEN + " h.");
    var verfahrenOk = true;
    if (w.zustand !== "normal") { verfahrenOk = false; hinweise.push("Betriebszustand: Gemessen wurde „" + ZUSTAENDE[w.zustand].name + "“. Der Auftrag fragt nach dem Energiebedarf im Normalbetrieb."); }
    if (w.strom === "momentan") {
      verfahrenOk = false;
      hinweise.push("Verfahren: Ein einzelner Momentanwert trifft die kurzen Sendespitzen zufällig oder gar nicht. Bilde den Mittelwert über einen oder mehrere vollständige Sendezyklen.");
    } else if (Number(w.dauer) < TAKT) {
      verfahrenOk = false;
      hinweise.push("Messdauer: In 10 Sekunden kannst du die Sendespitze im Normalbetrieb ganz oder teilweise verpassen. Der Mittelwert hängt dann vom Startzeitpunkt ab.");
    } else if (Number(w.dauer) === TAKT && w.zustand === "normal") {
      hinweise.push("Messdauer: Eine Minute umfasst im Modell einen vollständigen Sendezyklus mit 58 Sekunden Grundlast und 2 Sekunden Sendelast. Der Mittelwert ist deshalb unabhängig vom Startzeitpunkt.");
    }
    var urteil = planUrteil(e);
    var urteilOk = !!eingabe.urteil && eingabe.urteil === urteil;
    if (!urteilOk) hinweise.push("Planvergleich: Vergleiche deinen eigenen Energiewert mit dem Planwert von " + PLAN_WH + " Wh für " + STUNDEN + " h.");
    var referenzWh = runden(a.spannung * mittelstrom("normal") * STUNDEN, 2);
    if (!verfahrenOk) hinweise.push("Zum Vergleich: Mit einem geeigneten Verfahren im Normalbetrieb ergäben sich bei deiner Spannung etwa " + String(referenzWh).replace(".", ",") + " Wh.");
    return { gueltig: true, erfassungOk: erfassungOk, rechnungOk: rechnungOk, verfahrenOk: verfahrenOk, urteilOk: urteilOk, erwartetesUrteil: urteil, referenzWh: referenzWh,
      alleOk: erfassungOk && rechnungOk && verfahrenOk && urteilOk, hinweise: hinweise };
  }

  var api = { FASSUNG: FASSUNG, KEY: KEY, STUNDEN: STUNDEN, PLAN_WH: PLAN_WH, ZUSTAENDE: ZUSTAENDE, SPANNUNG: SPANNUNG, STROM: STROM, DAUERN: DAUERN,
    wahlNormal: wahlNormal, mittelstrom: mittelstrom, vorpruefung: vorpruefung, messen: messen, planUrteil: planUrteil, auswerten: auswerten };
  g.LF7_MESSUNG = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document || !g.document.getElementById("mw-form")) return;

  var d = g.document;
  function $(id) { return d.getElementById(id); }
  function text(tag, wert, eltern) { var el = d.createElement(tag); el.textContent = wert; eltern.appendChild(el); return el; }
  function optionen(id, menge) {
    var wahl = $(id);
    wahl.add(new Option("Bitte wählen", ""));
    Object.keys(menge).forEach(function (k) { wahl.add(new Option(typeof menge[k] === "string" ? menge[k] : menge[k].name, k)); });
  }
  optionen("mw-zustand", ZUSTAENDE);
  optionen("mw-spannung", SPANNUNG);
  optionen("mw-strom", STROM);
  optionen("mw-dauer", DAUERN);
  var eingaben = ["u", "i", "p", "e", "urteil"];
  var messung = null;

  function lesenWahl() { return wahlNormal({ zustand: $("mw-zustand").value, spannung: $("mw-spannung").value, strom: $("mw-strom").value, dauer: $("mw-dauer").value }); }
  function lesenEingabe() { var e = {}; eingaben.forEach(function (k) { e[k] = $("mw-" + k).value; }); return e; }
  function dauerSchalten() { $("mw-dauer").disabled = $("mw-strom").value !== "mittel"; }
  function speichern() {
    try {
      g.localStorage.setItem(KEY, JSON.stringify({ fassung: FASSUNG, wahl: lesenWahl(), messung: messung, eingabe: lesenEingabe() }));
      $("mw-speicher").textContent = "";
    } catch (e) { $("mw-speicher").textContent = "Die Werkstatt kann nicht gespeichert werden. Sie bleibt für diesen Besuch bedienbar."; }
  }
  function zahlText(wert, stellen) { return wert.toFixed(stellen).replace(".", ","); }
  function anzeigen() {
    var box = $("mw-anzeige");
    box.textContent = "";
    $("mw-protokoll").hidden = true;
    $("mw-auswertung").hidden = true;
    if (!messung) { box.hidden = true; return; }
    box.hidden = false;
    if (messung.gestoppt) {
      text("h4", "Messung nicht durchgeführt", box);
      var ul = text("ul", "", box);
      messung.befunde.forEach(function (b) { text("li", b, ul); });
      return;
    }
    var a = messung.anzeige;
    text("h4", "Anzeigen deiner Messung", box);
    text("p", "Spannungsmessgerät: " + zahlText(a.spannung, 2) + " V DC", box);
    text("p", a.art === "momentan" ? "Strommessgerät, Momentanwert: " + zahlText(a.strom, 3) + " A DC" : "USB-Messadapter, Mittelwert über " + DAUERN[String(a.dauer)] + ": " + zahlText(a.strom, 3) + " A DC", box);
    $("mw-protokoll").hidden = false;
  }

  $("mw-messen").addEventListener("click", function () {
    messung = messen(lesenWahl());
    eingaben.forEach(function (k) { $("mw-" + k).value = ""; });
    anzeigen();
    speichern();
    $("mw-anzeige").focus();
  });
  $("mw-form").addEventListener("change", function (event) {
    var id = event.target && event.target.id;
    if (id === "mw-zustand" || id === "mw-spannung" || id === "mw-strom" || id === "mw-dauer") {
      dauerSchalten();
      messung = null;
      anzeigen();
      $("mw-hinweis").textContent = "Die Messwahl hat sich geändert. Miss erneut.";
    }
    speichern();
  });
  $("mw-form").addEventListener("input", function () { $("mw-auswertung").hidden = true; speichern(); });
  $("mw-form").addEventListener("submit", function (event) {
    event.preventDefault();
    var offen = eingaben.map(function (k) { return $("mw-" + k); }).find(function (feld) { return !feld.value.trim(); });
    if (offen) { $("mw-hinweis").textContent = "Fülle das Messprotokoll vollständig aus."; offen.focus(); return; }
    $("mw-hinweis").textContent = "";
    var ergebnis = auswerten(lesenWahl(), messung, lesenEingabe());
    var box = $("mw-auswertung");
    box.textContent = "";
    text("h4", ergebnis.alleOk ? "Messung und Energieprüfung sind schlüssig" : "Noch nicht schlüssig", box);
    if (ergebnis.alleOk) text("p", "Du hast ein geeignetes Verfahren für den Normalbetrieb gewählt, deine Anzeige vollständig erfasst und daraus Leistung und Energie berechnet. Dein Wert zeigt, dass der Planwert von " + PLAN_WH + " Wh überprüft werden muss. Das gilt nur für dieses Modell und diesen Betriebszustand.", box);
    var ul = text("ul", "", box);
    ergebnis.hinweise.forEach(function (h) { text("li", h, ul); });
    box.hidden = false;
    box.focus();
  });
  $("mw-neu").addEventListener("click", function () {
    ["mw-zustand", "mw-spannung", "mw-strom", "mw-dauer"].concat(eingaben.map(function (k) { return "mw-" + k; })).forEach(function (id) { $(id).value = ""; });
    messung = null;
    dauerSchalten();
    anzeigen();
    try { g.localStorage.removeItem(KEY); } catch (e) { /* nichts gespeichert */ }
    $("mw-hinweis").textContent = "Messwerkstatt geleert. Lektion, Prüfprotokoll und Lernzielkontrolle bleiben unverändert.";
    $("mw-zustand").focus();
  });

  try {
    var stand = JSON.parse(g.localStorage.getItem(KEY) || "null");
    if (stand && stand.fassung === FASSUNG) {
      var w = wahlNormal(stand.wahl);
      $("mw-zustand").value = w.zustand; $("mw-spannung").value = w.spannung; $("mw-strom").value = w.strom; $("mw-dauer").value = w.dauer;
      var m = stand.messung;
      if (m && typeof m === "object" && (m.gestoppt === true ? Array.isArray(m.befunde) : m.anzeige && Number.isFinite(m.anzeige.spannung) && Number.isFinite(m.anzeige.strom))) messung = m;
      anzeigen();
      var e = stand.eingabe && typeof stand.eingabe === "object" ? stand.eingabe : {};
      eingaben.forEach(function (k) { $("mw-" + k).value = typeof e[k] === "string" ? e[k] : ""; });
    }
  } catch (err) { $("mw-speicher").textContent = "Der gespeicherte Stand der Messwerkstatt ließ sich nicht lesen. Sie beginnt leer."; }
  dauerSchalten();
})(typeof window !== "undefined" ? window : globalThis);
