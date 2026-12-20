"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const rechner = require("../modules/it-systemintegration/web/js/ipv4-rechner.js");
const kern = require("../modules/it-systemintegration/web/js/lf3-diagnose-kern.js");

function calc(address, mask) {
  const result = rechner.calculate(address, mask);
  assert.equal(result.ok, true, result.error || mask);
  return result;
}

test("gewöhnliche Präfixe behalten Netz, Hostbereich und Broadcast", () => {
  const expected = {
    8: { count: "16777216", usable: "16777214", broadcast: "192.255.255.255" },
    8: { count: "16777216", usable: "16777214", broadcast: "192.255.255.255" },
    16: { count: "65536", usable: "65534", broadcast: "192.0.255.255" },
    23: { count: "512", usable: "510", broadcast: "192.0.3.255" },
    24: { count: "256", usable: "254", broadcast: "192.0.2.255" },
    25: { count: "128", usable: "126", broadcast: "192.0.2.127" },
    26: { count: "64", usable: "62", broadcast: "192.0.2.63" },
    30: { count: "4", usable: "2", broadcast: "192.0.2.3" }
  };
  for (const prefix of Object.keys(expected)) {
    const row = calc("192.0.2.1", "/" + prefix);
    const want = expected[prefix];
    assert.equal(row.prefix, Number(prefix));
    assert.equal(row.count, want.count, prefix);
    assert.equal(row.usableNumber, want.usable, prefix);
    assert.equal(row.broadcastPresent, true, prefix);
    assert.equal(row.broadcastText, want.broadcast, prefix);
    assert.equal(row.networkBits + row.hostBits, 32);
    assert.equal(row.rangeNote.includes("2^"), true, prefix);
    assert.equal(BigInt(row.usableNumber) >= 0n, true);
  }
});

test("/24 gegen zwei /25 erklärt den Unterschied von 254 zu 252", () => {
  const original = calc("192.168.1.0", "/24");
  const links = calc("192.168.1.0", "/25");
  const rechts = calc("192.168.1.128", "/25");
  assert.equal(original.count, "256");
  assert.equal(original.usableNumber, "254");
  assert.equal(original.networkText, "192.168.1.0");
  assert.equal(original.firstUsableText, "192.168.1.1");
  assert.equal(original.lastUsableText, "192.168.1.254");
  assert.equal(original.broadcastText, "192.168.1.255");
  assert.equal(links.count, "128");
  assert.equal(rechts.count, "128");
  assert.equal(links.usableNumber, "126");
  assert.equal(rechts.usableNumber, "126");
  assert.equal(BigInt(links.usableNumber) + BigInt(rechts.usableNumber), 252n);
});

test("/31 und /32 sind keine Broadcast-Netze und nicht 2^n - 2", () => {
  const p31 = calc("192.0.2.1", "/31");
  assert.equal(p31.networkText, "192.0.2.0");
  assert.equal(p31.blockEndText, "192.0.2.1");
  assert.equal(p31.broadcastPresent, false);
  assert.equal(p31.broadcastText, null);
  assert.equal(p31.usableNumber, "2");
  assert.equal(p31.firstUsableText, "192.0.2.0");
  assert.equal(p31.lastUsableText, "192.0.2.1");
  assert.equal(p31.endSteps.includes("RFC 3021"), true);
  assert.equal(p31.endSteps.includes("Broadcastadresse"), true);
  assert.equal(p31.rangeNote.includes("− 2"), false);
  assert.equal(p31.countSteps.includes("2^n"), false);

  const mask31 = calc("192.0.2.1", "255.255.255.254");
  assert.equal(mask31.prefix, 31);
  assert.equal(mask31.broadcastPresent, false);

  const p32 = calc("192.0.2.1", "/32");
  assert.equal(p32.networkText, "192.0.2.1");
  assert.equal(p32.broadcastPresent, false);
  assert.equal(p32.broadcast, null);
  assert.equal(p32.usableNumber, "1");
  assert.equal(p32.firstUsableText, "192.0.2.1");
  assert.equal(p32.lastUsableText, "192.0.2.1");
  assert.equal(p32.endSteps.includes("Hostroute"), true);
  assert.equal(p32.rangeNote.includes("− 2"), false);

  const mask32 = calc("255.255.255.255", "255.255.255.255");
  assert.equal(mask32.prefix, 32);
  assert.equal(mask32.usableNumber, "1");
  assert.equal(BigInt(mask32.usableNumber) >= 0n, true);
});

test("führende Nullen werden abgelehnt und nicht als Oktalzahl gelesen", () => {
  for (const value of ["192.168.001.020", "192.168.1.020", "010.0.0.1", "192.168.1.00"]) {
    const parsed = rechner.parseIPv4Detailed(value);
    assert.equal(parsed.ok, false, value);
    assert.equal(parsed.code, "fuehrende-null", value);
    assert.equal(parsed.error.includes("Oktalzahl"), true, value);
    assert.equal(rechner.parseIPv4(value), null);
    const calculated = rechner.calculate(value, "/24");
    assert.equal(calculated.ok, false);
  }
  const mask = rechner.parseMask("255.255.255.000");
  assert.equal(mask.ok, false);
  assert.equal(mask.code, "fuehrende-null");
  assert.equal(rechner.calculate("192.168.0.1", "/24").ok, true);
  assert.equal(rechner.calculate("0.0.0.0", "/0").networkText, "0.0.0.0");
  assert.equal(rechner.calculate("10.0.0.1", "/8").ok, true);
});

