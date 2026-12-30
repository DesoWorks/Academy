"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const web = path.join(__dirname, "../modules/it-systemintegration/web");
const SEITEN = ["anfrage", "fragen", "level", "notiz", "sla", "status", "kontakt", "ursache", "loesung", "gespraech", "qualitaet"];
const lies = (rel) => fs.readFileSync(path.join(web, rel), "utf8");
const norm = (s) => String(s).toLowerCase().replace(/[„“”"«».,:;!?()]/g, "").replace(/\s+/g, " ").trim();

function ladePraxis() {
  const ctx = vm.createContext({});
  vm.runInContext(lies("js/lf6-praxis.js"), ctx);
  return ctx.LF6_PRAXIS;
}
function ladeKontrolle() {
  const ctx = vm.createContext({});
  vm.runInContext(lies("js/lf6-kontrolle.js"), ctx);
  vm.runInContext(lies("js/lf6-kontrolle-rest.js"), ctx);
  return ctx.LF6_KONTROLLE;
}
function seitenFragen(id) {
  const t = lies("js/lf6-" + id + ".js");
  const s = t.indexOf("var Q = [");
  const e = t.indexOf("];", s);
  assert.ok(s >= 0 && e > s, "Fragenliste in lf6-" + id + ".js gefunden");
  return vm.runInNewContext("(function(){" + t.slice(s, e + 2) + " return Q; })()");
}

test("LF6: jede der elf Seiten hat einen prüfbaren Praxisfall", () => {
  const P = ladePraxis();
  for (const id of SEITEN) {
    const seite = "lf6-" + id;
    const d = P.DATEN[seite];
    assert.ok(d, seite + " hat Praxisdaten");
    assert.ok(d.punkte.length >= 4, seite + " hat mindestens vier Punkte");
    const ids = new Set();
    for (const p of d.punkte) {
      assert.ok(!ids.has(p.id), seite + ": Punkt-ID eindeutig");
      ids.add(p.id);
      const wahl = P.wahlVon(seite, p).map((w) => w.id);
      assert.ok(wahl.length >= 2, seite + "/" + p.id + " hat Auswahl");
      assert.ok(wahl.includes(p.richtig), seite + "/" + p.id + " Schlüssel liegt in der Auswahl");
      assert.ok(p.warum && p.tipp, seite + "/" + p.id + " hat Begründung und Tipp");
    }
    const alle = Object.fromEntries(d.punkte.map((p) => [p.id, p.richtig]));
    const ok = P.auswerten(seite, alle);
    assert.equal(ok.alleRichtig, true, seite + ": Musterlösung besteht");
    const p0 = d.punkte[0];
    const falsch = P.wahlVon(seite, p0).find((w) => w.id !== p0.richtig).id;
    const ev = P.auswerten(seite, Object.assign({}, alle, { [p0.id]: falsch }));
    assert.equal(ev.alleRichtig, false);
    assert.equal(ev.falsch, 1);
    assert.match(ev.ergebnisse[0].rueckmeldung, /^Passt noch nicht\. /);
    assert.equal(P.auswerten(seite, {}).leer, d.punkte.length, seite + ": leere Abgabe besteht nicht");
    assert.equal(P.auswerten(seite, { [p0.id]: "erfunden" }).ergebnisse[0].status, "leer", seite + ": ungültige Auswahl zählt nicht");
  }
});

test("LF6: Praxisbereich ist auf jeder Seite eingebunden", () => {
  for (const id of SEITEN) {
    const h = lies("module/lf6-" + id + ".html");
    assert.equal((h.match(/<section id="praxis"/g) || []).length, 1, id + ": genau ein Praxisbereich");
    const sx = h.indexOf('id="exercise"');
    const px = h.indexOf('id="praxis"');
    assert.ok(sx >= 0 && px > sx, id + ": Praxisbereich steht im Übungsschritt");
    const a = h.indexOf('src="../js/lf6-' + id + '.js"');
    const b = h.indexOf('src="../js/lf6-praxis.js"');
    assert.ok(a >= 0 && b > a, id + ": lf6-praxis.js wird nach dem Seitenskript geladen");
  }
});

test("LF6: bewertete Seitenübungen behalten alle IDs, die fortschritt.js erwartet", () => {
  const f = fs.readFileSync(path.join(web, "js/fortschritt.js"), "utf8");
  for (const id of SEITEN) {
    const block = f.match(new RegExp('if \\(id === "lf6-' + id + '"\\) \\{[\\s\\S]*?return ([^;]+);'));
    assert.ok(block, "fortschritt.js prüft lf6-" + id);
    const erwartet = [...block[1].matchAll(/\.(q\d) === "([^"]+)"/g)].map((m) => [m[1], m[2]]);
    assert.equal(erwartet.length, 4);
    const Q = seitenFragen(id);
    for (const [q, opt] of erwartet) {
      const frage = Q.find((x) => x.id === q);
      assert.ok(frage, id + "/" + q + " existiert");
      assert.equal(frage.correct, opt, id + "/" + q + " Schlüssel unverändert");
      assert.ok(frage.options.some((o) => o.id === opt), id + "/" + q + " Option " + opt + " existiert");
    }
  }
});

test("LF6: keine Doppelverneinung in Seitenfragen", () => {
  for (const id of SEITEN) {
    for (const q of seitenFragen(id)) {
      assert.doesNotMatch(q.prompt, /\bnicht\?\s*$/, id + "/" + q.id + " fragt nicht verneint");
      const richtig = q.options.find((o) => o.id === q.correct);
      assert.doesNotMatch(richtig.label, /^(Keine?|Nicht)\b/, id + "/" + q.id + " richtige Antwort ist nicht verneint formuliert");
    }
  }
});

test("LF6-Kontrolle: Fassung 2 bewertet mit der Soll-Liste aus fortschritt.js", () => {
  const K = ladeKontrolle();
  const f = fs.readFileSync(path.join(web, "js/fortschritt.js"), "utf8");
  const soll = JSON.parse(f.match(/"lf6-kontrolle": (\[[^\]]+\])/)[1]);
  assert.equal(K.FASSUNG, 2);
  assert.equal(K.FRAGEN.length, 24);
  assert.equal(K.FRAGEN_V1.length, 24);
  assert.deepEqual(Array.from(K.FRAGEN, (q) => q.richtig), soll);
  assert.deepEqual(Array.from(K.FRAGEN_V1, (q) => q.richtig), soll, "Altfassung bleibt bewertbar");
  assert.equal(K.fragenFuer(2), K.FRAGEN);
  assert.equal(K.fragenFuer(undefined), K.FRAGEN_V1);
  for (const q of K.FRAGEN) {
    assert.equal(q.optionen.length, 3);
    assert.equal(new Set(q.optionen.map(norm)).size, 3, "Optionen unterscheiden sich");
  }
});

test("LF6-Kontrolle: Fassung 2 ist nicht wortgleich mit Lektionen oder Altfassung", () => {
  const K = ladeKontrolle();
  const seitenTexte = new Set();
  for (const id of SEITEN) {
    for (const q of seitenFragen(id)) {
      seitenTexte.add(norm(q.prompt));
      q.options.forEach((o) => seitenTexte.add(norm(o.label)));
    }
  }
  const alt = new Set(K.FRAGEN_V1.map((q) => norm(q.text)));
  const html = SEITEN.map((id) => norm(lies("module/lf6-" + id + ".html").replace(/<[^>]+>/g, " "))).join(" ");
  for (const q of K.FRAGEN) {
    const t = norm(q.text);
    assert.ok(!seitenTexte.has(t), "Frage nicht aus einer Seitenübung übernommen: " + q.text);
    assert.ok(!alt.has(t), "Frage nicht aus Fassung 1 übernommen: " + q.text);
    assert.ok(!html.includes(t), "Frage steht nicht im Seitentext: " + q.text);
    const richtig = norm(q.optionen[q.richtig.charCodeAt(0) - 97]);
    assert.ok(!seitenTexte.has(richtig), "Richtige Antwort nicht wortgleich aus einer Seitenübung: " + richtig);
  }
});

test("LF6-Kontrolle: Rückmeldung doppelt kein Richtig", () => {
  const K = ladeKontrolle();
  for (const q of K.FRAGEN.concat(K.FRAGEN_V1)) {
    const falsch = q.richtig === "a" ? "b" : "a";
    const tf = K.hinweisText(q, falsch);
    assert.match(tf, /^Nicht richtig\. /);
    assert.doesNotMatch(tf, /Nicht richtig\. Richtig/);
    assert.match(K.hinweisText(q, q.richtig), /^Richtig\. (?!Richtig)/);
  }
  const h = lies("module/lf6-kontrolle.html");
  assert.match(h, /<p id="alter-versuch" hidden>/);
});

test("LF6 ist inhaltlich fertig", () => {
  const daten = fs.readFileSync(path.join(web, "js/module-daten.js"), "utf8");
  const zeile = daten.split(/\r?\n/).find((z) => /id: "lf6"/.test(z));
  assert.ok(zeile, "LF6-Eintrag gefunden");
  assert.match(zeile, /abdeckung: "inhaltlich"/);
});
