/* Schriftlicher Modellauftrag zur Anschlusszuordnung. Kein Simulator, kein echter Patch, keine echten Geräte.
 * Ergänzt das Netz- und Dienstlabor (lf9-praxis.js), ohne dessen Logik zu ändern. Nur fiktive Modelldaten. */
(function (g) {
  "use strict";
  var KEY = "it-ausbildung.lf9-anschluss.v1";
  /* Gleiche Voreinstellung wie im Labor: Gästenetz 192.0.2.0/24, Kassennetz 198.51.100.0/24, Gateway immer .1. */
  var GAST = "192.0.2", KASSE = "198.51.100";
  var BELEGUNG = [
    { port: "P1", dose: "Theke, Dose T-1", segment: "kasse", segmentName: "Kassennetz " + KASSE + ".0/24", gateway: KASSE + ".1" },
    { port: "P2", dose: "Besprechungsraum, Dose B-1", segment: "gast", segmentName: "Gästenetz " + GAST + ".0/24", gateway: GAST + ".1" },
    { port: "P3", dose: "Lager, Dose L-1", segment: "reserve", segmentName: "nicht belegt (Reserve)", gateway: "" }
  ];
  var GATEWAYS = [GAST + ".1", GAST + ".20", KASSE + ".1"];
  var SOLL = { port: "P2", gateway: GAST + ".1" };
  /* Vorgefundene Modellnotiz mit Fehlzuordnung: Zugangspunkt am Kassenport. */
  var FEHLERBILD = { port: "P1", gateway: KASSE + ".1" };
  var MIN_BEGRUENDUNG = 40;

  var FEHLERFRAGE = { correct: "kasse", options: [
    { id: "kasse", label: "Der Zugangspunkt hängt am Port des Kassennetzes; Gäste kämen in das Segment der Kasse.", feedback: "Richtig. P1 gehört zum Kassennetz. Eine Sperrregel Gast → Kasse hätte dann nichts zu trennen, weil Gäste schon im Kassensegment wären." },
    { id: "regel", label: "Die Zuordnung ist zulässig, weil die Sperrregel im Labor den Weg zur Kasse ohnehin sperrt.", feedback: "Die Sperrregel trennt zwei Segmente. Hängt der Zugangspunkt im Kassensegment, liegt gar kein Weg über die Grenze vor, den sie sperren könnte." },
    { id: "name", label: "Nur der Funknetzname des Zugangspunkts ist falsch beschriftet.", feedback: "Der Name ändert nicht, an welchem Port und in welchem Segment der Zugangspunkt hängt. Entscheidend ist die Anschlussbelegung." }
  ] };
  var GRUNDFRAGE = { correct: "voraussetzung", options: [
    { id: "voraussetzung", label: "Dienst- und Sperrtests beschreiben das Gästesegment. Sie gelten für die Gäste erst, wenn der Zugangspunkt nachweislich an P2 mit Gateway " + GAST + ".1 hängt.", feedback: "Richtig. Die Modelltests prüfen Pool, Gateway und Sperrregel des Gästenetzes. Ohne richtige Zuordnung prüfen sie ein Segment, in dem die Gäste gar nicht ankommen." },
    { id: "lease", label: "Eine vergebene Lease beweist bereits, dass der Zugangspunkt am richtigen Port hängt.", feedback: "Eine Lease zeigt nur, dass irgendein DHCP-Dienst geantwortet hat. Am Kassenport könnte das eine Adresse aus dem Kassennetz sein." },
    { id: "unabhaengig", label: "Die Tests gelten unabhängig vom Anschluss, weil das Modell nur Präfixe und Regeln prüft.", feedback: "Gerade weil das Modell nur Präfixe und Regeln prüft, setzt es die richtige Anschlusszuordnung voraus. Diese Voraussetzung musst du selbst belegen." }
  ] };

  function eintrag(port) { return BELEGUNG.find(function (b) { return b.port === port; }) || null; }
  function frage(f, id) {
    var o = f.options.find(function (x) { return x.id === id; });
    return { status: !o ? "empty" : o.id === f.correct ? "correct" : "wrong", feedback: o ? o.feedback : "Noch nicht beantwortet." };
  }
  /* Nur Gastsegment (P2) plus Gateway .1 im Gästenetz gilt als richtig. Jede Abweichung liefert einen benannten Befund. */
  function pruefen(z) {
    z = z || {};
    var fehler = [], b = eintrag(z.port);
    if (!z.port) fehler.push({ code: "kein-port", text: "Kein Anschluss gewählt." });
    else if (!b) fehler.push({ code: "port-unbekannt", text: "Port " + z.port + " steht nicht in der Anschlussbelegung." });
    else if (b.segment === "kasse") fehler.push({ code: "kassennetz", text: "Fehlzuordnung: " + b.port + " (" + b.dose + ") gehört zum Kassennetz. Der Zugangspunkt würde Gäste in das Segment der Kasse bringen." });
    else if (b.segment === "reserve") fehler.push({ code: "reserve", text: "Fehlzuordnung: " + b.port + " ist nicht belegt; dort endet kein Gastsegment." });
    if (!z.gateway) fehler.push({ code: "kein-gateway", text: "Kein Gateway gewählt." });
    else if (z.gateway === KASSE + ".1") fehler.push({ code: "gateway-kasse", text: "Falsches Gateway: " + z.gateway + " ist das Gateway des Kassennetzes, nicht des Gästenetzes." });
    else if (z.gateway !== GAST + ".1" && z.gateway.indexOf(GAST + ".") === 0) fehler.push({ code: "gateway-falsch", text: "Falsches Gateway: " + z.gateway + " ist eine Adresse aus dem Vergabepool; im Modell ist das Gateway immer die .1 im Gästenetz." });
    else if (z.gateway !== GAST + ".1") fehler.push({ code: "gateway-unbekannt", text: "Gateway " + z.gateway + " gehört zu keinem Segment der Belegung." });
    var richtig = fehler.length === 0 && z.port === SOLL.port && z.gateway === SOLL.gateway;
    return { richtig: richtig, fehler: fehler,
      text: richtig ? "Zuordnung richtig: Zugangspunkt an " + SOLL.port + " (Besprechungsraum, Dose B-1), Gästenetz " + GAST + ".0/24, Gateway " + SOLL.gateway + ". Erst jetzt gelten die Dienst- und Sperrtests des Labors für die Gäste."
        : "Zuordnung nicht richtig. " + fehler.map(function (f) { return f.text; }).join(" ") };
  }
  /* Dienst- und Sperrtests des Labors gelten nur bei richtiger Zuordnung. */
  function testsGelten(z) { return pruefen(z).richtig; }
  function normalize(raw) {
    var s = { fehler: "", port: "", gateway: "", grund: "", begruendung: "" };
    if (!raw || typeof raw !== "object") return s;
    if (FEHLERFRAGE.options.some(function (o) { return o.id === raw.fehler; })) s.fehler = raw.fehler;
    if (eintrag(raw.port)) s.port = raw.port;
    if (GATEWAYS.indexOf(raw.gateway) !== -1) s.gateway = raw.gateway;
    if (GRUNDFRAGE.options.some(function (o) { return o.id === raw.grund; })) s.grund = raw.grund;
    if (typeof raw.begruendung === "string") s.begruendung = raw.begruendung.slice(0, 3000);
    return s;
  }
  function auswerten(s) {
    s = normalize(s);
    var erkannt = frage(FEHLERFRAGE, s.fehler), zuordnung = pruefen({ port: s.port, gateway: s.gateway });
    /* Die Begründung zählt erst nach richtiger Zuordnung. */
    var grund = zuordnung.richtig ? frage(GRUNDFRAGE, s.grund) : { status: "gesperrt", feedback: "Erst die Zuordnung korrigieren, dann begründen." };
    var textOk = s.begruendung.trim().length >= MIN_BEGRUENDUNG;
    return { erkannt: erkannt, zuordnung: zuordnung, grund: grund, textOk: textOk,
      abgeschlossen: erkannt.status === "correct" && zuordnung.richtig && grund.status === "correct" && textOk };
  }
  var api = { KEY: KEY, GAST: GAST, KASSE: KASSE, BELEGUNG: BELEGUNG, GATEWAYS: GATEWAYS, SOLL: SOLL, FEHLERBILD: FEHLERBILD,
    FEHLERFRAGE: FEHLERFRAGE, GRUNDFRAGE: GRUNDFRAGE, MIN_BEGRUENDUNG: MIN_BEGRUENDUNG, pruefen: pruefen, testsGelten: testsGelten, normalize: normalize, auswerten: auswerten };
  g.LF9_ANSCHLUSS = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document || !g.document.getElementById("lf9-anschluss")) return;

  var d = g.document, $ = function (id) { return d.getElementById(id); }, s = normalize();
  try { s = normalize(JSON.parse(g.localStorage.getItem(KEY) || "null")); } catch (_) { /* Stand nicht lesbar: leer beginnen. */ }
  function save() {
    try { g.localStorage.setItem(KEY, JSON.stringify(s)); }
    catch (_) { $("anschluss-status").textContent = "Speicherung nicht möglich. Zuordnung und Begründung selbst notieren."; }
  }
  function radios(host, name, f) {
    f.options.forEach(function (o) {
      var label = d.createElement("label"); label.className = "opt";
      var input = d.createElement("input"); input.type = "radio"; input.name = name; input.value = o.id; input.checked = s[name === "anschluss-fehler" ? "fehler" : "grund"] === o.id;
      input.addEventListener("change", function () { s[name === "anschluss-fehler" ? "fehler" : "grund"] = o.id; $("anschluss-ergebnis").hidden = true; save(); });
      label.appendChild(input); label.appendChild(d.createTextNode(" " + o.label)); host.appendChild(label);
    });
  }
  radios($("anschluss-fehleroptionen"), "anschluss-fehler", FEHLERFRAGE);
  radios($("anschluss-grundoptionen"), "anschluss-grund", GRUNDFRAGE);
  $("anschluss-port").value = s.port; $("anschluss-gateway").value = s.gateway; $("anschluss-begruendung").value = s.begruendung;
  function zeigeBegruendung(frei) { $("anschluss-schritt3").hidden = !frei; }
  zeigeBegruendung(pruefen(s).richtig);
  ["anschluss-port", "anschluss-gateway"].forEach(function (id) {
    $(id).addEventListener("change", function () {
      s.port = $("anschluss-port").value; s.gateway = $("anschluss-gateway").value; save();
      zeigeBegruendung(false); $("anschluss-ergebnis").hidden = true;
      $("anschluss-status").textContent = "Zuordnung geändert. Erneut prüfen; die Begründung bleibt bis zur richtigen Zuordnung gesperrt.";
    });
  });
  /* Geänderte Begründung macht eine angezeigte Auswertung ungültig, analog zu einer geänderten Auswahl. */
  $("anschluss-begruendung").addEventListener("input", function () { s.begruendung = $("anschluss-begruendung").value.slice(0, 3000); $("anschluss-ergebnis").hidden = true; save(); });
  $("anschluss-pruefen").addEventListener("click", function () {
    s.port = $("anschluss-port").value; s.gateway = $("anschluss-gateway").value; save();
    var r = pruefen(s), e = frage(FEHLERFRAGE, s.fehler);
    $("anschluss-status").textContent = (e.status === "correct" ? "Fehlerbild erkannt. " : e.status === "wrong" ? "Fehlerbild noch nicht richtig erkannt: " + e.feedback + " " : "Fehlerbild noch nicht beurteilt. ") + r.text;
    zeigeBegruendung(r.richtig);
  });
  $("anschluss-begruenden").addEventListener("click", function () {
    var a = auswerten(s), box = $("anschluss-ergebnis"); box.textContent = "";
    [a.erkannt.status === "correct" ? "✓ Fehlerbild erkannt." : "✗ Fehlerbild: " + a.erkannt.feedback,
     a.zuordnung.richtig ? "✓ " + a.zuordnung.text : "✗ " + a.zuordnung.text,
     (a.grund.status === "correct" ? "✓ " : "✗ ") + a.grund.feedback,
     a.textOk ? "✓ Eigene Begründung notiert. Die fachliche Bewertung übernimmt eine Ausbildungsperson." : "✗ Eigene Begründung fehlt oder ist kürzer als " + MIN_BEGRUENDUNG + " Zeichen.",
     a.abgeschlossen ? "Modellauftrag vollständig bearbeitet. Keine reale Abnahme." : "Modellauftrag noch nicht vollständig."
    ].forEach(function (zeile) { var p = d.createElement("p"); p.textContent = zeile; box.appendChild(p); });
    box.hidden = false;
  });
  $("anschluss-reset").addEventListener("click", function () {
    s = normalize(); save();
    d.querySelectorAll('#lf9-anschluss input[type="radio"]').forEach(function (i) { i.checked = false; });
    $("anschluss-port").value = ""; $("anschluss-gateway").value = ""; $("anschluss-begruendung").value = "";
    zeigeBegruendung(false); $("anschluss-ergebnis").hidden = true; $("anschluss-status").textContent = "Modellauftrag zurückgesetzt.";
  });
})(typeof window !== "undefined" ? window : globalThis);
