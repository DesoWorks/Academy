"use strict";
/* LF3: Planungsauftrag „Vom Kundengespräch zum Integrationskonzept“. Eigener Block, eigene Fassung, kein Netz, keine Speicherung. */
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const { execFileSync } = require("node:child_process");

const ROOT = path.join(__dirname, "..");
const MODUL = path.join(ROOT, "modules", "it-systemintegration");
const WEB = path.join(MODUL, "web");
const K = require(path.join(WEB, "js", "lf3-integrationskonzept-kern.js"));

const RICHTIG_ANF = Object.fromEntries(K.GESPRAECH.map((g) => [g.id, g.art]));
const RICHTIG_KONZEPT = { zugang: "lan", netz: "etage", vergabe: "dhcp", gaeste: "gast" };

test("Eigene Fassung und eigener Schlüssel, getrennt vom Praxisauftrag", () => {
  assert.equal(K.FASSUNG, 1);
  assert.equal(K.SCHLUESSEL, "lf3-integrationskonzept");
  const alt = require(path.join(WEB, "js", "lf3-anbindung-auftrag-kern.js"));
  assert.equal(alt.FAELLE.some((f) => f.id === K.SCHLUESSEL), false);
});

test("Anforderungen: Muss, Rahmen, Wunsch und Vorschlag aus dem Gespräch abgeleitet", () => {
  assert.deepEqual(K.GESPRAECH.filter((g) => g.art === "muss").map((g) => g.id), ["g1", "g3", "g4"]);
  assert.equal(K.pruefeAnforderungen(RICHTIG_ANF).gueltig, true);
  const r = K.pruefeAnforderungen({ ...RICHTIG_ANF, g5: "muss", g6: "muss" });
  assert.equal(r.gueltig, false);
  assert.deepEqual(r.abweichend, ["g5", "g6"]);
  assert.match(r.text, /^Nicht richtig\./);
  assert.equal(K.pruefeAnforderungen({ ...RICHTIG_ANF, g2: undefined }).gueltig, false);
  assert.equal(K.pruefeAnforderungen({ ...RICHTIG_ANF, g2: "frei erfunden" }).gueltig, false);
});

test("Integrationskonzept: jede Fehlwahl wird mit Bezug auf Gespräch oder Bestand abgewiesen", () => {
  assert.equal(K.pruefeKonzept(RICHTIG_KONZEPT).gueltig, true);
  const faelle = [
    [{ zugang: "wlan" }, ["zugang:wlan"], /Aussage 1/],
    [{ zugang: "gast" }, ["zugang:gast"], /Dateiserver/],
    [{ netz: "repeater" }, ["netz:repeater"], /Repeater/],
    [{ netz: "minischalter" }, ["netz:minischalter"], /zwei Geräte/],
    [{ vergabe: "statisch" }, ["vergabe:statisch"], /DHCP/],
    [{ gaeste: "dose" }, ["gaeste:dose"], /Aussage 3/],
    [{ gaeste: "intern" }, ["gaeste:intern"], /Aussage 3/]
  ];
  for (const [werte, befunde, muster] of faelle) {
    const r = K.pruefeKonzept({ ...RICHTIG_KONZEPT, ...werte });
    assert.equal(r.gueltig, false, JSON.stringify(werte));
    assert.deepEqual(r.befunde, befunde);
    assert.match(r.text, muster);
  }
  assert.equal(K.pruefeKonzept({ ...RICHTIG_KONZEPT, netz: undefined }).gueltig, false);
});

