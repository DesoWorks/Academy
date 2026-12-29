/* Lernfeld 5: Eine lokale Abfrage gegen feste, fiktive Übungszeilen auswerten.
 * Läuft vollständig im Browser bzw. in Node. Kein Datenbankserver, keine Zugangsdaten.
 * Die SQL-ähnliche Zeile ist nur eine Leseschreibweise und wird nicht an einen Server gesendet. */
(function (g) {
  "use strict";
  var ID = "lf5-abfrage";
  var KEY = "it-ausbildung.lf5-abfrage.v1";
  var STEPS = ["start", "case", "exercise", "finish"];

  var ZEILEN = Object.freeze([
    { id: 1, geraet: "PC-Empfang", abteilung: "Verwaltung", ram: 8, baujahr: 2019, status: "aktiv" },
    { id: 2, geraet: "PC-Lager-01", abteilung: "Lager", ram: 4, baujahr: 2016, status: "defekt" },
    { id: 3, geraet: "NB-Leitung", abteilung: "Verwaltung", ram: 16, baujahr: 2022, status: "aktiv" },
    { id: 4, geraet: "PC-Lager-02", abteilung: "Lager", ram: 8, baujahr: 2020, status: "aktiv" },
    { id: 5, geraet: "NB-Technik", abteilung: "Technik", ram: 32, baujahr: 2023, status: "aktiv" },
    { id: 6, geraet: "PC-Technik-01", abteilung: "Technik", ram: 16, baujahr: 2018, status: "wartung" },
    { id: 7, geraet: "PC-Buero-03", abteilung: "Verwaltung", ram: 4, baujahr: 2015, status: "defekt" },
    { id: 8, geraet: "NB-Azubi", abteilung: "Technik", ram: 8, baujahr: 2021, status: "aktiv" }
  ].map(Object.freeze));

  var FELDER = ["id", "geraet", "abteilung", "ram", "baujahr", "status"];
  var ZAHLFELDER = { id: true, ram: true, baujahr: true };
  var OPERATOREN = ["=", "!=", ">", ">=", "<", "<="];

  function vergleiche(wert, op, ziel) {
    switch (op) {
      case "=": return wert === ziel;
      case "!=": return wert !== ziel;
      case ">": return wert > ziel;
      case ">=": return wert >= ziel;
      case "<": return wert < ziel;
      case "<=": return wert <= ziel;
      default: throw new Error("Unbekannter Operator: " + op);
    }
  }

  function normalisiere(b) {
    if (!b || FELDER.indexOf(b.feld) < 0) throw new Error("Unbekanntes Feld: " + (b && b.feld));
    if (OPERATOREN.indexOf(b.op) < 0) throw new Error("Unbekannter Vergleich: " + b.op);
    var wert = b.wert;
    if (ZAHLFELDER[b.feld]) {
      if (String(wert).trim() === "") throw new Error("Das Feld " + b.feld + " erwartet eine ganze Zahl.");
      wert = Number(wert);
      if (!Number.isSafeInteger(wert)) throw new Error("Das Feld " + b.feld + " erwartet eine ganze Zahl.");
    } else {
      if (b.op !== "=" && b.op !== "!=") throw new Error("Bei Text sind nur = und != erlaubt.");
      wert = String(wert).trim();
    }
    return { feld: b.feld, op: b.op, wert: wert };
  }

  /* abfrage({ bedingungen: [{feld, op, wert}], sortierung: {feld, absteigend}, spalten: [...] }, zeilen?)
   * Alle Bedingungen werden mit UND verknüpft. Die Übungszeilen bleiben unverändert. */
  function abfrage(auftrag, zeilen) {
    var daten = zeilen || ZEILEN;
    auftrag = auftrag || {};
    var bedingungen = (auftrag.bedingungen || []).map(normalisiere);
    var spalten = auftrag.spalten && auftrag.spalten.length ? auftrag.spalten : FELDER;
    spalten.forEach(function (s) { if (FELDER.indexOf(s) < 0) throw new Error("Unbekannte Spalte: " + s); });
    var treffer = daten.filter(function (z) {
      return bedingungen.every(function (b) { return vergleiche(z[b.feld], b.op, b.wert); });
    });
    if (auftrag.sortierung && auftrag.sortierung.feld) {
      var f = auftrag.sortierung.feld, richtung = auftrag.sortierung.absteigend ? -1 : 1;
      if (FELDER.indexOf(f) < 0) throw new Error("Unbekanntes Sortierfeld: " + f);
      treffer = treffer.slice().sort(function (a, b) {
        if (a[f] < b[f]) return -richtung;
        if (a[f] > b[f]) return richtung;
        return a.id - b.id;
      });
    }
    return treffer.map(function (z) {
      var aus = {};
      spalten.forEach(function (s) { aus[s] = z[s]; });
      return aus;
    });
  }

  /* SQL-ähnliche Leseschreibweise. Wird nur angezeigt, nie ausgeführt. */
  function alsText(auftrag) {
    auftrag = auftrag || {};
    var text = "SELECT " + (auftrag.spalten && auftrag.spalten.length ? auftrag.spalten.join(", ") : "*") + " FROM geraete";
    var bed = (auftrag.bedingungen || []).map(function (b) {
      return b.feld + " " + b.op + " " + (ZAHLFELDER[b.feld] ? String(Number(b.wert)) : "'" + String(b.wert).trim() + "'");
    });
    if (bed.length) text += " WHERE " + bed.join(" AND ");
    if (auftrag.sortierung && auftrag.sortierung.feld) text += " ORDER BY " + auftrag.sortierung.feld + (auftrag.sortierung.absteigend ? " DESC" : " ASC");
    return text + ";";
  }

  var AUFGABEN = Object.freeze([
    { id: "a1", frage: "Welche Geräte im Lager sind als defekt markiert?",
      loesung: { bedingungen: [{ feld: "abteilung", op: "=", wert: "Lager" }, { feld: "status", op: "=", wert: "defekt" }] } },
    { id: "a2", frage: "Welche aktiven Geräte haben mindestens 16 GB Arbeitsspeicher?",
      loesung: { bedingungen: [{ feld: "status", op: "=", wert: "aktiv" }, { feld: "ram", op: ">=", wert: 16 }] } },
    { id: "a3", frage: "Welche Geräte wurden vor 2018 gebaut?",
      loesung: { bedingungen: [{ feld: "baujahr", op: "<", wert: 2018 }] } }
  ]);

  function idListe(zeilen) { return zeilen.map(function (z) { return z.id; }).sort(function (a, b) { return a - b; }).join(","); }

  /* Vergleicht die Treffermenge einer Abfrage mit der Treffermenge der Musterlösung. */
  function pruefeAufgabe(aufgabeId, auftrag) {
    var aufgabe = AUFGABEN.find(function (a) { return a.id === aufgabeId; });
    if (!aufgabe) throw new Error("Unbekannte Aufgabe: " + aufgabeId);
    var ist = abfrage({ bedingungen: (auftrag || {}).bedingungen, spalten: ["id"] });
    var soll = abfrage({ bedingungen: aufgabe.loesung.bedingungen, spalten: ["id"] });
    return idListe(ist) === idListe(soll);
  }

  function geloest(s) { s = s || {}; var l = s.geloest || {}; return AUFGABEN.filter(function (a) { return l[a.id] === true; }).length; }
  function total() { return AUFGABEN.length + 1; }
  function progress(s) { s = s || {}; return geloest(s) + (s.finish ? 1 : 0); }
  function barWidth(s) { return Math.round(progress(s) / total() * 100); }
  function progressText(s) { s = s || {}; return "Fortschritt: " + progress(s) + " von " + total() + " Schritten · Abschluss " + (s.finish ? "geöffnet" : "noch nicht geöffnet"); }

  var api = { ID: ID, KEY: KEY, STEPS: STEPS, ZEILEN: ZEILEN, FELDER: FELDER, OPERATOREN: OPERATOREN, AUFGABEN: AUFGABEN,
    abfrage: abfrage, alsText: alsText, pruefeAufgabe: pruefeAufgabe, progress: progress, barWidth: barWidth, progressText: progressText };
  g.LF5_ABFRAGE = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document) return;

  var d = g.document, s = { geloest: {}, aufgabe: "a1", finish: false, step: "start" };
  function $(id) { return d.getElementById(id); }
  function load() { try { var x = JSON.parse(g.localStorage.getItem(KEY) || "null"); if (x) s = x; } catch (e) { /* Speicher kann gesperrt sein. */ } if (!s.geloest) s.geloest = {}; }
  function save() { try { g.localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* Lektion bleibt ohne Speicherung bedienbar. */ } if (g.LERNFORTSCHRITT) g.LERNFORTSCHRITT.benachrichtigen(); }
  function update() { $("bar").style.width = barWidth(s) + "%"; $("pct").textContent = progressText(s); }

  function tabelle(ziel, zeilen) {
    ziel.textContent = "";
    if (!zeilen.length) { var p = d.createElement("p"); p.textContent = "Keine Übungszeile erfüllt die Bedingungen."; ziel.appendChild(p); return; }
    var tab = d.createElement("table"), kopf = d.createElement("tr");
    Object.keys(zeilen[0]).forEach(function (k) { var th = d.createElement("th"); th.scope = "col"; th.textContent = k; kopf.appendChild(th); });
    tab.appendChild(kopf);
    zeilen.forEach(function (z) {
      var tr = d.createElement("tr");
      Object.keys(z).forEach(function (k) { var td = d.createElement("td"); td.textContent = String(z[k]); tr.appendChild(td); });
      tab.appendChild(tr);
    });
    ziel.appendChild(tab);
  }

  function go(id, fromHistory) {
    if (STEPS.indexOf(id) < 0) id = "start";
    STEPS.forEach(function (x) { $(x).hidden = x !== id; });
    d.querySelectorAll("[data-step]").forEach(function (b) { if (b.dataset.step === id) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    s.step = id;
    if (!fromHistory && g.history && g.history.pushState) g.history.pushState({ lf5Step: id }, "", "");
    if (id === "finish" && !s.finish) { s.finish = true; save(); }
    if (id === "finish") $("done").textContent = geloest(s) === AUFGABEN.length ? "Lektion abgeschlossen. Alle drei Abfragen liefern die gesuchten Zeilen." : "Du hast " + geloest(s) + " von " + AUFGABEN.length + " Aufgaben gelöst. Du kannst die Übung jederzeit fortsetzen.";
    update(); $("main").focus(); g.scrollTo(0, 0);
  }

  function baueAufgaben() {
    var field = d.createElement("fieldset"), legend = d.createElement("legend"), group = d.createElement("div");
    field.className = "question"; legend.textContent = "Welche Frage soll deine Abfrage beantworten?"; field.appendChild(legend); group.className = "opts";
    AUFGABEN.forEach(function (option, i) {
      var label = d.createElement("label"), input = d.createElement("input"), span = d.createElement("span");
      input.type = "radio"; input.name = "aufgabe"; input.value = option.id; input.checked = s.aufgabe === option.id;
      span.id = "label-" + option.id; span.textContent = (i + 1) + ". " + option.frage + (s.geloest[option.id] ? " (gelöst)" : "");
      label.className = "opt"; label.append(input, span);
      input.addEventListener("change", function () {
        var gewaehlt = d.querySelector('input[name="aufgabe"]:checked');
        s.aufgabe = gewaehlt ? gewaehlt.value : option.id;
        $("pruefung").textContent = "";
        save();
      });
      group.appendChild(label);
    });
    field.appendChild(group); $("questions").appendChild(field);
  }

  function liesAuftrag() {
    var bedingungen = [];
    [1, 2].forEach(function (n) {
      var feld = $("bed" + n + "-feld").value, wert = $("bed" + n + "-wert").value;
      if (!feld && !wert.trim()) return;
      if (!feld || !wert.trim()) throw new Error("Bedingung " + n + ": Feld und Wert gemeinsam angeben oder beide leer lassen.");
      bedingungen.push({ feld: feld, op: $("bed" + n + "-op").value, wert: wert });
    });
    var sortFeld = $("sort-feld").value;
    return { bedingungen: bedingungen, sortierung: sortFeld ? { feld: sortFeld, absteigend: $("sort-ab").checked } : null };
  }

  function ausfuehren(ev) {
    if (ev) ev.preventDefault();
    var box = $("result"); box.hidden = false; $("pruefung").textContent = "";
    try {
      var auftrag = liesAuftrag(), zeilen = abfrage(auftrag);
      $("abfrage-text").textContent = alsText(auftrag);
      tabelle($("abfrage-ergebnis"), zeilen);
      $("meldung").textContent = zeilen.length + " von " + ZEILEN.length + " Übungszeilen erfüllen die Bedingungen.";
      var ok = pruefeAufgabe(s.aufgabe, auftrag);
      if (ok) { s.geloest[s.aufgabe] = true; var lab = $("label-" + s.aufgabe); if (lab && lab.textContent.indexOf("(gelöst)") < 0) lab.textContent += " (gelöst)"; }
      $("pruefung").textContent = ok ? "✓ Richtig: Deine Abfrage liefert genau die gesuchten Zeilen." : "✗ Noch nicht richtig: Die Treffermenge weicht ab. Prüfe Feld, Vergleich und Wert.";
      save(); update();
    } catch (e) {
      $("meldung").textContent = "Die Abfrage konnte nicht ausgewertet werden: " + e.message;
      $("abfrage-text").textContent = ""; $("abfrage-ergebnis").textContent = "";
    }
  }

  function reset() {
    s = { geloest: {}, aufgabe: "a1", finish: false, step: s.step || "start" };
    $("abfrage-formular").reset(); $("questions").textContent = ""; baueAufgaben();
    $("result").hidden = true; $("abfrage-text").textContent = ""; $("abfrage-ergebnis").textContent = ""; $("meldung").textContent = ""; $("pruefung").textContent = "";
    $("done").textContent = ""; save(); update();
  }

  d.querySelectorAll("[data-step]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.step); }); });
  d.querySelectorAll("[data-next]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.next); }); });
  if (g.addEventListener) g.addEventListener("popstate", function (event) { go(event && event.state ? event.state.lf5Step : "start", true); });
  $("abfrage-formular").addEventListener("submit", ausfuehren);
  $("reset").addEventListener("click", reset);
  $("reset-all").addEventListener("click", function () { if (g.confirm("Gespeicherten Lernfortschritt dieser Lektion zurücksetzen?")) { reset(); go("start"); } });
  load();
  if (!AUFGABEN.some(function (a) { return a.id === s.aufgabe; })) s.aufgabe = "a1";
  tabelle($("basis"), abfrage({}));
  baueAufgaben();
  if (STEPS.indexOf(s.step) < 0) s.step = "start";
  go(s.step, true);
  if (g.history && g.history.replaceState) g.history.replaceState({ lf5Step: s.step }, "", "");
})(typeof window !== "undefined" ? window : globalThis);
