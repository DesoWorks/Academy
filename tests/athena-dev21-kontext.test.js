"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const { erstelleKern } = require("../src/core/athena/kern");
const { nimmAngebot } = require("../src/renderer/modulvertrag");
const { vorbereiten } = require("../src/core/athena/inferenz");
const { rendereTutorMarkdown } = require("../src/renderer/athena-markdown");
const { TEXT } = require("../src/core/athena/datenschutz");
const konto = { plan: true, access_token: "attrappe" };
const basis = { version: "v2", modul: "schule.beispiel", seitenId: "kurs-2", modus: "ueben",
  lektion: "Wetter", lernziel: "Temperatur messen", abschnitt: "Thermometer", beispiele: ["Eis", "Wasser"],
  inhalt: "Nicht zusätzlich senden", ausschnitt: "Messreihe", uebungshinweis: "Vergleiche die Skalen." };
function anbieten(kern, vertrag) {
  const source = {};
  const angebot = nimmAngebot({ source, origin: "academy://" + vertrag.modul, data: { typ: "academy-modulvertrag", vertrag } },
    { modulId: vertrag.modul, contentWindow: source });
  return angebot.ok ? kern.angebot(angebot.anfrage) : angebot;
}
function prompt(kontext) {
  const daten = vorbereiten(konto, { kontext, frage: "Warum?" });
  assert.equal(daten.anfrage.store, false);
  return JSON.parse(daten.anfrage.input.at(-2).content.slice("Lernkontext: ".length));
}

test("Externes v2-Modul: nur aktueller Ausschnitt, kein Laden alter Übungen beim Wechsel", () => {
  const kern = erstelleKern();
  assert.equal(anbieten(kern, { ...basis, aufgabe: "Nicht übertragen", fortschritt: 42 }).ok, true);
  const daten = prompt(kern.modulKontext());
  assert.deepEqual(daten.beispiele, ["Eis", "Wasser"]);
  assert.equal(daten.ausschnitt, basis.ausschnitt);
  assert.equal(daten.uebungshinweis, basis.uebungshinweis);
  assert.equal(daten.abschnitt, basis.abschnitt);
  assert.doesNotMatch(JSON.stringify(daten), /Nicht|fortschritt|aufgabe|attrappe/);
  const neu = { version: "v2", modul: basis.modul, seitenId: "kurs-3", modus: "lernen", inhalt: "Wind", uebungshinweis: "Alt" };
  assert.equal(anbieten(kern, neu).ok, true);
  assert.deepEqual(prompt(kern.modulKontext()), { modul: basis.modul, seitenId: "kurs-3", modus: "lernen", inhalt: "Wind" });
  assert.equal(anbieten(kern, { ...basis, version: "v3" }).code, "version");
  for (const [feld, wert] of [["abschnitt", "a".repeat(121)], ["beispiele", ["a", "b", "c"]],
    ["beispiele", ["x".repeat(161)]], ["uebungshinweis", "x".repeat(241)], ["ausschnitt", "x".repeat(401)]]) {
    assert.equal(anbieten(kern, { ...basis, [feld]: wert }).code, feld);
  }
  for (const wort of ["Lektionsinhalt", "Beispiele", "Lernzielkontrolle", "store false"]) assert.ok(TEXT.includes(wort));
});

test("Eingeschmuggelter Schlüssel wird verworfen; Prüfungsangebote sperren auch ohne gültige Nutzdaten", async () => {
  const kern = erstelleKern();
  assert.equal(anbieten(kern, basis).ok, true);
  assert.equal(anbieten(kern, { ...basis, beispiele: [{ loesungsschluessel: "ABC" }] }).code, "beispiele");
  for (const sperre of [{ modus: "pruefung" }, { kontrolle: "laufend" }, { kontrolle: "vorbereitung" }, { ort: "kontrolle", modus: "pruefung" }]) {
    const pruefung = { ...basis, ...sperre, ausschnitt: "Prüfungsfrage", uebungshinweis: "Musterlösung" };
    assert.equal(anbieten(kern, { ...pruefung, loesungsschluessel: "ABC" }).code, "fremdes-feld");
    assert.equal(kern.modulKontext(), null);
    assert.equal((await kern.anfragen(() => assert.fail("Kein Versand"))).code, "gesperrt");
    assert.equal(anbieten(kern, pruefung).gesperrt, true);
    assert.deepEqual(vorbereiten(konto, { frage: "?", kontext: kern.modulKontext() }), { ok: false, code: "gesperrt", gesendet: false });
    assert.equal(anbieten(kern, basis).gesperrt, false);
  }
  const daten = prompt({ ...basis, kontrolle: "abgeschlossen", ergebnis: { richtig: 9, von: 10 }, loesungsschluessel: "ABC" });
  assert.doesNotMatch(JSON.stringify(daten), /ABC|ergebnis|ausschnitt|uebungshinweis|beispiele|inhalt/);
});

