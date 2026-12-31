"use strict";

/* LF8-Lücken: Zugriffsweg/Leserechte und Zwischenstand-Übergabe.
 * Alte Fragen bleiben bytegleich zu f7975a9. Keine Katalogöffnung. */
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const praxis = require("../modules/it-systemintegration/web/js/lf8-praxis.js");

const root = path.join(__dirname, "..");
const web = path.join(root, "modules", "it-systemintegration", "web");
const ALT = [
  "modules/it-systemintegration/web/js/lf8-struktur.js",
  "modules/it-systemintegration/web/js/lf8-aufbereiten.js",
  "modules/it-systemintegration/web/js/lf8-kontrolle.js"
];

function lesen(...teile) {
  return fs.readFileSync(path.join(web, ...teile), "utf8");
}

test("alte Fragen, Optionen und Schlüssel sind bytegleich zu f7975a9", () => {
  execFileSync("git", ["diff", "--exit-code", "f7975a9", "--",
    "modules/it-systemintegration/web/js/lf8-struktur.js",
    "modules/it-systemintegration/web/js/lf8-aufbereiten.js"
  ], { cwd: root, stdio: "pipe" });
  const alt = execFileSync("git", ["show", "f7975a9:modules/it-systemintegration/web/js/lf8-kontrolle.js"], { cwd: root, encoding: "utf8" });
  const neu = fs.readFileSync(path.join(root, "modules/it-systemintegration/web/js/lf8-kontrolle.js"), "utf8");
  function kern(text) {
    const start = text.indexOf("var KEY");
    const end = text.indexOf("function normalize");
    assert.ok(start >= 0 && end > start);
    return text.slice(start, end);
  }
  assert.equal(kern(neu), kern(alt));
  const struktur = require("../modules/it-systemintegration/web/js/lf8-struktur.js");
  const aufbereiten = require("../modules/it-systemintegration/web/js/lf8-aufbereiten.js");
  assert.equal(struktur.KEY, "it-ausbildung.lf8-struktur.v1");
  assert.equal(aufbereiten.KEY, "it-ausbildung.lf8-aufbereiten.v1");
  assert.deepEqual(struktur.QUESTIONS.map((q) => [q.id, q.correct, q.options.map((o) => o.id)]), [
    ["q1", "felder", ["farbe", "felder", "recht"]],
    ["q2", "liste", ["bild", "seite", "liste"]],
    ["q3", "lesen", ["schreiben", "lesen", "offen"]],
    ["q4", "luecke", ["luecke", "euro", "loeschen"]]
  ]);
  assert.deepEqual(aufbereiten.QUESTIONS.map((q) => [q.id, q.correct, q.options.map((o) => o.id)]), [
    ["q1", "format", ["format", "null", "doppelt"]],
    ["q2", "leer", ["schaetzen", "leer", "loeschen"]],
    ["q3", "neben", ["summe", "ersetzen", "neben"]],
    ["q4", "regel", ["regel", "huebsch", "immer"]]
  ]);
});

test("Fortschritt bleibt unangetastet, der Katalog folgt der DEV-Öffnung", () => {
  execFileSync("git", ["diff", "--exit-code", "HEAD", "--",
    "modules/it-systemintegration/web/js/fortschritt.js"
  ], { cwd: root, stdio: "pipe" });
  assert.equal(fs.existsSync(path.join(web, "js", "lf8-praxis.js")), true);
});

