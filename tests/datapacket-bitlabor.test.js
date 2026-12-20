"use strict";
/* DATAPACKET Phase III-A: Bit-Labor (Oktettlogik des Zahlensystemrechners), ohne DOM. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const web = path.join(__dirname, "..", "modules", "it-systemintegration", "web");
const Z = require(path.join(web, "js", "zahlensysteme.js"));
const O = Z.oktett;

test("alle 256 Oktettwerte: Binär, Dezimal, Hex und Summe", () => {
  assert.equal(O.max, 255);
  for (let v = 0; v <= 255; v++) {
    const a = O.view(v);
    const bin = v.toString(2).padStart(8, "0");
    assert.equal(a.binary, bin.slice(0, 4) + " " + bin.slice(4), "Binär " + v);
    assert.equal(a.decimal, String(v));
    assert.equal(a.hex, "0x" + v.toString(16).padStart(2, "0"), "Hex " + v);
    const aktiv = [128, 64, 32, 16, 8, 4, 2, 1].filter((w) => v & w);
    assert.deepEqual(a.active, aktiv);
    assert.equal(aktiv.reduce((s, w) => s + w, 0), v);
    assert.equal(a.sum, aktiv.length ? aktiv.join(" + ") + " = " + v : "Kein Bit gesetzt; Summe: 0");
    assert.equal(O.fromBits(O.bits(v)), v, "Bits <-> Wert " + v);
    assert.equal(O.bits(v).length, 8);
    assert.equal(O.parse(String(v)).value, v, "Eingabe " + v);
  }
});

test("Stellenwerte stehen von 128 bis 1", () => {
  assert.deepEqual(O.weights, [128, 64, 32, 16, 8, 4, 2, 1]);
});

test("Beispielwert 20", () => {
  assert.equal(O.example, 20);
  const a = O.view(20);
  assert.equal(a.binary, "0001 0100");
  assert.equal(a.decimal, "20");
  assert.equal(a.hex, "0x14");
  assert.equal(a.sum, "16 + 4 = 20");
});

test("Grenzwert 0", () => {
  const a = O.view(0);
  assert.equal(a.binary, "0000 0000");
  assert.equal(a.decimal, "0");
  assert.equal(a.hex, "0x00");
  assert.deepEqual(a.active, []);
  assert.match(a.sum, /Kein Bit gesetzt/);
  assert.match(a.sum, /Summe: 0$/);
});

test("Grenzwert 255", () => {
  const a = O.view(255);
  assert.equal(a.binary, "1111 1111");
  assert.equal(a.decimal, "255");
  assert.equal(a.hex, "0xff");
  assert.equal(a.sum, "128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255");
  assert.match(a.hint, /neuntes Bit/);
});

test("ungültige Eingaben werden abgelehnt", () => {
  for (const bad of ["", "   ", "-1", "256", "1000", "1.5", "1,5", "a12", "12a", "0x14", "+5", "abc", "1e2", null, undefined]) {
    const r = O.parse(bad);
    assert.equal(r.ok, false, "sollte abgelehnt werden: " + JSON.stringify(bad));
    assert.ok(r.error && r.error.length > 0);
    assert.equal(r.value, undefined);
  }
  assert.match(O.parse("256").error, /0 bis 255/);
});

test("gültige Randformen der Eingabe", () => {
  assert.equal(O.parse(" 20 ").value, 20);
  assert.equal(O.parse("007").value, 7);
  assert.equal(O.parse("000").value, 0);
  assert.equal(O.parse("255").value, 255);
});

test("Synchronisation Schalter -> Dezimal", () => {
  let v = 0;
  v = O.toggle(v, 3); // 16
  v = O.toggle(v, 5); // 4
  assert.equal(v, 20);
  assert.equal(O.view(v).decimal, "20");
  v = O.toggle(v, 0); // 128
  assert.equal(v, 148);
  v = O.toggle(v, 0);
  assert.equal(v, 20, "zweimal schalten stellt den Wert wieder her");
});

test("Synchronisation Dezimal -> Schalter", () => {
  const p = O.parse("148");
  assert.deepEqual(O.bits(p.value), [1, 0, 0, 1, 0, 1, 0, 0]);
  assert.deepEqual(O.bits(O.parse("255").value), [1, 1, 1, 1, 1, 1, 1, 1]);
  assert.deepEqual(O.bits(O.parse("0").value), [0, 0, 0, 0, 0, 0, 0, 0]);
});

test("Ungültiger Wert ändert den Zustand nicht (Aufrufer behält den Wert)", () => {
  let zustand = 20;
  const p = O.parse("256");
  if (p.ok) zustand = p.value;
  assert.equal(zustand, 20);
  assert.throws(() => O.bits(256), RangeError);
  assert.throws(() => O.bits(-1), RangeError);
  assert.throws(() => O.bits(1.5), RangeError);
  assert.throws(() => O.toggle(20, 8), RangeError);
  assert.throws(() => O.toggle(20, -1), RangeError);
  assert.throws(() => O.fromBits([1, 0]), RangeError);
});

test("Beispiel und Zurücksetzen", () => {
  assert.equal(O.reset, 0);
  assert.equal(O.view(O.reset).decimal, "0");
  assert.equal(O.view(O.example).decimal, "20");
});

test("bisheriger 32-Bit-Rechner bleibt erhalten (Beispiel 192)", () => {
  const r = Z.convert("192", 10);
  assert.equal(r.ok, true);
  assert.equal(r.value, 192);
  assert.equal(r.results.bin, "1100 0000");
  assert.equal(r.results.hex, "C0");
  assert.equal(r.results.oct, "300");
  assert.equal(r.bitSum, "128 + 64 = 192");
  assert.equal(Z.parse("1100 0000", 2).value, 192);
  assert.equal(Z.parse("0xC0", 16).value, 192);
  assert.equal(Z.parse("4294967295", 10).value, 4294967295);
  assert.equal(Z.parse("4294967296", 10).ok, false);
  assert.equal(Z.parse("256", 10).value, 256, "der 32-Bit-Rechner nimmt 256 weiterhin an");
  assert.equal(Z.placeTable(192).length, 8);
  assert.equal(Z.placeTable(300).length, 16);
});

test("HTML enthält alle vom Bit-Labor benötigten Elemente und die alten Rechner-Elemente", () => {
  const html = fs.readFileSync(path.join(web, "module", "zahlensysteme.html"), "utf8");
  const js = fs.readFileSync(path.join(web, "js", "zahlensysteme.js"), "utf8");
  const ids = new Set([...js.matchAll(/el\("((?:bl|zs)-[a-z-]+)"\)/g)].map((m) => m[1]));
  assert.ok(ids.size >= 10);
  for (const id of ids) assert.ok(html.includes('id="' + id + '"'), "fehlende id " + id);
  for (const alt of ["zs-form", "zs-system", "zs-eingabe", "zs-beispiel", "zs-leeren", "zs-ergebnis"]) assert.ok(html.includes('id="' + alt + '"'), alt);
  assert.ok(html.includes("logo-orbital-werkstatt.svg"));
  assert.match(js, /aria-pressed/);
  assert.match(js, /"button"|make\("button"\)/);
});
