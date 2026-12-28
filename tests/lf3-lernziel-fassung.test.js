"use strict";
/* LF3 J2: Fragenfassung 2 neben Fassung 1. Fassung 1 bleibt für Altstände unverändert. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const JS = path.join(__dirname, "..", "modules", "it-systemintegration", "web", "js");
function laden() {
  const ctx = { console };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(JS, "lf3-lernziel.js"), "utf8"), ctx);
  vm.runInContext(fs.readFileSync(path.join(JS, "lf3-lernziel-rest.js"), "utf8"), ctx);
  return ctx.LF3_LERNZIEL;
}
const API = laden();
/* Arrays aus dem vm-Kontext haben einen fremden Prototyp; für deepStrictEqual in den Hauptkontext übernehmen. */
const plain = (wert) => JSON.parse(JSON.stringify(wert));
const soll = (fragen) => plain(fragen.map((f) => f.richtig));

/* Entwurf für fortschritt.js (Rick bindet). Muss mit FRAGEN von Fassung 2 übereinstimmen. */
const SOLL_V2 = ["a", "c", "b", "b", "c", "c", "b", "c", "c", "a", "c", "b", "b", "a", "a", "a", "a", "a", "c", "b", "c", "b", "a", "c"];

test("Beide Fassungen haben 24 Fragen mit je drei Optionen", () => {
  for (const fragen of [API.FRAGEN, API.FRAGEN_V1]) {
    assert.equal(fragen.length, 24);
    for (const f of fragen) assert.equal(f.optionen.length, 3);
  }
  assert.equal(API.FASSUNG, 2);
});

test("Fassung 1 entspricht weiterhin dem zentralen Schlüssel in fortschritt.js", () => {
  const code = fs.readFileSync(path.join(JS, "fortschritt.js"), "utf8");
  const m = code.match(/"lf3-lernziel":\s*(\[[^\]]+\])/);
  assert.ok(m, "Schlüssel für lf3-lernziel fehlt");
  assert.deepEqual(soll(API.FRAGEN_V1), JSON.parse(m[1]));
});

test("Fassung 2 entspricht dem zentralen Schlüssel in fortschritt.js", () => {
  assert.deepEqual(soll(API.FRAGEN), SOLL_V2);
  const code = fs.readFileSync(path.join(JS, "fortschritt.js"), "utf8");
  const m = code.match(/id === "lf3-lernziel" && state\.fassung === 2\) soll = (\[[^\]]+\])/);
  assert.ok(m, "Fassung-2-Schlüssel fehlt in fortschritt.js");
  assert.deepEqual(JSON.parse(m[1]), SOLL_V2);
});

test("fragenFuer: nur ausdrückliche Fassung 2 bekommt die neuen Fragen", () => {
  assert.equal(API.fragenFuer(2), API.FRAGEN);
  assert.equal(API.fragenFuer(undefined), API.FRAGEN_V1);
  assert.equal(API.fragenFuer(1), API.FRAGEN_V1);
});

test("Fassung 2 ist Transfer: keine Fragetexte aus Fassung 1 übernommen, keine Lernnetz-Daten", () => {
  const alt = new Set(API.FRAGEN_V1.map((f) => f.text));
  assert.equal(API.FRAGEN.filter((f) => alt.has(f.text)).length, 0);
  assert.equal(API.FRAGEN.filter((f) => /lernnetz|Mira-01/i.test(f.text)).length, 0);
});

test("Zuordnung Lernziel → Übung → Frage deckt jede Frage genau einmal ab", () => {
  const alle = plain(API.ZUORDNUNG.flatMap((z) => z.fragen)).sort((a, b) => a - b);
  assert.deepEqual(alle, Array.from({ length: 24 }, (_, i) => i + 1));
});

test("Genau ein Urteil pro Rückmeldung, auch bei Altbeständen", () => {
  for (const fragen of [API.FRAGEN, API.FRAGEN_V1]) {
    for (const f of fragen) {
      assert.doesNotMatch(f.hinweis, /^\s*(Richtig|Nicht richtig|Noch nicht)\./);
      for (const a of ["a", "b", "c", undefined]) {
        const t = API.rueckmeldung(f, a);
        assert.equal((t.match(/Richtig\.|Nicht richtig\./g) || []).length, 1, t);
        assert.equal(t.startsWith("Richtig."), a === f.richtig);
      }
    }
  }
  assert.equal(API.rueckmeldung({ richtig: "a", hinweis: "Richtig. Alt." }, "a"), "Richtig. Alt.");
});

test("Auswertung 23/24 und 24/24 nach Schlüssel (Fassung 2)", () => {
  const alleRichtig = Object.fromEntries(SOLL_V2.map((s, i) => [i, s]));
  const zaehlen = (ans) => API.FRAGEN.filter((f, i) => ans[i] === f.richtig).length;
  assert.equal(zaehlen(alleRichtig), 24);
  const einFehler = { ...alleRichtig, 4: "a" };
  assert.equal(zaehlen(einFehler), 23);
});

test("Frage 13 gibt DHCP-Modus, fehlende Antwort und Selbstvergabe als Beobachtungen vor", () => {
  const f = API.FRAGEN[12];
  assert.match(f.text, /169\.254\.31\.7\/16/);
  assert.match(f.text, /DHCP eingestellt/);
  assert.match(f.text, /DHCPDISCOVER gesendet, kein DHCPOFFER empfangen/);
  assert.match(f.text, /selbst vergeben/);
  assert.equal(f.richtig, "b");
  /* Richtige Option behauptet keine Ursache, die Ursache bleibt offen. */
  assert.match(f.optionen[1], /offen/);
  assert.doesNotMatch(f.optionen[1], /ausgefallen|defekt/);
  assert.match(f.hinweis, /nicht belegt/);
});
