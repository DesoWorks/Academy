"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const api = require(path.join(__dirname, "..", "modules", "it-systemintegration", "web", "js", "ipv4-rechner.js"));
const ex = api.explorer;

test("Beispieladresse und Rechenweg", () => {
  assert.equal(ex.example, "192.168.1.20");
  assert.equal(ex.binaryGrouped(20), "0001 0100");
  assert.equal(ex.path(20), "16 + 4 = 20");
  assert.equal(ex.path(52), "32 + 16 + 4 = 52");
  assert.match(ex.path(0), /Kein Bit gesetzt/);
  assert.match(ex.path(0), /Summe: 0/);
  assert.equal(ex.path(255), "128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255");
});

test("Bit 32 einschalten: 20 wird 52, Adresse 192.168.1.52", () => {
  const start = ex.parseAddress(ex.example).octets;
  assert.deepEqual(start, [192, 168, 1, 20]);
  const next = ex.applyBit(start, 4, 2);
  assert.deepEqual(next, [192, 168, 1, 52]);
  assert.equal(ex.addressFrom(next), "192.168.1.52");
  assert.equal(ex.binaryGrouped(next[3]), "0011 0100");
  assert.deepEqual(start, [192, 168, 1, 20], "Eingabe bleibt unverändert");
  assert.deepEqual(ex.applyBit([192, 168, 1, 20], 3, 2), [192, 168, 33, 20].map((v, i) => i === 2 ? 33 : v));
});

test("alle 256 Werte an allen vier Positionen", () => {
  for (let pos = 1; pos <= 4; pos++) {
    for (let v = 0; v <= 255; v++) {
      const o = [0, 0, 0, 0]; o[pos - 1] = v;
      const addr = ex.addressFrom(o);
      const p = ex.parseAddress(addr);
      assert.ok(p.ok, addr);
      assert.deepEqual(p.octets, o);
      assert.equal(ex.parseOctet(String(v)).value, v);
      const bits = ex.bits(v);
      assert.equal(bits.length, 8);
      assert.equal(bits.reduce((s, b, i) => s + b * ex.weights[i], 0), v);
      assert.equal(ex.binaryGrouped(v).replace(" ", ""), v.toString(2).padStart(8, "0"));
      let back = o;
      for (let i = 0; i < 8; i++) back = ex.applyBit(back, pos, i);
      assert.equal(back[pos - 1], v ^ 255);
      assert.equal(ex.applyBit(ex.applyBit(o, pos, 5), pos, 5)[pos - 1], v);
      const sum = ex.path(v);
      if (v > 0) assert.equal(Number(sum.split("= ")[1]), v);
    }
  }
});

test("Grenzen 0.0.0.0 und 255.255.255.255", () => {
  assert.deepEqual(ex.parseAddress("0.0.0.0").octets, [0, 0, 0, 0]);
  assert.deepEqual(ex.parseAddress("255.255.255.255").octets, [255, 255, 255, 255]);
  assert.equal(ex.parseOctet("256").ok, false);
});

test("ungültige Eingaben und führende Nullen werden abgelehnt", () => {
  for (const bad of ["192.168.001.020", "01.2.3.4", "1.2.3", "1.2.3.", "1.2.3.4.5", "a.b.c.d", "", "1.2.3.256", "1.2.3.-1"]) {
    assert.equal(ex.parseAddress(bad).ok, false, bad);
  }
  assert.equal(ex.parseAddress("192.168.001.020").code, "fuehrende-null");
  assert.equal(ex.parseOctet("007").code, "fuehrende-null");
  assert.equal(ex.parseOctet("0").ok, true);
  for (const bad of ["", "abc", "-1", "1.5", "256", "00"]) assert.equal(ex.parseOctet(bad).ok, false, bad);
});

test("ungültige Eingabe ändert das Zustandsobjekt nicht", () => {
  const state = { octets: [192, 168, 1, 20], selected: 4 };
  const snap = JSON.stringify(state);
  const a = ex.setAddress(state, "192.168.01.20");
  assert.equal(a.ok, false);
  assert.equal(a.state, state);
  const b = ex.setOctet(state, "300");
  assert.equal(b.ok, false);
  assert.equal(JSON.stringify(state), snap);
  const c = ex.setOctet(state, "52");
  assert.equal(c.ok, true);
  assert.deepEqual(c.state.octets, [192, 168, 1, 52]);
  assert.equal(JSON.stringify(state), snap, "gültige Änderung liefert neuen Zustand");
});

test("bestehender Rechner bleibt unverändert", () => {
  const r = api.calculate("192.168.1.70", "/26");
  assert.equal(r.ok, true);
  assert.equal(r.networkText, "192.168.1.64");
  assert.equal(api.parseIPv4Detailed("192.168.001.020").code, "fuehrende-null");
});