test("ungültige Adressen, Masken und Grenzwerte bleiben Fehler", () => {
  assert.equal(rechner.calculate("192.168.1.256", "/24").ok, false);
  assert.equal(rechner.calculate("192.168.1", "/24").ok, false);
  assert.equal(rechner.calculate("192.168.1.1.1", "/24").ok, false);
  assert.equal(rechner.calculate("", "/24").ok, false);
  assert.equal(rechner.calculate("192.168.1.1", "/33").ok, false);
  assert.equal(rechner.calculate("192.168.1.1", "33").ok, false);
  assert.equal(rechner.calculate("192.168.1.1", "255.255.0.255").ok, false);
  assert.equal(rechner.calculate("192.168.1.1", "255.255.255.256").ok, false);
  assert.equal(rechner.calculate("192.168.1.1", "").ok, false);
  const limited = calc("255.255.255.255", "/32");
  assert.equal(limited.usableNumber, "1");
  assert.equal(limited.broadcastPresent, false);
  assert.equal(limited.usableCount.includes("Limited Broadcast"), true);
  assert.equal(limited.assignable, false);
  const all = calc("0.0.0.0", "/0");
  assert.equal(all.count, "4294967296");
  assert.equal(all.broadcastPresent, false);
  assert.equal(all.endSteps.includes("Limited-Broadcast"), true);
  assert.equal(rechner.parseIPv4("0.0.0.0"), 0n);
  assert.equal(rechner.calculate("0.0.0.0", "255.255.0.255").ok, false);
  assert.equal(rechner.parseIPv4("0.0.0.0") === null, false);
});

test("Limited Broadcast bleibt außerhalb von /32 erkennbar", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const p31 = calc("255.255.255.255", "/31");
  assert.equal(p31.assignable, false);
  assert.equal(p31.broadcastPresent, false);
  assert.equal(p31.blockEndText, "255.255.255.255");
  assert.equal(p31.usable.includes("kein verwendbarer Endpunkt"), true);
  assert.equal(p31.usable.includes("beide Adressen"), false);
  assert.equal(p31.endSteps.includes("Limited-Broadcast"), true);
  assert.equal(p31.endSteps.includes("2^"), false);
  assert.equal(p31.rangeNote.includes("− 2"), false);

  const p24 = calc("255.255.255.255", "/24");
  assert.equal(p24.broadcastPresent, true);
  assert.equal(p24.broadcastText, "255.255.255.255");
  assert.equal(p24.lastUsableText, "255.255.255.254");
  assert.equal(p24.endSteps.includes("Limited-Broadcast"), true);
  assert.equal(p24.endSteps.includes("keine gerichtete Subnetz-Broadcastadresse"), true);
  assert.equal(p24.endSteps.includes("nicht nur eine gerichtete"), false);
  assert.equal(p24.rangeNote.includes("Limited-Broadcast"), true);

  const zero = rechner.tableRows().find((row) => row.prefix === 0);
  assert.equal(zero.endSteps.includes("Limited-Broadcast"), true);
  assert.equal(zero.usableCount.includes("Lehrrechnung"), true);
  const source = fs.readFileSync(path.join(__dirname, "../modules/it-systemintegration/web/js/ipv4-rechner.js"), "utf8");
  const page = fs.readFileSync(path.join(__dirname, "../modules/it-systemintegration/web/module/ipv4-rechner.html"), "utf8");
  assert.equal(source.includes('r.prefix===0?"keine übliche LAN-Zahl"'), true);
  assert.equal(source.includes('r.blockEndText==="255.255.255.255"?"Blockende":"Broadcastadresse"'), true);
  assert.equal(page.includes("Bei /0 bis /30"), false);
  assert.equal(page.includes("Bei /1 bis /30"), true);
  assert.equal(page.includes("255.255.255.255/32 bleibt die Limited-Broadcast-Adresse und ist keine Hostroute."), true);
});

test("Ping ist ICMP und kein Dienstbeweis", () => {
  const ip = kern.aktionen.find((aktion) => aktion.id === "ping-ip");
  const name = kern.aktionen.find((aktion) => aktion.id === "ping-name");
  assert.equal(ip.text.includes("ICMP"), true);
  assert.equal(name.text.includes("ICMP"), true);
  assert.equal(ip.text.includes("Dienst per"), false);
  assert.equal(name.text.includes("Dienst per"), false);
  const ok = kern.beobachtungen("dns", "ping-ip")[0].text;
  const fail = kern.beobachtungen("physisch", "ping-ip")[0].text;
  assert.equal(ok.includes("ICMP"), true);
  assert.equal(ok.includes("beweist nicht"), true);
  assert.equal(ok.includes("TCP-Port"), true);
  assert.equal(fail.includes("beweist nicht"), true);
  assert.equal(fail.includes("ICMP"), true);
  assert.equal(kern.fallVon("dns").erklaerung.falsche.dienst.includes("beweist nicht"), true);
  assert.equal(kern.fallVon("dns").hilfen[2].includes("Dienst"), false);
  assert.equal(kern.fallVon("physisch").erklaerung.tragfaehig.includes("ICMP"), true);
  assert.equal(kern.fallVon("physisch").erklaerung.tragfaehig.includes("erreicht den Dienst"), false);
});
