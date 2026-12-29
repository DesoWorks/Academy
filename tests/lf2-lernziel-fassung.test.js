"use strict";
/* LF2 J3: Fragenfassung 2 (Transfer statt Wiedererkennung). Fassung 1 bleibt nur lesbar und kann nicht mehr bestehen. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const JS = path.join(__dirname, "..", "modules", "it-systemintegration", "web", "js");
const UEBUNGEN = ["kundenbedarf", "kriterien", "sichere-auswahl", "technische-daten", "varianten", "energie",
  "angebote", "angebot", "beschaffung", "einrichten", "uebergabe", "auswertung"];

function lernziel() {
  const ctx = {};
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(JS, "lf2-lernziel.js"), "utf8"), ctx);
  vm.runInContext(fs.readFileSync(path.join(JS, "lf2-lernziel-rest.js"), "utf8"), ctx);
  return ctx.LF2_LERNZIEL;
}
function prompts() {
  const liste = [];
  for (const id of UEBUNGEN) {
    const s = fs.readFileSync(path.join(JS, "lf2-" + id + ".js"), "utf8");
    for (const m of s.matchAll(/prompt:\s*"((?:[^"\\]|\\.)*)"/g)) liste.push(JSON.parse('"' + m[1] + '"'));
  }
  return liste;
}
function fortschritt() {
  const store = {};
  const ctx = { localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } }, setTimeout, dispatchEvent() {} };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(JS, "fortschritt.js"), "utf8"), ctx);
  return { store, L: ctx.LERNFORTSCHRITT };
}
const KEY = "it-ausbildung.lf2-lernziel.v1";
const antworten = (F) => Object.fromEntries(F.map((f, i) => [i, f.richtig]));

test("Fassung 2: 24 Fragen mit drei Optionen und gültigem Schlüssel", () => {
  const api = lernziel();
  assert.equal(api.FASSUNG, 2);
  assert.equal(api.FRAGEN.length, 24);
  assert.equal(api.FRAGEN_V1.length, 24, "Fassung 1 bleibt für Altstände lesbar");
  for (const f of api.FRAGEN) {
    assert.equal(f.optionen.length, 3, f.text);
    assert.ok(["a", "b", "c"].includes(f.richtig), f.text);
    assert.ok(f.hinweis.length > 20, f.text);
    assert.doesNotMatch(f.hinweis, /^\s*(Richtig|Nicht richtig|Noch nicht)\./);
  }
  assert.equal(new Set(api.FRAGEN.map((f) => f.text)).size, 24, "keine doppelten Fragen");
});

test("Keine Frage ist wortgleich mit einem Übungs-prompt oder enthält ihn", () => {
  const api = lernziel();
  const liste = prompts();
  assert.equal(liste.length, 65, "alle LF2-Übungs-prompts gefunden");
  const norm = (t) => t.toLowerCase().replace(/\s+/g, " ").trim();
  const set = new Set(liste.map(norm));
  api.FRAGEN.forEach((f, i) => {
    assert.ok(!set.has(norm(f.text)), "Frage " + (i + 1) + " ist wortgleich mit einem prompt");
    for (const p of liste) assert.ok(!norm(f.text).includes(norm(p)), "Frage " + (i + 1) + " enthält einen prompt");
  });
});

test("Richtige Position verteilt, keine Serie gleicher Endpositionen", () => {
  const F = lernziel().FRAGEN;
  const zaehl = { a: 0, b: 0, c: 0 };
  F.forEach((f) => zaehl[f.richtig]++);
  for (const b of ["a", "b", "c"]) assert.ok(zaehl[b] >= 6, "Position " + b + " zu selten: " + JSON.stringify(zaehl));
  const folge = F.map((f) => f.richtig).join("");
  assert.doesNotMatch(folge, /(.)\1\1/, "drei gleiche Positionen in Folge: " + folge);
  assert.notEqual(new Set(folge.slice(-7)).size, 1);
});

test("Frage 19 unterscheidet geplanten Termin und verbindliche Zusage", () => {
  const f = lernziel().FRAGEN[18];
  assert.match(f.text, /geplanten Termin/);
  assert.doesNotMatch(f.text, /zugesagten Termin/);
  assert.equal(f.richtig, "c", "Antwort C bleibt die einzige sachgerechte Auswahl");
  assert.match(f.optionen[2], /als offen nennen/);
});

test("Eigene Nachweise: Filter montiert, Rollenfehler, Laufzeitwechsel", () => {
  const F = lernziel().FRAGEN;
  const richtig = (i) => F[i - 1].optionen["abc".indexOf(F[i - 1].richtig)];
  assert.match(F[20].text, /Blickschutzfilter ist montiert/);
  assert.match(F[20].text, /lesbar/);
  assert.match(richtig(21), /zurückstellen/);
  assert.match(F[21].text, /Standardkonto/);
  assert.match(F[21].text, /Administratorkonto/);
  assert.match(richtig(22), /Standardrolle/);
  assert.match(richtig(22), /erneut anmelden/);
  assert.match(F[14].text, /nach zwei Jahren/);
  assert.match(richtig(15), /zwei Jahren ist L günstiger/);
});

test("Rechenfragen stimmen mit ihrem Schlüssel überein", () => {
  const F = lernziel().FRAGEN;
  const r = (i) => F[i - 1].optionen["abc".indexOf(F[i - 1].richtig)];
  assert.equal(3 * 4 + 5 * 3 + 4 * 3, 39); assert.equal(5 * 4 + 3 * 3 + 3 * 3, 38); assert.match(r(9), /39 zu 38/);
  assert.equal(22 * 8 + 0.4 * 16, 182.4); assert.match(r(11), /^182,4 Wh/);
  assert.match(r(12), /^15,00 Euro/);
  assert.equal(380 + 25 + 40, 445); assert.match(r(13), /445/);
  assert.equal(1380 + 95 + 60, 1535); assert.match(r(14), /1\.535/);
  assert.equal(200 + 2 * 60, 320); assert.equal(290 + 2 * 30, 350); assert.equal(200 + 5 * 60, 500); assert.equal(290 + 5 * 30, 440);
  assert.equal(Math.round((1600 * 1.1) * 1.04 * 100) / 100, 1830.4); assert.match(r(16), /^1\.830,40/);
  assert.equal(Math.round(845.125 * 4 * 100) / 100, 3380.5); assert.match(r(17), /3\.380,50/);
});

test("Zuordnung deckt alle 24 Fragen und alle zwölf Übungen ab", () => {
  const api = lernziel();
  /* Arrays aus dem vm-Kontext haben einen fremden Prototyp: in den Testrealm kopieren. */
  const fragen = [...api.ZUORDNUNG.flatMap((z) => [...z.fragen])].sort((a, b) => a - b);
  assert.deepEqual(fragen, Array.from({ length: 24 }, (_, i) => i + 1));
  assert.deepEqual([...api.ZUORDNUNG.map((z) => z.uebung)], UEBUNGEN.map((u) => "lf2-" + u));
});

