/* LF12b Lernzielkontrolle: 24 Fragen, getrennt von den Übungen der acht Lektionen.
 * Abgabe sperrt den Versuch. Zurücksetzen nur mit dem Passwort der Lernzielkontrolle. Hier steht nur der SHA-256-Hash.
 * Gespeichert wird je Frage-ID die feste Options-ID, nie die Beschriftung oder die angezeigte Position.
 * Kein Server, keine Fernverbindung. Alle Fälle, Preise und Termine sind erfunden. */
(function (g) {
  "use strict";
  var KEY = "it-ausbildung.lf12b-kontrolle.v1";
  var HASH = "15fb2a9581621437953d399ad3e4eb44e51c9df2d10c19b9754dba7d432fcd84";
  function f(id, quelle, text, richtig, optionen, hinweis) {
    return { id: id, quelle: quelle, text: text, richtig: richtig, optionen: optionen.map(function (o) { return { id: o[0], text: o[1] }; }), hinweis: hinweis };
  }
  var FRAGEN = [
    f("k01", "lf12b-reihenfolge", "Ein Kunde möchte sofort Geräte bestellen lassen, bevor der Ist-Zustand aufgenommen ist. Was spricht dagegen?", "grundlage", [
      ["grundlage", "Ohne Ist-Aufnahme und Konzept fehlt die Grundlage dafür, was überhaupt gebraucht wird."],
      ["preis", "Nichts, früh bestellte Geräte sind immer günstiger."],
      ["lager", "Nur, dass die Geräte im Lager Platz wegnehmen."]
    ], "Erst analysieren und planen, dann beschaffen. Sonst wird womöglich das Falsche gekauft."),
    f("k02", "lf12b-reihenfolge", "Welcher Schritt steht unmittelbar vor der Übergabe an die Kundschaft?", "test", [
      ["angebot", "Das Angebot erstellen."],
      ["test", "Das eingerichtete System gegen die Anforderungen testen."],
      ["anforderung", "Die Anforderungen aufnehmen."]
    ], "Übergeben wird erst, was geprüft ist. Der Test liegt deshalb direkt davor."),
    f("k03", "lf12b-reihenfolge", "Warum wird die Einrichtung eines laufenden Betriebs in ein vereinbartes Wartungsfenster gelegt?", "stoerung", [
      ["stoerung", "Damit die Arbeit den Betrieb möglichst wenig stört und alle Beteiligten Bescheid wissen."],
      ["billig", "Weil Arbeitsstunden im Wartungsfenster nicht berechnet werden."],
      ["pflicht", "Weil Geräte sich nur nachts einrichten lassen."]
    ], "Das Wartungsfenster ist abgestimmt. So bleibt die Unterbrechung planbar."),
    f("k04", "lf12b-anforderungen", "Eine Kundin wünscht: „Die neue Lösung soll zuverlässig sein.“ Was fehlt, damit daraus eine Anforderung wird?", "grenzwert", [
      ["grenzwert", "Eine messbare Größe mit Grenzwert, etwa eine Verfügbarkeit in Prozent."],
      ["hersteller", "Der Name eines Herstellers."],
      ["nichts", "Nichts, der Satz ist bereits eindeutig."]
    ], "Bei einem Qualitätsziel wie zuverlässig fehlt eine messbare Größe mit Grenzwert. Eine Funktion kann auch durch ein beobachtbares Ja oder Nein prüfbar sein."),
    f("k05", "lf12b-anforderungen", "Welches Dokument beschreibt, wie der Dienstleister die Wünsche umsetzen will?", "pflichtenheft", [
      ["lastenheft", "Das Lastenheft"],
      ["pflichtenheft", "Das Pflichtenheft"],
      ["rechnung", "Die Rechnung"]
    ], "Lastenheft: Was gebraucht wird. Pflichtenheft: Wie es umgesetzt wird."),
    f("k06", "lf12b-anforderungen", "Ohne eine bestimmte Funktion würde die Kundschaft das Ergebnis nicht annehmen. Wie ist sie einzustufen?", "muss", [
      ["muss", "Als Muss-Anforderung"],
      ["soll", "Als Soll-Anforderung"],
      ["kann", "Als Kann-Anforderung"]
    ], "Was für die Annahme unverzichtbar ist, ist ein Muss."),
    f("k07", "lf12b-varianten", "Die Gewichte einer Nutzwertanalyse ergeben zusammen 90 %. Was ist zu tun?", "korrigieren", [
      ["korrigieren", "Die Gewichte vor der Bewertung so festlegen, dass sie 100 % ergeben."],
      ["egal", "Nichts, die Rangfolge bleibt ohnehin gleich."],
      ["punkte", "Die Punkte der besten Variante erhöhen."]
    ], "Die Gewichte ergeben zusammen 100 % und stehen vor der Bewertung fest."),
    f("k08", "lf12b-varianten", "Variante X: Gewicht 50 % mit 6 Punkten, Gewicht 50 % mit 8 Punkten. Welcher Nutzwert ergibt sich?", "n7", [
      ["n7", "7,0"],
      ["n14", "14"],
      ["n48", "48"]
    ], "0,5 × 6 + 0,5 × 8 = 3 + 4 = 7."),
    f("k09", "lf12b-varianten", "Warum werden die Gewichte festgelegt, bevor die Varianten bewertet werden?", "manipulation", [
      ["manipulation", "Damit das Ergebnis nicht nachträglich zur Wunschvariante passend gemacht wird."],
      ["schneller", "Weil die Rechnung dann schneller geht."],
      ["vorschrift", "Weil der Hersteller das verlangt."]
    ], "Vorher festgelegte Gewichte machen den Vergleich ehrlich."),
    f("k10", "lf12b-kalkulation", "Zwischensumme 2 000 €, Gewinnzuschlag 10 %, Umsatzsteuer 19 %. Wie hoch ist der Nettobetrag nach der Lernregel?", "n2200", [
      ["n2000", "2 000,00 €"],
      ["n2200", "2 200,00 €"],
      ["n2618", "2 618,00 €"]
    ], "Netto ist Zwischensumme plus Zuschlag, noch ohne Steuer: 2 000 + 200 = 2 200."),
    f("k11", "lf12b-kalkulation", "Warum enthält ein Stundensatz mehr als den Lohn der ausführenden Person?", "betrieb", [
      ["betrieb", "Er deckt auch Fahrzeug, Werkzeug und Verwaltung des Betriebs."],
      ["steuer", "Er enthält bereits die Umsatzsteuer."],
      ["gewinn", "Er ist ein reiner Gewinnaufschlag ohne Kosten."]
    ], "Der Stundensatz trägt anteilig die Kosten des Betriebs."),
    f("k12", "lf12b-kalkulation", "Welche Angabe fehlt in einem Angebot mit Positionen, Preisen, Summen und Ausführungszeit noch?", "frist", [
      ["frist", "Zahlungsbedingungen und die Frist, bis wann das Angebot gilt."],
      ["lohn", "Der Bruttolohn der Mitarbeitenden."],
      ["einkauf", "Die Einkaufspreise des Betriebs."]
    ], "Zahlungsbedingungen und Bindefrist gehören in jedes Angebot."),
    f("k13", "lf12b-zeitplan", "Vorgang X dauert 3 Tage. Seine Vorgänger enden an Tag 4 und an Tag 6. Wann beginnt X frühestens?", "t6", [
      ["t4", "An Tag 4"],
      ["t6", "An Tag 6"],
      ["t10", "An Tag 10"]
    ], "Ein Vorgang beginnt erst, wenn sein spätester Vorgänger fertig ist."),
    f("k14", "lf12b-zeitplan", "Ein Vorgang hat einen frühesten Anfang von 4 und einen spätesten Anfang von 7. Wie groß ist sein Puffer?", "p3", [
      ["p3", "3 Tage"],
      ["p4", "4 Tage"],
      ["p11", "11 Tage"]
    ], "Puffer = spätester Anfang − frühester Anfang = 7 − 4."),
    f("k15", "lf12b-zeitplan", "Wozu dient der kritische Pfad im Projekt?", "ueberwachen", [
      ["ueberwachen", "Er zeigt, bei welchen Vorgängen jede Verzögerung das Projektende verschiebt."],
      ["teuer", "Er zeigt die teuersten Vorgänge."],
      ["schwierig", "Er zeigt die fachlich schwierigsten Vorgänge."]
    ], "Vorgänge ohne Puffer bestimmen das Projektende."),
    f("k16", "lf12b-aenderung", "Nach der Freigabe einer Änderung: Was muss zusätzlich angepasst werden?", "pflichtenheft", [
      ["pflichtenheft", "Das Pflichtenheft, damit es den neuen Leistungsumfang beschreibt."],
      ["nichts", "Nichts, die Freigabe reicht als Nachweis."],
      ["lastenheft", "Das Lastenheft der Kundschaft wird gelöscht."]
    ], "Nach der Freigabe stimmt das Pflichtenheft wieder mit der vereinbarten Leistung überein."),
    f("k17", "lf12b-aenderung", "Ein Termin lässt sich auch mit Maßnahmen nicht mehr halten. Welche Ampel zeigt der Statusbericht?", "rot", [
      ["gruen", "Grün"],
      ["gelb", "Gelb"],
      ["rot", "Rot – Entscheidung nötig"]
    ], "Rot heißt: nicht mehr haltbar, eine Entscheidung ist nötig."),
    f("k18", "lf12b-aenderung", "Auf welche vier Größen wird ein Änderungswunsch geprüft?", "vier", [
      ["vier", "Leistung, Zeit, Kosten und Risiko."],
      ["stimmung", "Leistung, Zeit, Kosten und Kundenzufriedenheit."],
      ["preis", "Materialkosten, Personalkosten, Lieferzeit und Risiko."]
    ], "Leistung, Zeit, Kosten und Risiko zeigen, was eine Änderung bewirkt."),
    f("k19", "lf12b-test", "Für eine Muss-Anforderung gibt es keinen Testfall. Wie gilt sie?", "ungeprueft", [
      ["erfuellt", "Als erfüllt, wenn sich niemand beschwert."],
      ["ungeprueft", "Als ungeprüft."],
      ["entfallen", "Als entfallen."]
    ], "Was nicht getestet wurde, gilt als ungeprüft."),
    f("k20", "lf12b-test", "Welche Angaben kommen nach der Durchführung zu einem Testfall hinzu?", "ergebnis", [
      ["ergebnis", "Tatsächliches Ergebnis, Urteil, Datum und prüfende Person."],
      ["preis", "Der Preis des getesteten Geräts."],
      ["werbung", "Eine Bewertung, wie modern das System wirkt."]
    ], "Erst mit Ergebnis, Urteil, Datum und Person ist der Test nachvollziehbar."),
    f("k21", "lf12b-test", "Ein Test fällt durch und wird nach einer Behebung wiederholt. Wie nennt man diesen zweiten Durchlauf hier?", "nachtest", [
      ["nachtest", "Nachtest nach der Behebung."],
      ["abnahme", "Abnahme ohne Prüfung."],
      ["entfall", "Er entfällt, der erste Durchlauf zählt."]
    ], "Nach einer Behebung wird erneut getestet, erst dann zählt das Ergebnis."),
    f("k22", "lf12b-uebergabe", "Woran erkennt man eine gute Betriebsdokumentation?", "uebernahme", [
      ["uebernahme", "Eine andere Fachkraft kann mit ihr den Betrieb übernehmen."],
      ["lang", "Sie beschreibt den Aufbau im Detail und verweist bei Störungen auf den Projektleiter."],
      ["passwoerter", "Sie nennt die Sicherungszeiten und den Speicherort, die Wiederherstellung erklärt der Administrator bei Bedarf."]
    ], "Die Dokumentation befähigt andere, den Betrieb fortzuführen."),
    f("k23", "lf12b-uebergabe", "Die Abnahme erfolgt mit Mängelliste. Was steht zu jedem Mangel darin?", "frist", [
      ["frist", "Eine Beschreibung und eine Frist zur Behebung."],
      ["schuld", "Wer den Mangel verschuldet hat."],
      ["nichts", "Nichts, eine Überschrift reicht."]
    ], "Ein Mangel wird beschrieben und mit Frist festgehalten."),
    f("k24", "lf12b-uebergabe", "Was bestätigt die Kundschaft mit ihrer Unterschrift unter das Abnahmeprotokoll?", "erbracht", [
      ["erbracht", "Dass die vereinbarte Leistung im Wesentlichen erbracht ist."],
      ["fehlerfrei", "Dass das System für immer fehlerfrei ist."],
      ["bezahlt", "Dass sie die Rechnung bereits bezahlt hat."]
    ], "Die Abnahme bestätigt die im Wesentlichen erbrachte Leistung, nicht ewige Fehlerfreiheit.")
  ];
  FRAGEN.forEach(function (q) { q.optionen.forEach(Object.freeze); Object.freeze(q.optionen); Object.freeze(q); });
  Object.freeze(FRAGEN);

  function frage(id) { return FRAGEN.filter(function (q) { return q.id === id; })[0]; }
  function gueltig(q, wert) { return q.optionen.some(function (o) { return o.id === wert; }); }
  function normalize(raw) {
    var s = { answers: {}, finish: false };
    if (!raw || typeof raw !== "object") return s;
    FRAGEN.forEach(function (q) { if (raw.answers && gueltig(q, raw.answers[q.id])) s.answers[q.id] = raw.answers[q.id]; });
    s.finish = raw.finish === true; return s;
  }
  function evaluate(answers) {
    answers = answers || {};
    var correct = 0, empty = 0;
    FRAGEN.forEach(function (q) { if (!gueltig(q, answers[q.id])) empty++; else if (answers[q.id] === q.richtig) correct++; });
    return { correct: correct, empty: empty, wrong: FRAGEN.length - correct - empty, allCorrect: correct === FRAGEN.length };
  }
  /* Nur die sichtbare Reihenfolge wird gemischt (Fisher-Yates, einmal je Seitenbesuch). */
  function mischen(n, rnd) {
    var order = [], i, j, t, r = rnd || (typeof g.LF12B_ZUFALL === "function" ? g.LF12B_ZUFALL : Math.random);
    for (i = 0; i < n; i++) order.push(i);
    for (i = n - 1; i > 0; i--) { j = Math.min(i, Math.floor(r() * (i + 1))); t = order[i]; order[i] = order[j]; order[j] = t; }
    return order;
  }
  var api = { mischen: mischen, ID: "lf12b-kontrolle", KEY: KEY, FRAGEN: FRAGEN, frage: frage, evaluate: evaluate, normalize: normalize };
  g.LF12B_KONTROLLE = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document || !g.document.body || g.document.body.getAttribute("data-page") !== "lf12b-kontrolle") return;

  var d = g.document, state = normalize();
  var anordnung = FRAGEN.map(function (q) { return mischen(q.optionen.length); });
  function $(id) { return d.getElementById(id); }
  function notify() { if (g.LERNFORTSCHRITT && g.LERNFORTSCHRITT.benachrichtigen) g.LERNFORTSCHRITT.benachrichtigen(); }
  function save() {
    try { g.localStorage.setItem(KEY, JSON.stringify(state)); $("speicher-hinweis").textContent = ""; }
    catch (e) { $("speicher-hinweis").textContent = "Der Stand kann nicht gespeichert werden. Der Versuch bleibt nur für diesen Besuch erhalten."; }
    notify();
  }
  function load() {
    try { state = normalize(JSON.parse(g.localStorage.getItem(KEY) || "null")); }
    catch (e) { $("speicher-hinweis").textContent = "Der gespeicherte Stand ließ sich nicht lesen. Die Kontrolle beginnt ohne diesen Stand."; }
  }
  function render() {
    var host = $("lernziel-fragen"); host.textContent = "";
    FRAGEN.forEach(function (q, index) {
      var field = d.createElement("fieldset"), legend = d.createElement("legend"); field.className = "frage";
      legend.textContent = (index + 1) + ". " + q.text; field.appendChild(legend);
      anordnung[index].forEach(function (pos) {
        var option = q.optionen[pos];
        var label = d.createElement("label"), input = d.createElement("input");
        label.className = "quiz-option"; input.type = "radio"; input.name = q.id; input.value = option.id; input.id = q.id + "-" + option.id;
        label.setAttribute("for", input.id); input.checked = state.answers[q.id] === option.id; input.disabled = state.finish;
        input.addEventListener("change", function () {
          if (state.finish) return;
          var gewaehlt = d.querySelector('input[name="' + q.id + '"]:checked');
          if (gewaehlt && gueltig(q, gewaehlt.value)) state.answers[q.id] = gewaehlt.value;
          save(); statusText();
        });
        label.appendChild(input); label.appendChild(d.createTextNode(" " + option.text)); field.appendChild(label);
      });
      if (state.finish) { var feedback = d.createElement("p"); feedback.textContent = (state.answers[q.id] === q.richtig ? "Richtig. " : "Nicht richtig. ") + q.hinweis; field.appendChild(feedback); }
      host.appendChild(field);
    });
    $("lernziel-abgeben").hidden = state.finish; statusText();
  }
  function statusText() {
    var ev = evaluate(state.answers), n = FRAGEN.length;
    $("lernziel-status").textContent = !state.finish ? ev.empty ? "Noch " + ev.empty + " von " + n + " Antworten offen." : "Alle " + n + " Antworten sind gewählt. Noch nicht abgegeben." : ev.allCorrect ? "Bestanden. Alle " + n + " Antworten sind richtig. Die Kontrolle bleibt gesperrt, bis sie mit dem Passwort zurückgesetzt wird." : ev.correct + " von " + n + " richtig. Die Kontrolle ist nicht bestanden und bleibt gesperrt. Ein neuer Versuch braucht das Passwort.";
  }
  $("lernziel-form").addEventListener("submit", function (event) {
    event.preventDefault(); if (state.finish) return;
    var missing = FRAGEN.map(function (q, index) { return state.answers[q.id] ? null : index + 1; }).filter(Boolean);
    if (missing.length) { $("lernziel-status").textContent = "Noch offen: Frage " + missing.join(", ") + "."; $("lernziel-status").focus(); return; }
    state.finish = true; save(); render(); $("lernziel-status").focus();
  });
  function passwortPasst(wort) {
    if (!g.crypto || !g.crypto.subtle || typeof wort !== "string" || wort.length === 0) return Promise.resolve(false);
    return g.crypto.subtle.digest("SHA-256", new TextEncoder().encode(wort)).then(function (digest) {
      var hex = Array.from(new Uint8Array(digest)).map(function (byte) { return byte.toString(16).padStart(2, "0"); }).join("");
      return hex === HASH;
    });
  }
  var dialog = $("reset-dialog"), eingabe = $("reset-passwort"), resetHinweis = $("reset-hinweis"), beschaeftigt = false;
  $("lernziel-reset").addEventListener("click", function () {
    if (resetHinweis) resetHinweis.textContent = "";
    if (eingabe) eingabe.value = "";
    try { if (dialog && typeof dialog.showModal === "function") dialog.showModal(); }
    catch (e) { /* Sandbox ohne allow-modals. */ }
    if (dialog && !dialog.open && typeof dialog.show === "function") dialog.show();
    if (eingabe) eingabe.focus();
  });
  $("reset-abbrechen").addEventListener("click", function () { dialog.close(); });
  $("reset-form").addEventListener("submit", function (event) {
    event.preventDefault();
    if (beschaeftigt) return;
    var wort = eingabe ? eingabe.value : "";
    beschaeftigt = true;
    passwortPasst(wort).then(function (ok) {
      beschaeftigt = false;
      if (eingabe) eingabe.value = "";
      if (!ok) {
        if (resetHinweis) resetHinweis.textContent = wort.length === 0 ? "Kein Passwort eingegeben. Der Stand bleibt erhalten." : "Passwort nicht richtig. Der Stand bleibt erhalten.";
        if (eingabe) eingabe.focus();
        return;
      }
      state = normalize(); save(); render(); dialog.close(); $("lernziel-status").focus();
    }).catch(function () {
      beschaeftigt = false;
      if (resetHinweis) resetHinweis.textContent = "Prüfung nicht möglich. Der Stand bleibt erhalten.";
    });
  });
  g.addEventListener("pageshow", function (event) { if (event.persisted) { load(); render(); } });
  load(); render();
})(typeof window !== "undefined" ? window : globalThis);