test("Abwägung: Kosten und Energie werden gerechnet, nicht aus dem Optionstext übernommen", () => {
  assert.equal(K.kwhJahr(K.VARIANTEN.a, K.RAHMEN), 211.2);
  assert.equal(K.kwhJahr(K.VARIANTEN.b, K.RAHMEN), 114.4);
  assert.equal(K.gesamtkosten(K.VARIANTEN.a, K.RAHMEN), 1703.44);
  assert.equal(K.gesamtkosten(K.VARIANTEN.b, K.RAHMEN), 1737.28);
  assert.equal(K.entscheide(K.RAHMEN), "b");
  /* Grenze der Kundin wirkt: bei niedrigerer Grenze gewinnt die günstigere Variante A. */
  assert.equal(K.entscheide({ ...K.RAHMEN, grenzeEuro: 30 }), "a");
  /* Im Dauerbetrieb ist B ohnehin günstiger. */
  assert.equal(K.entscheide({ ...K.RAHMEN, tage: 365, stundenProTag: 24 }), "b");
});

test("Varianten, Entscheidung und Rückblick erst nach gültigem Konzept", () => {
  for (const id of ["kosten", "entscheidung", "rueckblick"]) {
    assert.equal(K.bewerte(id, "richtig").gesperrt, true, id);
    assert.equal(K.bewerte(id, "regel", { konzept: { ...RICHTIG_KONZEPT, zugang: "wlan" } }).gesperrt, true, id);
  }
  const kontext = { konzept: RICHTIG_KONZEPT };
  assert.equal(K.bewerte("kosten", "richtig", kontext).richtig, true);
  assert.equal(K.bewerte("kosten", "ohnestrom", kontext).richtig, false);
  assert.equal(K.bewerte("kosten", "dauer", kontext).richtig, false);
  assert.equal(K.bewerte("entscheidung", "regel", kontext).richtig, true);
  assert.equal(K.bewerte("entscheidung", "anschaffung", kontext).richtig, false);
  /* Richtige Wahl mit falscher Begründung zählt nicht. */
  assert.equal(K.bewerte("entscheidung", "immer", kontext).richtig, false);
  assert.equal(K.bewerte("anforderungen", "muss", kontext).richtig, false);
});

test("Jeder Auswahlschritt hat genau eine richtige Antwort, Erklärungen ohne Urteil, erste Option nie richtig", () => {
  const kontext = { konzept: RICHTIG_KONZEPT };
  for (const schritt of K.SCHRITTE.filter((s) => s.optionen)) {
    assert.equal(schritt.optionen.filter((o) => o.richtig).length, 1, schritt.id);
    assert.equal(schritt.optionen[0].richtig, false, schritt.id);
    for (const o of schritt.optionen) {
      assert.doesNotMatch(o.erklaerung, /^(Richtig|Nicht richtig)\./);
      const r = K.bewerte(schritt.id, o.id, kontext);
      assert.equal(r.richtig, o.richtig, schritt.id + "/" + o.id);
      assert.equal((r.text.match(/Richtig\.|Nicht richtig\./g) || []).length, 1);
    }
    assert.equal(K.bewerte(schritt.id, null, kontext).richtig, false);
  }
  for (const feld of K.KONZEPT_FELDER) assert.notEqual(feld.optionen[0].wert, RICHTIG_KONZEPT[feld.id], feld.id);
  assert.notEqual(K.ARTEN[0].wert, RICHTIG_ANF.g1);
});

