"use strict";
/* Operation HORIZON SOLSTICE, Arbeitspaket F: Antwort-Randomisierung vervollstaendigen.
   Echte Browserlaeufe (Chrome ueber das DevTools-Protokoll) fuer Struktur, Ausnahmen, Wiederherstellung und Tastatur.
   Ohne installierten Chrome oder Edge werden die Browsertests uebersprungen; die Unit-Tests laufen immer. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const helper = require("./_browser-helper.js");

const web = helper.WEB;
const nav = fs.readFileSync(path.join(web, "js", "navigation.js"), "utf8");
const KEIN_BROWSER = helper.chromePfad() ? false : "kein Chrome oder Edge gefunden";

function kern() {
  const m = nav.match(/\/\*MISCH-START\*\/([\s\S]*?)\/\*MISCH-ENDE\*\//);
  assert.ok(m, "Marker der Mischfunktion fehlen");
  const ctx = {};
  vm.runInNewContext(m[1] + "\nthis.mischen = mischOrdnung; this.position = positionsabhaengig;", ctx);
  return ctx;
}

test("Erkennung: positionsabhaengige Optionen werden erkannt, neutrale nicht", () => {
  const { position } = kern();
  for (const t of [
    "Alle oben genannten Aussagen sind richtig.",
    "Keine der anderen Antworten.",
    "Beide Aussagen sind richtig.",
    "Antwort B ist richtig.",
    "Option 2 trifft zu.",
    "A) erste Moeglichkeit",
    "Modell A und B sind gleich.",
    "Siehe oben.",
    "Die obige Aussage stimmt.",
    "Die zweite Antwort stimmt."
  ]) assert.equal(position([t, "neutral"]), true, t);
  for (const t of [
    "Geschaeftskundschaft, weil sie eine IT-Leistung beauftragt.",
    "Vorher mit der verantwortlichen Person abstimmen",
    "Zum Support-Team innerhalb der IT-Service-Abteilung",
    "Die Organisation, die Leistungen anbietet oder Waren herstellt",
    "Zuerst den Zweck nennen, dann die wichtigen Informationen."
  ]) assert.equal(position([t]), false, t);
});

test("Quelltext: Lernfeld folgt aus dem Seitennamen, Lernzielkontrollen und Fremdmischer bleiben ausgenommen", () => {
  const block = nav.slice(nav.indexOf("function antwortenMischen"), nav.indexOf("Darstellungsmodus der Academy"));
  assert.match(block, /page\.match\(\/\^\(lf\\d\+\)-\/\)/, "Lernfeld aus dem Seitennamen");
  assert.equal(/exec\(/.test(nav), false, "kein exec( in navigation.js (Sicherheitstest knowledge-pilot)");
  assert.match(block, /\^lf\(1\|2\|4\|5\|6\|7\)\$/);
  assert.match(block, /lernziel\|kontrolle\|abnahme/);
  assert.match(block, /data-ohne-mischung/);
  assert.match(block, /data-gemischt/);
  assert.equal(/localStorage/.test(block), false);
});

const gegen = {
  async fixture(b, seite, abfrage) {
    await b.gehe("_fixtures/mischung.html" + (seite ? "?page=" + seite : ""));
    return b.auswerten(abfrage);
  }
};
const REIHE = (name) => `[].map.call(document.querySelectorAll('input[name="${name}"]'), function(i){return i.value;})`;
const GRUPPEN = `(function(){
  var gr=[], seen=[];
  [].forEach.call(document.querySelectorAll('input[type=radio]'), function(i){
    var l=i.closest('label'), g=l&&l.parentElement;
    if(g && seen.indexOf(g)<0){ seen.push(g); gr.push({name:i.getAttribute('name'), n:g.querySelectorAll('input[type=radio]').length, gemischt:g.getAttribute('data-gemischt'), ausnahme:g.getAttribute('data-gemischt-ausnahme')}); }
  });
  return gr;
})()`;

test("Browser: Fixture, Strukturen, Ausnahmen, positionsabhaengige Gruppe bleibt stabil", { skip: KEIN_BROWSER }, async () => {
  const b = await helper.starte();
  try {
    const normal = ["a1", "a2", "a3", "a4", "a5", "a6"];
    const mit = (p) => normal.map((w) => p + w);
    const r = await gegen.fixture(b, "", `({
      normal: ${REIHE("normal")}, optionen: ${REIHE("optionen-klasse")}, rollen: ${REIHE("rollen")},
      positional: ${REIHE("positional")}, buchstabe: ${REIHE("buchstabe")}, ausgenommen: ${REIHE("ausgenommen")},
      eigene: ${REIHE("eigene")}, legende: ${REIHE("mit-legende")}, vorgewaehlt: ${REIHE("vorgewaehlt")},
      gruppen: ${GRUPPEN},
      hinweisStelle: document.getElementById("hinweis-mitte").parentElement.children[1].id,
      vorgewaehltWert: document.querySelector('input[name="vorgewaehlt"]:checked').value,
      anzahl: document.querySelectorAll('input[type=radio]').length
    })`);
    assert.deepEqual(b.fehler, [], "keine Skriptfehler: " + b.fehler.join("|"));
    const gleichMenge = (ist, soll) => assert.deepEqual([...ist].sort(), [...soll].sort());
    // vorher ungemischte Strukturen: .opts, .options, .rollen-optionen
    gleichMenge(r.normal, normal);
    gleichMenge(r.optionen, mit("o"));
    gleichMenge(r.rollen, mit("r"));
    assert.notDeepEqual(r.normal, normal, ".opts gemischt");
    assert.notDeepEqual(r.optionen, mit("o"), ".options gemischt");
    assert.notDeepEqual(r.rollen, mit("r"), ".rollen-optionen gemischt");
    // positionsabhaengig und ausgenommen: Datenreihenfolge unveraendert
    assert.deepEqual(r.positional, ["p1", "p2", "p3", "p4"]);
    assert.deepEqual(r.buchstabe, ["b1", "b2", "b3"]);
    assert.deepEqual(r.ausgenommen, mit("x"));
    // bereits gemischte Gruppe (eigene Mischung) wird nicht ein zweites Mal angefasst
    assert.deepEqual(r.eigene, ["ea2", "ea3", "ea4", "ea5", "ea6", "ea1"]);
    // Geschwister bleiben an ihrer Stelle, Auswahl bleibt erhalten
    gleichMenge(r.legende, mit("l"));
    assert.equal(r.hinweisStelle, "hinweis-mitte");
    assert.equal(r.vorgewaehltWert, "va4");
    // Fixture: 6 (normal) + 6 (options) + 6 (rollen) + 4 (positional) + 3 (buchstabe) + 6 (ausgenommen) + 6 (eigene) + 6 (mit-legende) + 6 (vorgewaehlt)
    assert.equal(r.anzahl, 49, "Anzahl der Radios unveraendert");
    const grund = Object.fromEntries(r.gruppen.map((g) => [g.name, g.ausnahme || (g.gemischt === "1" ? "gemischt" : "-")]));
    assert.equal(grund.positional, "positionsabhaengig");
    assert.equal(grund.buchstabe, "positionsabhaengig");
    assert.equal(grund.ausgenommen, "ohne-mischung");
    assert.equal(grund.normal, "gemischt");
    assert.equal(grund.vorgewaehlt, "gemischt");
    // Neuladen derselben Sitzung: gleiche Reihenfolge
    const nach = await gegen.fixture(b, "", `({ normal: ${REIHE("normal")}, optionen: ${REIHE("optionen-klasse")}, vorgewaehlt: ${REIHE("vorgewaehlt")}, positional: ${REIHE("positional")} })`);
    assert.deepEqual(nach.normal, r.normal);
    assert.deepEqual(nach.optionen, r.optionen);
    assert.deepEqual(nach.vorgewaehlt, r.vorgewaehlt);
    assert.deepEqual(nach.positional, ["p1", "p2", "p3", "p4"]);
  } finally { await b.beenden(); }
});

test("Browser: Seiten ausserhalb des Geltungsbereichs bleiben von der zentralen Mischung unberuehrt", { skip: KEIN_BROWSER }, async () => {
  const b = await helper.starte();
  try {
    for (const seite of ["lf3-fixture", "lf1-fixture-lernziel", "lf6-fixture-kontrolle", "lf8-fixture", "lf9-fixture", "lf3-fixture-abnahme"]) {
      const g = await gegen.fixture(b, seite, GRUPPEN);
      assert.ok(g.length > 0);
      assert.deepEqual(g.filter((x) => x.gemischt === "1" && x.name === "normal"), [], seite + ": nicht zentral gemischt");
      assert.deepEqual(await b.auswerten(REIHE("normal")), ["a1", "a2", "a3", "a4", "a5", "a6"], seite + ": Datenreihenfolge");
    }
    // Gegenprobe: erlaubte Seiten werden gemischt, auch ohne data-lernfeld
    for (const seite of ["lf1-fixture", "lf2-fixture", "lf4-fixture", "lf5-fixture", "lf6-fixture", "lf7-fixture", "lf3-fehlerbild-protokoll"]) {
      const g = await gegen.fixture(b, seite, GRUPPEN);
      assert.equal(g.find((x) => x.name === "normal").gemischt, "1", seite);
    }
  } finally { await b.beenden(); }
});

test("Browser: alle Modulseiten, Erfassung der Radiogruppen", { skip: KEIN_BROWSER }, async () => {
  const b = await helper.starte();
  try {
    const seiten = fs.readdirSync(path.join(web, "module")).filter((f) => f.endsWith(".html"));
    const imBereich = (s) => (/^lf(1|2|4|5|6|7)-/.test(s) || s === "lf3-fehlerbild-protokoll.html") && !/(lernziel|kontrolle|abnahme)/.test(s);
    const bericht = { gemischt: 0, ausnahmen: [], stumm: [], draussen: [], seiten: 0 };
    for (const s of seiten) {
      await b.gehe("module/" + s);
      const gr = await b.auswerten(GRUPPEN);
      if (!gr.length) continue;
      if (imBereich(s)) {
        bericht.seiten++;
        for (const g of gr) {
          if (g.gemischt === "1") bericht.gemischt++;
          else if (g.ausnahme) bericht.ausnahmen.push(s + ":" + g.name + ":" + g.ausnahme);
          else bericht.stumm.push(s + ":" + g.name);
        }
      } else {
        bericht.draussen.push(...gr.filter((g) => g.gemischt === "1").map((g) => s + ":" + g.name));
      }
    }
    fs.writeFileSync(path.join(require("node:os").tmpdir(), "horizon-mischung-erfassung.json"), JSON.stringify(bericht, null, 1));
    assert.deepEqual(b.fehler, [], "keine Skriptfehler beim Laden: " + b.fehler.slice(0, 3).join("|"));
    assert.deepEqual(bericht.stumm, [], "jede Radiogruppe im Bereich ist gemischt oder mit Grund ausgenommen");
    assert.deepEqual(bericht.draussen, [], "keine zentrale Mischung ausserhalb des Bereichs");
    assert.ok(bericht.seiten >= 40, "Seiten im Bereich: " + bericht.seiten);
    assert.ok(bericht.gemischt >= 150, "gemischte Gruppen: " + bericht.gemischt);
  } finally { await b.beenden(); }
});

const MARKT = "module/lf1-markt-kundschaft.html";
const MARKT_DATEN = `window.LF1_MARKT`;

test("Browser: Markt und Kundschaft, Bewertung, Speicher und Wiederherstellung nach Neuladen", { skip: KEIN_BROWSER }, async () => {
  const b = await helper.starte();
  try {
    await b.gehe(MARKT);
    await b.auswerten("localStorage.clear(); sessionStorage.clear(); true");
    await b.gehe(MARKT);
    const start = await b.auswerten(`${MARKT_DATEN}.QUESTIONS.map(function(f){ return f.id; })`);
    // Reihenfolge je Frage aus dem DOM lesen
    const ordnung = await b.auswerten(`(function(){
      var out = {};
      ${MARKT_DATEN}.QUESTIONS.forEach(function(f){ out[f.id] = [].map.call(document.querySelectorAll('input[name="'+f.id+'"]'), function(i){return i.value;}); });
      return out;
    })()`);
    const daten = await b.auswerten(`(function(){ var o={}; ${MARKT_DATEN}.QUESTIONS.forEach(function(f){ o[f.id] = { ids: f.options.map(function(x){return x.id;}), richtig: f.correct }; }); return o; })()`);
    assert.ok(start.length === 4);
    for (const id of Object.keys(daten)) {
      assert.deepEqual([...ordnung[id]].sort(), [...daten[id].ids].sort(), id + ": gleiche Options-IDs");
      assert.notDeepEqual(ordnung[id], daten[id].ids, id + ": Anzeige weicht von der Datenreihenfolge ab");
    }
    // Antworten waehlen: q2 bewusst falsch, die uebrigen richtig
    const gewaehlt = {};
    for (const id of Object.keys(daten)) {
      const wert = id === "q2" ? daten[id].ids.find((w) => w !== daten[id].richtig) : daten[id].richtig;
      gewaehlt[id] = wert;
      await b.auswerten(`document.querySelector('input[name="${id}"][value="${wert}"]').click(); true`);
    }
    await b.auswerten(`document.getElementById("check").click(); true`);
    const gespeichert = await b.auswerten(`JSON.parse(localStorage.getItem(${MARKT_DATEN}.KEY))`);
    assert.deepEqual(gespeichert.answers, gewaehlt, "Speicherformat: Frage-ID auf Options-ID");
    assert.equal(gespeichert.checked, true);
    const vorher = await b.auswerten(`document.getElementById("result").textContent`);
    assert.match(vorher, /Teilweise richtig/);
    assert.match(vorher, /✗ Noch nicht richtig: Aufgabe 2/);

    // Neuladen: gleiche Reihenfolge, gleiche Auswahl, gleiche Bewertung
    await b.gehe(MARKT);
    const nach = await b.auswerten(`(function(){
      var o = { ordnung: {}, gewaehlt: {} };
      ${MARKT_DATEN}.QUESTIONS.forEach(function(f){
        o.ordnung[f.id] = [].map.call(document.querySelectorAll('input[name="'+f.id+'"]'), function(i){return i.value;});
        var c = document.querySelector('input[name="'+f.id+'"]:checked'); o.gewaehlt[f.id] = c ? c.value : null;
      });
      o.ergebnis = document.getElementById("result").textContent; o.sichtbar = !document.getElementById("result").hidden;
      o.storage = JSON.parse(localStorage.getItem(${MARKT_DATEN}.KEY));
      return o;
    })()`);
    assert.deepEqual(nach.ordnung, ordnung, "Reihenfolge nach dem Neuladen stabil");
    assert.deepEqual(nach.gewaehlt, gewaehlt, "gespeicherte Antworten kommen an der richtigen Options-ID an");
    assert.equal(nach.sichtbar, true);
    assert.equal(nach.ergebnis, vorher, "Bewertung nach dem Neuladen identisch");
    assert.deepEqual(nach.storage.answers, gewaehlt, "Speicher unveraendert");
    assert.deepEqual(b.fehler, []);
  } finally { await b.beenden(); }
});

test("Browser: Betrieb und Rolle (rollen-optionen), Bewertung ueber Options-ID", { skip: KEIN_BROWSER }, async () => {
  const b = await helper.starte();
  try {
    const seite = "module/lf1-ausbildungsbetrieb.html";
    await b.gehe(seite);
    await b.auswerten("localStorage.clear(); sessionStorage.clear(); true");
    await b.gehe(seite);
    const r = await b.auswerten(`(function(){
      var q = window.LF1_BETRIEB.QUESTIONS, out = [];
      q.forEach(function(f){
        var dom = [].map.call(document.querySelectorAll('input[name="'+f.id+'"]'), function(i){return i.value;});
        out.push({ id: f.id, dom: dom, daten: f.options.map(function(o){return o.value;}), richtig: f.correct });
      });
      return out;
    })()`);
    for (const f of r) {
      assert.deepEqual([...f.dom].sort(), [...f.daten].sort());
      assert.notDeepEqual(f.dom, f.daten, f.id + ": gemischt");
    }
    for (const f of r) await b.auswerten(`document.querySelector('input[name="${f.id}"][value="${f.richtig}"]').click(); true`);
    await b.auswerten(`document.getElementById("antworten-pruefen").click(); true`);
    const erg = await b.auswerten(`({ titel: document.querySelector("#rollen-ergebnis h3").textContent, key: window.LF1_BETRIEB.KEY, state: JSON.parse(localStorage.getItem(window.LF1_BETRIEB.KEY)) })`);
    assert.equal(erg.titel, "Alle Antworten richtig");
    assert.deepEqual(erg.state.answers, Object.fromEntries(r.map((f) => [f.id, f.richtig])));
  } finally { await b.beenden(); }
});

test("Browser: .opts-Lektion (LF1 Handlungsspielraum) gemischt, Auswahl nach dem Neuladen an der richtigen ID", { skip: KEIN_BROWSER }, async () => {
  const b = await helper.starte();
  try {
    const seite = "module/lf1-handlungsspielraum.html";
    await b.gehe(seite);
    await b.auswerten("localStorage.clear(); sessionStorage.clear(); true");
    await b.gehe(seite);
    const gr = await b.auswerten(GRUPPEN);
    assert.ok(gr.length >= 3);
    assert.ok(gr.every((g) => g.gemischt === "1"), JSON.stringify(gr));
    const gewaehlt = await b.auswerten(`(function(){
      var o = {};
      [].forEach.call(document.querySelectorAll('#questions .opts'), function(g){
        var i = g.querySelectorAll('input[type=radio]')[1]; i.click(); o[i.getAttribute('name')] = i.value;
      });
      document.getElementById("check").click();
      return o;
    })()`);
    const ordnung = await b.auswerten(`(function(){ var o={}; [].forEach.call(document.querySelectorAll('input[type=radio]'), function(i){ (o[i.getAttribute('name')] = o[i.getAttribute('name')] || []).push(i.value); }); return o; })()`);
    await b.gehe(seite);
    const nach = await b.auswerten(`(function(){
      var o = { gewaehlt: {}, ordnung: {} };
      [].forEach.call(document.querySelectorAll('input[type=radio]'), function(i){ var n=i.getAttribute('name'); (o.ordnung[n] = o.ordnung[n] || []).push(i.value); if (i.checked) o.gewaehlt[n] = i.value; });
      return o;
    })()`);
    assert.deepEqual(nach.ordnung, ordnung, "Reihenfolge stabil");
    assert.deepEqual(nach.gewaehlt, gewaehlt, "Auswahl an der gespeicherten Options-ID");
  } finally { await b.beenden(); }
});

test("Browser: Tastaturbedienung folgt der angezeigten Reihenfolge", { skip: KEIN_BROWSER }, async () => {
  const b = await helper.starte();
  try {
    await b.gehe(MARKT);
    await b.auswerten("localStorage.clear(); sessionStorage.clear(); true");
    await b.gehe(MARKT);
    await b.auswerten(`document.querySelector('[data-step="uebung"]').click(); true`);
    const aktuell = () => b.auswerten(`(function(){ var c = document.querySelector('input[name="q1"]:checked'); return c ? c.value : null; })()`);
    const dom = await b.auswerten(REIHE("q1"));
    await b.auswerten(`document.querySelector('input[name="q1"]').focus(); true`);
    await b.taste("ArrowDown", "ArrowDown", 40);
    assert.equal(await aktuell(), dom[1], "Pfeil runter waehlt die zweite angezeigte Option");
    await b.taste("ArrowDown", "ArrowDown", 40);
    assert.equal(await aktuell(), dom[2], "Pfeil runter waehlt die dritte angezeigte Option");
    await b.taste("ArrowUp", "ArrowUp", 38);
    assert.equal(await aktuell(), dom[1], "Pfeil hoch geht zurueck");
    const g = await b.auswerten(`JSON.parse(localStorage.getItem(window.LF1_MARKT.KEY)).answers.q1`);
    assert.equal(g, dom[1], "die Auswahl per Tastatur wird mit der Options-ID gespeichert");
    await b.taste("Tab", "Tab", 9);
    assert.equal(await b.auswerten(`document.activeElement.getAttribute("name")`), "q2", "Tab springt in die naechste Frage");
    await b.auswerten(`document.getElementById("check").focus(); true`);
    await b.taste("Enter", "Enter", 13, 0, "\r");
    assert.equal(await b.auswerten(`document.getElementById("result").hidden`), false, "Enter auf Antworten pruefen zeigt das Ergebnis");
    assert.deepEqual(b.fehler, []);
  } finally { await b.beenden(); }
});
