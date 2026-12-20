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
  /* B-01: gerichtete Differenz in Worten, nie ein Minus im sichtbaren Text, Richtung eindeutig. */
  for (const t of [t31, t32]) {
    assert.equal(t.vergleich.richtung, "hoeher");
    assert.equal(t.vergleich.betrag, 2);
    assert.equal(t.vergleich.unterschiedText, "Nutzbar nachher ist um 2 höher als vorher");
    assert.equal(/[-−]\s?\d/.test(t.vergleich.unterschiedText), false);
    assert.equal(/um\s*[-−]/.test(t.vergleich.text), false);
    assert.ok(t.vergleich.text.includes("um 2 höher"));
    assert.equal(t.vergleich.text.includes("sinkt also"), false);
  }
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

test("B-01: Richtung des Vergleichs stimmt für jede Kombination, kein Minus und kein Widerspruch im Text", () => {
  let geprueft = 0;
  for (let von = 0; von <= 31; von++) {
    for (let nach = von + 1; nach <= Math.min(32, von + 4); nach++) {
      const t = api.teile("10.0.0.0", von, nach);
      if (!t.ok) continue;
      geprueft++;
      const v = t.vergleich, wo = von + "→" + nach;
      const erwartet = v.nutzNachher > v.nutzVorher ? "hoeher" : v.nutzNachher < v.nutzVorher ? "niedriger" : "gleich";
      assert.equal(v.richtung, erwartet, wo);
      assert.equal(v.betrag, Math.abs(v.nutzNachher - v.nutzVorher), wo);
      assert.equal(/[-−]\s?\d/.test(v.unterschiedText), false, wo);
      /* Die Formel "Blockgröße − 2" ist erlaubt; verboten ist ein Minus als Vorzeichen der Differenz ("um -2"). */
      assert.equal(/um\s*[-−]/.test(v.text), false, wo);
      if (erwartet === "gleich") assert.equal(v.unterschiedText, "Nutzbar nachher ist gleich Nutzbar vorher", wo);
      else assert.match(v.unterschiedText, erwartet === "hoeher" ? /^Nutzbar nachher ist um [\d.]+ höher als vorher$/ : /^Nutzbar nachher ist um [\d.]+ niedriger als vorher$/, wo);
      if (v.text.includes("sinkt also")) assert.equal(erwartet, "niedriger", wo);
    }
  }
  assert.ok(geprueft > 100, "geprüfte Kombinationen: " + geprueft);
  const html = fs.readFileSync(path.join(web, "module", "ipv4-rechner.html"), "utf8");
  assert.equal(html.includes("Die Nutzzahl sinkt, weil jedes Teilnetz"), false, "pauschale Aussage entfernt");
  assert.ok(html.includes("Bei gewöhnlichen Präfixen (bis /30) sinkt die Nutzzahl"));
  assert.ok(html.includes("Bei /31 und /32 entfällt dieser Abzug"));
});

