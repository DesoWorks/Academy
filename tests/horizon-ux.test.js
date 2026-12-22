"use strict";
/* Operation HORIZON, Arbeitspaket C: zentrale Antwort-Randomisierung ohne Eingriff in IDs, Speicher und Bewertung. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const web = path.join(__dirname, "..", "modules", "it-systemintegration", "web");
const nav = fs.readFileSync(path.join(web, "js", "navigation.js"), "utf8");

function ordnungsfunktion() {
  const m = nav.match(/\/\*MISCH-START\*\/([\s\S]*?)\/\*MISCH-ENDE\*\//);
  assert.ok(m, "Marker der Mischfunktion fehlen");
  const ctx = {};
  vm.runInNewContext(m[1] + "\nthis.f = mischOrdnung;", ctx);
  return ctx.f;
}

test("Mischung: Ergebnis ist eine Permutation derselben Options-IDs", () => {
  const f = ordnungsfunktion();
  const werte = ["a", "b", "c", "d"];
  for (let i = 0; i < 50; i++) {
    const o = f(werte, null, Math.random);
    assert.deepEqual([...o].sort(), [...werte].sort());
  }
  assert.deepEqual(werte, ["a", "b", "c", "d"], "Eingabe bleibt unveraendert");
});

test("Mischung: mit festem Zufall deterministisch und nie die Originalreihenfolge", () => {
  const f = ordnungsfunktion();
  const werte = ["a", "b", "c"];
  const o = f(werte, null, () => 0.999999);
  assert.notDeepEqual(o, werte, "Identitaet wird vermieden");
  assert.deepEqual([...o].sort(), werte);
  assert.deepEqual(f(werte, null, () => 0.999999), o);
});

test("Mischung: gueltige gespeicherte Reihenfolge bleibt stabil, ungueltige wird ersetzt", () => {
  const f = ordnungsfunktion();
  const werte = ["a", "b", "c"];
  assert.deepEqual(f(werte, ["c", "a", "b"], () => 0), ["c", "a", "b"]);
  for (const kaputt of [["a", "b"], ["a", "b", "x"], ["a", "a", "b"], "abc", null, undefined]) {
    const o = f(werte, kaputt, Math.random);
    assert.deepEqual([...o].sort(), werte, "Ersatz ist eine gueltige Permutation");
  }
});

test("Mischung: Komponente ist nur Anzeige, Lernspeicher und Bewertung bleiben unberuehrt", () => {
  const block = nav.slice(nav.indexOf("function antwortenMischen"), nav.indexOf("Darstellungsmodus der Academy"));
  assert.ok(block.length > 200);
  assert.equal(/localStorage/.test(block), false, "kein Zugriff auf den Lernspeicher");
  assert.equal(/\.value\s*=|\.checked\s*=|\.name\s*=/.test(block), false, "keine Aenderung an IDs oder Auswahl");
  assert.match(block, /sessionStorage/);
  assert.match(block, /data-gemischt/);
  assert.match(block, /lernziel\|kontrolle\|abnahme/, "Lernzielkontrollen und Abnahme sind ausgenommen");
});

test("Mischung: Seiten mit eigener Mischung (LF3-Lektionen, LF8, LF9) werden nicht doppelt gemischt", () => {
  assert.match(nav, /\^lf\(1\|2\|4\|5\|6\|7\)\$/);
  const eigene = ["lf3-dhcp", "lf3-dns", "lf3-client-anbindung", "lf3-ipv4-konfiguration", "lf3-verbindung-eingrenzen"];
  for (const id of eigene) {
    assert.match(fs.readFileSync(path.join(web, "js", id + ".js"), "utf8"), /Math\.random/, id + " mischt selbst");
  }
  const lf3 = fs.readFileSync(path.join(web, "js", "lf3-fehlerbild-protokoll.js"), "utf8");
  assert.equal(/Math\.random/.test(lf3), false);
  assert.match(nav, /page === "lf3-fehlerbild-protokoll"/);
});

test("Mischung: jede betroffene Lektion rendert Radios mit stabiler Options-ID und liest die Auswahl ueber den Wert", () => {
  const dir = path.join(web, "js");
  const lektionen = fs.readdirSync(dir).filter((f) => /^lf(1|2|4|5|6)-.*\.js$/.test(f) && !/(lernziel|kontrolle|rest)/.test(f));
  let geprueft = 0;
  for (const f of lektionen) {
    const t = fs.readFileSync(path.join(dir, f), "utf8");
    if (!/input\.type\s*=\s*"radio"/.test(t)) continue;
    geprueft++;
    assert.match(t, /input\.value\s*=\s*o(ption)?\.(id|value)/, f + ": Wert ist die stabile Options-ID");
    assert.match(t, /:checked/, f + ": Auswertung liest die gewaehlte Option, nicht die Position");
  }
  assert.ok(geprueft >= 40, "geprueft: " + geprueft);
});

test("Rueck- und Seitennavigation: Zurueck-nach-oben und Themenuebersicht bleiben zentral eingebunden", () => {
  assert.match(nav, /nach-oben/);
  const dir = path.join(web, "module");
  const ohne = fs.readdirSync(dir).filter((f) => f.endsWith(".html") && f !== "lf3-abnahme.html")
    .filter((f) => !/js\/navigation\.js/.test(fs.readFileSync(path.join(dir, f), "utf8")));
  assert.deepEqual(ohne, [], "jede Modulseite ausser der gesperrten Abnahme laedt navigation.js");
});