test("Kern und Oberfläche ohne Netz, Speicherung oder Freitext; Block auf der Seite getrennt vor dem Praxisauftrag", () => {
  for (const datei of ["lf3-integrationskonzept-kern.js", "lf3-integrationskonzept.js"]) {
    const code = fs.readFileSync(path.join(WEB, "js", datei), "utf8");
    assert.doesNotMatch(code, /fetch\(|XMLHttpRequest|WebSocket|localStorage|sessionStorage|textarea|innerHTML|eval\(/, datei);
    assert.doesNotMatch(code, /type\s*=\s*"text"|input\.type = "text"/, datei);
  }
  const html = fs.readFileSync(path.join(WEB, "module", "lf3-verbindung-eingrenzen.html"), "utf8");
  assert.ok(html.indexOf('id="planungsauftrag"') > 0);
  assert.ok(html.indexOf('id="planungsauftrag"') < html.indexOf('id="praxisauftrag"'));
  assert.match(html, /<script src="\.\.\/js\/lf3-integrationskonzept-kern\.js"><\/script>/);
  assert.match(html, /<script src="\.\.\/js\/lf3-integrationskonzept\.js"><\/script>/);
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    assert.match(m[1], /\bsrc\s*=/i);
    assert.equal(m[2].trim(), "");
  }
});

test("Bestehende LF3-Auftrags- und Fragendateien bleiben bytegleich zu HEAD", () => {
  const dateien = ["lf3-anbindung-auftrag-kern.js", "lf3-anbindung-auftrag.js", "lf3-verbindung-eingrenzen.js", "lf3-lernziel.js", "lf3-lernziel-rest.js", "lf3-abnahme.js"]
    .map((n) => "modules/it-systemintegration/web/js/" + n);
  let geprueft = 0;
  for (const rel of dateien) {
    let alt;
    try { alt = execFileSync("git", ["show", "HEAD:" + rel], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 }); } catch (e) { continue; }
    assert.ok(alt.equals(fs.readFileSync(path.join(ROOT, rel))), rel + " weicht von HEAD ab");
    geprueft++;
  }
  assert.ok(geprueft >= 4, "geprüft: " + geprueft);
});

test("Nutzlastindex enthält Seite und neue Dateien mit echter Größe und SHA-256, sizeBytes stimmt", () => {
  const index = JSON.parse(fs.readFileSync(path.join(MODUL, "content", "payload-index.json"), "utf8"));
  const eintraege = new Map(index.files.map((f) => [f.path, f]));
  for (const rel of ["web/js/lf3-integrationskonzept-kern.js", "web/js/lf3-integrationskonzept.js", "web/module/lf3-verbindung-eingrenzen.html"]) {
    const e = eintraege.get(rel);
    assert.ok(e, rel + " fehlt im Index");
    const bytes = fs.readFileSync(path.join(MODUL, rel));
    assert.equal(bytes.includes(13), false, rel + " enthält CR");
    assert.equal(e.size, bytes.length, rel);
    assert.equal(e.sha256, crypto.createHash("sha256").update(bytes).digest("hex"), rel);
  }
  const pfade = index.files.map((f) => f.path);
  assert.deepEqual(pfade, [...pfade].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)), "Index bleibt sortiert");
  const manifest = JSON.parse(fs.readFileSync(path.join(MODUL, "academy-module.json"), "utf8"));
  assert.equal(manifest.sizeBytes, manifest.files.reduce((a, f) => a + fs.statSync(path.join(MODUL, f)).size, 0));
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
  addEventListener(typ, f) { (this.hoerer[typ] = this.hoerer[typ] || []).push(f); }
  click() { for (const f of this.hoerer.click || []) f(); }
  focus() {}
  alle() { return this.kinder.flatMap((k) => [k, ...k.alle()]); }
  querySelector(sel) { return this.alle().find((n) => n.tagName === sel.toUpperCase()) || null; }
}

