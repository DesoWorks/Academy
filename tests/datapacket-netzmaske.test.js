"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const web = path.join(__dirname, "..", "modules", "it-systemintegration", "web");
const api = require(path.join(web, "js", "ipv4-rechner.js"));
const lab = api.labor;

test("Beispiel 192.168.1.20/24 zeigt alle geforderten Werte", () => {
  assert.deepEqual(lab.example, { address: "192.168.1.20", prefix: 24 });
  const e = lab.ergebnis("192.168.1.20", 24);
  assert.equal(e.ok, true);
  assert.equal(e.werte.mask, "255.255.255.0");
  assert.equal(e.werte.netbits, "24");
  assert.equal(e.werte.hostbits, "8");
  assert.equal(e.werte.network, "192.168.1.0");
  assert.equal(e.werte.broadcast, "192.168.1.255");
  assert.equal(e.werte.first, "192.168.1.1");
  assert.equal(e.werte.last, "192.168.1.254");
  assert.equal(e.range, "192.168.1.1 bis 192.168.1.254");
  assert.equal(e.werte.total, "256");
  assert.equal(e.werte.usable, "254");
  assert.equal(e.formula, "2^8 − 2 = 254");
  assert.equal(e.totalFormula, "2^8 = 256");
});

test("Beispiele /25, /26 und /23 aus der Abnahme", () => {
  const p25 = lab.ergebnis("192.168.1.20", 25);
  assert.equal(p25.werte.network, "192.168.1.0");
  assert.equal(p25.werte.broadcast, "192.168.1.127");
  assert.equal(p25.werte.usable, "126");
  assert.equal(p25.formula, "2^7 − 2 = 126");
  const p26 = lab.ergebnis("192.168.1.70", 26);
  assert.equal(p26.werte.network, "192.168.1.64");
  assert.equal(p26.werte.broadcast, "192.168.1.127");
  assert.equal(p26.werte.usable, "62");
  const p23 = lab.ergebnis("192.168.1.20", 23);
  assert.equal(p23.werte.mask, "255.255.254.0");
  assert.equal(p23.werte.network, "192.168.0.0");
  assert.equal(p23.werte.broadcast, "192.168.1.255");
  assert.equal(p23.werte.total, "512");
  assert.equal(p23.werte.usable, "510");
});

test("Präfix 0 bis 32: Netzbits, Hostbits, Gesamtzahl und Nutzzahl", () => {
  for (let p = 0; p <= 32; p++) {
    const e = lab.ergebnis("10.20.30.40", p);
    assert.equal(e.ok, true, "/" + p);
    assert.equal(Number(e.werte.netbits) + Number(e.werte.hostbits), 32, "/" + p);
    assert.equal(e.werte.netbits, String(p));
    assert.equal(e.calc.count, (2n ** BigInt(32 - p)).toString(), "/" + p);
    assert.equal(e.werte.total, api.groupNumber((2n ** BigInt(32 - p)).toString()));
    assert.equal(e.calc.maskText, api.calculate("10.20.30.40", String(p)).maskText);
    assert.equal(e.calc.usableNumber.startsWith("-"), false, "keine negative Hostzahl bei /" + p);
  }
  for (let p = 1; p <= 30; p++) {
    const e = lab.ergebnis("10.20.30.40", p);
    const erwartet = (2n ** BigInt(32 - p) - 2n).toString();
    assert.equal(e.werte.usable, api.groupNumber(erwartet), "/" + p);
    assert.equal(e.formula, "2^" + (32 - p) + " − 2 = " + api.groupNumber(erwartet));
  }
});

test("Sonderfälle /0, /31 und /32", () => {
  const p0 = lab.ergebnis("10.20.30.40", 0);
  assert.equal(p0.werte.usable, "keine gewöhnliche LAN-Zahl");
  assert.match(p0.werte.broadcast, /Limited Broadcast/);
  assert.equal(p0.werte.total, "4.294.967.296");
  assert.match(p0.formula, /Lehrrechnung/);
  const p31 = lab.ergebnis("192.168.1.20", 31);
  assert.equal(p31.werte.first, "192.168.1.20");
  assert.equal(p31.werte.last, "192.168.1.21");
  assert.match(p31.werte.usable, /^2 /);
  assert.match(p31.werte.usable, /RFC 3021/);
  assert.match(p31.werte.broadcast, /^keine/);
  assert.equal(p31.formula.includes("− 2"), false);
  const p32 = lab.ergebnis("192.168.1.20", 32);
  assert.equal(p32.werte.first, "192.168.1.20");
  assert.equal(p32.werte.last, "192.168.1.20");
  assert.match(p32.werte.usable, /^1 /);
  assert.equal(p32.werte.total, "1");
  assert.match(p32.werte.broadcast, /^keine/);
});