test("B-02: /0 und Multicast/Reserviert sind als Lehrrechnung gekennzeichnet, Zahlen bleiben gleich", () => {
  const t = api.teile("0.0.0.0", 0, 4);
  assert.equal(t.teilnetze.length, 16);
  for (const tn of t.teilnetze) {
    assert.equal(tn.lehr, true, tn.cidr);
    assert.ok(tn.lehrText.includes("Lehrrechnung"), tn.cidr);
    assert.equal(tn.gesamtZahl, 268435456);
  }
  const mc = t.teilnetze[14], rs = t.teilnetze[15];
  assert.equal(mc.cidr, "224.0.0.0/4");
  assert.equal(mc.klasse, "multicast");
  assert.equal(rs.cidr, "240.0.0.0/4");
  assert.equal(rs.klasse, "reserviert");
  assert.equal(t.teilnetze[0].klasse, null);
  assert.equal(mc.nutzZahl, 268435454, "Rechnung unverändert");
  for (const tn of [mc, rs]) {
    for (const feld of [tn.erste, tn.letzte, tn.bereich, tn.nutzbar]) assert.equal(/nutzbare Hostadresse/i.test(feld), false, tn.cidr + ": " + feld);
    assert.ok(tn.nutzbar.includes("Lehrrechnung"));
    assert.ok(tn.nutzLabel.includes("Lehrrechnung"));
    assert.ok(tn.lehrText.includes("keine zuweisbaren Unicast-Hostadressen"));
  }
  assert.equal(/^Broadcastadresse/.test(mc.broadcastLabel), false);
  assert.ok(mc.broadcastLabel.includes("keine Broadcastadresse"));
  assert.ok(mc.broadcast.startsWith("239.255.255.255"));
  assert.ok(rs.broadcast.includes("Limited Broadcast"), "255.255.255.255 bleibt Limited Broadcast");
  assert.equal(t.vergleich.lehr, true);
  assert.ok(t.vergleich.text.includes("Multicast 224.0.0.0/4"));
  assert.ok(t.vergleich.lehrText.includes("Summe"));
  assert.equal(t.vergleich.text.includes("nicht verloren"), false);
  const m1 = api.zuordnung("0.0.0.0", 0, 4, "224.0.0.1");
  assert.equal(m1.index, 14);
  assert.ok(m1.rolle.includes("Lehrrechnung") && m1.rolle.includes("Multicast"));
  assert.equal(/nutzbare Hostadresse/i.test(m1.rolle), false);
  const m2 = api.zuordnung("0.0.0.0", 0, 4, "239.255.255.255");
  assert.equal(/^Broadcastadresse/.test(m2.rolle), false);
  assert.ok(m2.rolle.includes("Multicast"));
  assert.ok(api.zuordnung("0.0.0.0", 0, 4, "255.255.255.255").rolle.includes("Limited Broadcast"));
  assert.ok(api.zuordnung("0.0.0.0", 0, 4, "240.0.0.1").rolle.includes("Reserviert"));
  const normal = api.zuordnung("0.0.0.0", 0, 4, "10.1.2.3");
  assert.ok(normal.rolle.includes("Lehrrechnung") && normal.rolle.includes("nutzbare Hostadresse"), "gewöhnliche Adresse im /0-Lehrnetz bleibt Hostadresse mit Lehrhinweis");
});

test("B-02: gewöhnliche Netze bleiben unverändert, gemischte Ausgangsnetze markieren nur betroffene Karten", () => {
  const n = api.teile("192.168.1.0", 24, 25);
  assert.equal(n.vergleich.lehr, false);
  assert.equal(n.vergleich.lehrText, "");
  for (const tn of n.teilnetze) { assert.equal(tn.lehr, false); assert.equal(tn.klasse, null); assert.equal(tn.nutzbar, "126"); assert.equal(tn.nutzLabel, "Nutzbare Adressen"); }
  assert.ok(api.zuordnung("192.168.1.0", 24, 25, "192.168.1.20").rolle === "nutzbare Hostadresse in diesem Teilnetz");
  const m = api.teile("192.0.0.0", 2, 4);
  assert.deepEqual(m.teilnetze.map((x) => x.cidr), ["192.0.0.0/4", "208.0.0.0/4", "224.0.0.0/4", "240.0.0.0/4"]);
  assert.deepEqual(m.teilnetze.map((x) => x.lehr), [false, false, true, true]);
  assert.equal(m.vergleich.lehr, true);
  const reiner = api.teile("224.0.0.0", 4, 8);
  for (const tn of reiner.teilnetze) assert.equal(tn.klasse, "multicast");
  const grob = api.teile("0.0.0.0", 0, 2);
  assert.equal(grob.teilnetze[3].klasse, "gemischt");
  assert.equal(api.zuordnung("0.0.0.0", 0, 2, "130.1.1.1").rolle.includes("Multicast"), false);
});

