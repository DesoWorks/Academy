(function (global) {
  "use strict";
  var FRAGEN = global.__LF6_FRAGEN || [];
  var FRAGEN_V1 = global.__LF6_FRAGEN_V1 || [];
  var HASH = global.__LF6_HASH;
  delete global.__LF6_FRAGEN;
  delete global.__LF6_FRAGEN_V1;
  delete global.__LF6_HASH;
  var FASSUNG = 2;
  function fragenFuer(fassung) { return fassung === FASSUNG ? FRAGEN : FRAGEN_V1; }
  /* Hinweise beginnen teils mit "Richtig.". Vor der Anzeige wird das entfernt, damit kein "Nicht richtig. Richtig." entsteht. */
  function hinweisText(frage, antwort) {
    var kern = String(frage.hinweis || "").replace(/^Richtig[.,]?\s*/, "");
    return (antwort === frage.richtig ? "Richtig. " : "Nicht richtig. ") + kern;
  }

  function passwortPasst(wort) {
    if (!global.crypto || !global.crypto.subtle || typeof wort !== "string" || wort.length === 0) return Promise.resolve(false);
    return global.crypto.subtle.digest("SHA-256", new TextEncoder().encode(wort)).then(function (digest) {
      var hex = Array.from(new Uint8Array(digest)).map(function (byte) { return byte.toString(16).padStart(2, "0"); }).join("");
      return hex === HASH;
    });
  }

  /* DEV.22: Die Dateireihenfolge der Optionen folgt dem Block acbbaccba. Die Anzeige nutzt daher eine
   * stabile Liste von Originalindizes aus Kontroll-ID und Frageindex. Keine Abhängigkeit von Antwort,
   * Zeit, Besuch oder Speicher. buchstabe, value, ID und Vergleich bleiben am Originalindex. */
  var ID = "lf6-kontrolle";
  function mischen(n, rnd) {
    var order = [], i, j, t;
    for (i = 0; i < n; i++) order.push(i);
    for (i = n - 1; i > 0; i--) { j = Math.min(i, Math.floor(rnd() * (i + 1))); t = order[i]; order[i] = order[j]; order[j] = t; }
    return order;
  }
  function stabileAnordnung(kennung, n) {
    var h = 2166136261 >>> 0, i, text = String(kennung);
    for (i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return mischen(n, function () {
      h = (h + 0x6D2B79F5) >>> 0;
      var t = h;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    });
  }
  function anordnungFuer(index, n) { return stabileAnordnung(ID + "/" + index, n); }

  var api = { ID: ID, FRAGEN: FRAGEN, FRAGEN_V1: FRAGEN_V1, FASSUNG: FASSUNG, fragenFuer: fragenFuer, hinweisText: hinweisText, HASH: HASH, passwortPasst: passwortPasst, stabileAnordnung: stabileAnordnung, anordnungFuer: anordnungFuer };
  global.LF6_KONTROLLE = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!global.document) return;

  var doc = global.document;
  var key = "it-ausbildung.lf6-kontrolle.v1";
  /* Gleicher Speicherschlüssel. Ein Stand ohne Kennung ist ein Altversuch der Fassung 1. */
  var state = { answers: {}, finish: false, fassung: FASSUNG };
  var aktiv = FRAGEN;
  var lesefehler = false;
  var beschaeftigt = false;
  function $(id) { return doc.getElementById(id); }
  var form = $("lernziel-form");
  var host = $("lernziel-fragen");
  var status = $("lernziel-status");
  var speicherhinweis = $("speicher-hinweis");
  var dialog = $("reset-dialog");
  var passwort = $("reset-passwort");
  var resetHinweis = $("reset-hinweis");
  if (!form || !host || !dialog || FRAGEN.length !== 24 || FRAGEN_V1.length !== 24) return;

  function benachrichtigen() {
    if (global.LERNFORTSCHRITT && global.LERNFORTSCHRITT.benachrichtigen) global.LERNFORTSCHRITT.benachrichtigen();
  }
  try {
    var raw = global.localStorage.getItem(key);
    if (raw !== null) {
      var saved = JSON.parse(raw);
      if (!saved || typeof saved.answers !== "object" || saved.answers === null || Array.isArray(saved.answers) || typeof saved.finish !== "boolean") throw new Error("ungültig");
      if (saved.fassung !== undefined && saved.fassung !== FASSUNG) throw new Error("ungültig");
      var leer = !saved.finish && Object.keys(saved.answers).length === 0;
      /* Altstand mit Antworten oder gesperrt: bleibt Fassung 1. Ein leerer Altstand startet mit Fassung 2. */
      state = saved.fassung === FASSUNG || leer
        ? { answers: saved.answers, finish: saved.finish, fassung: FASSUNG }
        : { answers: saved.answers, finish: saved.finish };
    }
  } catch (e) { lesefehler = true; }
  function fassungSetzen() {
    aktiv = fragenFuer(state.fassung);
    form.setAttribute("data-fassung", state.fassung === FASSUNG ? String(FASSUNG) : "1");
    var alt = $("alter-versuch");
    if (alt) alt.hidden = state.fassung === FASSUNG;
  }
  fassungSetzen();

  function speichern() {
    try {
      global.localStorage.setItem(key, JSON.stringify(state));
      if (speicherhinweis) speicherhinweis.textContent = "";
      lesefehler = false;
      return true;
    } catch (e) {
      lesefehler = true;
      if (speicherhinweis) speicherhinweis.textContent = "Der Stand konnte nicht gespeichert werden. Die Kontrolle bleibt auf diesem Gerät nur für diesen Besuch sichtbar.";
      return false;
    }
  }
  function buchstabe(index) { return String.fromCharCode(97 + index); }
  function zeichnen() {
    host.textContent = "";
    fassungSetzen();
    aktiv.forEach(function (frage, index) {
      var feld = doc.createElement("fieldset");
      feld.className = "frage";
      var legende = doc.createElement("legend");
      legende.textContent = (index + 1) + ". " + frage.text;
      feld.appendChild(legende);
      anordnungFuer(index, frage.optionen.length).forEach(function (optionIndex) {
        var option = frage.optionen[optionIndex];
        var id = "f" + index + buchstabe(optionIndex);
        var label = doc.createElement("label");
        label.className = "quiz-option";
        label.setAttribute("for", id);
        var input = doc.createElement("input");
        input.type = "radio";
        input.name = "f" + index;
        input.id = id;
        input.value = buchstabe(optionIndex);
        if (state.answers[index] === buchstabe(optionIndex)) input.checked = true;
        input.disabled = !!state.finish;
        input.addEventListener("change", function () {
          if (state.finish) return;
          state.answers[index] = input.value;
          speichern();
        });
        label.appendChild(input);
        label.appendChild(doc.createTextNode(" " + option));
        feld.appendChild(label);
      });
      if (state.finish) {
        var hinweis = doc.createElement("p");
        hinweis.className = "hinweis";
        hinweis.textContent = hinweisText(frage, state.answers[index]);
        feld.appendChild(hinweis);
      }
      host.appendChild(feld);
    });
    var abgeben = $("lernziel-abgeben");
    if (abgeben) abgeben.hidden = !!state.finish;
    form.querySelectorAll("input").forEach(function (input) { input.disabled = !!state.finish; });
    var richtig = aktiv.filter(function (frage, index) { return state.answers[index] === frage.richtig; }).length;
    var offen = aktiv.filter(function (_, index) { return !state.answers[index]; }).length;
    if (!status) return;
    if (!state.finish) status.textContent = offen ? "Noch " + offen + " von 24 Antworten offen." : "Alle 24 Antworten sind gewählt. Die Kontrolle ist noch nicht abgegeben.";
    else if (richtig === 24) status.textContent = "Bestanden. Alle 24 Antworten sind richtig. Die Kontrolle bleibt gesperrt, bis sie mit dem Passwort zurückgesetzt wird.";
    else status.textContent = richtig + " von 24 richtig. Die Kontrolle ist nicht bestanden und bleibt gesperrt. Ein neuer Versuch braucht das Passwort.";
  }
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (state.finish || beschaeftigt) return;
    var fehlend = aktiv.map(function (_, index) { return state.answers[index] ? null : index + 1; }).filter(Boolean);
    if (fehlend.length) {
      if (status) status.textContent = "Noch offen: Frage " + fehlend.join(", ") + ".";
      return;
    }
    state.finish = true;
    speichern();
    benachrichtigen();
    zeichnen();
    if (status) status.focus();
  });
  var resetKnopf = $("lernziel-reset");
  if (resetKnopf) resetKnopf.addEventListener("click", function () {
    if (resetHinweis) resetHinweis.textContent = "";
    if (passwort) passwort.value = "";
    try { if (typeof dialog.showModal === "function") dialog.showModal(); }
    catch (e) { /* Sandbox ohne allow-modals. */ }
    if (dialog && !dialog.open && typeof dialog.show === "function") dialog.show();
    if (passwort) passwort.focus();
  });
  var abbrechen = $("reset-abbrechen");
  if (abbrechen) abbrechen.addEventListener("click", function () { dialog.close(); });
  var resetForm = $("reset-form");
  if (resetForm) resetForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (beschaeftigt) return;
    var wort = passwort ? passwort.value : "";
    beschaeftigt = true;
    passwortPasst(wort).then(function (ok) {
      beschaeftigt = false;
      if (passwort) passwort.value = "";
      if (!ok) {
        if (resetHinweis) resetHinweis.textContent = wort.length === 0 ? "Kein Passwort eingegeben. Der Stand bleibt erhalten." : "Passwort nicht richtig. Der Stand bleibt erhalten.";
        if (passwort) passwort.focus();
        return;
      }
      state = { answers: {}, finish: false, fassung: FASSUNG };
      try { global.localStorage.removeItem(key); } catch (e) { speichern(); }
      dialog.close();
      benachrichtigen();
      zeichnen();
      if (status) status.textContent = "Die Lernzielkontrolle ist zurückgesetzt. Die Einzeltests der Lektionen bleiben unverändert.";
    }).catch(function () {
      beschaeftigt = false;
      if (resetHinweis) resetHinweis.textContent = "Prüfung nicht möglich. Der Stand bleibt erhalten.";
    });
  });
  if (global.addEventListener) global.addEventListener("pageshow", function (event) {
    if (!event || !event.persisted) return;
    var wieder = { answers: {}, finish: false, fassung: FASSUNG };
    var lesbar = false;
    try {
      var roh = global.localStorage.getItem(key);
      if (roh !== null) {
        var gespeichert = JSON.parse(roh);
        if (!gespeichert || typeof gespeichert.answers !== "object" || gespeichert.answers === null || Array.isArray(gespeichert.answers) || typeof gespeichert.finish !== "boolean") throw new Error("ungültig");
        if (gespeichert.fassung !== undefined && gespeichert.fassung !== FASSUNG) throw new Error("ungültig");
        var leerWieder = !gespeichert.finish && Object.keys(gespeichert.answers).length === 0;
        wieder = gespeichert.fassung === FASSUNG || leerWieder
          ? { answers: gespeichert.answers, finish: gespeichert.finish, fassung: FASSUNG }
          : { answers: gespeichert.answers, finish: gespeichert.finish };
        lesbar = true;
      }
    } catch (e) { lesbar = false; }
    if (!lesbar) return;
    state = wieder;
    zeichnen();
  });
  zeichnen();
  if (lesefehler && speicherhinweis) speicherhinweis.textContent = "Der gespeicherte Stand ließ sich nicht lesen. Die Kontrolle startet ohne diesen Stand.";
})(typeof window !== "undefined" ? window : globalThis);
