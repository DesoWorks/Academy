/* Lernfeld 10b: Einen Dienst auf einem simulierten Server prüfen und den Prüfschritt automatisieren.
 * Läuft vollständig im Browser bzw. in Node. Kein echter Server, keine Fernverbindung, keine Zugangsdaten.
 * Die Befehlszeilen sind nur eine Leseschreibweise und werden nirgends ausgeführt. */
(function (g) {
  "use strict";
  var ID = "lf10b-dienst";
  var KEY = "it-ausbildung.lf10b-dienst.v1";
  var STEPS = ["start", "case", "exercise", "finish"];

  /* Fiktiver Übungsserver SRV-LAGER-01 mit festen Diensten. */
  var DIENSTE = Object.freeze([
    { id: "druck", name: "Druckwarteschlange", zustand: "laeuft", start: "automatisch", port: 631 },
    { id: "zeit", name: "Zeitabgleich", zustand: "laeuft", start: "automatisch", port: 123 },
    { id: "inventar", name: "Inventar-Webdienst", zustand: "gestoppt", start: "automatisch", port: 8080 },
    { id: "sicherung", name: "Nächtliche Sicherung", zustand: "gestoppt", start: "manuell", port: null },
    { id: "alt", name: "Alter Dateiexport", zustand: "gestoppt", start: "deaktiviert", port: 2121 }
  ].map(Object.freeze));

  var ZUSTAENDE = ["laeuft", "gestoppt"];
  var STARTARTEN = ["automatisch", "manuell", "deaktiviert"];

  /* Ein Dienst ist auffällig, wenn er automatisch starten soll, aber nicht läuft.
   * Manuell gestartete und deaktivierte Dienste dürfen gestoppt sein. */
  function bewerteDienst(dienst) {
    if (!dienst || ZUSTAENDE.indexOf(dienst.zustand) < 0 || STARTARTEN.indexOf(dienst.start) < 0) {
      throw new Error("Unbekannter Dienstzustand: " + (dienst && dienst.id));
    }
    if (dienst.start === "automatisch" && dienst.zustand !== "laeuft") return "auffaellig";
    return "ok";
  }

  /* Der automatisierte Prüfschritt: dieselbe Regel für jeden Dienst, ohne etwas zu verändern. */
  function pruefeAlle(dienste) {
    return (dienste || DIENSTE).map(function (d) {
      return { id: d.id, name: d.name, ergebnis: bewerteDienst(d) };
    });
  }

  function auffaellige(dienste) {
    return pruefeAlle(dienste).filter(function (e) { return e.ergebnis === "auffaellig"; }).map(function (e) { return e.id; });
  }

  /* Leseschreibweise einer Prüfschleife. Wird nur angezeigt, nie ausgeführt. */
  function alsSkriptText(dienste) {
    var zeilen = ["# Prüfschleife für SRV-LAGER-01 (Übung, wird nicht ausgeführt)", "für jeden Dienst auf dem Server:"];
    zeilen.push("  wenn Startart = automatisch und Zustand ≠ läuft:");
    zeilen.push("    melde Dienst als auffällig");
    zeilen.push("  sonst:");
    zeilen.push("    melde Dienst als ok");
    zeilen.push("# Ergebnis: " + auffaellige(dienste).length + " auffällige Dienste");
    return zeilen.join("\n");
  }

  var FRAGEN = Object.freeze([
    { id: "q1", text: "Welcher Dienst auf SRV-LAGER-01 ist auffällig?", richtig: "inventar",
      optionen: [
        { id: "inventar", text: "Inventar-Webdienst: Er soll automatisch starten, ist aber gestoppt." },
        { id: "sicherung", text: "Nächtliche Sicherung: Sie ist gestoppt." },
        { id: "alt", text: "Alter Dateiexport: Er ist gestoppt." }
      ] },
    { id: "q2", text: "Was tust du als Nächstes, bevor du etwas am Dienst änderst?", richtig: "protokoll",
      optionen: [
        { id: "neustart", text: "Den Server sofort neu starten, damit alles wieder läuft." },
        { id: "protokoll", text: "Das Ereignisprotokoll des Dienstes lesen und den Befund notieren." },
        { id: "deaktivieren", text: "Die Startart auf deaktiviert setzen, damit die Meldung verschwindet." }
      ] },
    { id: "q3", text: "Warum lohnt sich eine Prüfschleife statt eines Blicks auf jeden Dienst?", richtig: "gleich",
      optionen: [
        { id: "schneller", text: "Weil sie Fehler selbst behebt." },
        { id: "gleich", text: "Weil sie jeden Dienst nach derselben Regel prüft und nichts übersieht." },
        { id: "rechte", text: "Weil sie ohne Berechtigung auskommt." }
      ] },
    { id: "q4", text: "Was darf ein automatischer Prüfschritt in dieser Übung tun?", richtig: "lesen",
      optionen: [
        { id: "lesen", text: "Zustände lesen und auffällige Dienste melden." },
        { id: "aendern", text: "Gestoppte Dienste ohne Rückfrage starten." },
        { id: "anmelden", text: "Sich mit einem gespeicherten Kennwort am Server anmelden." }
      ] }
  ]);

  function pruefeAntworten(antworten) {
    antworten = antworten || {};
    var ergebnis = {};
    FRAGEN.forEach(function (f) { ergebnis[f.id] = antworten[f.id] === f.richtig; });
    return ergebnis;
  }
  function alleRichtig(antworten) {
    var e = pruefeAntworten(antworten);
    return FRAGEN.every(function (f) { return e[f.id] === true; });
  }

  function richtigeAnzahl(s) { s = s || {}; var e = pruefeAntworten(s.answers); return s.checked ? FRAGEN.filter(function (f) { return e[f.id]; }).length : 0; }
  function total() { return FRAGEN.length + 1; }
  function progress(s) { s = s || {}; return richtigeAnzahl(s) + (s.finish ? 1 : 0); }
  function barWidth(s) { return Math.round(progress(s) / total() * 100); }
  function progressText(s) { s = s || {}; return "Fortschritt: " + progress(s) + " von " + total() + " Schritten · Abschluss " + (s.finish ? "geöffnet" : "noch nicht geöffnet"); }
  function abgeschlossen(s) { s = s || {}; return !!s.finish && !!s.checked && alleRichtig(s.answers); }

  var api = { ID: ID, KEY: KEY, STEPS: STEPS, DIENSTE: DIENSTE, FRAGEN: FRAGEN,
    bewerteDienst: bewerteDienst, pruefeAlle: pruefeAlle, auffaellige: auffaellige, alsSkriptText: alsSkriptText,
    pruefeAntworten: pruefeAntworten, alleRichtig: alleRichtig, progress: progress, barWidth: barWidth,
    progressText: progressText, abgeschlossen: abgeschlossen };
  g.LF10B_DIENST = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document) return;

  var d = g.document, s = { answers: {}, checked: false, finish: false, step: "start" };
  function $(id) { return d.getElementById(id); }
  function load() { try { var x = JSON.parse(g.localStorage.getItem(KEY) || "null"); if (x) s = x; } catch (e) { /* Speicher kann gesperrt sein. */ } if (!s.answers) s.answers = {}; }
  function save() { try { g.localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* Lektion bleibt ohne Speicherung bedienbar. */ } if (g.LERNFORTSCHRITT) g.LERNFORTSCHRITT.benachrichtigen(); }
  function update() { $("bar").style.width = barWidth(s) + "%"; $("pct").textContent = progressText(s); }

  var ANZEIGE = { laeuft: "läuft", gestoppt: "gestoppt", automatisch: "automatisch", manuell: "manuell", deaktiviert: "deaktiviert" };

  function dienstTabelle(ziel, mitErgebnis) {
    ziel.textContent = "";
    var tab = d.createElement("table"), kopf = d.createElement("tr");
    var spalten = ["Dienst", "Zustand", "Startart", "Port"].concat(mitErgebnis ? ["Prüfergebnis"] : []);
    spalten.forEach(function (k) { var th = d.createElement("th"); th.scope = "col"; th.textContent = k; kopf.appendChild(th); });
    tab.appendChild(kopf);
    DIENSTE.forEach(function (dienst) {
      var tr = d.createElement("tr");
      var werte = [dienst.name, ANZEIGE[dienst.zustand], ANZEIGE[dienst.start], dienst.port === null ? "–" : String(dienst.port)];
      if (mitErgebnis) werte.push(bewerteDienst(dienst) === "auffaellig" ? "auffällig" : "ok");
      werte.forEach(function (w) { var td = d.createElement("td"); td.textContent = w; tr.appendChild(td); });
      tab.appendChild(tr);
    });
    ziel.appendChild(tab);
  }

  function go(id, fromHistory) {
    if (STEPS.indexOf(id) < 0) id = "start";
    STEPS.forEach(function (x) { $(x).hidden = x !== id; });
    d.querySelectorAll("[data-step]").forEach(function (b) { if (b.dataset.step === id) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    s.step = id;
    if (!fromHistory && g.history && g.history.pushState) g.history.pushState({ lf10bStep: id }, "", "");
    if (id === "finish" && !s.finish) { s.finish = true; save(); }
    if (id === "finish") $("done").textContent = abgeschlossen(s) ? "Lektion abgeschlossen. Du hast den auffälligen Dienst erkannt und den Prüfschritt sicher eingeordnet." : "Du hast " + richtigeAnzahl(s) + " von " + FRAGEN.length + " Fragen richtig beantwortet. Du kannst die Übung jederzeit fortsetzen.";
    update(); $("main").focus(); g.scrollTo(0, 0);
  }

  function baueFragen() {
    var ziel = $("questions"); ziel.textContent = "";
    FRAGEN.forEach(function (frage) {
      var field = d.createElement("fieldset"), legend = d.createElement("legend"), group = d.createElement("div");
      field.className = "question"; legend.textContent = frage.text; field.appendChild(legend); group.className = "opts";
      frage.optionen.forEach(function (option) {
        var label = d.createElement("label"), input = d.createElement("input"), span = d.createElement("span");
        input.type = "radio"; input.name = frage.id; input.value = option.id; input.checked = s.answers[frage.id] === option.id;
        span.textContent = option.text;
        label.className = "opt"; label.append(input, span);
        input.addEventListener("change", function () {
          var gewaehlt = d.querySelector('input[name="' + frage.id + '"]:checked');
          s.answers[frage.id] = gewaehlt ? gewaehlt.value : undefined;
          s.checked = false; $("result").hidden = true;
          save(); update();
        });
        group.appendChild(label);
      });
      field.appendChild(group); ziel.appendChild(field);
    });
  }

  function auswerten() {
    s.checked = true;
    var e = pruefeAntworten(s.answers), liste = $("feedback");
    liste.textContent = "";
    FRAGEN.forEach(function (f, i) {
      var li = d.createElement("li");
      var gewaehlt = f.optionen.find(function (o) { return o.id === s.answers[f.id]; });
      var fach = f.hinweis || (gewaehlt ? gewaehlt.text : "Wähle eine Antwort.");
      li.textContent = (!s.answers[f.id] ? "○ Nicht beantwortet: " : (e[f.id] ? "✓ Richtig: " : "✗ Noch nicht richtig: ")) + fach;
      liste.appendChild(li);
    });
    $("result").hidden = false;
    $("skript").textContent = alsSkriptText();
    dienstTabelle($("pruef-tabelle"), true);
    save(); update();
  }

  function reset() {
    s = { answers: {}, checked: false, finish: false, step: s.step || "start" };
    baueFragen(); $("result").hidden = true; $("feedback").textContent = ""; $("done").textContent = "";
    save(); update();
  }

  d.querySelectorAll("[data-step]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.step); }); });
  d.querySelectorAll("[data-next]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.next); }); });
  if (g.addEventListener) g.addEventListener("popstate", function (event) { go(event && event.state ? event.state.lf10bStep : "start", true); });
  $("check").addEventListener("click", auswerten);
  $("reset").addEventListener("click", reset);
  $("reset-all").addEventListener("click", function () { if (g.confirm("Gespeicherten Lernfortschritt dieser Lektion zurücksetzen?")) { reset(); go("start"); } });
  load();
  dienstTabelle($("basis"), false);
  baueFragen();
  if (s.checked) auswerten();
  if (STEPS.indexOf(s.step) < 0) s.step = "start";
  go(s.step, true);
  if (g.history && g.history.replaceState) g.history.replaceState({ lf10bStep: s.step }, "", "");
})(typeof window !== "undefined" ? window : globalThis);