/* Kleines Fake-DOM: lädt ipv4-rechner.js unverändert in einen vm-Kontext und prüft die echten Ereignisweg-Handler des Subnetting-Labors. */
function ladeSubnettingDom() {
  const vm = require("node:vm");
  class El {
    constructor(tag) { this.tag = tag; this.children = []; this.attrs = {}; this.listeners = {}; this.className = ""; this.hidden = false; this.disabled = false; this.value = ""; this._text = ""; this._html = ""; }
    get textContent() { return this._text; }
    set textContent(v) { this._text = String(v); this.children = []; }
    get innerHTML() { return this._html; }
    set innerHTML(v) { this._html = String(v); }
    appendChild(c) { this.children.push(c); return c; }
    setAttribute(k, v) { this.attrs[k] = String(v); }
    removeAttribute(k) { delete this.attrs[k]; }
    getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
    addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); }
    fire(type) { (this.listeners[type] || []).forEach((fn) => fn({ preventDefault() {}, type })); }
  }
  const ids = "sub-form sub-adresse sub-von sub-probe sub-regler sub-minus sub-plus sub-nach-gross sub-fehler sub-stand sub-meldung sub-summary sub-bits sub-bits-info sub-karten sub-vergleich sub-schritte sub-erklaerung sub-probe-text sub-ergebnis sub-beispiel".split(" ");
  const els = {};
  ids.forEach((id) => { els[id] = new El("x"); });
  const doc = { readyState: "complete", getElementById: (id) => els[id] || null, createElement: (tag) => new El(tag), querySelectorAll: () => [], querySelector: () => null, addEventListener() {} };
  const ctx = { document: doc };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(web, "js", "ipv4-rechner.js"), "utf8"), ctx);
  return els;
}

test("B-03: Fehlermeldung nennt nach jedem Präfixwechsel denselben Stand wie Anzeige und Ergebnis", () => {
  const e = ladeSubnettingDom();
  for (let i = 0; i < 3; i++) e["sub-plus"].fire("click");
  assert.ok(e["sub-stand"].textContent.includes("nach /28"));
  e["sub-adresse"].value = "192.168.001.0";
  e["sub-adresse"].fire("input");
  assert.equal(e["sub-fehler"].hidden, false);
  assert.ok(e["sub-fehler"].textContent.includes("nach /28"));
  e["sub-minus"].fire("click");
  assert.ok(e["sub-stand"].textContent.includes("nach /27"));
  assert.ok(e["sub-fehler"].textContent.includes("nach /27"), e["sub-fehler"].textContent);
  assert.equal(e["sub-fehler"].textContent.includes("nach /28"), false);
  assert.equal(e["sub-karten"].children.length, 8, "Ergebnis passt zu /27");
  assert.equal(e["sub-nach-gross"].textContent, "/27");
  e["sub-regler"].value = "26";
  e["sub-regler"].fire("input");
  assert.ok(e["sub-fehler"].textContent.includes("nach /26") && e["sub-stand"].textContent.includes("nach /26"));
  assert.equal(e["sub-karten"].children.length, 4);
  e["sub-plus"].fire("click");
  assert.ok(e["sub-fehler"].textContent.includes("nach /27") && e["sub-stand"].textContent.includes("nach /27"));
  e["sub-von"].value = "/33";
  e["sub-von"].fire("input");
  e["sub-plus"].fire("click");
  assert.ok(e["sub-fehler"].textContent.includes("/24 nach /28"), e["sub-fehler"].textContent);
  assert.ok(e["sub-stand"].textContent.includes("/24 nach /28"));
  e["sub-beispiel"].fire("click");
  assert.equal(e["sub-fehler"].hidden, true);
  assert.equal(e["sub-fehler"].textContent, "");
  assert.ok(e["sub-stand"].textContent.includes("192.168.1.0/24 nach /25"));
});

test("B-01 im Browserweg: sichtbarer Vergleich nennt die Richtung in Worten, ohne Minus", () => {
  const e = ladeSubnettingDom();
  e["sub-adresse"].value = "10.0.0.0"; e["sub-adresse"].fire("input");
  e["sub-von"].value = "/30"; e["sub-von"].fire("input");
  for (const ziel of ["/31", "/32"]) {
    if (ziel === "/32") e["sub-plus"].fire("click");
    assert.equal(e["sub-nach-gross"].textContent, ziel);
    const dds = e["sub-vergleich"].children.filter((c) => c.tag === "dd").map((c) => c.textContent);
    const dts = e["sub-vergleich"].children.filter((c) => c.tag === "dt").map((c) => c.textContent);
    assert.ok(dts.includes("Nutzbar nachher gegenüber vorher"), dts.join("|"));
    assert.ok(dds.includes("Nutzbar nachher ist um 2 höher als vorher"), dds.join("|"));
    for (const w of dds) assert.equal(/^[-−]/.test(w), false, w);
    assert.equal(/[-−]\s?\d/.test(e["sub-erklaerung"].innerHTML), false, e["sub-erklaerung"].innerHTML);
  }
});