test("fortschritt.js: Schlüssel von Fassung 2 ist gebunden", () => {
  const api = lernziel();
  const { store, L } = fortschritt();
  store[KEY] = JSON.stringify({ answers: antworten(api.FRAGEN), finish: true, fassung: 2 });
  assert.equal(L.abgeschlossen("lf2-lernziel"), true);
  for (let i = 0; i < 24; i++) {
    const falsch = antworten(api.FRAGEN);
    falsch[i] = falsch[i] === "a" ? "b" : "a";
    store[KEY] = JSON.stringify({ answers: falsch, finish: true, fassung: 2 });
    assert.equal(L.abgeschlossen("lf2-lernziel"), false, "Frage " + (i + 1) + " falsch darf nicht bestehen");
  }
  store[KEY] = JSON.stringify({ answers: antworten(api.FRAGEN), finish: false, fassung: 2 });
  assert.equal(L.abgeschlossen("lf2-lernziel"), false, "nicht abgegeben");
});

test("fortschritt.js: Altstände ohne Fassung 2 gelten nicht als bestanden", () => {
  const api = lernziel();
  const { store, L } = fortschritt();
  store[KEY] = JSON.stringify({ answers: antworten(api.FRAGEN_V1), finish: true });
  assert.equal(L.abgeschlossen("lf2-lernziel"), false, "vollständig richtiger Altversuch");
  store[KEY] = JSON.stringify({ answers: antworten(api.FRAGEN), finish: true });
  assert.equal(L.abgeschlossen("lf2-lernziel"), false, "neue Antworten ohne Kennung");
  store[KEY] = JSON.stringify({ answers: antworten(api.FRAGEN), finish: true, fassung: 1 });
  assert.equal(L.abgeschlossen("lf2-lernziel"), false, "Kennung 1");
  assert.equal(L.begonnen("lf2-lernziel"), true, "Altstand bleibt als begonnen sichtbar");
});

test("standLesen: Altstände sicher einordnen", () => {
  const api = lernziel();
  const abgegeben = api.standLesen({ answers: { 0: "b" }, finish: true });
  assert.equal(abgegeben.state.finish, true);
  assert.equal(abgegeben.state.fassung, undefined, "abgegebener Altversuch bleibt Fassung 1");
  assert.equal(api.fragenFuer(abgegeben.state.fassung), api.FRAGEN_V1);
  const entwurf = api.standLesen({ answers: { 0: "b", 3: "c" }, finish: false });
  assert.equal(entwurf.state.fassung, 2);
  assert.equal(Object.keys(entwurf.state.answers).length, 0, "Altentwurf wird nicht auf neue Fragen übertragen");
  assert.match(entwurf.hinweis, /überarbeitet/);
  const neu = api.standLesen({ answers: { 1: "c" }, finish: false, fassung: 2 });
  assert.equal(neu.state.answers[1], "c");
  assert.equal(neu.hinweis, "");
  assert.throws(() => api.standLesen({ answers: {}, finish: false, fassung: 3 }));
  assert.throws(() => api.standLesen({ answers: [], finish: false }));
});