function oberflaeche() {
  const start = new Knoten("div"); const host = new Knoten("div");
  const document = {
    createElement: (t) => new Knoten(t),
    createTextNode: (t) => new Knoten(null, t),
    getElementById: (id) => (id === "konzept-start" ? start : id === "konzept-fall" ? host : null)
  };
  const ctx = { document, console };
  ctx.window = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const datei of ["lf3-integrationskonzept-kern.js", "lf3-integrationskonzept.js"]) {
    vm.runInContext(fs.readFileSync(path.join(WEB, "js", datei), "utf8"), ctx);
  }
  const knoepfe = (w) => w.alle().filter((n) => n.tagName === "BUTTON");
  const ui = {
    host,
    start() { knoepfe(start)[0].click(); },
    gruppen() {
      const g = new Map();
      for (const r of host.alle().filter((n) => n.tagName === "INPUT")) { if (!g.has(r.name)) g.set(r.name, []); g.get(r.name).push(r); }
      return g;
    },
    waehle(endung, wert) {
      const treffer = [...ui.gruppen()].find(([n]) => n.endsWith(endung));
      assert.ok(treffer, "Gruppe " + endung);
      let ok = false;
      for (const i of treffer[1]) { i.checked = i.value === String(wert); ok = ok || i.checked; }
      assert.ok(ok, endung + "=" + wert + " nicht angeboten");
    },
    ersteJeGruppe() { for (const inputs of ui.gruppen().values()) inputs.forEach((i, n) => { i.checked = n === 0; }); },
    pruefen() { knoepfe(host).find((b) => /prüfen$/.test(b.textContent)).click(); },
    rueck() { const p = host.alle().filter((n) => n.attrs["aria-live"] === "polite"); return p.length ? p[p.length - 1].textContent : ""; },
    legende() { const l = host.alle().filter((n) => n.tagName === "LEGEND"); return l.length ? l[0].textContent : ""; },
    fertig() { return knoepfe(host).some((b) => b.textContent === "Planung neu starten"); },
    neuStarten() { knoepfe(host).find((b) => b.textContent === "Planung neu starten").click(); }
  };
  return ui;
}

/* ---------- Reihenfolge auf der Seite: Planungsauftrag und Praxisauftrag gemeinsam ---------- */
/* Attrappe mit Elternbezug, Sichtbarkeit, deaktivierten Knöpfen und Ereignisweg (Erfassung am Vorfahren, dann Ziel).
 * Lädt beide Kerne und beide Oberflächen in der Reihenfolge der echten Seite. Neuladen = neuer Kontext. */
class SeitenKnoten extends Knoten {
  constructor(tag, text) { super(tag, text); this.parentNode = null; this.hidden = false; this.disabled = false; this.erfassung = {}; }
  appendChild(k) { k.parentNode = this; this.kinder.push(k); return k; }
  insertBefore(k, ref) { k.parentNode = this; const i = this.kinder.indexOf(ref); if (i < 0) this.kinder.push(k); else this.kinder.splice(i, 0, k); return k; }
  addEventListener(typ, f, capture) { const ziel = capture ? this.erfassung : this.hoerer; (ziel[typ] = ziel[typ] || []).push(f); }
  querySelectorAll(sel) { return this.alle().filter((n) => n.tagName === sel.toUpperCase()); }
  click() {
    if (this.disabled) return;
    const weg = []; for (let n = this.parentNode; n; n = n.parentNode) weg.unshift(n);
    let gestoppt = false;
    const e = { target: this, stopPropagation() { gestoppt = true; }, preventDefault() {} };
    for (const n of weg) { for (const f of n.erfassung.click || []) f(e); if (gestoppt) return; }
    for (const f of this.hoerer.click || []) f(e);
  }
}