test("Zugriff: nur der beobachtete Weg und die wirksame Grenze bestehen", () => {
  const Z = praxis.ZUGRIFF;
  assert.equal(Z.FASSUNG, 1);
  assert.equal(Z.KEY, "it-ausbildung.lf8-zugriff.v1");
  assert.notEqual(Z.KEY, "it-ausbildung.lf8-struktur.v1");
  assert.doesNotMatch(Z.beurteile.toString(), /localStorage|fetch\(|XMLHttpRequest|WebSocket/);
  const alt = { q1: "felder", q2: "liste", q3: "lesen", q4: "luecke", checked: true, finish: true };
  assert.equal(Z.beurteile(alt).bestanden, false);
  assert.match(Z.beurteile(alt).grund, /belegt diesen Block nicht/);
  const richtig = {
    tagesexport: { weg: "export-lesen", rechte: "nur-vorgesehen", entscheidung: "nutzen" },
    schichtordner: { weg: "ordner-jeder", rechte: "zu-weit", entscheidung: "aussetzen" }
  };
  const ok = Z.beurteile(richtig);
  assert.equal(ok.bestanden, true);
  assert.equal(ok.fassung, 1);
  assert.equal(ok.ergebnisse.length, 2);
  const zuWeitNutzen = JSON.parse(JSON.stringify(richtig));
  zuWeitNutzen.schichtordner.entscheidung = "nutzen";
  const ausgesetzt = Z.beurteile(zuWeitNutzen);
  assert.equal(ausgesetzt.bestanden, false);
  assert.match(ausgesetzt.ergebnisse.find((z) => z.id === "schichtordner").grund, /ausgesetzt/);
  const papier = JSON.parse(JSON.stringify(richtig));
  papier.tagesexport.weg = "kein-weg";
  assert.equal(Z.beurteile(papier).bestanden, false);
  const kasse = JSON.parse(JSON.stringify(richtig));
  kasse.tagesexport.weg = "kasse-direkt";
  assert.equal(Z.beurteile(kasse).bestanden, false);
  const schreiben = JSON.parse(JSON.stringify(richtig));
  schreiben.tagesexport.rechte = "schreiben";
  schreiben.tagesexport.entscheidung = "nutzen";
  assert.equal(Z.beurteile(schreiben).bestanden, false);
});

const W = praxis.ZWISCHENSTAND;
const auftrag = { version: W.VERSION, aenderung: W.AENDERUNG, sollwert: W.SOLLWERT };
const bestaetigung = { version: W.VERSION, vergleich: "erreicht", aenderung: W.AENDERUNG, rueckgabe: "zur-pruefung" };
const tageszeile = { tag: "2026-10-14", umsatz: null, frueh: 2, spaet: 2 };
const urteil = { ...bestaetigung, ergebnis: tageszeile };

test("Zwischenstand: Paket trägt Version, Sollwert und Änderung; lokaler Speicher zählt nicht", () => {
  assert.equal(W.FASSUNG, 1);
  assert.equal(W.KEY, "it-ausbildung.lf8-zwischenstand.v1");
  assert.doesNotMatch(W.bauePaket.toString() + W.pruefe.toString(), /localStorage|fetch\(|XMLHttpRequest|WebSocket/);
  const alt = { q1: "format", q2: "leer", q3: "neben", q4: "regel" };
  assert.equal(W.bauePaket(alt).ok, false);
  assert.equal(W.pruefe("", alt, { version: W.VERSION, sollwert: W.SOLLWERT }).bestanden, false);
  assert.equal(W.bauePaket({ version: "lokal", aenderung: W.AENDERUNG, sollwert: W.SOLLWERT }).ok, false);
  assert.equal(W.bauePaket({ version: W.VERSION, aenderung: "null-einsetzen", sollwert: "2026-10-14: 0,00 EUR" }).ok, false);
  assert.equal(W.bauePaket({ version: W.VERSION, aenderung: "lokal-verweis", sollwert: W.SOLLWERT }).ok, false);
  assert.equal(W.bauePaket({ version: W.VERSION, aenderung: W.AENDERUNG, sollwert: "" }).ok, false);
  const gebaut = W.bauePaket(auftrag);
  assert.equal(gebaut.ok, true);
  assert.equal(gebaut.paket.speicher, "paket");
  assert.equal(gebaut.paket.fassung, 1);
  const text = JSON.stringify(gebaut.paket);

  const gift = { version: W.VERSION, sollwert: W.SOLLWERT, aenderung: W.AENDERUNG, q1: "format" };
  const mitGift = W.pruefe(text, urteil, gift);
  const ohneGift = W.pruefe(text, urteil, { sabotage: true });
  assert.equal(mitGift.bestanden, true);
  assert.deepEqual(mitGift, ohneGift);
  assert.equal(W.pruefe("", urteil, gift).bestanden, false);
  assert.equal(W.pruefe(text, { ...urteil, version: "ZW-2026-10-13-9" }).bestanden, false);
  assert.equal(W.pruefe(text, { ...urteil, vergleich: "verfehlt" }).bestanden, false);
  assert.equal(W.pruefe(text, { ...urteil, rueckgabe: "ohne-pruefung" }).bestanden, false);
  assert.equal(W.pruefe(text, { ...urteil, aenderung: "null-einsetzen" }).bestanden, false);
  const erfunden = JSON.parse(text);
  erfunden.aenderung = "null-einsetzen";
  assert.equal(W.pruefe(JSON.stringify(erfunden), urteil).bestanden, false);
});

test("Zwischenstand: A liefert zwei Schichtzeilen, B gibt eine Tageszeile mit Versionsbezug zurück", () => {
  const { paket } = W.bauePaket(auftrag);
  assert.equal(paket.umsatz, null);
  assert.deepEqual(paket.schichten, [
    { tag: "2026-10-14", schicht: "Früh", personen: 2 },
    { tag: "2026-10-14", schicht: "Spät", personen: 2 }
  ]);
  const pruefung = W.pruefe(JSON.stringify(paket), urteil);
  assert.equal(pruefung.bestanden, true);
  assert.deepEqual(pruefung.rueckmeldung, { ...auftrag, ergebnis: tageszeile });
});

test("Zwischenstand: Die alte Bestätigung ohne Ergebnis reicht nicht, auch mit lokalem Ergebnis", () => {
  const text = JSON.stringify(W.bauePaket(auftrag).paket);
  assert.equal(W.pruefe(text, bestaetigung, urteil).bestanden, false);
  assert.equal(W.pruefe(text, { ...bestaetigung, ergebnis: JSON.parse(text) }).bestanden, false);
});

for (const tag of ["2026-10-13", undefined]) {
  test(`Zwischenstand: ${tag ? "falscher" : "fehlender"} Arbeitstag im Paket trotz vollständiger Rückgabe`, () => {
    const paket = { ...W.bauePaket(auftrag).paket, tag };
    assert.equal(W.pruefe(JSON.stringify(paket), urteil).bestanden, false);
  });
}

test("Zwischenstand: Keine andere Version, unvollständige Schichtquelle oder geänderte Werte im Empfangspaket", () => {
  const { paket } = W.bauePaket(auftrag);
  const [frueh, spaet] = paket.schichten;
  const geaendert = { ...paket, schichten: [frueh, { ...spaet, personen: 3 }] };
  const mitGeaendert = { ...urteil, ergebnis: { ...tageszeile, spaet: 3 } };
  assert.equal(W.pruefe(JSON.stringify(geaendert), mitGeaendert).bestanden, false,
    "Gleichlautende Angaben in Paket und Tageszeile ersetzen den vereinbarten Sollwert nicht");
  for (const delta of [
    { version: "ZW-2026-10-13-9" }, { sollwert: "2026-10-14: 0,00 EUR" },
    { umsatz: 0 }, { umsatz: undefined }, { schichten: undefined }, { schichten: [frueh] },
    { schichten: [frueh, frueh] }, { schichten: [frueh, { ...spaet, personen: 3 }] },
    { schichten: [{ ...frueh, tag: "2026-10-13" }, spaet] }
  ]) {
    assert.equal(W.pruefe(JSON.stringify({ ...paket, ...delta }), urteil).bestanden, false, JSON.stringify(delta));
  }
});

for (const [fall, delta] of Object.entries({
  "Früh fehlt": { frueh: undefined }, "Spät fehlt": { spaet: undefined },
  "falsche Personenzahl": { frueh: 4 }, "erfundener Nullumsatz": { umsatz: 0 },
  "kein Umsatzfeld": { umsatz: undefined }, "anderer Tag": { tag: "2026-10-13" }
})) {
  test(`Zwischenstand: Tageszeile abweisen – ${fall}`, () => {
    const text = JSON.stringify(W.bauePaket(auftrag).paket);
    const antwort = W.pruefe(text, { ...urteil, ergebnis: { ...tageszeile, ...delta } });
    assert.equal(antwort.bestanden, false);
    assert.equal(antwort.rueckmeldung, undefined);
  });
}

test("Zwischenstand: getrennte Arbeitsstände prüfen die Eingaben am Schalter und geben nur gültige Ergebnisse zurück", () => {
  function arbeitsstand() {
    const html = lesen("module", "lf8-aufbereiten.html");
    const block = html.slice(html.indexOf('id="lf8-zwischenstand"'), html.indexOf('id="questions"'));
    const felder = {};
    for (const [, id] of block.matchAll(/\bid="([^"]+)"/g)) {
      felder[id] = { value: "", addEventListener(art, fn) { this[art] = fn; } };
    }
    const document = { getElementById: id => felder[id] || null };
    vm.runInNewContext(lesen("js", "lf8-praxis.js"), { document });
    return felder;
  }
  const a = arbeitsstand(), b = arbeitsstand();
  a["zw-version"].value = W.VERSION;
  a["zw-aenderung"].value = W.AENDERUNG;
  a["zw-sollwert"].value = W.SOLLWERT;
  a["zw-bauen"].click();
  a["zw-uebergeben"].click();
  const text = a["zw-paket-b"].value;
  assert.equal(text, a["zw-paket-a"].value);
  b["zw-paket-b"].value = text;
  b["zw-rueck-version"].value = W.VERSION;
  b["zw-rueck-aenderung"].value = W.AENDERUNG;
  b["zw-rueck-vergleich"].value = "erreicht";
  b["zw-rueck-rueckgabe"].value = "zur-pruefung";
  function abweisen() {
    b["zw-pruefen"].click();
    assert.equal(b["zw-ausgabe"].value, "");
    assert.doesNotMatch(b["zw-status"].textContent, /zurückgegeben/);
  }
  abweisen();
  b["zw-tag"].value = "2026-10-14";
  b["zw-umsatz"].value = "fehlend";
  b["zw-frueh"].value = "2";
  abweisen();
  b["zw-spaet"].value = "2";
  b["zw-umsatz"].value = "0";
  abweisen();
  b["zw-umsatz"].value = "fehlend";
  b["zw-pruefen"].click();
  assert.deepEqual(JSON.parse(b["zw-ausgabe"].value), { ...auftrag, ergebnis: tageszeile });
  for (const tag of ["2026-10-13", undefined]) {
    b["zw-paket-b"].value = JSON.stringify({ ...JSON.parse(text), tag });
    b["zw-paket-b"].input();
    assert.equal(b["zw-ausgabe"].value, "");
    abweisen();
    assert.match(b["zw-status"].textContent, /Arbeitstag/);
  }
  assert.equal(b["zw-paket-a"].value, "");
});

test("Seiten üben beide Blöcke, ohne die lokale Rollenfolge A/B zu ersetzen", () => {
  const struktur = lesen("module", "lf8-struktur.html");
  const aufbereiten = lesen("module", "lf8-aufbereiten.html");
  assert.match(struktur, /id="lf8-zugriff"/);
  assert.match(struktur, /freigegebenen Tagesexport|Freigegebener Tagesexport/);
  assert.match(struktur, /Geschützter Schichtordner/);
  assert.match(struktur, /Nutzung aussetzen/);
  assert.match(struktur, /\.\.\/js\/lf8-praxis\.js/);
  assert.match(struktur, /belegt diesen Block nicht/);
  assert.match(aufbereiten, /Person A prüft die Eingaben, B das Ergebnis\./);
  assert.match(aufbereiten, /id="lf8-zwischenstand"/);
  assert.match(aufbereiten, /id="zw-version"/);
  assert.match(aufbereiten, /id="zw-paket-b"/);
  assert.match(aufbereiten, /zur-pruefung/);
  assert.match(aufbereiten, /lokale Rollenfolge A und B oben bleibt unverändert/);
  assert.doesNotMatch(struktur.slice(struktur.indexOf('id="lf8-zugriff"')), /https?:\/\//);
  const block = aufbereiten.slice(aufbereiten.indexOf('id="lf8-zwischenstand"'), aufbereiten.indexOf('id="questions"'));
  assert.doesNotMatch(block, /https?:\/\/|fetch\(/);
  for (const datei of ["js/lf8-praxis.js", "module/lf8-struktur.html", "module/lf8-aufbereiten.html"]) {
    assert.equal(fs.readFileSync(path.join(web, datei)).includes(13), false, datei + " enthält CR");
  }
});

test("alter Lektionsabschluss bleibt gültig und belegt den neuen Block nicht", () => {
  const store = {};
  const ctx = {
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; }
    },
    setTimeout,
    dispatchEvent() {}
  };
  ctx.window = ctx;
  vm.runInNewContext(lesen("js", "fortschritt.js"), ctx);
  const altStruktur = { answers: { q1: "felder", q2: "liste", q3: "lesen", q4: "luecke" }, checked: true, finish: true };
  store["it-ausbildung.lf8-struktur.v1"] = JSON.stringify(altStruktur);
  assert.equal(ctx.LERNFORTSCHRITT.abgeschlossen("lf8-struktur"), true);
  assert.equal(praxis.ZUGRIFF.beurteile(altStruktur.answers).bestanden, false);
  store["it-ausbildung.lf8-zugriff.v1"] = JSON.stringify({
    fassung: 1,
    tagesexport: praxis.ZUGRIFF.SOLL.tagesexport,
    schichtordner: praxis.ZUGRIFF.SOLL.schichtordner
  });
  delete store["it-ausbildung.lf8-struktur.v1"];
  assert.equal(ctx.LERNFORTSCHRITT.abgeschlossen("lf8-struktur"), false);
  const altAufbereiten = { answers: { q1: "format", q2: "leer", q3: "neben", q4: "regel" }, checked: true, finish: true };
  store["it-ausbildung.lf8-aufbereiten.v1"] = JSON.stringify(altAufbereiten);
  assert.equal(ctx.LERNFORTSCHRITT.abgeschlossen("lf8-aufbereiten"), true);
  assert.equal(praxis.ZWISCHENSTAND.pruefe("", altAufbereiten.answers).bestanden, false);
});