test("Limited Broadcast 255.255.255.255 bleibt Sonderfall", () => {
  const p32 = lab.ergebnis("255.255.255.255", 32);
  assert.match(p32.werte.usable, /Limited Broadcast/);
  assert.match(p32.werte.first, /Limited Broadcast/);
  const p31 = lab.ergebnis("255.255.255.254", 31);
  assert.match(p31.werte.last, /Limited Broadcast/);
  assert.match(p31.werte.usable, /Limited Broadcast/);
  const p24 = lab.ergebnis("255.255.255.20", 24);
  assert.equal(p24.rows.find((row) => row.id === "broadcast").label, "Blockende");
  assert.match(p24.werte.broadcast, /Limited Broadcast, keine gerichtete Broadcastadresse/);
  assert.equal(p31.rows.find((row) => row.id === "broadcast").label, "Blockende");
  assert.match(p31.werte.broadcast, /kein Endpunkt/);
  assert.equal(/beide Adressen sind Endpunkte/.test(p31.werte.broadcast), false);
  assert.equal(/^2\^1 = 2/.test(p31.formula), false);
  assert.match(p31.wegText, /nicht zwei Endpunkte/);
});

test("Netzgrenze mitten im Oktett und zwischen Oktetten", () => {
  const innen = [1, 2, 3, 4, 5, 6, 7, 9, 15, 17, 23, 25, 26, 31];
  for (const p of innen) {
    const g = lab.boundary(p);
    assert.equal(g.inside, true, "/" + p);
    assert.equal(g.octet, Math.floor(p / 8) + 1);
    assert.equal(g.bitInOctet, p % 8);
    assert.match(g.text, /mitten im/);
  }
  for (const p of [8, 16, 24]) {
    const g = lab.boundary(p);
    assert.equal(g.inside, false, "/" + p);
    assert.equal(g.octet, 0);
    assert.match(g.text, new RegExp("zwischen dem " + (p / 8) + "\\. und dem " + (p / 8 + 1) + "\\. Oktett"));
  }
  assert.match(lab.boundary(0).text, /ganz links/);
  assert.match(lab.boundary(32).text, /ganz rechts/);
  for (let p = 0; p <= 32; p++) {
    const g = lab.boundary(p);
    assert.equal(g.networkBits, p);
    assert.equal(g.hostBits, 32 - p);
  }
});

test("Bitweises UND: Netzbits je Oktett und Ergebniszeile", () => {
  const u = lab.und("192.168.1.20", 24);
  assert.equal(u.ok, true);
  assert.deepEqual(u.zeilen.map((z) => z.text), ["192.168.1.20", "255.255.255.0", "192.168.1.0"]);
  assert.deepEqual(u.zeilen[0].octets.map((o) => o.bin), ["11000000", "10101000", "00000001", "00010100"]);
  assert.deepEqual(u.zeilen[1].octets.map((o) => o.bin), ["11111111", "11111111", "11111111", "00000000"]);
  assert.deepEqual(u.zeilen[2].octets.map((o) => o.bin), ["11000000", "10101000", "00000001", "00000000"]);
  assert.deepEqual(u.zeilen[0].octets.map((o) => o.netBits), [8, 8, 8, 0]);
  assert.deepEqual(u.weg, ["192 UND 255 = 192", "168 UND 255 = 168", "1 UND 255 = 1", "20 UND 0 = 0"]);
  const u26 = lab.und("192.168.1.70", 26);
  assert.deepEqual(u26.zeilen[0].octets.map((o) => o.netBits), [8, 8, 8, 2]);
  assert.equal(u26.zeilen[2].text, "192.168.1.64");
  for (let p = 0; p <= 32; p++) {
    const r = lab.und("172.16.254.77", p);
    r.zeilen[0].octets.forEach((o, i) => {
      const m = r.zeilen[1].octets[i], n = r.zeilen[2].octets[i];
      assert.equal(n.dec, o.dec & m.dec, "/" + p + " Oktett " + (i + 1));
      assert.equal(m.bin.slice(0, m.netBits), "1".repeat(m.netBits));
      assert.equal(m.bin.slice(m.netBits), "0".repeat(8 - m.netBits));
    });
    assert.equal(r.zeilen[2].text, api.calculate("172.16.254.77", String(p)).networkText);
  }
});