function seite() {
  const abschnitt = new SeitenKnoten("section");
  const ids = ["konzept-start", "konzept-fall", "auftrag-wahl", "auftrag-fall"];
  const knoten = Object.fromEntries(ids.map((id) => { const n = abschnitt.appendChild(new SeitenKnoten("div")); n.id = id; return [id, n]; }));
  const document = {
    createElement: (t) => new SeitenKnoten(t),
    createTextNode: (t) => new SeitenKnoten(null, t),
    getElementById: (id) => knoten[id] || null
  };
  const ctx = { document, console };
  ctx.window = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  /* Reihenfolge wie in lf3-verbindung-eingrenzen.html. */
  for (const datei of ["lf3-anbindung-auftrag-kern.js", "lf3-anbindung-auftrag.js", "lf3-integrationskonzept-kern.js", "lf3-integrationskonzept.js"]) {
    vm.runInContext(fs.readFileSync(path.join(WEB, "js", datei), "utf8"), ctx);
  }
  const knoepfe = (w) => w.alle().filter((n) => n.tagName === "BUTTON");
  const wahl = knoten["auftrag-wahl"], fall = knoten["auftrag-fall"], host = knoten["konzept-fall"];
  const s = {
    wahl, fall, host,
    faelle() { return knoepfe(wahl); },
    /* Jeder Fallknopf: auch mit gewaltsam wieder aktiviertem Knopf. */
    alleFaelleVersuchen() {
      for (const b of s.faelle()) { b.click(); b.disabled = false; b.click(); }
    },
    zugaenglich() { return !wahl.hidden && !fall.hidden && s.faelle().every((b) => !b.disabled); },
    planSichtbar() { return fall.textContent.includes("Netzplan und Abnahme"); },
    sperrHinweis() { return abschnitt.alle().find((n) => n.id === "auftrag-sperre") || null; },
    planungStarten() { knoepfe(knoten["konzept-start"])[0].click(); },
    waehle(endung, wert) {
      const g = host.alle().filter((n) => n.tagName === "INPUT" && n.name.endsWith(endung));
      assert.ok(g.length, "Gruppe " + endung);
      for (const i of g) i.checked = i.value === String(wert);
    },
    pruefen() { knoepfe(host).find((b) => /prüfen$/.test(b.textContent)).click(); },
    anforderungenRichtig() { for (const [id, art] of Object.entries(RICHTIG_ANF)) s.waehle("-anforderungen-" + id, art); s.pruefen(); },
    konzept(werte) { for (const [id, w] of Object.entries(werte)) s.waehle("-konzept-" + id, w); s.pruefen(); }
  };
  return s;
}

test("Reihenfolge: Praxisfälle vor gültigem eigenem Konzept unzugänglich, auch nach Fehlversuch und Neuladen", () => {
  const s = seite();
  assert.equal(s.faelle().length, 3, "Bestehende Anbindung erzeugt weiterhin drei Fallknöpfe");
  assert.equal(s.zugaenglich(), false);
  assert.ok(s.sperrHinweis() && !s.sperrHinweis().hidden, "Hinweis auf die Sperre sichtbar");

  /* Direkter Einstieg wie im GLaDOS-Befund: ohne Planungsauftrag. */
  s.alleFaelleVersuchen();
  assert.equal(s.planSichtbar(), false, "Gespeicherter Plan darf ohne Konzept nicht erscheinen");
  assert.equal(s.fall.textContent, "");

  /* Planung gestartet, Anforderungen richtig, Konzept falsch: weiter gesperrt. */
  s.planungStarten();
  s.alleFaelleVersuchen();
  assert.equal(s.planSichtbar(), false);
  s.anforderungenRichtig();
  assert.equal(s.zugaenglich(), false, "Anforderungen allein geben nicht frei");
  s.konzept({ ...RICHTIG_KONZEPT, zugang: "wlan" });
  assert.match(s.host.textContent, /Nicht richtig\. Anbindung/);
  assert.equal(s.zugaenglich(), false, "Fehlversuch gibt nicht frei");
  s.alleFaelleVersuchen();
  assert.equal(s.planSichtbar(), false);

  /* Neuladen: neue Seite, Sitzungszustand weg, Sperre wieder aktiv. */
  const neu = seite();
  assert.equal(neu.zugaenglich(), false);
  neu.alleFaelleVersuchen();
  assert.equal(neu.planSichtbar(), false);
});

