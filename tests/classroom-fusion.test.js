"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const WEB = path.join(__dirname, "..", "modules", "fachinformatiker-systemintegration", "web");
const daten = require(path.join(WEB, "js", "daten.js"));
const lesen = (...p) => fs.readFileSync(path.join(WEB, ...p), "utf8");

const html = lesen("index.html");
const app = lesen("js", "app.js");

test("Kopf ohne #beruf, ohne DW-Marke und ohne JavaScript-Zugriff darauf", () => {
  assert.ok(!/id="beruf"/.test(html));
  assert.ok(!/cr-kopfmarke/.test(html));
  assert.ok(!/getElementById\("beruf"\)/.test(app));
});

test("Lernbereich zeigt nur das schlafende Hilfslehrer-Gesicht, deaktiviert", () => {
  assert.ok(html.includes('data-zustand="schlafend"'));
  assert.ok(html.includes('class="cr-helfer-zz"'));
  assert.match(html, /<button[^>]*id="helfer"[^>]*\sdisabled/);
  assert.ok(!html.includes("cr-rund-badge"));
  assert.ok(!/class="hl-auge"|data-zustand="wach"/.test(html));
});

test("Die fünf Infofelder sind entfernt", () => {
  assert.ok(!/orientierung\(/.test(app));
  assert.ok(!/cr-orient/.test(app));
  assert.ok(!/cr-orient/.test(lesen("css", "classroom.css")));
});

test("Organigramm-Daten folgen D2 und führen keine neue Abteilung ein", () => {
  const def = daten.ORGANIGRAMME.D2;
  const d2 = daten.DOKUMENTE.filter((d) => d.id === def.dokument)[0];
  const text = d2.zeilen.map((z) => z[1]).join(" ");
  const ids = def.knoten.map((k) => k.id);
  assert.equal(new Set(ids).size, ids.length);
  def.knoten.forEach((k) => {
    assert.ok(text.includes(k.titel), "Titel nicht in D2: " + k.titel);
    k.personen.forEach((p) => assert.ok(text.includes(p), "Person nicht in D2: " + p));
    if (k.eltern) assert.ok(ids.includes(k.eltern));
  });
  assert.deepEqual(def.knoten.map((k) => k.titel).sort(), [
    "Bereich Service", "Bereich Verwaltung", "Buchhaltung", "Einkauf", "Geschäftsführung",
    "Projektteam Arbeitsplätze", "Support-Team"
  ]);
  assert.ok(!/Lübeck/.test(JSON.stringify(def)));
  assert.equal(def.knoten.filter((k) => !k.eltern).length, 1);
});

test("Fehlerdialog ohne Mailto, Reihenfolge Wirkung, Ort, Kategorie, Aktionen", () => {
  assert.ok(!/mailto:/i.test(html));
  assert.ok(!/mailto:/i.test(app));
  const i = (s) => html.indexOf(s);
  assert.ok(i("Wirkung:") > 0);
  assert.ok(i("Wirkung:") < i('id="meldungskontext"'));
  assert.ok(i('id="meldungskontext"') < i('id="meldungskategorie"'));
  assert.ok(i('id="meldungskategorie"') < i('id="meldungvorschau"'));
});

test("Hilfslehrer-Werkstatt zeigt vier Konzeptzustände, Lernbereich nicht", () => {
  const w = fs.readFileSync(path.join(__dirname, "..", "internal", "referenzwerkstatt", "hilfslehrer.html"), "utf8");
  ["Schlafend", "Wach", "Nachdenkend", "Offline"].forEach((z) => assert.ok(w.includes("<h2>" + z + "</h2>")));
  assert.ok(/Konzeptskizze/.test(w));
});
