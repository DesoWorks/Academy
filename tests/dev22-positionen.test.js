"use strict";
/* DEV.22: Stabile sichtbare Reihenfolge in LF6, LF7 (nur Altversuch), LF8 und LF9.
 * Geprüft wird: zweimal dieselbe Folge, jede Option genau einmal, keine starre Periode,
 * und in LF6 bleiben buchstabe, value und ID am Originalindex. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const WEB = path.join(__dirname, "../modules/it-systemintegration/web");
const lies = (rel) => fs.readFileSync(path.join(WEB, rel), "utf8");

function frischLaden(datei) {
  const voll = require.resolve(path.join(WEB, "js", datei));
  delete require.cache[voll];
  return require(voll);
}
function ladeLf6(extra) {
  const ctx = vm.createContext(Object.assign({}, extra || {}));
  vm.runInContext(lies("js/lf6-kontrolle.js"), ctx);
  vm.runInContext(lies("js/lf6-kontrolle-rest.js"), ctx);
  return { ctx, K: ctx.LF6_KONTROLLE };
}
function kleinstePeriode(folge) {
  for (let p = 1; p <= folge.length / 2; p++) {
    let passt = true;
    for (let i = p; i < folge.length; i++) if (folge[i] !== folge[i - p]) { passt = false; break; }
    if (passt) return p;
  }
  return null;
}
function pruefeFolgen(name, fragen, anordnung1, anordnung2) {
  let sichtbar = "";
  fragen.forEach((q, index) => {
    const a = Array.from(anordnung1(index, q.optionen.length));
    const b = Array.from(anordnung2(index, q.optionen.length));
    assert.deepEqual(a, b, name + " Frage " + (index + 1) + ": gleiche Folge bei erneutem Aufruf");
    assert.deepEqual(a.slice().sort((x, y) => x - y), Array.from(q.optionen, (_, i) => i), name + " Frage " + (index + 1) + ": jede Option genau einmal");
    sichtbar += "abc"[a.indexOf(q.richtig.charCodeAt(0) - 97)];
  });
  assert.equal(kleinstePeriode(sichtbar), null, name + ": sichtbare Folge " + sichtbar + " ist nicht starr");
  return sichtbar;
}

test("DEV.22 LF8 und LF9: Anordnung bleibt nach Neuladen gleich, jede Option genau einmal", () => {
  for (const datei of ["lf8-kontrolle.js", "lf9-kontrolle.js"]) {
    const erster = frischLaden(datei);
    const zweiter = frischLaden(datei);
    pruefeFolgen(datei, erster.FRAGEN, erster.anordnungFuer, zweiter.anordnungFuer);
    if (erster.FRAGEN_V1) pruefeFolgen(datei + " Fassung 1", erster.FRAGEN_V1, erster.anordnungFuer, zweiter.anordnungFuer);
    assert.deepEqual(erster.mischen(3, () => 0.99), [0, 1, 2], "mischen(n, rnd) bleibt unverändert");
    const quelle = lies("js/" + datei);
    assert.match(quelle, /var anordnung = FRAGEN\.map\(function \(q, index\) \{ return anordnungFuer\(index, q\.optionen\.length\); \}\);/);
  }
});

test("DEV.22 LF7: nur der Altversuch wird stabil angeordnet, Fassung 2 bleibt unverändert", () => {
  const erster = frischLaden("lf7-kontrolle.js");
  const zweiter = frischLaden("lf7-kontrolle.js");
  pruefeFolgen("lf7 Fassung 1", erster.FRAGEN_V1, erster.anordnungAltFuer, zweiter.anordnungAltFuer);
  const quelle = lies("js/lf7-kontrolle.js");
  assert.match(quelle, /var anordnung = FRAGEN\.map\(function \(q\) \{ return mischen\(q\.optionen\.length\); \}\);/, "Fassung 2 wird nicht künstlich umsortiert");
  assert.match(quelle, /\(state\.fassung === 2 \? anordnung : anordnungAlt\)\[index\]/, "Auswahl erfolgt bei jedem Zeichnen nach Fassung");
  assert.deepEqual(erster.mischen(3, () => 0), [1, 2, 0]);
});

test("DEV.22 LF6: Anordnung aus Kontroll-ID und Frageindex statt Block acbbaccba", () => {
  const erster = ladeLf6().K;
  const zweiter = ladeLf6().K;
  assert.equal(erster.ID, "lf6-kontrolle");
  pruefeFolgen("lf6 Fassung 2", erster.FRAGEN, erster.anordnungFuer, zweiter.anordnungFuer);
  pruefeFolgen("lf6 Fassung 1", erster.FRAGEN_V1, erster.anordnungFuer, zweiter.anordnungFuer);
  assert.deepEqual(Array.from(erster.stabileAnordnung("x", 3)), Array.from(zweiter.stabileAnordnung("x", 3)));
});

/* Minimales DOM für das Zeichnen der LF6-Kontrolle. */
function element(tag) {
  const e = {
    tag, children: [], attrs: {}, hidden: false, _text: "",
    appendChild(kind) { this.children.push(kind); return kind; },
    setAttribute(k, v) { this.attrs[k] = String(v); },
    addEventListener() {},
    querySelectorAll() { return []; },
    focus() {}
  };
  Object.defineProperty(e, "textContent", {
    get() { return this._text; },
    set(v) { this._text = v; if (v === "") this.children = []; }
  });
  return e;
}
function zeichneLf6(gespeichert) {
  const ids = {};
  const document = {
    getElementById(id) { if (!ids[id]) ids[id] = element("#" + id); return ids[id]; },
    createElement: (tag) => element(tag),
    createTextNode: (text) => ({ text })
  };
  const daten = new Map();
  if (gespeichert) daten.set("it-ausbildung.lf6-kontrolle.v1", JSON.stringify(gespeichert));
  const localStorage = { getItem: (k) => daten.has(k) ? daten.get(k) : null, setItem: (k, v) => daten.set(k, String(v)), removeItem: (k) => daten.delete(k) };
  const { K } = ladeLf6({ document, localStorage });
  return { K, host: ids["lernziel-fragen"] };
}

