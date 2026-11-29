"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const WEB = path.join(ROOT, "modules", "fachinformatiker-systemintegration", "web");
const daten = require(path.join(WEB, "js", "daten.js"));
const bewertung = require(path.join(WEB, "js", "bewertung.js"));
const ordnung = require(path.join(ROOT, "src", "renderer", "learn", "order.js"));
const app = fs.readFileSync(path.join(WEB, "js", "app.js"), "utf8");
const css = fs.readFileSync(path.join(ROOT, "src", "renderer", "learn", "learn.css"), "utf8");
const render = fs.readFileSync(path.join(ROOT, "src", "renderer", "learn", "render.js"), "utf8");
const hilfen = daten.FRAGEN.flatMap((f) => f.hilfe || []).join("\n");

function mulberry32(seed) {
  let state = seed >>> 0;
  return function () {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lin(channel) {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}
function luminance(hex) {
  const n = parseInt(hex.replace("#", ""), 16);
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}
function contrast(a, b) {
  const hi = Math.max(luminance(a), luminance(b));
  const lo = Math.min(luminance(a), luminance(b));
  return (hi + 0.05) / (lo + 0.05);
}

test("Teilweise richtige Mehrfachauswahl verrät die fehlende Lösung nicht", () => {
  const frage = daten.FRAGEN.find((f) => f.typ === "multi");
  const nurEine = [frage.richtig[0]];
  const ergebnis = bewertung.bewerteFrage(frage, nurEine);
  assert.equal(ergebnis.verdict, "teilweise");
  assert.match(ergebnis.rueckmeldung, /noch nicht vollständig/);
  assert.doesNotMatch(ergebnis.rueckmeldung, /Antwort [a-d]|Richtig sind a/);
  const urteil = bewertung.optionenUrteil(frage, nurEine);
  assert.equal(urteil.find((u) => u.id === frage.richtig[0]).lage, "richtig-gewaehlt");
  const fehlend = urteil.find((u) => frage.richtig.includes(u.id) && u.id !== frage.richtig[0]);
  assert.equal(fehlend.lage, "neutral");
  assert.equal(urteil.some((u) => u.lage === "fehlend"), false);
  assert.doesNotMatch(app, /Richtige Aussage nicht gewählt|Zu Recht nicht gewählt/);
});

test("Falsch gewählte Aussagen werden markiert, nicht gewählte falsche bleiben neutral", () => {
  const frage = daten.FRAGEN.find((f) => f.typ === "multi");
  const falsch = frage.optionen.map((o) => o[0]).filter((id) => !frage.richtig.includes(id));
  const urteil = bewertung.optionenUrteil(frage, [falsch[0]]);
  assert.equal(urteil.find((u) => u.id === falsch[0]).lage, "falsch-gewaehlt");
  assert.ok(urteil.filter((u) => u.id !== falsch[0]).every((u) => u.lage === "neutral"));
  assert.equal(bewertung.bewerteFrage(frage, falsch).verdict, "falsch");
});

test("Vollständig richtige Auswahl und Bewertung hängen nicht an der sichtbaren Position", () => {
  const frage = daten.FRAGEN.find((f) => f.typ === "multi");
  const gedreht = frage.richtig.slice().reverse();
  assert.equal(bewertung.bewerteFrage(frage, gedreht).verdict, "richtig");
  const urteil = bewertung.optionenUrteil(frage, gedreht);
  assert.ok(urteil.filter((u) => frage.richtig.includes(u.id)).every((u) => u.lage === "richtig-gewaehlt"));
  assert.ok(urteil.filter((u) => !frage.richtig.includes(u.id)).every((u) => u.lage === "neutral"));
  for (const f of daten.FRAGEN.filter((q) => q.typ === "single")) {
    assert.equal(bewertung.bewerteFrage(f, f.richtig).verdict, "richtig", f.id);
  }
});

test("Musterlösungen nennen keine Antwortposition", () => {
  assert.doesNotMatch(hilfen, /Antwort [a-d]:/);
  assert.doesNotMatch(hilfen, /Richtig sind a und b/);
});

test("Fisher-Yates ist mit fester Quelle reproduzierbar und bevorzugt keine Position", () => {
  const ids = ["a", "b", "c", "d"];
  const fest = ordnung.fisherYates(ids, () => 0);
  assert.deepEqual(fest, ["b", "c", "d", "a"]);
  assert.deepEqual(ids, ["a", "b", "c", "d"]);
  const zaehler = new Map();
  const random = mulberry32(1);
  for (let i = 0; i < 24000; i++) {
    const key = ordnung.fisherYates(ids, random).join("");
    zaehler.set(key, (zaehler.get(key) || 0) + 1);
  }
  assert.equal(zaehler.size, 24);
  for (const n of zaehler.values()) assert.ok(n > 700 && n < 1300, "Schiefe Verteilung: " + n);
});

test("Reihenfolge bleibt stabil, Zurücksetzen mischt nicht, eine neue Runde schon", () => {
  const ids = ["a", "b", "c", "d"];
  const erste = ordnung.reihenfolge(ids, null, { random: () => 0 });
  const gespeichert = { round: erste.round, order: erste.order };
  const erneut = ordnung.reihenfolge(ids, gespeichert, { random: () => 0.9 });
  assert.deepEqual(erneut.order, erste.order);
  assert.equal(erneut.created, false);
  const versuche = [{ id: "attempt-1", verdict: "falsch", answer: "a" }];
  const vorher = JSON.stringify(versuche);
  const neu = ordnung.reihenfolge(ids, gespeichert, { forceNew: true, random: () => 0 });
  assert.equal(JSON.stringify(versuche), vorher);
  assert.equal(neu.round, 2);
  assert.equal(neu.created, true);
  assert.deepEqual(neu.order, gespeichert.order);
  const andere = ordnung.reihenfolge(ids, gespeichert, { forceNew: true, random: () => 0.5 });
  assert.equal(andere.round, 2);
  assert.deepEqual(andere.order, ["a", "d", "b", "c"]);
  const bestand = ordnung.reihenfolge(ids, null, { preserveCanonical: true, random: () => 0 });
  assert.deepEqual(bestand.order, ids);
  const fest = ordnung.reihenfolge(ids, null, { fixed: true, forceNew: true, random: () => 0 });
  assert.deepEqual(fest.order, ids);
  assert.equal(fest.created, false);
  const kaputt = ordnung.reihenfolge(ids, { round: 1, order: ["a", "a"] }, { random: () => 0 });
  assert.equal(kaputt.created, true);
  assert.deepEqual(kaputt.order, ["b", "c", "d", "a"]);
});

test("Die Aufgabenkomponente mischt nur Einfach- und Mehrfachauswahl und setzt die Eingabe ohne neue Runde zurück", () => {
  assert.match(render, /type === "single" \|\| spec\.type === "multi"/);
  assert.doesNotMatch(render, /Neue Aufgabenrunde/);
  assert.match(render, /zeichneFelder\(false\)/);
  assert.doesNotMatch(render, /zeichneFelder\(true\)/);
  assert.equal((app.match(/knopf\("Neue Aufgabenrunde"/g) || []).length, 1);
  assert.match(app, /function wissenscheckKopf/);
  assert.match(app, /runde\.darfStarten/);
  assert.doesNotMatch(app, /window\.confirm\(/);
  assert.match(render, /class="dw-pruefen"|el\("button", "dw-pruefen"\)/);
  assert.match(app, /orders: dok\.progress\.orders/);
  assert.match(app, /orderFixed = !!frage\.reihenfolgeFest/);
  assert.match(app, /lernstart === "e1-verstaendnis"/);
  assert.match(app, /lernstart === "e1"/);
  assert.doesNotMatch(app, /sectionId: lernstart/);
  const fenster = fs.readFileSync(path.join(ROOT, "src", "window.js"), "utf8");
  const modul = fs.readFileSync(path.join(ROOT, "src", "renderer", "module.js"), "utf8");
  const start = /^academy:\/\/app\/[A-Za-z0-9./_-]+(\?lernstart=(?:e1-verstaendnis|e1-abschluss|e1))?(#[A-Za-z0-9._-]+)?$/;
  assert.match(fenster, /lernstart=\(\?:e1-verstaendnis\|e1-abschluss\|e1\)/);
  assert.match(modul, /lernstart === "e1" \|\| lernstart === "e1-verstaendnis" \|\| lernstart === "e1-abschluss"/);
  assert.equal(start.test("academy://app/module.html?lernstart=e1-verstaendnis#desoworks.fachinformatiker-systemintegration"), true);
  assert.equal(start.test("academy://app/module.html?lernstart=e1#modul"), true);
  assert.equal(start.test("academy://app/module.html?lernstart=e1-evil#modul"), false);
  assert.equal(start.test("academy://app/module.html?lernstart=e1&x=1"), false);
});

test("SMITH-Befunde: Fundstelle, keine technischen Kriterien, formale Prüfung", () => {
  assert.match(app, /Jede geforderte Angabe braucht eine passende Fundstelle/);
  assert.match(app, /function formaleBezeichnung/);
  assert.doesNotMatch(app, /f\.kriterium/);
  assert.match(app, /keine fachliche Bewertung/);
  const datenText = fs.readFileSync(path.join(WEB, "js", "daten.js"), "utf8");
  assert.doesNotMatch(datenText, /D2 oder D8/);
  assert.match(datenText, /Fundstelle: D2 für Team und Ausbilder, D8 für die Lernorte/);
  assert.match(app, /if \(frage\.typ === "multi"\) hinweis = "Lies die Aussagen und wähle, was zutrifft\. Die Prüfung markiert nur ausgewählte Aussagen/);
});

test("Der Prüfknopf nutzt den Aktivtext-Token und hält das Kontrastpaar im Hover", () => {
  assert.match(css, /\.dw-pruefen[\s\S]*color: var\(--farbe-aktiv-tekst/);
  assert.match(css, /\.dw-pruefen:hover[\s\S]*background: var\(--farbe-akzent/);
  assert.doesNotMatch(css, /\.dw-pruefen:hover[\s\S]{0,240}--farbe-akzent-dunkel/);
  const paare = [
    ["#FF5369", "#16060A"],
    ["#e1a15a", "#1a1208"],
    ["#7eb0c9", "#07141a"],
    ["#7d9a62", "#10160c"],
    ["#c6a37a", "#1c140c"],
    ["#c46b7a", "#1a0c10"],
    ["#5ebeb0", "#06201c"],
    ["#e07a3d", "#1a0e08"],
    ["#1d5fb4", "#ffffff"],
    ["#003a70", "#ffffff"],
    ["#000000", "#ffffff"]
  ];
  for (const [bg, fg] of paare) {
    assert.ok(contrast(bg, fg) >= 4.5, bg + " auf " + fg + " = " + contrast(bg, fg).toFixed(2));
  }
  assert.ok(contrast("#1d5fb4", "#16060A") < 4.5);
});
