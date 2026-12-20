"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const web = path.join(__dirname, "..", "modules", "it-systemintegration", "web");
const api = require(path.join(web, "js", "ipv4-rechner.js"));

test("API: teile und zuordnung hängen an api und an api.subnet", () => {
  assert.equal(typeof api.teile, "function");
  assert.equal(typeof api.zuordnung, "function");
  assert.equal(api.subnet.teile, api.teile);
  assert.equal(api.subnet.zuordnung, api.zuordnung);
  assert.equal(api.subnet.max, 16);
});

test("192.168.1.0/24 nach /25: zwei Netze, 128 gesamt, 126 nutzbar, Summe 252", () => {
  const t = api.teile("192.168.1.0", 24, 25);
  assert.equal(t.ok, true);
  assert.deepEqual(t.teilnetze.map((x) => x.cidr), ["192.168.1.0/25", "192.168.1.128/25"]);
  for (const tn of t.teilnetze) {
    assert.equal(tn.gesamtZahl, 128);
    assert.equal(tn.nutzZahl, 126);
    assert.equal(tn.gesamt, "128");
    assert.equal(tn.nutzbar, "126");
    assert.equal(tn.maske, "255.255.255.128");
  }
  assert.equal(t.teilnetze[0].broadcast, "192.168.1.127");
  assert.equal(t.teilnetze[1].erste, "192.168.1.129");
  assert.equal(t.teilnetze[1].letzte, "192.168.1.254");
  assert.equal(t.vergleich.nutzVorher, 254);
  assert.equal(t.vergleich.nutzNachher, 252);
  assert.equal(t.vergleich.unterschied, 2);
  assert.equal(t.vergleich.gesamtVorher, t.vergleich.gesamtNachher);
  assert.ok(t.vergleich.text.includes("254"));
  assert.ok(t.vergleich.text.includes("252"));
  assert.ok(t.vergleich.text.includes("nicht verloren"));
  assert.ok(t.vergleich.text.includes("Netzadresse") && t.vergleich.text.includes("Broadcastadresse"));
});

test("Eine Host-Adresse als Ausgang startet an der Netzadresse", () => {
  const t = api.teile("192.168.1.20", 24, 25);
  assert.equal(t.teilnetze[0].netz, "192.168.1.0");
});

test("/24 nach /26: vier Netze mit 64 gesamt und 62 nutzbar", () => {
  const t = api.teile("192.168.1.0", 24, 26);
  assert.equal(t.ok, true);
  assert.equal(t.teilnetze.length, 4);
  assert.equal(t.teilnetze[0].netz, "192.168.1.0");
  assert.equal(t.teilnetze[1].netz, "192.168.1.64");
  for (const tn of t.teilnetze) { assert.equal(tn.gesamtZahl, 64); assert.equal(tn.nutzZahl, 62); }
  assert.equal(t.vergleich.nutzNachher, 248);
});

test("Deckel: /28 liefert 16 Netze, /29 liefert keine Liste", () => {
  const t = api.teile("192.168.1.0", 24, 28);
  assert.equal(t.ok, true);
  assert.equal(t.teilnetze.length, 16);
  assert.equal(t.teilnetze[15].netz, "192.168.1.240");
  const z = api.teile("192.168.1.0", 24, 29);
  assert.equal(z.ok, false);
  assert.equal(z.code, "zu-viele");
  assert.equal(z.teilnetze, undefined);
  assert.ok(z.error.includes("32"));
  const riesig = api.teile("10.0.0.0", 0, 32);
  assert.equal(riesig.code, "zu-viele");
  assert.equal(riesig.teilnetze, undefined);
});

test("Kein Teilen bei gleichem, kleinerem oder /32-Präfix; ungültige Präfixe", () => {
  for (const [v, n] of [[24, 24], [24, 20], [32, 32]]) {
    const r = api.teile("192.168.1.0", v, n);
    assert.equal(r.ok, false, v + "/" + n);
    assert.equal(r.code, "kein-teilen");
    assert.equal(r.teilnetze, undefined);
    assert.ok(r.error.length > 20);
  }
  assert.equal(api.teile("192.168.1.0", 24.5, 26).ok, false);
  assert.equal(api.teile("192.168.1.0", 24, 33).ok, false);
  assert.equal(api.teile("192.168.1.0", -1, 4).ok, false);
});

test("Prüfadresse: erstes /25, zweites /25, außerhalb", () => {
  const a = api.zuordnung("192.168.1.0", 24, 25, "192.168.1.20");
  assert.equal(a.ok, true);
  assert.equal(a.drin, true);
  assert.equal(a.index, 0);
  assert.equal(a.teilnetz.cidr, "192.168.1.0/25");
  const b = api.zuordnung("192.168.1.0", 24, 25, "192.168.1.200");
  assert.equal(b.index, 1);
  assert.equal(b.teilnetz.cidr, "192.168.1.128/25");
  const c = api.zuordnung("192.168.1.0", 24, 25, "10.0.0.1");
  assert.equal(c.ok, true);
  assert.equal(c.drin, false);
  assert.equal(c.index, -1);
  assert.ok(c.text.includes("außerhalb"));
  assert.ok(api.zuordnung("192.168.1.0", 24, 25, "192.168.1.127").rolle.includes("Broadcastadresse"));
  assert.ok(api.zuordnung("192.168.1.0", 24, 25, "192.168.1.128").rolle.includes("Netzadresse"));
});

