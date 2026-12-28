/* Lernfeld 11b: Betriebswerkstatt. Vier kleine Rechner zum sicheren Betrieb.
 * Läuft vollständig im Browser bzw. in Node. Kein Server, keine Fernverbindung, keine Zugangsdaten.
 * Es wird nichts gespeichert und nichts an ein System gesendet. Die Regeln sind die Lernregeln aus LF11b. */
(function (g) {
  "use strict";

  var TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

  function fehler(text) { return new Error("Ungültige Eingabe: " + text); }

  /* Deutsche Dezimalschreibweise zulassen: "99,9" und "99.9" ergeben 99.9. */
  function zahl(wert, name) {
    if (typeof wert === "number") { if (!isFinite(wert)) throw fehler(name); return wert; }
    var text = String(wert === undefined || wert === null ? "" : wert).trim().replace(/\s/g, "").replace(",", ".");
    if (!/^-?\d+(\.\d+)?$/.test(text)) throw fehler(name);
    return Number(text);
  }
  function runden(wert, stellen) { var f = Math.pow(10, stellen); return Math.round(wert * f) / f; }
  function deutsch(wert, stellen) { return runden(wert, stellen).toFixed(stellen).replace(".", ","); }

  /* 1. Schwellwert: Erreichen einer Grenze zählt schon zur schlechteren Stufe. */
  function schwellwert(eingabe) {
    var wert = zahl(eingabe.wert, "Messwert"), warn = zahl(eingabe.warn, "Warngrenze"), krit = zahl(eingabe.krit, "kritische Grenze");
    var richtung = eingabe.richtung;
    if (richtung !== "hoch" && richtung !== "niedrig") throw fehler("Richtung");
    if (richtung === "hoch" && krit < warn) throw fehler("bei „hoch ist schlecht“ muss die kritische Grenze über der Warngrenze liegen");
    if (richtung === "niedrig" && krit > warn) throw fehler("bei „niedrig ist schlecht“ muss die kritische Grenze unter der Warngrenze liegen");
    var zustand;
    if (richtung === "hoch") zustand = wert >= krit ? "kritisch" : (wert >= warn ? "warnung" : "ok");
    else zustand = wert <= krit ? "kritisch" : (wert <= warn ? "warnung" : "ok");
    var vergleich = richtung === "hoch" ? "≥" : "≤";
    return { zustand: zustand, weg: [
      "Schlecht ist ein " + (richtung === "hoch" ? "hoher" : "niedriger") + " Wert.",
      "Kritisch, wenn Messwert " + vergleich + " " + krit + ": " + (zustand === "kritisch" ? "ja" : "nein") + ".",
      zustand === "kritisch" ? "Warnstufe muss nicht mehr geprüft werden." : "Warnung, wenn Messwert " + vergleich + " " + warn + ": " + (zustand === "warnung" ? "ja" : "nein") + "."
    ] };
  }

  /* 2. Risiko: Wahrscheinlichkeit und Schaden je 1 bis 3, Produkt ergibt die Stufe. */
  function risiko(eingabe) {
    var w = zahl(eingabe.wahrscheinlichkeit, "Wahrscheinlichkeit"), s = zahl(eingabe.schaden, "Schaden");
    [w, s].forEach(function (x) { if ([1, 2, 3].indexOf(x) < 0) throw fehler("Stufe muss 1, 2 oder 3 sein"); });
    var p = w * s, stufe = p <= 2 ? "gering" : (p <= 4 ? "mittel" : "hoch");
    return { produkt: p, stufe: stufe, weg: [w + " × " + s + " = " + p, "1 bis 2 gering, 3 bis 4 mittel, 6 bis 9 hoch: " + stufe + "."] };
  }

  /* 3. Verfügbarkeit: erlaubte Ausfallzeit, gemessene Verfügbarkeit, Bausteine hintereinander oder nebeneinander. */
  function prozent(wert, name) {
    var p = zahl(wert, name);
    if (p < 0 || p > 100) throw fehler(name + " muss zwischen 0 und 100 liegen");
    return p;
  }
  function verfuegbarkeit(eingabe) {
    var soll = prozent(eingabe.soll, "vereinbarte Verfügbarkeit"), tage = zahl(eingabe.tage, "Tage");
    if (tage <= 0 || tage > 366 || Math.floor(tage) !== tage) throw fehler("Tage müssen eine ganze Zahl von 1 bis 366 sein");
    var minuten = tage * 24 * 60, erlaubt = runden(minuten * (100 - soll) / 100, 4);
    var ergebnis = { gesamtMinuten: minuten, erlaubtMinuten: erlaubt, weg: [
      tage + " Tage × 24 × 60 = " + minuten + " Minuten",
      minuten + " × (100 % − " + deutsch(soll, 3).replace(/,?0+$/, "") + " %) = " + deutsch(erlaubt, 2) + " Minuten erlaubt"
    ] };
    if (eingabe.ausfall !== undefined && eingabe.ausfall !== "") {
      var aus = zahl(eingabe.ausfall, "Ausfallzeit");
      if (aus < 0 || aus > minuten) throw fehler("Ausfallzeit liegt außerhalb des Zeitraums");
      ergebnis.istProzent = runden((minuten - aus) / minuten * 100, 4);
      ergebnis.eingehalten = aus <= erlaubt;
      ergebnis.weg.push("(" + minuten + " − " + aus + ") ÷ " + minuten + " = " + deutsch(ergebnis.istProzent, 2) + " %",
        ergebnis.eingehalten ? "Vereinbarung eingehalten." : "Vereinbarung nicht eingehalten.");
    }
    return ergebnis;
  }
  function kombination(eingabe) {
    var art = eingabe.art;
    if (art !== "reihe" && art !== "parallel") throw fehler("Anordnung");
    var werte = (eingabe.werte || []).filter(function (x) { return String(x).trim() !== ""; }).map(function (x) { return prozent(x, "Baustein") / 100; });
    if (werte.length < 2) throw fehler("mindestens zwei Bausteine");
    var a;
    if (art === "reihe") a = werte.reduce(function (m, x) { return m * x; }, 1);
    else a = 1 - werte.reduce(function (m, x) { return m * (1 - x); }, 1);
    var genau = a * 100;
    var prozentWert = runden(genau, 4);
    function faktor(x) {
      return x.toFixed(9).replace(/0+$/, "").replace(/\.$/, "").replace(".", ",");
    }
    var text = werte.map(faktor);
    var weg = ["Annahme: die Ausfälle sind voneinander unabhängig. Gleiche Einzelverfügbarkeit reicht nicht. Liegen die Ausfälle ineinander, gilt diese Rechnung nicht.",
      art === "reihe" ? text.join(" × ") + " = " + faktor(a) : "1 − " + werte.map(function (x) { return "(1 − " + faktor(x) + ")"; }).join(" × ") + " = " + faktor(a),
      "Vor dem Runden: " + deutsch(genau, 7).replace(/0+$/, "").replace(/,$/, "") + " %. Gerundet auf vier Stellen: " + deutsch(prozentWert, 4) + " %."];
    if (art === "reihe") {
      var geringste = Math.min.apply(null, werte) * 100;
      weg.push("Hintereinander liegt das Ergebnis höchstens so hoch wie die geringste Einzelverfügbarkeit, hier " + deutsch(geringste, 7).replace(/0+$/, "").replace(/,$/, "") + " %.");
    }
    weg.push("Mit einer Vereinbarung vor dem Runden vergleichen: 99,8975025 % erreichen 99,9 % nicht, auch wenn gerundet 99,90 % dastünde.");
    return { prozent: prozentWert, genau: genau, weg: weg };
  }

  /* 4. Sicherungskette: sonntags Vollsicherung, Mo bis Sa inkrementell oder differenziell, jeweils zur gleichen Stunde. */
  function sicherung(eingabe) {
    var art = eingabe.art;
    if (art !== "inkrementell" && art !== "differenziell") throw fehler("Sicherungsart");
    var tag = zahl(eingabe.ausfallTag, "Ausfalltag"), stunde = zahl(eingabe.ausfallStunde, "Ausfallzeit"), um = zahl(eingabe.sicherungStunde, "Sicherungszeit");
    if ([0, 1, 2, 3, 4, 5, 6].indexOf(tag) < 0) throw fehler("Ausfalltag");
    if (stunde < 0 || stunde >= 24 || um < 0 || um >= 24) throw fehler("Uhrzeit muss zwischen 0 und 23,99 liegen");
    /* Eine Sicherung gilt erst nach ihrem Zeitpunkt als abgeschlossen. */
    var letzter = stunde > um ? tag : tag - 1;
    var vorwoche = letzter < 0;
    if (vorwoche) letzter = 6;
    var zusatz = vorwoche ? " (Vorwoche)" : "";
    var kette = [{ tag: 0, art: "voll", text: "So" + zusatz + " voll" }];
    if (letzter > 0) {
      if (art === "differenziell") kette.push({ tag: letzter, art: "differenziell", text: TAGE[letzter] + zusatz + " differenziell" });
      else for (var t = 1; t <= letzter; t++) kette.push({ tag: t, art: "inkrementell", text: TAGE[t] + zusatz + " inkrementell" });
    }
    var verlust = runden((tag * 24 + stunde) - ((vorwoche ? -1 : letzter) * 24 + um), 4);
    return { letzteSicherung: TAGE[letzter] + zusatz, kette: kette, verlustStunden: verlust, weg: [
      "Ausfall " + TAGE[tag] + " " + deutsch(stunde, 2) + " Uhr, gesichert wird um " + deutsch(um, 2) + " Uhr.",
      "Letzte abgeschlossene Sicherung: " + TAGE[letzter] + zusatz + ".",
      "Nötig: " + kette.map(function (k) { return k.text; }).join(", ") + ".",
      "Mögliche Lücke: " + deutsch(verlust, 2) + " Stunden an Änderungen."
    ] };
  }

  var BEISPIELE = Object.freeze({
    schwellwert: Object.freeze({ wert: "12", warn: "20", krit: "10", richtung: "niedrig" }),
    risiko: Object.freeze({ wahrscheinlichkeit: "3", schaden: "2" }),
    verfuegbarkeit: Object.freeze({ soll: "99,9", tage: "30", ausfall: "90" }),
    kombination: Object.freeze({ art: "reihe", werte: Object.freeze(["99,9", "99,5"]) }),
    sicherung: Object.freeze({ art: "inkrementell", ausfallTag: "4", ausfallStunde: "10", sicherungStunde: "22" })
  });

  var api = { TAGE: TAGE, zahl: zahl, schwellwert: schwellwert, risiko: risiko, verfuegbarkeit: verfuegbarkeit,
    kombination: kombination, sicherung: sicherung, BEISPIELE: BEISPIELE };
  g.LF11B_WERKSTATT = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document || !g.document.body || g.document.body.getAttribute("data-page") !== "lf11b-betriebswerkstatt") return;

  var d = g.document;
  function $(x) { return d.getElementById(x); }
  function el(tag, text) { var e = d.createElement(tag); if (text !== undefined) e.textContent = text; return e; }
  var ZUSTAND = { ok: "In Ordnung", warnung: "Warnung", kritisch: "Kritisch" };

  function zeige(ziel, titel, zeilen) {
    var box = $(ziel); box.textContent = "";
    box.appendChild(el("p", titel)).className = "werkstatt-ergebnis";
    var ol = el("ol"); zeilen.forEach(function (z) { ol.appendChild(el("li", z)); }); box.appendChild(ol);
  }
  function sicher(ziel, rechnen) {
    try { rechnen(); } catch (e) { var box = $(ziel); box.textContent = ""; var p = el("p", e.message); p.setAttribute("role", "alert"); box.appendChild(p); }
  }
  function wert(id) { return $(id).value; }
  function setze(werte) { Object.keys(werte).forEach(function (id) { if ($(id)) $(id).value = werte[id]; }); }

  $("sw-form").addEventListener("submit", function (ev) { ev.preventDefault(); sicher("sw-ergebnis", function () {
    var r = schwellwert({ wert: wert("sw-wert"), warn: wert("sw-warn"), krit: wert("sw-krit"), richtung: wert("sw-richtung") });
    zeige("sw-ergebnis", "Zustand: " + ZUSTAND[r.zustand], r.weg);
  }); });
  $("ri-form").addEventListener("submit", function (ev) { ev.preventDefault(); sicher("ri-ergebnis", function () {
    var r = risiko({ wahrscheinlichkeit: wert("ri-w"), schaden: wert("ri-s") });
    zeige("ri-ergebnis", "Risikostufe: " + r.stufe + " (Produkt " + r.produkt + ")", r.weg.concat(["Über ein verbleibendes Risiko entscheidet die verantwortliche Leitung."]));
  }); });
  $("vf-form").addEventListener("submit", function (ev) { ev.preventDefault(); sicher("vf-ergebnis", function () {
    var r = verfuegbarkeit({ soll: wert("vf-soll"), tage: wert("vf-tage"), ausfall: wert("vf-ausfall") });
    zeige("vf-ergebnis", "Erlaubte Ausfallzeit: " + deutsch(r.erlaubtMinuten, 2) + " Minuten", r.weg);
  }); });
  $("ko-form").addEventListener("submit", function (ev) { ev.preventDefault(); sicher("ko-ergebnis", function () {
    var r = kombination({ art: wert("ko-art"), werte: [wert("ko-a"), wert("ko-b"), wert("ko-c")] });
    zeige("ko-ergebnis", "Gesamtverfügbarkeit: rund " + deutsch(r.prozent, 4) + " %", r.weg);
  }); });
  $("si-form").addEventListener("submit", function (ev) { ev.preventDefault(); sicher("si-ergebnis", function () {
    var r = sicherung({ art: wert("si-art"), ausfallTag: wert("si-tag"), ausfallStunde: wert("si-stunde"), sicherungStunde: wert("si-um") });
    zeige("si-ergebnis", "Letzte abgeschlossene Sicherung: " + r.letzteSicherung, r.weg);
  }); });

  $("ws-beispiel").addEventListener("click", function () {
    var b = BEISPIELE;
    setze({ "sw-wert": b.schwellwert.wert, "sw-warn": b.schwellwert.warn, "sw-krit": b.schwellwert.krit, "sw-richtung": b.schwellwert.richtung,
      "ri-w": b.risiko.wahrscheinlichkeit, "ri-s": b.risiko.schaden,
      "vf-soll": b.verfuegbarkeit.soll, "vf-tage": b.verfuegbarkeit.tage, "vf-ausfall": b.verfuegbarkeit.ausfall,
      "ko-art": b.kombination.art, "ko-a": b.kombination.werte[0], "ko-b": b.kombination.werte[1], "ko-c": "",
      "si-art": b.sicherung.art, "si-tag": b.sicherung.ausfallTag, "si-stunde": b.sicherung.ausfallStunde, "si-um": b.sicherung.sicherungStunde });
    ["sw-form", "ri-form", "vf-form", "ko-form", "si-form"].forEach(function (f) { $(f).requestSubmit ? $(f).requestSubmit() : $(f).dispatchEvent(new g.Event("submit", { cancelable: true })); });
  });
  $("ws-leeren").addEventListener("click", function () {
    d.querySelectorAll("#main input").forEach(function (i) { i.value = ""; });
    ["sw-ergebnis", "ri-ergebnis", "vf-ergebnis", "ko-ergebnis", "si-ergebnis"].forEach(function (z) { $(z).textContent = ""; });
  });
})(typeof window !== "undefined" ? window : globalThis);
