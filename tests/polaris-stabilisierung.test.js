"use strict";
/* Operation POLARIS: Theme-Aliase, sofortiger Fortschritt, Lernfeldnavigation, Back-to-Top, Netzwerkwerkzeuge. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const web = path.join(__dirname, "..", "modules", "it-systemintegration", "web");
const read = (...p) => fs.readFileSync(path.join(web, ...p), "utf8");

test("Theme: kurze Rollennamen sind definiert und folgen den Theme-Rollen", () => {
  const css = read("css", "styles.css");
  const root = css.match(/:root\s*\{[^}]*\}/)[0];
  assert.match(root, /--flaeche:\s*var\(--farbe-flaeche\)/);
  assert.match(root, /--rahmen:\s*var\(--farbe-rahmen\)/);
  assert.match(root, /--fokus:\s*var\(--farbe-fokus,\s*var\(--farbe-akzent\)\)/);
  assert.match(css, /html\[data-theme="dunkel"\],\s*:root\[data-academy-theme="dunkel"\]/);
  assert.match(css, /html\[data-theme="kontrast"\],\s*:root\[data-academy-theme="kontrast"\]/);
});

test("Theme: jede Lernzielkontrolle laedt dieselbe zentrale Theme-Datei (Ausnahme lf3-abnahme ist dokumentiert)", () => {
  const dir = path.join(web, "module");
  const kontrollen = fs.readdirSync(dir).filter((f) => /(lernziel|kontrolle|abnahme)\.html$/.test(f));
  assert.ok(kontrollen.length >= 10, "Kontrollen: " + kontrollen.length);
  const ohne = kontrollen.filter((f) => !/css\/styles\.css/.test(fs.readFileSync(path.join(dir, f), "utf8")));
  assert.deepEqual(ohne, ["lf3-abnahme.html"], "nur die gesperrte lf3-Abnahme laedt styles.css nicht");
});

test("Fortschritt: Speichern und Loeschen eines Lernzustands meldet sofort, fremde Schluessel nicht", async () => {
  const meldungen = [];
  class Storage {
    constructor() { this.m = new Map(); }
    setItem(k, v) { this.m.set(k, String(v)); }
    getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }
    removeItem(k) { this.m.delete(k); }
  }
  const ctx = { Storage, Event: class { constructor(t) { this.type = t; } }, setTimeout, document: {} };
  ctx.window = ctx;
  ctx.localStorage = new Storage();
  ctx.dispatchEvent = (e) => meldungen.push(e.type);
  vm.runInNewContext(fs.readFileSync(path.join(web, "js", "fortschritt.js"), "utf8"), ctx);
  const L = ctx.LERNFORTSCHRITT;
  assert.ok(L.bekannteSchluessel["it-ausbildung.lf9-kontrolle.v1"], "bestehende Fortschritts-IDs und Schluessel bleiben");
  const tick = () => new Promise((r) => setTimeout(r, 5));

  ctx.localStorage.setItem("irgendwas.anderes", "1");
  await tick();
  assert.equal(meldungen.length, 0);

  ctx.localStorage.setItem("it-ausbildung.lf9-kontrolle.v1", "{}");
  ctx.localStorage.setItem("it-ausbildung.lf9-kontrolle.v1", "{\"a\":1}");
  await tick();
  assert.equal(meldungen.length, 1, "mehrere Schreibvorgaenge werden zu einer Meldung gebuendelt");
  assert.equal(meldungen[0], "lernfortschritt-geaendert");

  ctx.localStorage.removeItem("it-ausbildung.lf9-kontrolle.v1");
  await tick();
  assert.equal(meldungen.length, 2, "Zuruecksetzen meldet ebenfalls");
  assert.equal(ctx.localStorage.getItem("it-ausbildung.lf9-kontrolle.v1"), null, "Reset loescht weiterhin den Wert");
});

test("Navigation: Lernfeld oeffnet sofort, Haken folgen dem Ereignis, Back-to-Top ist zentral", () => {
  const js = read("js", "navigation.js");
  assert.match(js, /feld\.open = true/);
  assert.match(js, /scrollIntoView\(\{ block: "start"/);
  assert.match(js, /addEventListener\("lernfortschritt-geaendert", stand\)/);
  assert.match(js, /function fahreNachOben/);
  assert.match(js, /requestAnimationFrame\(schritt\)/);
  assert.match(js, /fokusNachOben/);
  assert.equal(js.includes("scrollTo({ top: 0"), false);
  assert.match(js, /Math\.max\(500, window\.innerHeight \* 0\.8\)/);
  const css = read("css", "nav-b.css");
  assert.match(css, /\.nach-oben\s*\{[^}]*position:\s*fixed/);
  assert.match(css, /var\(--farbe-flaeche/);
  assert.match(css, /body\.hat-nach-oben\s*\{\s*padding-bottom/);
  assert.match(css, /focus-visible/);
});

test("Netzwerkwerkzeuge: Beschriftungen brechen nicht im Wort, Karten und Kennzahl sind getrennt", () => {
  const css = read("css", "ipv4-rechner.css");
  assert.match(css, /\.sub-werte dt[^{]*\{\s*overflow-wrap:normal/);
  assert.match(css, /\.sub-karten\[data-anzahl="4"\]\s*\{\s*grid-template-columns:repeat\(2/);
  assert.match(css, /\.sub-kennzahl-zahl/);
  assert.equal(css.includes("overflow-x:scroll"), false);
  const js = read("js", "ipv4-rechner.js");
  assert.match(js, /setAttribute\("data-anzahl"/);
  assert.match(js, /groupNumber\(tn\.nutzZahl\)/);
});

test("Netzwerkwerkzeuge: /31 und /32 bleiben fachlich unveraendert (RFC 3021, keine 2^n-2)", () => {
  const api = require(path.join(web, "js", "ipv4-rechner.js"));
  const k = api.teile ? api : api.api;
  const t31 = k.teile("10.0.0.0", 30, 31).teilnetze[0];
  assert.equal(t31.nutzZahl, 2);
  assert.match(t31.formel, /kein Abzug \(RFC 3021\)/);
  const t32 = k.teile("10.0.0.0", 31, 32).teilnetze[0];
  assert.equal(t32.nutzZahl, 1);
  assert.match(t32.broadcast, /keine/);
});

test("Fortschritt: DHCP-Abschluss verlangt q3=dora und q4=ack, alter Datensatz gilt nicht mehr", () => {
  class Storage {
    constructor() { this.m = new Map(); }
    setItem(k, v) { this.m.set(k, String(v)); }
    getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }
    removeItem(k) { this.m.delete(k); }
  }
  const ctx = { Storage, Event: class { constructor(t) { this.type = t; } }, setTimeout, document: {} };
  ctx.window = ctx;
  ctx.localStorage = new Storage();
  ctx.dispatchEvent = () => {};
  vm.runInNewContext(fs.readFileSync(path.join(web, "js", "fortschritt.js"), "utf8"), ctx);
  const L = ctx.LERNFORTSCHRITT;
  const key = "it-ausbildung.lf3-dhcp.v1";
  const setze = (state) => ctx.localStorage.setItem(key, JSON.stringify(state));
  const q = (q3, q4) => ({ finish: true, checked: true, answers: { q1: "automatisch", q2: "adresse", q3, q4 } });

  setze(q("vier", "grenze"));
  assert.equal(L.abgeschlossen("lf3-dhcp"), false, "alter Datensatz q3=vier q4=grenze gilt nicht als abgeschlossen");
  setze(q("dora", "ack"));
  assert.equal(L.abgeschlossen("lf3-dhcp"), true, "q3=dora q4=ack mit finish und checked gilt als abgeschlossen");
  setze({ finish: false, checked: true, answers: q("dora", "ack").answers });
  assert.equal(L.abgeschlossen("lf3-dhcp"), false, "ohne finish nicht abgeschlossen");
  setze({ finish: true, checked: false, answers: q("dora", "ack").answers });
  assert.equal(L.abgeschlossen("lf3-dhcp"), false, "ohne checked nicht abgeschlossen");
  setze(q("dora", "grenze"));
  assert.equal(L.abgeschlossen("lf3-dhcp"), false, "gemischter Datensatz gilt nicht");
});
