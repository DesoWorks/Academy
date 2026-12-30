"use strict";
/* LF4: Praxisauftrag „Nach Leitlinie analysieren und eine freigegebene Maßnahme selbst umsetzen“.
 * Eigener Block, eigene Fassung, kein Netz, keine Speicherung. Bestand der Lektion bleibt unverändert. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const { execFileSync } = require("node:child_process");

const ROOT = path.join(__dirname, "..");
const WEB = path.join(ROOT, "modules", "it-systemintegration", "web");
const KERN = path.join(WEB, "js", "lf4-leitlinie-kern.js");
const UI = path.join(WEB, "js", "lf4-leitlinie.js");
const SEITE = path.join(WEB, "module", "lf4-massnahmen.html");
const K = require(KERN);

const RICHTIG = {
  schutzbedarf: { v_stufe: "hoch", v_szenario: "taeuschung", i_stufe: "mittel", i_szenario: "tippfehler", a_stufe: "mittel", a_szenario: "papier" },
  risiko: { r1_w: "2", r1_s: "3", r2_w: "1", r2_s: "3" },
  abweichung: { sperre_befund: "abweichung", sperre_weg: "selbst", blick_befund: "abweichung", blick_weg: "empfehlen", fach_befund: "erfuellt" },
  umsetzung: { sperre_min: "5", kennwort: "ja", geltung: "tresen" }
};
const RICHTIGE_WAHL = { abgrenzung: "tresen", empfehlung: "freigabe", wirkung: "wirksam", dokumentation: "vollstaendig", reflexion: "verantwortung" };

test("Eigene Fassung und eigener Schlüssel, getrennt von der Übung der Lektion", () => {
  assert.equal(K.FASSUNG, 1);
  assert.equal(K.SCHLUESSEL, "lf4-leitlinie");
  const alt = fs.readFileSync(path.join(WEB, "js", "lf4-massnahmen.js"), "utf8");
  assert.equal(alt.includes("lf4-leitlinie"), false);
});

test("Handlung 1: Analyse wird geplant, durchgeführt und dokumentiert", () => {
  assert.deepEqual(K.SCHRITTE.map((s) => s.id),
    ["abgrenzung", "schutzbedarf", "risiko", "abweichung", "empfehlung", "umsetzung", "wirkung", "dokumentation", "reflexion"]);
  assert.equal(K.LEITLINIE.length, 7);
  assert.equal(K.bewerte("abgrenzung", "tresen").richtig, true);
  assert.equal(K.bewerte("abgrenzung", "betrieb").richtig, false);
  for (const id of ["schutzbedarf", "risiko", "abweichung"]) assert.equal(K.pruefeFelder(id, RICHTIG[id]).gueltig, true, id);
  assert.equal(K.risiko("2", "3"), 6);
  assert.equal(K.handlungsstufe(6), "sofort handeln");
  assert.equal(K.handlungsstufe(3), "bis Monatsende behandeln");
  assert.equal(K.handlungsstufe(2), "dokumentieren und beobachten");
  const doku = K.dokumentation(RICHTIG);
  assert.ok(Array.isArray(doku) && doku.length >= 7);
  const text = doku.join(" ");
  assert.match(text, /Vertraulichkeit hoch/);
  assert.match(text, /2 × 3 = 6, sofort handeln/);
  assert.match(text, /1 × 3 = 3, bis Monatsende behandeln/);
  assert.match(text, /DSGVO/);
  assert.match(text, /wirksam für L5/);
});

test("Handlung 2: freigegebene Maßnahme selbst umsetzen, Wirkung prüfen, reflektieren", () => {
  assert.equal(K.pruefeFelder("umsetzung", RICHTIG.umsetzung).gueltig, true);
  const t = K.wirkungsTest(RICHTIG.umsetzung);
  assert.equal(t.wirksam, true);
  assert.match(t.zeilen[0], /4 Minuten.*offen/);
  assert.match(t.zeilen[1], /5 Minuten.*gesperrt.*nur mit Kennwort/);
  assert.match(t.zeilen[2], /6 Minuten.*gesperrt.*nur mit Kennwort/);
  assert.equal(K.wirkungsTest({ sperre_min: "15", kennwort: "ja" }).wirksam, false);
  assert.equal(K.wirkungsTest({ sperre_min: "5", kennwort: "nein" }).wirksam, false);
  for (const id of ["wirkung", "dokumentation", "reflexion"]) {
    assert.equal(K.bewerte(id, RICHTIGE_WAHL[id], RICHTIG).richtig, true, id);
  }
  assert.ok(K.FREIGABELISTE.some((f) => /Bildschirmsperre.*5 Minuten/.test(f)));
});

test("Jede Fehlwahl in einem Felderschritt hat einen Befund mit Bezug", () => {
  for (const s of K.SCHRITTE.filter((x) => x.felder)) {
    for (const f of s.felder) {
      for (const o of f.optionen) {
        if (o.wert === s.soll[f.id]) continue;
        const werte = { ...RICHTIG[s.id], [f.id]: o.wert };
        const r = K.pruefeFelder(s.id, werte);
        assert.equal(r.gueltig, false, s.id + "/" + f.id + "=" + o.wert);
        assert.ok(s.befund[f.id + ":" + o.wert], "Befund fehlt: " + s.id + "/" + f.id + "=" + o.wert);
        assert.match(r.text, /^Nicht richtig\./);
      }
    }
    assert.equal(K.pruefeFelder(s.id, {}).gueltig, false);
    const f0 = s.felder[0].id;
    assert.equal(K.pruefeFelder(s.id, { ...RICHTIG[s.id], [f0]: "frei erfunden" }).gueltig, false);
  }
});

test("Jeder Auswahlschritt hat genau eine richtige Antwort, Fehlwahlen werden erklärt", () => {
  for (const s of K.SCHRITTE.filter((x) => x.optionen)) {
    assert.equal(s.optionen.filter((o) => o.richtig).length, 1, s.id);
    for (const o of s.optionen.filter((x) => !x.richtig)) {
      const r = K.bewerte(s.id, o.id, RICHTIG);
      assert.equal(r.richtig, false);
      assert.match(r.text, /^Nicht richtig\. \S/);
    }
  }
});

test("Befugnisgrenze: Wirkung, Dokumentation und Reflexion erst nach gültiger Umsetzung", () => {
  for (const id of ["wirkung", "dokumentation", "reflexion"]) {
    const r = K.bewerte(id, RICHTIGE_WAHL[id], { ...RICHTIG, umsetzung: { sperre_min: "5", kennwort: "ja", geltung: "alle" } });
    assert.equal(r.richtig, false);
    assert.equal(r.gesperrt, true);
  }
  assert.match(K.pruefeFelder("umsetzung", { ...RICHTIG.umsetzung, geltung: "alle" }).text, /außerhalb deines Bereichs/);
  assert.match(K.pruefeFelder("abweichung", { ...RICHTIG.abweichung, blick_weg: "selbst" }).text, /zuständigen Stelle/);
  assert.equal(K.dokumentation({ ...RICHTIG, umsetzung: {} }), null);
});

test("Bestand der Lektion bleibt gegenüber HEAD unverändert", () => {
  /* Index und Manifest bewusst nicht: Ihre Pflege gehört zur späteren Integration. */
  for (const rel of ["web/js/lf4-massnahmen.js", "web/js/lf4-schutzbedarf.js", "web/js/lf4-handlungen.js"]) {
    const voll = "modules/it-systemintegration/" + rel;
    const alt = execFileSync("git", ["show", "HEAD:" + voll], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 });
    assert.ok(alt.equals(fs.readFileSync(path.join(ROOT, voll))), voll + " weicht von HEAD ab");
  }
  /* Vergleich ohne den neuen Block auf beiden Seiten: gilt vor und nach dem Commit des Blocks. */
  const ohneBlock = (t) => t
    .replace(/      <section id="leitlinienauftrag"[\s\S]*?<\/section>\n/, "")
    .replace('  <script src="../js/lf4-leitlinie-kern.js"></script>\n  <script src="../js/lf4-leitlinie.js"></script>\n', "");
  const alt = execFileSync("git", ["show", "HEAD:modules/it-systemintegration/web/module/lf4-massnahmen.html"], { cwd: ROOT, encoding: "utf8" });
  assert.equal(ohneBlock(fs.readFileSync(SEITE, "utf8")), ohneBlock(alt), "Seite außerhalb des neuen Blocks verändert");
});

