"use strict";
/* Operation HARMONY: Startseite, Modulversion, Akzent-Weitergabe, Antwortkennzeichnung. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const web = path.join(root, "modules", "it-systemintegration", "web");
const read = (...p) => fs.readFileSync(path.join(web, ...p), "utf8");

test("H-09: angezeigte Modulversion ist die Paketversion, nicht die alte Browser-Alpha", () => {
  const modul = JSON.parse(fs.readFileSync(path.join(root, "modules", "it-systemintegration", "academy-module.json"), "utf8"));
  const version = read("js", "version.js");
  assert.equal(modul.version, "1.0.15");
  assert.match(version, new RegExp('APP_VERSION = "' + modul.version + '"'));
  assert.doesNotMatch(version, /0\.16\.3-alpha/);
  assert.match(version, /academy:/);
  assert.match(version, /Desktop-Anwendung/);
});

test("H-01: interne Links geben den gesetzten Academy-Akzent weiter", () => {
  const nav = read("js", "navigation.js");
  assert.match(nav, /academy-accent/);
  assert.match(nav, /data-academy-accent/);
  assert.match(nav, /steel-blue/);
});

test("H-03: die aktuelle Lektion wird gemerkt und die Startseite zeigt jedes freigegebene Lernfeld", () => {
  const nav = read("js", "navigation.js");
  const hilfe = read("js", "katalog-hilfe.js");
  const start = read("js", "bereich-seite.js");
  assert.match(nav, /hilfe\.merkeLektion\(aktuelleLektion\.lesson\.id\)/);
  assert.match(hilfe, /art: fertig \? "zuletzt" : "weiter"/);
  assert.match(start, /Alle Lernfelder/);
  assert.match(start, /nicht freigegeben/);
  assert.match(read("js", "fortschritt.js"), /begonnen: begonnen/);
});

test("H-04: Zurück-nach-oben blendet ein und aus und kennt reduziertes Bewegen", () => {
  const css = read("css", "nav-b.css");
  const nav = read("js", "navigation.js");
  assert.match(css, /\.nach-oben\.sichtbar/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(nav, /aria-busy/);
});

test("H-06: formative LF2-Seiten laden die gemeinsame Rückmeldung, Lernzielkontrollen nicht", () => {
  const dir = path.join(web, "module");
  const lf2 = fs.readdirSync(dir).filter((name) => /^lf2-.*\.html$/.test(name) && !/lernziel/.test(name));
  const ohne = lf2.filter((name) => {
    const html = fs.readFileSync(path.join(dir, name), "utf8");
    return /id=["']questions["']/.test(html) && !html.includes("harmony-feedback.js");
  });
  assert.deepEqual(ohne, []);
  const kontrollen = fs.readdirSync(dir).filter((name) => /lernziel|kontrolle/.test(name));
  const leckt = kontrollen.filter((name) => fs.readFileSync(path.join(dir, name), "utf8").includes("harmony-feedback.js"));
  assert.deepEqual(leckt, []);
});

test("H-07: DHCP steht im Katalog und im Fachwissen Netzwerke", () => {
  const daten = read("js", "module-daten.js");
  const hilfe = read("js", "katalog-hilfe.js");
  assert.match(daten, /id: "lf3-dhcp"/);
  assert.match(hilfe, /"lf3-dhcp"/);
  assert.match(read("module", "lf3-dhcp.html"), /Verlängerung/);
  assert.match(read("module", "lf3-osi.html"), /lf3-dhcp\.html/);
});

test("H-08: der lange Fiktionshinweis steht nicht mehr in jeder Überschrift", () => {
  const dir = path.join(web, "module");
  const treffer = fs.readdirSync(dir).filter((name) => {
    return fs.readFileSync(path.join(dir, name), "utf8").includes("Fiktiver Arbeitsauftrag · keine echten Daten oder Käufe");
  });
  assert.deepEqual(treffer, []);
});