test("Präfix-Eingabe: gültig, ungültig, führende Nullen", () => {
  assert.equal(lab.parsePrefix("/24").prefix, 24);
  assert.equal(lab.parsePrefix("24").prefix, 24);
  assert.equal(lab.parsePrefix(" /0 ").prefix, 0);
  assert.equal(lab.parsePrefix("32").prefix, 32);
  for (const bad of ["", "/", "33", "/99", "-1", "abc", "/2x", "08", "/024", "1.5", "255.255.255.0"]) {
    const r = lab.parsePrefix(bad);
    assert.equal(r.ok, false, "„" + bad + "“");
    assert.equal(typeof r.error, "string");
  }
  assert.equal(lab.parsePrefix("08").code, "fuehrende-null");
  assert.equal(lab.parsePrefix("33").code, "grenze");
  assert.equal(lab.ergebnis("192.168.001.020", 24).ok, false);
  assert.equal(lab.ergebnis("192.168.1", 24).ok, false);
  assert.equal(lab.ergebnis("192.168.1.256", 24).ok, false);
  assert.equal(lab.und("999.1.1.1", 24).ok, false);
});

test("Schritte begrenzen sich auf 0 bis 32", () => {
  assert.equal(lab.stepPrefix(24, 1), 25);
  assert.equal(lab.stepPrefix(24, -1), 23);
  assert.equal(lab.stepPrefix(0, -1), 0);
  assert.equal(lab.stepPrefix(32, 1), 32);
  assert.equal(lab.stepPrefix(30, 8), 32);
  assert.equal(lab.stepPrefix(3, -8), 0);
});

test("Tabellenzeilen: Netzbits, Hostbits, gemeinsame Rechenlogik", () => {
  assert.equal(api.tableRows().length, 33);
  for (let p = 0; p <= 32; p++) {
    const row = lab.prefixRow(p);
    const calc = api.calculate("192.0.2.1", String(p));
    assert.equal(row.prefix, p);
    assert.equal(row.networkBits, p);
    assert.equal(row.hostBits, 32 - p);
    assert.equal(row.maskText, calc.maskText);
    assert.equal(row.total, api.groupNumber(calc.count));
    const labor = lab.ergebnis("192.0.2.1", p);
    assert.equal(labor.werte.mask, row.maskText, "Tabelle und Labor stimmen bei /" + p + " überein");
    assert.equal(labor.werte.total, row.total);
  }
  assert.equal(lab.prefixRow(0).usable, "keine übliche LAN-Zahl");
  assert.match(lab.prefixRow(31).usable, /RFC 3021/);
  assert.match(lab.prefixRow(32).usable, /Hostroute/);
  assert.equal(lab.prefixRow(24).usable, "254");
  assert.equal(lab.prefixRow(8).usable, "16.777.214");
});

test("Seite: vier Reiter, geschlossener Subnetting-Reiter, alle alten Elemente", () => {
  const html = fs.readFileSync(path.join(web, "module", "ipv4-rechner.html"), "utf8");
  const js = fs.readFileSync(path.join(web, "js", "ipv4-rechner.js"), "utf8");
  for (const tab of ["adresse", "netzmaske", "subnetting", "praefix"]) {
    assert.ok(html.includes('id="tab-' + tab + '"'), tab);
    assert.ok(html.includes('id="panel-' + tab + '"'), tab);
  }
  assert.match(html, />Subnetting<\/button>/);
  assert.match(html, /Subnetting: Ein Netz in Teilnetze zerlegen/);
  assert.equal(html.includes('id="lab-'), true);
  assert.equal(/Subnetting-Labor/.test(js), false, "kein Subnetting-Labor gebaut");
  const ids = ["ipx-form", "ipx-adresse", "ipx-beispiel", "ipx-null", "ipx-oktette", "ipx-bits", "ipx-oktett-wert", "ip-form", "ip-address", "ip-prefix-mask", "ip-example", "ip-result", "ip-error", "ip-table-body", "ip-zum-labor", "ip-tabelle-stand"];
  for (const id of ids) assert.ok(html.includes('id="' + id + '"'), "fehlende id " + id);
  const labIds = new Set([...js.matchAll(/byId\("(lab-[a-z-]+)"\)/g)].map((m) => m[1]));
  assert.ok(labIds.size >= 10);
  for (const id of labIds) assert.ok(html.includes('id="' + id + '"'), "fehlende id " + id);
  assert.ok(html.includes("logo-orbital-werkstatt.svg"));
  assert.match(html, /Netzbits<\/th><th scope="col">Hostbits/);
  assert.match(js, /aria-current/);
  assert.match(js, /aria-selected/);
});