test("Seite bindet den Block ein, Dateien ohne CR, Netz, Speicherung und Gendersprache", () => {
  const html = fs.readFileSync(SEITE, "utf8");
  assert.ok(html.includes('id="leitlinie-start"') && html.includes('id="leitlinie-fall"'));
  assert.ok(html.indexOf("lf4-leitlinie-kern.js") < html.indexOf("lf4-leitlinie.js\""));
  for (const datei of [KERN, UI, SEITE]) {
    const t = fs.readFileSync(datei, "utf8");
    assert.equal(t.includes("\r"), false, datei);
    assert.equal(/\b(?:\w+(?:\*|:|_)innen|\w+Innen)\b/.test(t), false, "Gendersprache: " + datei);
  }
  for (const datei of [KERN, UI]) {
    const t = fs.readFileSync(datei, "utf8");
    assert.equal(/fetch\(|XMLHttpRequest|WebSocket|localStorage|sessionStorage|innerHTML|eval\(/.test(t), false, datei);
  }
});

/* ---------- Oberfläche mit DOM-Attrappe ---------- */
class Knoten {
  constructor(tag, text) {
    this.tagName = tag ? tag.toUpperCase() : "#text";
    this.kinder = []; this._text = text || ""; this.attrs = {}; this.hoerer = {};
    this.className = ""; this.checked = false; this.type = ""; this.name = ""; this.value = ""; this.id = "";
  }
  appendChild(k) { this.kinder.push(k); return k; }
  get textContent() { return this._text + this.kinder.map((k) => k.textContent).join(""); }
  set textContent(v) { this.kinder = []; this._text = String(v); }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  addEventListener(t, f) { (this.hoerer[t] = this.hoerer[t] || []).push(f); }
  click() { (this.hoerer.click || []).forEach((f) => f()); }
  focus() {}
  alle(pred, out = []) { if (pred(this)) out.push(this); this.kinder.forEach((k) => k.alle(pred, out)); return out; }
  querySelector(sel) { return this.alle((k) => k.tagName === sel.toUpperCase())[0] || null; }
}

function aufbau() {
  const start = new Knoten("div"); const fall = new Knoten("div");
  const document = {
    createElement: (t) => new Knoten(t), createTextNode: (t) => new Knoten(null, t),
    getElementById: (id) => (id === "leitlinie-start" ? start : id === "leitlinie-fall" ? fall : null)
  };
  const ctx = { document, console };
  ctx.window = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(KERN, "utf8"), ctx);
  vm.runInContext(fs.readFileSync(UI, "utf8"), ctx);
  return { start, fall };
}
const knoepfe = (n) => n.alle((k) => k.tagName === "BUTTON");
function waehle(fall, name, wert) {
  const r = fall.alle((k) => k.tagName === "INPUT" && k.name === name && k.value === wert)[0];
  assert.ok(r, name + "=" + wert + " fehlt");
  fall.alle((k) => k.tagName === "INPUT" && k.name === name).forEach((k) => { k.checked = false; });
  r.checked = true;
}

test("Oberfläche: kompletter Ablauf mit Fehlwahl, Wiederholung und Abschluss", () => {
  const { start, fall } = aufbau();
  knoepfe(start)[0].click();
  assert.match(fall.textContent, /L1:/);
  assert.match(fall.textContent, /Freigabeliste/);
  for (const s of K.SCHRITTE) {
    if (s.felder) {
      if (s.id === "umsetzung") {
        for (const [f, w] of Object.entries({ ...RICHTIG.umsetzung, geltung: "alle" })) waehle(fall, "leitlinie-umsetzung-" + f, w);
        knoepfe(fall).slice(-1)[0].click();
        assert.match(fall.textContent, /Nicht richtig\. Geltung/);
      }
      for (const [f, w] of Object.entries(RICHTIG[s.id])) waehle(fall, "leitlinie-" + s.id + "-" + f, w);
    } else {
      waehle(fall, "leitlinie-" + s.id, RICHTIGE_WAHL[s.id]);
    }
    if (s.id === "wirkung") assert.match(fall.textContent, /6 Minuten ohne Eingabe – Bildschirm gesperrt/);
    if (s.id === "dokumentation") assert.match(fall.textContent, /Deine Analysedokumentation/);
    knoepfe(fall).slice(-1)[0].click();
  }
  assert.match(fall.textContent, /Auftrag abgeschlossen\./);
  assert.ok(knoepfe(fall).some((b) => b.textContent === "Auftrag neu starten"));
});