test("Ziel /31 und /32: Sonderfälle aus dem Rechenkern, keine Formel 2^n-2, keine negative Nutzzahl", () => {
  const t31 = api.teile("10.0.0.0", 30, 31);
  assert.equal(t31.ok, true);
  assert.equal(t31.teilnetze.length, 2);
  for (const tn of t31.teilnetze) {
    assert.equal(tn.nutzZahl, 2);
    assert.equal(tn.gesamtZahl, 2);
    assert.ok(tn.nutzbar.includes("RFC 3021"));
    assert.ok(tn.broadcast.includes("keine"));
    assert.equal(tn.formel.includes("− 2"), false);
    assert.equal(tn.weg.includes("− 2"), false);
  }
  const t32 = api.teile("10.0.0.0", 30, 32);
  assert.equal(t32.ok, true);
  assert.equal(t32.teilnetze.length, 4);
  for (const tn of t32.teilnetze) {
    assert.equal(tn.nutzZahl, 1);
    assert.equal(tn.gesamtZahl, 1);
    assert.ok(tn.nutzbar.startsWith("1"));
    assert.equal(tn.formel.includes("− 2"), false);
    assert.ok(tn.nutzZahl >= 0);
  }
  assert.equal(t32.vergleich.nutzVorher, 2);
  assert.equal(t32.vergleich.nutzNachher, 4);
  assert.ok(t32.vergleich.unterschied < 0 || t32.vergleich.nutzNachher >= t32.vergleich.nutzVorher);
  assert.equal(t32.vergleich.text.includes("nicht verloren"), false);
  const z = api.zuordnung("10.0.0.0", 30, 32, "10.0.0.2");
  assert.equal(z.index, 2);
  const e = api.teile("10.0.0.0", 31, 32);
  assert.equal(e.ok, true);
  assert.equal(e.teilnetze.length, 2);
  assert.equal(e.vergleich.nutzNachher, 2);
});

test("Ausgangsnetz /0: Lehrrechnung, ohne Liste über dem Deckel", () => {
  const t = api.teile("0.0.0.0", 0, 4);
  assert.equal(t.ok, true);
  assert.equal(t.teilnetze.length, 16);
  assert.ok(t.vergleich.text.includes("Lehrrechnung"));
  assert.equal(t.vergleich.text.includes("nicht verloren"), false);
});

test("Führende Nullen werden abgelehnt, nicht als Oktalzahl gelesen", () => {
  const a = api.teile("192.168.001.0", 24, 25);
  assert.equal(a.ok, false);
  assert.equal(a.code, "fuehrende-null");
  const p = api.zuordnung("192.168.1.0", 24, 25, "192.168.01.20");
  assert.equal(p.ok, false);
  assert.equal(p.code, "fuehrende-null");
  assert.equal(api.zuordnung("192.168.1.0", 24, 25, "").ok, false);
});

test("Seite: Reiter heißt Subnetting, Panel hat alle Elemente, alte Reiter bleiben", () => {
  const html = fs.readFileSync(path.join(web, "module", "ipv4-rechner.html"), "utf8");
  const js = fs.readFileSync(path.join(web, "js", "ipv4-rechner.js"), "utf8");
  const css = fs.readFileSync(path.join(web, "css", "ipv4-rechner.css"), "utf8");
  assert.match(html, /role="tab" id="tab-subnetting" data-tab="subnetting"[^>]*>Subnetting<\/button>/);
  assert.equal(html.includes("Subnetting (geschlossen)"), false);
  for (const tab of ["adresse", "netzmaske", "subnetting", "praefix"]) {
    assert.ok(html.includes('id="tab-' + tab + '"') && html.includes('id="panel-' + tab + '"'), tab);
  }
  const ids = new Set([...js.matchAll(/byId\("(sub-[a-z-]+)"\)/g)].map((m) => m[1]));
  assert.ok(ids.size >= 15, "sub-Elemente im Skript: " + ids.size);
  for (const id of ids) assert.ok(html.includes('id="' + id + '"'), "fehlende id " + id);
  assert.match(html, /id="sub-regler"[^>]*type="range"/);
  assert.match(html, /id="sub-probe"[^>]*value="192\.168\.1\.20"/);
  assert.ok(html.includes("192.168.1.70") && html.includes('id="ip-form"') && html.includes('id="lab-form"'));
  assert.match(js, /Prüfadresse liegt hier/);
  assert.match(css, /\.sub-treffer/);
  assert.match(css, /max-width:480px/);
  assert.equal(css.includes("overflow-x:scroll"), false);
});
