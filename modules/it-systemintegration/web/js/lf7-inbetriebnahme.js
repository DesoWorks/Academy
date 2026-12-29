/* LF7-Werkstatt „Erweiterung in Betrieb nehmen“ (Lernmodell, keine echte Anlage).
   Der Prüfling ordnet Komponenten selbst zu, richtet die Schnittstelle ein und nimmt seine eigene Konfiguration in Betrieb.
   Eigene Fassung und eigener Speicherschlüssel. Zählt weder zum Lektionsfortschritt noch zur Lernzielkontrolle. */
(function (g) {
  "use strict";
  var FASSUNG = 1;
  var KEY = "it-ausbildung.lf7-inbetriebnahme-werkstatt.v1";

  var KOMPONENTEN = [
    { id: "f2", name: "F2 Feuchtesensor", unterlage: "Digitale Schnittstelle I²C. Versorgung 3,3 V, nicht 5-V-fest. Adresse 0x40 oder 0x41, je nach Lötbrücke ADR auf der Platine." },
    { id: "b2", name: "B2 Bewegungsmelder", unterlage: "Digitaler Ausgang. Liegt aus einem anderen Auftrag in der Materialkiste." },
    { id: "s2", name: "S2 Mikrocontroller", unterlage: "I²C an GPIO 2 (SDA) und GPIO 3 (SCL). Freie digitale Ausgänge: GPIO 17 und GPIO 27. Versorgt Sensoren mit 3,3 V oder 5 V." },
    { id: "l2", name: "L2 Hinweisleuchte", unterlage: "Schaltbar über einen digitalen Ausgang mit 3,3-V-Pegel." },
    { id: "p2", name: "P2 Übersichtsseite", unterlage: "Empfängt Station, Messwert, Einheit und Zeitpunkt und stellt sie dar." }
  ];
  var ROLLEN = { sensor: "Sensor: erfasst eine physikalische Größe", steuerung: "Steuerung: wertet aus und entscheidet", aktor: "Aktor: setzt eine Wirkung um", anzeige: "Anzeige: stellt Daten dar", ungenutzt: "Nicht Teil dieses Auftrags" };
  var ZIELROLLE = { f2: "sensor", b2: "ungenutzt", s2: "steuerung", l2: "aktor", p2: "anzeige" };
  /* Ergebnis des Modell-Busscans, nachdem F2 am I²C-Bus von S2 hängt. */
  var BUSSCAN = ["0x41"];
  var AUFTRAG = { grenze: 60, takt: 60 };
  var REIHE = [
    { zeit: "08:00", feuchte: 55, alter: 0 },
    { zeit: "08:01", feuchte: 60, alter: 0 },
    { zeit: "08:02", feuchte: 61, alter: 0 },
    { zeit: "08:03", feuchte: null, alter: null },
    { zeit: "08:04", feuchte: 64, alter: 90 }
  ];
  var ZUSTAND = { aus: "Leuchte aus", an: "Leuchte an", stoerung: "Störung, Leuchte aus" };

  function leer() {
    return { rollen: { f2: "", b2: "", s2: "", l2: "", p2: "" }, bus: "", adresse: "", versorgung: "", anschlussPin: "", steuerPin: "", operator: "", grenze: "", takt: "" };
  }
  function auswahl(wert, erlaubt) { return erlaubt.indexOf(wert) !== -1 ? wert : ""; }
  function normalisieren(roh) {
    var k = leer();
    if (!roh || typeof roh !== "object") return k;
    var rollen = roh.rollen && typeof roh.rollen === "object" ? roh.rollen : {};
    Object.keys(k.rollen).forEach(function (id) { k.rollen[id] = auswahl(rollen[id], Object.keys(ROLLEN)); });
    k.bus = auswahl(roh.bus, ["i2c", "uart", "analog"]);
    k.adresse = typeof roh.adresse === "string" ? roh.adresse.slice(0, 12) : "";
    k.versorgung = auswahl(roh.versorgung, ["3.3", "5"]);
    k.anschlussPin = auswahl(roh.anschlussPin, ["17", "27"]);
    k.steuerPin = auswahl(roh.steuerPin, ["17", "27"]);
    k.operator = auswahl(roh.operator, [">", ">="]);
    k.grenze = typeof roh.grenze === "string" ? roh.grenze : "";
    k.takt = typeof roh.takt === "string" ? roh.takt : "";
    return k;
  }
  function zahl(text) {
    var t = String(text).trim().replace(",", ".");
    return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
  }
  function adresseNormal(text) {
    var t = String(text).trim().toLowerCase();
    return /^0x[0-9a-f]{2}$/.test(t) ? t : "";
  }

  /* Prüfung vor dem Zuschalten: Fehlende Angaben, falsche Funktionskette oder unpassende Versorgung stoppen die Inbetriebnahme. */
  function vorpruefung(k) {
    var befunde = [];
    KOMPONENTEN.forEach(function (c) {
      if (!k.rollen[c.id]) befunde.push(c.name + ": Rolle fehlt.");
      else if (k.rollen[c.id] !== ZIELROLLE[c.id]) befunde.push(c.name + ": Die Rolle passt nicht zu Unterlage und Auftrag. Prüfe, was die Komponente in dieser Erweiterung tun soll.");
    });
    if (!k.bus) befunde.push("F2: Schnittstelle fehlt.");
    if (!k.adresse.trim()) befunde.push("F2: Adresse fehlt.");
    else if (!adresseNormal(k.adresse)) befunde.push("F2: Die Adresse muss als Hexadezimalwert in der Form 0x.. eingetragen sein.");
    if (!k.versorgung) befunde.push("F2: Versorgungsspannung fehlt.");
    else if (k.versorgung === "5") befunde.push("Stopp vor dem Zuschalten: F2 ist laut Unterlage nicht 5-V-fest. Mit dieser Versorgung wird nicht in Betrieb genommen.");
    if (!k.anschlussPin) befunde.push("L2: Anschluss am Ausgang fehlt.");
    if (!k.steuerPin) befunde.push("S2: Ausgang für die Regel fehlt.");
    if (!k.operator) befunde.push("S2: Vergleich in der Regel fehlt.");
    if (!Number.isFinite(zahl(k.grenze))) befunde.push("S2: Schwelle in Prozent fehlt oder ist keine Zahl.");
    if (!Number.isFinite(zahl(k.takt)) || zahl(k.takt) <= 0) befunde.push("S2: Sendetakt in Sekunden fehlt oder ist keine positive Zahl.");
    return befunde;
  }
  function sensorErreichbar(k) { return k.bus === "i2c" && BUSSCAN.indexOf(adresseNormal(k.adresse)) !== -1; }

  /* Sollzustand laut Kundenauftrag. */
  function soll(fall) {
    if (fall.feuchte === null || !(fall.alter < AUFTRAG.takt)) return "stoerung";
    return fall.feuchte > AUFTRAG.grenze ? "an" : "aus";
  }
  /* Istzustand ergibt sich ausschließlich aus der Konfiguration des Prüflings. */
  function ist(k, fall) {
    var takt = zahl(k.takt), grenze = zahl(k.grenze);
    if (!sensorErreichbar(k) || fall.feuchte === null || !(fall.alter < takt)) return "stoerung";
    var schalten = k.operator === ">=" ? fall.feuchte >= grenze : fall.feuchte > grenze;
    if (!schalten) return "aus";
    return k.anschlussPin === k.steuerPin ? "an" : "aus";
  }
  /* Beobachtungen, die das Modell während der Inbetriebnahme meldet. Sie nennen Symptome, keine Lösung. */
  function beobachtungen(k) {
    var liste = [];
    if (k.bus !== "i2c") liste.push("S2 meldet: Auf der gewählten Schnittstelle antwortet kein Feuchtesensor.");
    else if (!sensorErreichbar(k)) liste.push("S2 meldet: Keine Antwort unter " + adresseNormal(k.adresse) + ". Busscan nach dem Anschluss: " + BUSSCAN.join(", ") + ".");
    var schaltetIrgendwann = REIHE.some(function (fall) { return sensorErreichbar(k) && fall.feuchte !== null && fall.alter < zahl(k.takt) && (k.operator === ">=" ? fall.feuchte >= zahl(k.grenze) : fall.feuchte > zahl(k.grenze)); });
    if (schaltetIrgendwann && k.anschlussPin !== k.steuerPin) liste.push("S2 meldet: Ausgang GPIO " + k.steuerPin + " eingeschaltet. L2 hängt an GPIO " + k.anschlussPin + " und bleibt dunkel.");
    return liste;
  }
  /* Die fünf Stichproben allein belegen weder den Sendetakt noch die genaue Schaltgrenze. */
  function auftragsvergleich(k) {
    var fehler = [];
    var takt = k.takt.trim().replace(".", ","), grenze = k.grenze.trim().replace(".", ",");
    if (zahl(takt) !== AUFTRAG.takt) fehler.push("Abweichung: Sendetakt " + takt + " s statt " + AUFTRAG.takt + " s.");
    if (k.operator !== ">" || zahl(grenze) !== AUFTRAG.grenze) {
      fehler.push("Abweichung: Schaltregel " + k.operator + " " + grenze + " % statt > " + AUFTRAG.grenze + " %.");
    }
    return fehler;
  }
  function inbetriebnehmen(k) {
    k = normalisieren(k);
    var befunde = vorpruefung(k);
    if (befunde.length) return { gestoppt: true, befunde: befunde };
    var zeilen = REIHE.map(function (fall) {
      var s = soll(fall), i = ist(k, fall);
      return { fall: fall, soll: s, ist: i, passt: s === i };
    });
    var zeilenfehler = zeilen.filter(function (z) { return !z.passt; }).length;
    var auftragsfehler = auftragsvergleich(k);
    return { gestoppt: false, befunde: [], zeilen: zeilen, zeilenfehler: zeilenfehler, auftragsfehler: auftragsfehler,
      abweichungen: zeilenfehler + auftragsfehler.length, beobachtungen: beobachtungen(k) };
  }
  function urteilPasst(lauf, urteil) {
    if (!lauf || lauf.gestoppt) return false;
    return urteil === (lauf.abweichungen === 0 ? "bestanden" : "nicht-bestanden");
  }

  var api = { FASSUNG: FASSUNG, KEY: KEY, KOMPONENTEN: KOMPONENTEN, ROLLEN: ROLLEN, BUSSCAN: BUSSCAN, AUFTRAG: AUFTRAG, REIHE: REIHE,
    leer: leer, normalisieren: normalisieren, vorpruefung: vorpruefung, soll: soll, ist: ist, inbetriebnehmen: inbetriebnehmen, urteilPasst: urteilPasst };
  g.LF7_INBETRIEBNAHME = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document || !g.document.getElementById("ib-form")) return;

  var d = g.document;
  function $(id) { return d.getElementById(id); }
  function text(tag, wert, eltern) { var e = d.createElement(tag); e.textContent = wert; eltern.appendChild(e); return e; }
  var form = $("ib-form");
  var felder = ["bus", "adresse", "versorgung", "anschlussPin", "steuerPin", "operator", "grenze", "takt"];
  var rollenWahl = {};

  KOMPONENTEN.forEach(function (c) {
    var li = text("li", "", $("ib-komponenten"));
    text("strong", c.name, li);
    text("p", "Unterlage: " + c.unterlage, li);
    var label = text("label", "Rolle in der Erweiterung", li);
    var wahl = d.createElement("select");
    wahl.id = "ib-rolle-" + c.id;
    wahl.add(new Option("Bitte wählen", ""));
    Object.keys(ROLLEN).forEach(function (r) { wahl.add(new Option(ROLLEN[r], r)); });
    label.appendChild(wahl);
    rollenWahl[c.id] = wahl;
  });

  function lesen() {
    var k = leer();
    Object.keys(rollenWahl).forEach(function (id) { k.rollen[id] = rollenWahl[id].value; });
    felder.forEach(function (f) { k[f] = $("ib-" + f).value; });
    return normalisieren(k);
  }
  function schreiben(k) {
    Object.keys(rollenWahl).forEach(function (id) { rollenWahl[id].value = k.rollen[id]; });
    felder.forEach(function (f) { $("ib-" + f).value = k[f]; });
  }
  function speichern(extra) {
    var stand = { fassung: FASSUNG, konfiguration: lesen(), urteil: $("ib-urteil").value, notiz: $("ib-notiz").value };
    if (extra) Object.keys(extra).forEach(function (k) { stand[k] = extra[k]; });
    try { g.localStorage.setItem(KEY, JSON.stringify(stand)); $("ib-speicher").textContent = ""; }
    catch (e) { $("ib-speicher").textContent = "Die Werkstatt kann nicht gespeichert werden. Sie bleibt für diesen Besuch bedienbar."; }
  }
  var lauf = null;
  function laufVerbergen() {
    lauf = null;
    $("ib-ergebnis").hidden = true;
    $("ib-abnahme").hidden = true;
    $("ib-rueckmeldung").textContent = "";
  }
  function zeigen(ergebnis) {
    var box = $("ib-ergebnis");
    box.textContent = "";
    box.hidden = false;
    if (ergebnis.gestoppt) {
      text("h4", "Inbetriebnahme gestoppt", box);
      var ul = text("ul", "", box);
      ergebnis.befunde.forEach(function (b) { text("li", b, ul); });
      $("ib-abnahme").hidden = true;
      return;
    }
    text("h4", "Lauf mit deiner Konfiguration", box);
    ergebnis.auftragsfehler.forEach(function (hinweis) { text("p", hinweis, box); });
    var tabelle = text("table", "", box);
    text("caption", "Fünf Prüfpunkte aus dem Auftrag", tabelle);
    var kopf = text("tr", "", text("thead", "", tabelle));
    ["Zeit", "Eingabe", "Soll laut Auftrag", "Ist im Modell", "Vergleich"].forEach(function (t) { text("th", t, kopf).scope = "col"; });
    var rumpf = text("tbody", "", tabelle);
    ergebnis.zeilen.forEach(function (z) {
      var tr = text("tr", "", rumpf);
      text("td", z.fall.zeit, tr);
      text("td", z.fall.feuchte === null ? "Wert fehlt" : z.fall.feuchte + " % rel. Feuchte, " + z.fall.alter + " s alt", tr);
      text("td", ZUSTAND[z.soll], tr);
      text("td", ZUSTAND[z.ist], tr);
      text("td", z.passt ? "passt" : "Abweichung", tr);
    });
    if (ergebnis.beobachtungen.length) {
      text("p", "Meldungen aus dem Modell:", box);
      var meldungen = text("ul", "", box);
      ergebnis.beobachtungen.forEach(function (b) { text("li", b, meldungen); });
    }
    $("ib-abnahme").hidden = false;
  }

  $("ib-starten").addEventListener("click", function () {
    var ergebnis = inbetriebnehmen(lesen());
    lauf = ergebnis;
    zeigen(ergebnis);
    speichern({ lauf: true });
    $("ib-ergebnis").focus();
  });
  form.addEventListener("change", function (event) {
    if (event.target && (event.target.id === "ib-urteil" || event.target.id === "ib-notiz")) { speichern(); return; }
    laufVerbergen();
    speichern({ lauf: false });
  });
  form.addEventListener("input", function (event) {
    if (event.target && event.target.id === "ib-notiz") { speichern(lauf ? { lauf: true } : null); return; }
    if (event.target && event.target.tagName === "INPUT") { laufVerbergen(); speichern({ lauf: false }); }
  });
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var meldung = $("ib-rueckmeldung");
    if (!lauf || lauf.gestoppt) { meldung.textContent = "Nimm deine Konfiguration zuerst in Betrieb."; return; }
    var urteil = $("ib-urteil").value;
    if (!urteil) { meldung.textContent = "Wähle ein Abnahmeurteil."; $("ib-urteil").focus(); return; }
    if (!$("ib-notiz").value.trim()) { meldung.textContent = "Halte Abweichung oder Beleg und den nächsten Schritt in der Notiz fest."; $("ib-notiz").focus(); return; }
    var details = lauf.auftragsfehler.join(" ");
    if (!urteilPasst(lauf, urteil)) {
      var vergleich = lauf.zeilenfehler + " von " + lauf.zeilen.length + " Prüfpunkten mit Abweichung. ";
      meldung.textContent = "Dein Urteil passt nicht zu deinem eigenen Lauf: " + (lauf.zeilenfehler ? vergleich : "") +
        (details || "Vergleiche Soll und Ist erneut.");
    } else if (lauf.abweichungen === 0) {
      meldung.textContent = "Abnahme im Lernmodell bestanden. Deine Konfiguration erfüllt alle fünf Prüfpunkte des Auftrags. Das ist ein Modellergebnis, keine Freigabe einer echten Anlage.";
    } else {
      meldung.textContent = "Richtig festgehalten: nicht bestanden. " + (details ? details + " " : "") + "Ändere deine Konfiguration gezielt und nimm sie erneut in Betrieb. Erst ein neuer Lauf belegt die Korrektur.";
    }
    speichern({ lauf: true });
  });
  $("ib-neu").addEventListener("click", function () {
    schreiben(leer());
    $("ib-urteil").value = "";
    $("ib-notiz").value = "";
    laufVerbergen();
    try { g.localStorage.removeItem(KEY); } catch (e) { /* nichts gespeichert */ }
    $("ib-rueckmeldung").textContent = "Werkstatt geleert. Lektion und Lernzielkontrolle bleiben unverändert.";
    rollenWahl.f2.focus();
  });

  try {
    var gespeichert = JSON.parse(g.localStorage.getItem(KEY) || "null");
    if (gespeichert && gespeichert.fassung === FASSUNG) {
      schreiben(normalisieren(gespeichert.konfiguration));
      $("ib-urteil").value = auswahl(gespeichert.urteil, ["bestanden", "nicht-bestanden"]);
      $("ib-notiz").value = typeof gespeichert.notiz === "string" ? gespeichert.notiz : "";
      if (gespeichert.lauf === true) { lauf = inbetriebnehmen(lesen()); zeigen(lauf); }
    }
  } catch (e) { $("ib-speicher").textContent = "Der gespeicherte Stand der Werkstatt ließ sich nicht lesen. Sie beginnt leer."; }
})(typeof window !== "undefined" ? window : globalThis);