test("DEV.22 LF6: Anzeige folgt der stabilen Anordnung, buchstabe, value und ID bleiben am Originalindex", () => {
  const richtig = {};
  const { K: K0 } = ladeLf6();
  K0.FRAGEN.forEach((q, i) => { richtig[i] = q.richtig; });
  const stand = { answers: richtig, finish: false, fassung: 2 };
  const erster = zeichneLf6(stand);
  const zweiter = zeichneLf6(stand);
  assert.equal(erster.host.children.length, 24);
  erster.host.children.forEach((feld, index) => {
    const q = erster.K.FRAGEN[index];
    const soll = Array.from(erster.K.anordnungFuer(index, q.optionen.length));
    const labels = feld.children.filter((k) => k.tag === "label");
    assert.equal(labels.length, 3);
    labels.forEach((label, pos) => {
      const input = label.children[0];
      const text = label.children[1].text;
      const original = soll[pos];
      assert.equal(input.value, "abc"[original], "value nutzt den Originalindex");
      assert.equal(input.id, "f" + index + "abc"[original], "ID nutzt den Originalindex");
      assert.equal(label.attrs.for, input.id);
      assert.equal(text, " " + q.optionen[original], "Text gehört zum Originalindex");
      assert.equal(!!input.checked, input.value === q.richtig, "gespeicherte Antwort bleibt am Originalwert markiert");
    });
    const zweitLabels = zweiter.host.children[index].children.filter((k) => k.tag === "label");
    assert.deepEqual(zweitLabels.map((l) => l.children[0].value), labels.map((l) => l.children[0].value), "nach erneutem Laden gleiche Anzeige");
  });
  const sichtbar = erster.host.children.map((feld, index) => {
    const werte = feld.children.filter((k) => k.tag === "label").map((l) => l.children[0].value);
    return "abc"[werte.indexOf(erster.K.FRAGEN[index].richtig)];
  }).join("");
  assert.notEqual(sichtbar, "acbbaccbaacbbaccbaacbbac", "der wiederkehrende Block erreicht die Anzeige nicht mehr");
  assert.equal(kleinstePeriode(sichtbar), null);
});
