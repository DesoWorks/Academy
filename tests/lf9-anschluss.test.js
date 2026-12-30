"use strict";
/* LF9 Endspurt: Rest 2 (Anschlusszuordnung als schriftlicher Modellauftrag) und Rest 3 (Anschluss im Besprechungsraum
 * nicht dokumentiert statt sicher fehlend). Maßstab: GLaDOS-Feldurteil LF9. Nur fiktive lokale Daten. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const crypto = require("node:crypto");
const path = require("node:path");
const vm = require("node:vm");

const WEB = path.join(__dirname, "..", "modules", "it-systemintegration", "web");
const read = (...p) => fs.readFileSync(path.join(WEB, ...p), "utf8");
const plain = (wert) => JSON.parse(JSON.stringify(wert));

function laden(datei, name) {
  const ctx = { console };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(read("js", datei), ctx);
  return ctx[name];
}
const A = laden("lf9-anschluss.js", "LF9_ANSCHLUSS");
const P = laden("lf9-praxis.js", "LF9_PRAXIS");
const K = laden("lf9-kontrolle.js", "LF9_KONTROLLE");
const ist = require(path.join(WEB, "js", "lf9-ist.js"));

test("Rest 3: Theorie behauptet kein sicheres Fehlen des Anschlusses mehr", () => {
  const theorie = ist.CONFIG.theory.map((t) => t[1]).join(" ");
  assert.doesNotMatch(theorie, /ohne eigenen Anschluss/);
  assert.match(theorie, /Anschluss im Besprechungsraum ist in der Beschreibung nicht dokumentiert/);
  assert.match(theorie, /nicht, dass dort sicher keiner existiert/);
  assert.match(theorie, /ungeklärt/);
  const q1 = ist.QUESTIONS[0];
  assert.equal(q1.correct, "ohne");
  assert.match(q1.options.find((o) => o.id === "ohne").feedback, /bleibt ungeklärt/);
});

test("Rest 3: Pflichtfrage 4 bleibt in beiden Fassungen richtig bei »a« und spricht von ungeklärt", () => {
  for (const fragen of [K.FRAGEN, K.FRAGEN_V1]) {
    const q = fragen[3];
    assert.equal(q.quelle, "lf9-ist");
    assert.equal(q.richtig, "a");
    assert.match(q.optionen[0], /nicht beschrieben und bleibt ungeklärt/);
    assert.match(q.hinweis, /nicht sicher abwesend/);
  }
  assert.equal(K.FASSUNG, 2);
  assert.match(read("js", "lf9-kontrolle.js"), /var HASH = "15fb2a9581621437953d399ad3e4eb44e51c9df2d10c19b9754dba7d432fcd84"/);
});

test("Rest 2: Belegung nutzt die Voreinstellung des Labors", () => {
  assert.equal(A.GAST, P.DEFAULT.guest);
  assert.equal(A.KASSE, P.DEFAULT.cash);
  assert.equal(A.SOLL.gateway, P.DEFAULT.gateway);
  assert.equal(A.KEY, "it-ausbildung.lf9-anschluss.v1");
  assert.notEqual(A.KEY, P.KEY);
});

test("Rest 2: nur Gastsegment plus Gateway .1 im Gästenetz gilt als richtig", () => {
  const richtig = [];
  for (const b of A.BELEGUNG) for (const gw of A.GATEWAYS) if (A.pruefen({ port: b.port, gateway: gw }).richtig) richtig.push(b.port + "/" + gw);
  assert.deepEqual(richtig, ["P2/192.0.2.1"]);
  assert.equal(A.testsGelten({ port: "P2", gateway: "192.0.2.1" }), true);
  assert.equal(A.pruefen({}).richtig, false);
  assert.equal(A.pruefen({ port: "P2" }).richtig, false);
  assert.equal(A.pruefen({ port: "P9", gateway: "192.0.2.1" }).richtig, false);
  assert.equal(A.pruefen({ port: "P2", gateway: "10.0.0.1" }).richtig, false);
});

test("Rest 2: Fehlerbild wird erkannt und benannt, Korrektur macht die Tests gültig", () => {
  const f = A.pruefen(A.FEHLERBILD);
  assert.equal(f.richtig, false);
  assert.deepEqual(plain(f.fehler.map((x) => x.code)), ["kassennetz", "gateway-kasse"]);
  assert.match(f.text, /Fehlzuordnung: P1/);
  assert.equal(A.testsGelten(A.FEHLERBILD), false, "Labortests gelten nicht bei Fehlzuordnung");
  assert.deepEqual(plain(A.pruefen({ port: "P2", gateway: "198.51.100.1" }).fehler.map((x) => x.code)), ["gateway-kasse"]);
  assert.deepEqual(plain(A.pruefen({ port: "P2", gateway: "192.0.2.20" }).fehler.map((x) => x.code)), ["gateway-falsch"]);
  assert.deepEqual(plain(A.pruefen({ port: "P3", gateway: "192.0.2.1" }).fehler.map((x) => x.code)), ["reserve"]);
  assert.deepEqual(plain(A.pruefen({ port: "P1", gateway: "192.0.2.1" }).fehler.map((x) => x.code)), ["kassennetz"]);
  assert.match(A.pruefen(A.SOLL).text, /Erst jetzt gelten die Dienst- und Sperrtests/);
});

test("Rest 2: Begründung zählt erst nach richtiger Zuordnung, falsche Zuordnung schließt nie ab", () => {
  const text = "Die Tests prüfen nur das Gästesegment und gelten deshalb erst am richtigen Port P2.";
  const voll = { fehler: "kasse", port: "P2", gateway: "192.0.2.1", grund: "voraussetzung", begruendung: text };
  assert.equal(A.auswerten(voll).abgeschlossen, true);
  for (const z of [{ port: "P1", gateway: "198.51.100.1" }, { port: "P2", gateway: "192.0.2.20" }, { port: "P1", gateway: "192.0.2.1" }, { port: "P3", gateway: "192.0.2.1" }]) {
    const a = A.auswerten(Object.assign({}, voll, z));
    assert.equal(a.abgeschlossen, false, JSON.stringify(z));
    assert.equal(a.grund.status, "gesperrt");
  }
  assert.equal(A.auswerten(Object.assign({}, voll, { fehler: "regel" })).abgeschlossen, false, "Fehlerbild muss erkannt sein");
  assert.equal(A.auswerten(Object.assign({}, voll, { grund: "lease" })).abgeschlossen, false);
  assert.equal(A.auswerten(Object.assign({}, voll, { begruendung: "kurz" })).abgeschlossen, false, "eigene Begründung ist Pflicht");
  assert.equal(A.FEHLERFRAGE.correct, "kasse");
  assert.equal(A.GRUNDFRAGE.correct, "voraussetzung");
  assert.deepEqual(plain(A.normalize({ port: "X", gateway: "1.2.3.4", fehler: "?", grund: "?" })), { fehler: "", port: "", gateway: "", grund: "", begruendung: "" });
});

test("Rest 2: Seite lädt den Modellauftrag, Bestands-IDs und Rollensatz bleiben", () => {
  const html = read("module", "lf9-infrastruktur.html");
  assert.match(html, /<script src="\.\.\/js\/lf9-praxis\.js"><\/script>\s*<script src="\.\.\/js\/lf9-anschluss\.js"><\/script>/);
  assert.ok(html.indexOf('id="lf9-anschluss"') < html.indexOf('id="lf9-praxis"'), "Zuordnung steht vor den Labortests");
  for (const id of ["anschluss-fehleroptionen", "anschluss-port", "anschluss-gateway", "anschluss-pruefen", "anschluss-status", "anschluss-schritt3", "anschluss-grundoptionen", "anschluss-begruendung", "anschluss-begruenden", "anschluss-ergebnis", "anschluss-reset"]) {
    assert.equal((html.match(new RegExp('id="' + id + '"', "g")) || []).length, 1, id);
  }
  for (const id of ["lf9-praxis", "netz-anwenden", "netz-beispiel", "netz-testen", "netz-protokoll", "netz-kopieren", "netz-rechnen", "netz-notiz", "netz-zeilen", "questions", "check", "result"]) assert.match(html, new RegExp('id="' + id + '"'));
  assert.match(html, /Person A konfiguriert das Modell\. Person B prüft/);
  assert.match(html, /AP-Gast an Port P1, Gateway 198\.51\.100\.1/);
  for (const gw of A.GATEWAYS) assert.match(html, new RegExp('<option value="' + gw.replace(/\./g, "\\.") + '">'));
  for (const b of A.BELEGUNG) assert.match(html, new RegExp('<option value="' + b.port + '">'));
  for (const inhalt of [html, read("js", "lf9-anschluss.js"), read("js", "lf9-ist.js")]) {
    assert.doesNotMatch(inhalt, /[*:_]innen\b|Innen\b/);
    assert.doesNotMatch(inhalt, /KMK/);
  }
});

test("Nutzlastindex enthält die neue Anschlussdatei und die geänderten LF9-Seiten mit Größe und SHA-256", () => {
  const index = JSON.parse(read("..", "content", "payload-index.json"));
  const eintraege = new Map(index.files.map((f) => [f.path, f]));
  const pfade = index.files.map((f) => f.path);
  assert.deepEqual(pfade, [...pfade].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)));
  for (const rel of ["web/js/lf9-anschluss.js", "web/js/lf9-anforderung.js", "web/js/lf9-ist.js", "web/module/lf9-anforderung.html", "web/module/lf9-infrastruktur.html"]) {
    const e = eintraege.get(rel);
    assert.ok(e, rel + " fehlt im Index");
    const bytes = fs.readFileSync(path.join(WEB, "..", rel));
    assert.equal(bytes.includes(13), false, rel + " enthält CR");
    assert.equal(e.size, bytes.length, rel);
    assert.equal(e.sha256, crypto.createHash("sha256").update(bytes).digest("hex"), rel);
  }
});
