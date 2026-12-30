/* Lernfeld 12b: Die Schritte eines fiktiven Systemintegrationsprojekts in eine begründete Reihenfolge bringen.
 * Läuft vollständig im Browser bzw. in Node. Kein echter Server, keine Fernverbindung, keine Zugangsdaten.
 * Es wird nichts ausgeführt: Die Lektion ordnet nur Planungsschritte. Die Regeln sind vereinfachte Lernregeln dieser Lektion. */
(function (g) {
  "use strict";
  var ID = "lf12b-reihenfolge";
  var KEY = "it-ausbildung.lf12b-reihenfolge.v1";
  var STEPS = ["start", "case", "exercise", "finish"];

  /* Fiktiver Projektauftrag. Alle Namen und Zahlen sind erfunden. */
  var PROJEKT = Object.freeze({
    dienstleister: "Nordlicht IT-Service",
    kundschaft: "Fahrradwerkstatt Kettenblatt",
    arbeitsplaetze: 8,
    vorhaben: "einen gemeinsamen Dateiablageserver mit täglicher Datensicherung einführen",
    wartungsfenster: "Samstag, 08:00 bis 12:00 Uhr"
  });

  /* Die Projektschritte. "braucht" nennt den Schritt, der vorher erledigt sein muss; "grund" begründet das. */
  var SCHRITTE = Object.freeze([
    { id: "anforderung", text: "Mit der Kundschaft Ziel, Umfang und Anforderungen klären und festhalten", braucht: [],
      grund: "Ohne geklärtes Ziel weiß niemand, was das Projekt leisten soll und woran es später gemessen wird." },
    { id: "ist", text: "Den Ist-Zustand aufnehmen: vorhandene Geräte, Ablagen und bisherige Sicherung", braucht: ["anforderung"],
      grund: "Erst wenn das Ziel feststeht, ist klar, welche Bestandteile des Ist-Zustands wichtig sind." },
    { id: "konzept", text: "Konzept mit Zeitplan, Kosten und Rückfallplan erstellen", braucht: ["ist"],
      grund: "Ein Konzept baut auf dem auf, was schon vorhanden ist. Ohne Ist-Aufnahme wird geraten." },
    { id: "freigabe", text: "Das Konzept der Kundschaft vorlegen und die Freigabe schriftlich einholen", braucht: ["konzept"],
      grund: "Freigeben lässt sich nur, was geplant und beschrieben ist." },
    { id: "umsetzung", text: "Im vereinbarten Wartungsfenster nach Konzept umsetzen", braucht: ["freigabe"],
      grund: "Ohne Freigabe wird nichts umgesetzt. Sie schützt Kundschaft und Betrieb vor Überraschungen." },
    { id: "test", text: "Das Ergebnis gegen die festgehaltenen Anforderungen testen", braucht: ["umsetzung"],
      grund: "Getestet werden kann nur, was umgesetzt ist. Maßstab sind die Anforderungen aus Schritt 1." },
    { id: "abnahme", text: "Übergeben, Mitarbeitende einweisen, Dokumentation aushändigen und Abnahme protokollieren", braucht: ["test"],
      grund: "Abgenommen wird ein geprüftes Ergebnis, nicht eine Vermutung, dass alles funktioniert." }
  ].map(function (x) { Object.freeze(x.braucht); return Object.freeze(x); }));

  /* Feste, absichtlich durcheinandergebrachte Ausgangsreihenfolge des Notizzettels. */
  var START_FOLGE = Object.freeze(["umsetzung", "anforderung", "test", "konzept", "abnahme", "ist", "freigabe"]);

  function schritt(id) {
    for (var i = 0; i < SCHRITTE.length; i++) if (SCHRITTE[i].id === id) return SCHRITTE[i];
    return null;
  }

  /* Eine Folge ist nur prüfbar, wenn sie jeden Schritt genau einmal enthält. */
  function vollstaendig(folge) {
    if (!Array.isArray(folge) || folge.length !== SCHRITTE.length) return false;
    var gesehen = {};
    for (var i = 0; i < folge.length; i++) {
      if (!schritt(folge[i]) || gesehen[folge[i]]) return false;
      gesehen[folge[i]] = true;
    }
    return true;
  }

  /* Alle Verstöße: ein Schritt steht vor einem Schritt, den er voraussetzt. Liest nur, verändert die Folge nicht. */
  function verstoesse(folge) {
    if (!vollstaendig(folge)) throw new Error("Unvollständige Reihenfolge");
    var pos = {};
    folge.forEach(function (id, i) { pos[id] = i; });
    var liste = [];
    folge.forEach(function (id) {
      schritt(id).braucht.forEach(function (vor) {
        if (pos[vor] > pos[id]) liste.push({ schritt: id, braucht: vor, grund: schritt(id).grund });
      });
    });
    return liste;
  }

  function reihenfolgeRichtig(folge) {
    return vollstaendig(folge) && verstoesse(folge).length === 0;
  }

  /* Die begründete Reihenfolge, abgeleitet aus den Voraussetzungen und nicht fest hinterlegt. */
  function begruendeteFolge() {
    var erledigt = {}, folge = [];
    while (folge.length < SCHRITTE.length) {
      var naechster = null;
      for (var i = 0; i < SCHRITTE.length; i++) {
        var x = SCHRITTE[i];
        if (!erledigt[x.id] && x.braucht.every(function (v) { return erledigt[v]; })) { naechster = x; break; }
      }
      if (!naechster) throw new Error("Zirkuläre Voraussetzung");
      erledigt[naechster.id] = true; folge.push(naechster.id);
    }
    return folge;
  }

  /* Verschiebt einen Schritt um eine Position. Gibt eine neue Folge zurück, die alte bleibt unverändert. */
  function verschiebe(folge, index, richtung) {
    var neu = folge.slice(), ziel = index + richtung;
    if (index < 0 || index >= neu.length || ziel < 0 || ziel >= neu.length) return neu;
    var tmp = neu[index]; neu[index] = neu[ziel]; neu[ziel] = tmp;
    return neu;
  }

  var FRAGEN = Object.freeze([
    { id: "q1", text: "Womit beginnt das Projekt bei der Fahrradwerkstatt?", richtig: "anforderung",
      optionen: [
        { id: "bestellen", text: "Gleich einen Server bestellen, damit keine Zeit verloren geht." },
        { id: "anforderung", text: "Mit der Kundschaft das Projektziel, den Umfang und die Anforderungen klären." },
        { id: "konzept", text: "Sofort ein Konzept schreiben, die Wünsche ergeben sich später." }
      ] },
    { id: "q2", text: "Warum steht die Aufnahme des Ist-Zustands vor dem Konzept?", richtig: "grundlage",
      optionen: [
        { id: "grundlage", text: "Weil das Konzept auf dem Vorhandenen aufbaut: Geräte, Ablagen und bisherige Sicherung." },
        { id: "gewohnheit", text: "Weil man das in Projekten eben so macht." },
        { id: "schneller", text: "Damit die Umsetzung ohne weitere Planung beginnen kann." }
      ] },
    { id: "q3", text: "Das Konzept ist fertig, die Freigabe der Kundschaft kommt erst am Montag. Ein Kollege möchte schon am Samstag umsetzen. Was ist richtig?", richtig: "warten",
      optionen: [
        { id: "vorziehen", text: "Umsetzen, die Freigabe kommt ja bestimmt." },
        { id: "teilweise", text: "Nur die Hälfte umsetzen, das ist ein guter Kompromiss." },
        { id: "warten", text: "Mit der Umsetzung warten, bis die Freigabe vorliegt, und ein neues Wartungsfenster abstimmen." }
      ] },
    { id: "q4", text: "Wann wird die Abnahme protokolliert?", richtig: "nachtest",
      optionen: [
        { id: "nachumsetzung", text: "Direkt nach der Umsetzung, der Test ist freiwillig." },
        { id: "nachtest", text: "Nach dem Test gegen die Anforderungen, mit Einweisung und Dokumentation." },
        { id: "vorab", text: "Schon vor der Umsetzung, damit die Rechnung früher gestellt werden kann." }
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
  function folgePunkt(s) { s = s || {}; return s.orderChecked && reihenfolgeRichtig(s.order) ? 1 : 0; }
  function total() { return FRAGEN.length + 2; }
  function progress(s) { s = s || {}; return richtigeAnzahl(s) + folgePunkt(s) + (s.finish ? 1 : 0); }
  function barWidth(s) { return Math.round(progress(s) / total() * 100); }
  function progressText(s) { s = s || {}; return "Fortschritt: " + progress(s) + " von " + total() + " Schritten · Abschluss " + (s.finish ? "geöffnet" : "noch nicht geöffnet"); }
  function abgeschlossen(s) { s = s || {}; return !!s.finish && !!s.checked && alleRichtig(s.answers) && folgePunkt(s) === 1; }

  var api = { ID: ID, KEY: KEY, STEPS: STEPS, PROJEKT: PROJEKT, SCHRITTE: SCHRITTE, START_FOLGE: START_FOLGE, FRAGEN: FRAGEN,
    vollstaendig: vollstaendig, verstoesse: verstoesse, reihenfolgeRichtig: reihenfolgeRichtig,
    begruendeteFolge: begruendeteFolge, verschiebe: verschiebe,
    pruefeAntworten: pruefeAntworten, alleRichtig: alleRichtig, progress: progress, barWidth: barWidth,
    progressText: progressText, abgeschlossen: abgeschlossen };
  g.LF12B_REIHENFOLGE = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document) return;

  var d = g.document, s = neuerZustand("start");
  function neuerZustand(step) { return { answers: {}, checked: false, order: START_FOLGE.slice(), orderChecked: false, finish: false, step: step }; }
  function $(id) { return d.getElementById(id); }
  function load() {
    try { var x = JSON.parse(g.localStorage.getItem(KEY) || "null"); if (x) s = x; } catch (e) { /* Speicher kann gesperrt sein. */ }
    if (!s.answers) s.answers = {};
    if (!vollstaendig(s.order)) { s.order = START_FOLGE.slice(); s.orderChecked = false; }
  }
  function save() { try { g.localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* Lektion bleibt ohne Speicherung bedienbar. */ } if (g.LERNFORTSCHRITT) g.LERNFORTSCHRITT.benachrichtigen(); }
  function update() { $("bar").style.width = barWidth(s) + "%"; $("pct").textContent = progressText(s); }

  function tabelle(ziel, spalten, zeilen) {
    ziel.textContent = "";
    var tab = d.createElement("table"), kopf = d.createElement("tr");
    spalten.forEach(function (k) { var th = d.createElement("th"); th.scope = "col"; th.textContent = k; kopf.appendChild(th); });
    tab.appendChild(kopf);
    zeilen.forEach(function (werte) {
      var tr = d.createElement("tr");
      werte.forEach(function (w) { var td = d.createElement("td"); td.textContent = w; tr.appendChild(td); });
      tab.appendChild(tr);
    });
    ziel.appendChild(tab);
  }

  function projektTabelle() {
    tabelle($("projekt"), ["Merkmal", "Angabe"], [
      ["Dienstleister", PROJEKT.dienstleister],
      ["Kundschaft", PROJEKT.kundschaft],
      ["Arbeitsplätze", String(PROJEKT.arbeitsplaetze)],
      ["Vorhaben", PROJEKT.vorhaben],
      ["Vereinbartes Wartungsfenster", PROJEKT.wartungsfenster]
    ]);
    tabelle($("notizzettel"), ["Schritt auf dem Notizzettel"], START_FOLGE.map(function (id) { return [schritt(id).text]; }));
  }

  function baueSortierung() {
    var liste = $("sortierung"); liste.textContent = "";
    s.order.forEach(function (id, i) {
      var li = d.createElement("li"), span = d.createElement("span"), hoch = d.createElement("button"), runter = d.createElement("button");
      li.className = "sort-eintrag"; span.textContent = schritt(id).text;
      hoch.type = "button"; hoch.className = "knopf"; hoch.textContent = "↑"; hoch.disabled = i === 0;
      hoch.setAttribute("aria-label", "Nach oben: " + schritt(id).text);
      runter.type = "button"; runter.className = "knopf"; runter.textContent = "↓"; runter.disabled = i === s.order.length - 1;
      runter.setAttribute("aria-label", "Nach unten: " + schritt(id).text);
      hoch.addEventListener("click", function () { bewege(i, -1); });
      runter.addEventListener("click", function () { bewege(i, 1); });
      li.append(span, hoch, runter); liste.appendChild(li);
    });
  }

  function bewege(index, richtung) {
    s.order = verschiebe(s.order, index, richtung);
    s.orderChecked = false; $("order-result").hidden = true;
    var ziel = index + richtung;
    $("order-status").textContent = "Position " + (Math.max(0, Math.min(ziel, s.order.length - 1)) + 1) + ": " + schritt(s.order[Math.max(0, Math.min(ziel, s.order.length - 1))]).text;
    baueSortierung(); save(); update();
  }

  function folgeAuswerten() {
    s.orderChecked = true;
    var liste = $("order-feedback"), v = verstoesse(s.order);
    liste.textContent = "";
    if (v.length === 0) {
      var ok = d.createElement("li"); ok.textContent = "✓ Die Reihenfolge ist begründet. Jeder Schritt steht hinter seiner Voraussetzung."; liste.appendChild(ok);
    } else {
      v.forEach(function (x) {
        var li = d.createElement("li");
        li.textContent = "✗ „" + schritt(x.schritt).text + "“ steht vor „" + schritt(x.braucht).text + "“. " + x.grund;
        liste.appendChild(li);
      });
    }
    $("order-result").hidden = false;
    save(); update();
  }

  function begruendungsTabelle() {
    tabelle($("begruendung"), ["Nr.", "Schritt", "Begründung"], begruendeteFolge().map(function (id, i) { return [String(i + 1), schritt(id).text, schritt(id).grund]; }));
  }

  function go(id, fromHistory) {
    if (STEPS.indexOf(id) < 0) id = "start";
    STEPS.forEach(function (x) { $(x).hidden = x !== id; });
    d.querySelectorAll("[data-step]").forEach(function (b) { if (b.dataset.step === id) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    s.step = id;
    if (!fromHistory && g.history && g.history.pushState) g.history.pushState({ lf12bStep: id }, "", "");
    if (id === "finish" && !s.finish) { s.finish = true; save(); }
    if (id === "finish") $("done").textContent = abgeschlossen(s) ? "Lektion abgeschlossen. Du hast das Projekt begründet geordnet, ohne etwas auszuführen." : "Du hast " + richtigeAnzahl(s) + " von " + FRAGEN.length + " Fragen richtig beantwortet. Reihenfolge: " + (folgePunkt(s) ? "begründet geordnet." : "noch nicht geprüft oder noch nicht stimmig.") + " Du kannst die Übung jederzeit fortsetzen.";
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
    begruendungsTabelle();
    save(); update();
  }

  function reset() {
    s = neuerZustand(s.step || "start");
    baueFragen(); baueSortierung();
    $("result").hidden = true; $("feedback").textContent = "";
    $("order-result").hidden = true; $("order-feedback").textContent = ""; $("order-status").textContent = "";
    $("done").textContent = "";
    save(); update();
  }

  d.querySelectorAll("[data-step]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.step); }); });
  d.querySelectorAll("[data-next]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.next); }); });
  if (g.addEventListener) g.addEventListener("popstate", function (event) { go(event && event.state ? event.state.lf12bStep : "start", true); });
  $("order-check").addEventListener("click", folgeAuswerten);
  $("check").addEventListener("click", auswerten);
  $("reset").addEventListener("click", reset);
  $("reset-all").addEventListener("click", function () { if (g.confirm("Gespeicherten Lernfortschritt dieser Lektion zurücksetzen?")) { reset(); go("start"); } });
  load();
  projektTabelle();
  baueSortierung();
  baueFragen();
  if (s.orderChecked) folgeAuswerten();
  if (s.checked) auswerten();
  if (STEPS.indexOf(s.step) < 0) s.step = "start";
  go(s.step, true);
  if (g.history && g.history.replaceState) g.history.replaceState({ lf12bStep: s.step }, "", "");
})(typeof window !== "undefined" ? window : globalThis);