test("Reihenfolge: Nach gültigem eigenem Konzept sind alle drei Praxisfälle nutzbar, Neuladen sperrt wieder", () => {
  const s = seite();
  s.planungStarten();
  s.anforderungenRichtig();
  s.konzept(RICHTIG_KONZEPT);
  assert.equal(s.zugaenglich(), true);
  assert.equal(s.sperrHinweis().hidden, true);
  const titel = s.faelle().map((b) => b.textContent);
  for (let i = 0; i < 3; i++) {
    s.faelle()[i].click();
    assert.ok(s.fall.textContent.startsWith(titel[i]), "Fall " + (i + 1) + " startet");
    assert.equal(s.planSichtbar(), true);
  }
  /* Neustart der Planung entwertet das gültige Konzept nicht. */
  s.host.alle().filter((n) => n.tagName === "BUTTON" && n.textContent === "Planung neu starten").forEach((b) => b.click());
  assert.equal(s.zugaenglich(), true);
  /* Neuladen: wieder gesperrt. */
  const neu = seite();
  assert.equal(neu.zugaenglich(), false);
  neu.alleFaelleVersuchen();
  assert.equal(neu.planSichtbar(), false);
});

test("Oberfläche: Wer stets die erste sichtbare Option prüft, schließt nicht ab", () => {
  const ui = oberflaeche();
  ui.start();
  for (let i = 0; i < 20 && !ui.fertig(); i++) { ui.ersteJeGruppe(); ui.pruefen(); }
  assert.equal(ui.fertig(), false);
  assert.match(ui.rueck(), /^Nicht richtig\./);
  assert.match(ui.legende(), /^1\. /);
});

test("Oberfläche: Gespräch, Konzept, Rechnung, Entscheidung, Rückblick mit Fehlversuchen, Abschluss und Neustart", () => {
  const ui = oberflaeche();
  ui.start();
  const text = ui.host.textContent;
  assert.ok(text.includes("Raum 3") && text.includes("Etagenswitch"));

  /* Zuordnung: Glasfaser als Muss wird abgewiesen, Schritt bleibt. */
  for (const [id, art] of Object.entries({ ...RICHTIG_ANF, g6: "muss" })) ui.waehle("-anforderungen-" + id, art);
  ui.pruefen();
  assert.match(ui.rueck(), /^Nicht richtig\. .*Aussage 6/);
  assert.match(ui.legende(), /^1\. /);
  for (const [id, art] of Object.entries(RICHTIG_ANF)) ui.waehle("-anforderungen-" + id, art);
  ui.pruefen();

  /* Konzept: WLAN für große Dateien abgewiesen. */
  assert.match(ui.legende(), /^2\. Skizziere das Integrationskonzept/);
  for (const [id, w] of Object.entries({ ...RICHTIG_KONZEPT, zugang: "wlan" })) ui.waehle("-konzept-" + id, w);
  ui.pruefen();
  assert.match(ui.rueck(), /^Nicht richtig\. Anbindung/);
  assert.match(ui.legende(), /^2\. /);
  for (const [id, w] of Object.entries(RICHTIG_KONZEPT)) ui.waehle("-konzept-" + id, w);
  ui.pruefen();

  assert.match(ui.legende(), /^3\. Rechne beide Varianten/);
  assert.ok(ui.host.textContent.includes("mittlere Leistungsaufnahme im Betrieb 120 W"));
  ui.waehle("-kosten", "ohnestrom"); ui.pruefen();
  assert.match(ui.rueck(), /^Nicht richtig\./);
  ui.waehle("-kosten", "richtig"); ui.pruefen();
  ui.waehle("-entscheidung", "immer"); ui.pruefen();
  assert.match(ui.rueck(), /^Nicht richtig\. Die Wahl stimmt, die Begründung nicht/);
  ui.waehle("-entscheidung", "regel"); ui.pruefen();
  ui.waehle("-rueckblick", "ehrlich"); ui.pruefen();
  assert.equal(ui.fertig(), true);
  assert.ok(ui.host.textContent.includes("Konzept begründet"));
  assert.ok(ui.host.textContent.includes("Aussage 6: Lösungsvorschlag ohne belegten Bedarf"));

  ui.neuStarten();
  assert.match(ui.legende(), /^1\. /);
  assert.equal(ui.fertig(), false);
});
