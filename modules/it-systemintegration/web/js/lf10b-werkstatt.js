/* Lernfeld 10b: Serverwerkstatt. Drei lokale Rechenhilfen ohne Server, ohne Netzwerk, ohne Speicherung.
 * Ausprobieren statt Prüfen: Die Werkstatt zählt nicht als Lektion und ist von Fortschritt und Lernzielkontrolle getrennt. */
(function (g) {
  "use strict";

  /* 1. Effektive Rechte über eine Freigabe: Es gilt die strengere von Freigabe- und Dateisystemberechtigung. */
  var RECHTE = Object.freeze(["keine", "lesen", "aendern", "voll"]);
  var RECHT_TEXT = Object.freeze({ keine: "kein Zugriff", lesen: "Lesen", aendern: "Ändern", voll: "Vollzugriff" });
  function effektivesRecht(freigabe, dateisystem) {
    var a = RECHTE.indexOf(freigabe), b = RECHTE.indexOf(dateisystem);
    if (a < 0 || b < 0) throw new Error("Unbekanntes Recht");
    return RECHTE[Math.min(a, b)];
  }
  function lokalesRecht(dateisystem) {
    if (RECHTE.indexOf(dateisystem) < 0) throw new Error("Unbekanntes Recht");
    return dateisystem;
  }

  /* 2. Wiederherstellungskette. Vollsicherung immer in der Nacht zum Montag (Index 0 = Montag).
   * ausfall: Tag des Ausfalls tagsüber, 0 = Montag bis 5 = Samstag. Gesichert ist jeweils die Nacht davor. */
  var TAGE = Object.freeze(["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"]);
  var VERFAHREN = Object.freeze(["voll", "inkrementell", "differenziell"]);
  function kette(verfahren, ausfall) {
    if (VERFAHREN.indexOf(verfahren) < 0) throw new Error("Unbekanntes Verfahren");
    if (!(ausfall >= 0 && ausfall < TAGE.length) || Math.floor(ausfall) !== ausfall) throw new Error("Unbekannter Tag");
    var nacht = function (i) { return i === 0 ? "Nacht zum Montag" : "Nacht zum " + TAGE[i]; };
    /* Verlust zählt ab dem letzten gesicherten Stand, nicht ab Tagesbeginn. */
    var verlust = "Änderungen seit dem letzten gesicherten Stand (" + nacht(ausfall) + ") bis zum Ausfall am " + TAGE[ausfall];
    if (verfahren === "voll" || ausfall === 0) {
      return { sicherungen: ["Vollsicherung " + nacht(ausfall)], anzahl: 1, verlust: verlust };
    }
    if (verfahren === "differenziell") {
      return { sicherungen: ["Vollsicherung " + nacht(0), "Differenzielle Sicherung " + nacht(ausfall)], anzahl: 2, verlust: verlust };
    }
    var liste = ["Vollsicherung " + nacht(0)];
    for (var i = 1; i <= ausfall; i++) liste.push("Inkrementelle Sicherung " + nacht(i));
    return { sicherungen: liste, anzahl: liste.length, verlust: verlust };
  }

  /* 3. Schwellwerte. richtung "frei": niedriger Wert ist schlecht (freier Speicher). "last": hoher Wert ist schlecht.
   * Ein fehlender Messwert (null) ist kein 0 und kein Alarm, sondern ein eigener Hinweis.
   * Die Grenzen bleiben streng: "unter 10 %" heißt kleiner als 10, nicht kleiner oder gleich. */
  function stufe(wert, warnung, kritisch, richtung) {
    if (wert === null || wert === undefined) return { fehler: "Kein Messwert eingetragen. Ohne Messwert gibt es keine Stufe und keinen Alarm." };
    if (warnung === null || warnung === undefined || kritisch === null || kritisch === undefined) return { fehler: "Beide Grenzen eintragen." };
    if ([wert, warnung, kritisch].some(function (x) { return typeof x !== "number" || !isFinite(x) || x < 0 || x > 100; })) return { fehler: "Werte von 0 bis 100 eingeben." };
    if (richtung === "frei") {
      if (kritisch <= 0) return { fehler: "0 % ist keine brauchbare kritische Grenze für freien Speicher: Weniger als 0 % frei ist unmöglich, und bei 0 % ist das Laufwerk bereits voll." };
      if (kritisch >= warnung) return { fehler: "Bei freiem Speicher muss die kritische Grenze kleiner als die Warngrenze sein." };
      return { stufe: wert < kritisch ? "kritisch" : wert < warnung ? "warnung" : "ok" };
    }
    if (richtung === "last") {
      if (kritisch <= warnung) return { fehler: "Bei Last muss die kritische Grenze größer als die Warngrenze sein." };
      return { stufe: wert >= kritisch ? "kritisch" : wert >= warnung ? "warnung" : "ok" };
    }
    return { fehler: "Unbekannte Messart." };
  }
  /* Tage, bis ein sinkender Wert die Grenze unterschreitet. null, wenn der Wert nicht sinkt
   * oder die Grenze bei 0 % oder darunter liegt (unter 0 % frei kann ein Wert nie fallen). */
  function tageBis(wert, grenze, abnahmeProTag) {
    if (!(abnahmeProTag > 0)) return null;
    if (!(grenze > 0)) return null;
    if (wert < grenze) return 0;
    return Math.floor((wert - grenze) / abnahmeProTag) + 1;
  }
  /* Prognose mit Erklärung. Liefert { tage, unterNull } oder { hinweis }, wenn keine Prognose möglich ist.
   * unterNull: rechnerisch läge der Wert am Stichtag unter 0 %; das ist unmöglich, das Laufwerk wäre schon voll. */
  function prognose(wert, grenze, abnahmeProTag) {
    if (wert === null || grenze === null || abnahmeProTag === null) return { hinweis: "Keine Prognose: Messwert, Grenze oder Abnahme fehlt." };
    if (!(grenze > 0)) return { hinweis: "Keine Prognose: Eine Grenze bei 0 % kann freier Speicher nie unterschreiten." };
    var tage = tageBis(wert, grenze, abnahmeProTag);
    if (tage === null) return { hinweis: "Keine Prognose: Der Wert sinkt nicht." };
    return { tage: tage, unterNull: wert - tage * abnahmeProTag < 0 };
  }

  var STUFE_TEXT = Object.freeze({ ok: "Keine Meldung", warnung: "Warnung", kritisch: "Kritisch" });
  var api = { RECHTE: RECHTE, RECHT_TEXT: RECHT_TEXT, TAGE: TAGE, VERFAHREN: VERFAHREN, STUFE_TEXT: STUFE_TEXT,
    effektivesRecht: effektivesRecht, lokalesRecht: lokalesRecht, kette: kette, stufe: stufe, tageBis: tageBis, prognose: prognose };
  g.LF10B_WERKSTATT = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document) return;

  var d = g.document;
  function $(id) { return d.getElementById(id); }
  /* Leeres Feld bleibt null, statt über Number("") zu 0 zu werden. */
  function zahl(id) { var t = String($(id).value).trim(); return t === "" ? null : Number(t); }
  function rechte() {
    var fr = $("w-freigabe").value, ds = $("w-dateisystem").value, eff = effektivesRecht(fr, ds);
    $("w-rechte-ergebnis").textContent = "Über das Netz: " + RECHT_TEXT[eff] + ". Direkt am Server angemeldet: " + RECHT_TEXT[lokalesRecht(ds)] +
      ". Es gilt über das Netz die strengere Angabe, weil beide Ebenen geprüft werden.";
  }
  function sicherung() {
    var k = kette($("w-verfahren").value, Number($("w-ausfall").value)), liste = $("w-kette");
    liste.textContent = "";
    k.sicherungen.forEach(function (t) { var li = d.createElement("li"); li.textContent = t; liste.appendChild(li); });
    $("w-kette-hinweis").textContent = k.anzahl + (k.anzahl === 1 ? " Sicherung" : " Sicherungen") + " nötig, in dieser Reihenfolge. Nicht gesichert: " + k.verlust + ". Fehlt ein Glied der Kette, ist der Zielstand nicht mehr vollständig rekonstruierbar.";
  }
  function schwelle() {
    var wert = zahl("w-wert"), krit = zahl("w-krit");
    var r = stufe(wert, zahl("w-warn"), krit, $("w-art").value);
    if (r.fehler) { $("w-schwelle-ergebnis").textContent = r.fehler; return; }
    var text = "Stufe: " + STUFE_TEXT[r.stufe] + ".";
    if ($("w-art").value === "frei") {
      var p = prognose(wert, krit, zahl("w-abnahme"));
      if (p.hinweis) text += " " + p.hinweis;
      else if (p.tage === 0) text += " Die kritische Grenze ist bereits unterschritten.";
      else {
        text += " Bei gleicher Abnahme ist die kritische Grenze in " + p.tage + (p.tage === 1 ? " Tag" : " Tagen") + " unterschritten.";
        if (p.unterNull) text += " Rechnerisch läge der Wert dann unter 0 %. Das ist unmöglich: Das Laufwerk wäre spätestens an diesem Tag voll.";
      }
    }
    $("w-schwelle-ergebnis").textContent = text;
  }
  ["w-freigabe", "w-dateisystem"].forEach(function (id) { $(id).addEventListener("change", rechte); });
  ["w-verfahren", "w-ausfall"].forEach(function (id) { $(id).addEventListener("change", sicherung); });
  ["w-wert", "w-warn", "w-krit", "w-art", "w-abnahme"].forEach(function (id) { $(id).addEventListener("input", schwelle); $(id).addEventListener("change", schwelle); });
  rechte(); sicherung(); schwelle();
})(typeof window !== "undefined" ? window : globalThis);
