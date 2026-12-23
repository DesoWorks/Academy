"use strict";
/* Operation HORIZON CONVERGENCE, Arbeitspaket H: ein gesetztes data-gemischt verhindert eine zweite Mischung,
   auch wenn das Attribut leer ist (leerer String ist in JavaScript falsy).
   Echte Browserlaeufe (Chrome ueber das DevTools-Protokoll). Ohne installierten Chrome oder Edge werden sie uebersprungen;
   der Quelltexttest laeuft immer. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const helper = require("./_browser-helper.js");

const nav = fs.readFileSync(path.join(helper.WEB, "js", "navigation.js"), "utf8");
const KEIN_BROWSER = helper.chromePfad() ? false : "kein Chrome oder Edge gefunden";
const SEITE = "_fixtures/mischung-doppelt.html";

const REIHE = (name) => `[].map.call(document.querySelectorAll('input[name="${name}"]'), function(i){return i.value;})`;
const ZUSTAND = (name) => `({
  reihe: ${REIHE(name)},
  hat: document.getElementById("g-${name}").hasAttribute("data-gemischt"),
  wert: document.getElementById("g-${name}").getAttribute("data-gemischt"),
  ausnahme: document.getElementById("g-${name}").getAttribute("data-gemischt-ausnahme"),
  gewaehlt: (function(){ var c = document.querySelector('input[name="${name}"]:checked'); return c ? c.value : null; })()
})`;
const ALLE = ["leer", "gesetzt", "einfach", "mehr-a", "mehr-b", "mehr-c"];
const NAMEN = `({ ${ALLE.map((n) => `"${n}": ${ZUSTAND(n)}`).join(", ")} })`;
const SPEICHER = `(function(){ var o = {}; Object.keys(sessionStorage).filter(function(k){ return k.indexOf("academy.antwortordnung.") === 0; }).forEach(function(k){ o[k] = sessionStorage.getItem(k); }); return o; })()`;
const daten = (p) => ["1", "2", "3", "4", "5", "6"].map((n) => p + n);
const gedreht = (p) => ["2", "3", "4", "5", "6", "1"].map((n) => p + n);
const gleichMenge = (ist, soll, text) => assert.deepEqual([...ist].sort(), [...soll].sort(), text);

test("Quelltext: data-gemischt wird als vorhandenes Attribut geprueft, nicht als Wahrheitswert", () => {
  const block = nav.slice(nav.indexOf("function antwortenMischen"), nav.indexOf("Darstellungsmodus der Academy"));
  assert.match(block, /hasAttribute\("data-gemischt"\)\) return;/);
  assert.equal(/getAttribute\("data-gemischt"\)\)\s*return/.test(block), false, "keine Wahrheitspruefung des Attributwerts");
  assert.equal(/localStorage/.test(block), false);
  assert.equal(/exec\(/.test(nav), false, "kein exec( in navigation.js (Sicherheitstest knowledge-pilot)");
});

test("Browser: leeres und gesetztes data-gemischt verhindern die Mischung, ungemarkte Gruppen werden genau einmal gemischt", { skip: KEIN_BROWSER }, async () => {
  const b = await helper.starte();
  try {
    await b.gehe(SEITE);
    await b.auswerten("sessionStorage.clear(); true");
    await b.gehe(SEITE);
    const z = await b.auswerten(NAMEN);
    assert.deepEqual(b.fehler, [], "keine Skriptfehler: " + b.fehler.join("|"));

    // leeres Attribut: gilt als gemischt, Reihenfolge, Attributwert und Auswahl bleiben unberuehrt
    assert.equal(z.leer.hat, true);
    assert.equal(z.leer.wert, "", "leerer Wert bleibt leer, wird nicht ueberschrieben");
    assert.deepEqual(z.leer.reihe, gedreht("l"), "leeres data-gemischt: keine zweite Mischung");
    assert.equal(z.leer.gewaehlt, "l3");
    assert.equal(z.leer.ausnahme, null, "keine Ausnahmemarkierung");

    // gesetztes Attribut: bleibt wie bisher unberuehrt
    assert.equal(z.gesetzt.wert, "1");
    assert.deepEqual(z.gesetzt.reihe, gedreht("g"), "gesetztes data-gemischt: keine zweite Mischung");
    assert.equal(z.gesetzt.gewaehlt, "g3");

    // Einfachauswahl: eine ungemarkte Gruppe mit vorgewaehlter Antwort wird einmal gemischt, Auswahl und IDs bleiben
    gleichMenge(z.einfach.reihe, daten("e"), "gleiche Options-IDs");
    assert.notDeepEqual(z.einfach.reihe, daten("e"), "Einfachauswahl gemischt");
    assert.equal(z.einfach.wert, "1");
    assert.equal(z.einfach.gewaehlt, "e4", "Auswahl bleibt an ihrer Options-ID");

    // Mehrfachauswahl: mehrere ungemarkte Gruppen auf einer Seite, jede genau einmal, jede mit ihrer eigenen Auswahl
    const erwartet = { "mehr-a": ["a", null], "mehr-b": ["b", "b2"], "mehr-c": ["c", "c5"] };
    for (const [name, [p, auswahl]] of Object.entries(erwartet)) {
      gleichMenge(z[name].reihe, daten(p), name + ": gleiche Options-IDs");
      assert.notDeepEqual(z[name].reihe, daten(p), name + ": gemischt");
      assert.equal(z[name].wert, "1", name);
      assert.equal(z[name].gewaehlt, auswahl, name + ": Auswahl");
    }
    assert.equal(await b.auswerten("document.querySelectorAll('input[type=radio]').length"), 36, "Anzahl der Radios unveraendert");

    // Speicherformat: nur gemischte Gruppen haben eine Sitzungsreihenfolge, markierte nicht
    const speicher = await b.auswerten(SPEICHER);
    const schluessel = Object.keys(speicher).map((k) => k.split(".").pop()).sort();
    assert.deepEqual(schluessel, ["einfach", "mehr-a", "mehr-b", "mehr-c"]);
    assert.deepEqual(JSON.parse(speicher[Object.keys(speicher).find((k) => k.endsWith(".einfach"))]), z.einfach.reihe, "gespeicherte Reihenfolge entspricht der Anzeige");
  } finally { await b.beenden(); }
});

test("Browser: eine zweite Mischung findet nicht statt, auch nicht bei spaeter eingefuegten Gruppen", { skip: KEIN_BROWSER }, async () => {
  const b = await helper.starte();
  try {
    await b.gehe(SEITE);
    await b.auswerten("sessionStorage.clear(); true");
    await b.gehe(SEITE);
    const vorher = await b.auswerten(NAMEN);
    const speicherVorher = await b.auswerten(SPEICHER);

    // Jede DOM-Aenderung loest die Beobachtung erneut aus. Dazu eine spaeter eingefuegte Gruppe mit leerem Attribut
    // und eine spaeter eingefuegte ungemarkte Gruppe.
    await b.auswerten(`(function(){
      document.getElementById("questions").appendChild(document.createElement("p"));
      gruppeBauen("spaet-leer", "s", "", null);
      gruppeBauen("spaet-frei", "t", null, null);
      document.getElementById("questions").appendChild(document.createElement("p"));
      return true;
    })()`);
    await new Promise((r) => setTimeout(r, 300));

    const nachher = await b.auswerten(NAMEN);
    assert.deepEqual(nachher, vorher, "Reihenfolge, Attribute und Auswahl aller Gruppen nach erneuter Beobachtung unveraendert");
    const speicherNachher = await b.auswerten(SPEICHER);
    for (const k of Object.keys(speicherVorher)) assert.equal(speicherNachher[k], speicherVorher[k], "Sitzungsspeicher unveraendert: " + k);
    assert.equal(Object.keys(speicherNachher).some((k) => k.endsWith(".spaet-leer")), false, "leeres data-gemischt schreibt keine Sitzungsreihenfolge");

    const spaetLeer = await b.auswerten(ZUSTAND("spaet-leer"));
    assert.deepEqual(spaetLeer.reihe, gedreht("s"), "spaet eingefuegte Gruppe mit leerem data-gemischt wird nicht gemischt");
    assert.equal(spaetLeer.wert, "");
    const spaetFrei = await b.auswerten(ZUSTAND("spaet-frei"));
    gleichMenge(spaetFrei.reihe, daten("t"));
    assert.notDeepEqual(spaetFrei.reihe, daten("t"), "spaet eingefuegte ungemarkte Gruppe wird einmal gemischt");
    assert.equal(spaetFrei.wert, "1");

    // Das gesetzte Attribut an der bereits gemischten Gruppe ist der Schutz: ein weiterer Anstoss aendert nichts mehr
    await b.auswerten(`document.getElementById("questions").appendChild(document.createElement("span")); true`);
    await new Promise((r) => setTimeout(r, 300));
    assert.deepEqual((await b.auswerten(ZUSTAND("spaet-frei"))).reihe, spaetFrei.reihe, "dritte Beobachtung: gleiche Reihenfolge");
    assert.deepEqual(await b.auswerten(NAMEN), vorher);
    assert.deepEqual(b.fehler, []);
  } finally { await b.beenden(); }
});