test("Katalog sendet v2 bei Schritt- und Aufgabenwechsel, nicht auf einer Kontrollseite", () => {
  const quelle = fs.readFileSync(path.join(__dirname, "../modules/it-systemintegration/web/js/katalog-hilfe.js"), "utf8");
  const nachrichten = [];
  let wechsel, fokus;
  const text = textContent => ({ textContent, closest: () => null, querySelector: () => null });
  const teil = { id: "case", querySelector: () => text("Beispiel"), querySelectorAll: s => [text(s.includes("#theory") ? "Inhalt" : "Musterfall")], contains: () => true };
  const main = { querySelector: () => teil, addEventListener(_, fn) { fokus = fn; } };
  const lesson = { typ: "lektion", status: "verfuegbar", page: "test", id: "test", datei: "module/test.html", titel: "Kurs", beschreibung: "Ziel" };
  const window = { location: { protocol: "academy:", hostname: "schule", pathname: "/module/test.html" },
    MODULE_DATEN: [{ module: [{ id: "eins", unterthemen: [lesson] }] }], addEventListener() {},
    document: { body: { getAttribute: () => "test" }, querySelector: () => main },
    MutationObserver: class { constructor(fn) { wechsel = fn; } observe() {} },
    parent: { postMessage(data, ziel) { assert.equal(ziel, "academy://app"); nachrichten.push(data.vertrag); } } };
  vm.runInNewContext(quelle, { window });
  assert.equal(nachrichten[0].ausschnitt, "Inhalt");
  teil.id = "exercise";
  wechsel();
  assert.equal(nachrichten[1].modus, "ueben");
  assert.equal(nachrichten[1].beispiele, undefined);
  fokus({ target: { closest: () => ({ querySelector: () => text("Aufgabenstamm") }) } });
  assert.equal(nachrichten[2].ausschnitt, "Aufgabenstamm");
  lesson.typ = "lernzielkontrolle";
  vm.runInNewContext(quelle, { window });
  assert.equal(nachrichten.length, 3);
});

function render(text) {
  const alle = [];
  const doc = { createTextNode: textContent => ({ textContent }), createElement(name) {
    const kinder = [];
    let inhalt = "";
    const el = { name, style: {}, appendChild(k) { kinder.push(k); },
      get textContent() { return inhalt + kinder.map(k => k.textContent).join(""); },
      set textContent(wert) { inhalt = wert; }, set innerHTML(_) { assert.fail("Kein HTML-Parser"); } };
    alle.push(el);
    return el;
  } };
  return { wurzel: rendereTutorMarkdown(text, doc), alle };
}

test("Markdown: Überschrift, Hervorhebungen, Listen, Tabelle und vorformatierter Code", () => {
  const { alle } = render("# Kopf\n**Fett** *kursiv* `x`\n- Punkt\n1. Nummer\n| A | B |\n| --- | --- |\n| 1 | 2 |\n```schema\nA    B\n  |\n```\n```js\nx < 3\n```");
  for (const name of ["h3", "strong", "em", "code", "ul", "ol", "table", "th", "td", "pre"]) assert.ok(alle.some(el => el.name === name), name);
  assert.equal(alle.find(el => el.className === "athena-schema").textContent, "A    B\n  |");
  assert.equal(alle.find(el => el.className === "athena-code").textContent, "x < 3");
});

test("Markdown verwirft script, iframe, Eventhandler und aktive URLs; Modelltext wird nie HTML", () => {
  const { wurzel, alle } = render('Text <script>alert(1)</script> <iframe src=x></iframe> <img onerror="alarm()"> [X](javascript:alarm())\n```schema\n<div onclick="alarm()">Test</div>\n```');
  assert.doesNotMatch(wurzel.textContent, /script|iframe|onerror|onclick|alert|alarm|javascript:/i);
  assert.match(wurzel.textContent, /Test/);
  assert.ok(alle.every(el => ["div", "p", "pre", "code"].includes(el.name)));
});
