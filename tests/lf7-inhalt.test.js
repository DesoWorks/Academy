"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { starte, chromePfad } = require("./_browser-helper.js");
const lektion = require("../modules/it-systemintegration/web/js/lf7-pruefung.js");
const kontrolle = require("../modules/it-systemintegration/web/js/lf7-kontrolle.js");
const p = lektion.protokoll;

test("LF7: Grenzwert, fehlender Wert und veraltete Daten am nächsten Sendetermin", () => {
  assert.deepEqual([25, 26, 27, null].map(t => p.soll(t, 0)), ["aus", "aus", "an", "stoerung"]);
  assert.equal(p.soll(27, 59), "an");
  assert.equal(p.soll(27, 60), "stoerung");
  assert.equal(p.soll(27, 120), "stoerung");
  assert.equal(p.soll(0, 0), "aus");
  assert.deepEqual(p.reihe.map(f => p.ist(f, false)), ["aus", "an", "an", "stoerung", "stoerung"]);
  assert.deepEqual(p.reihe.map(f => p.ist(f, true)), ["aus", "aus", "an", "stoerung", "stoerung"]);
  assert.equal(lektion.QUESTIONS.length, 4);
  assert.deepEqual(lektion.STEPS, ["start", "case", "exercise", "finish"]);
});

test("LF7: Leistung in W und Energie in Wh bzw. kWh nicht vertauschen", () => {
  assert.deepEqual(p.energie(5, 0.2, 10), { W: 1, Wh: 10, kWh: 0.01 });
  assert.deepEqual(p.energie(5, 0.2, 20), { W: 1, Wh: 20, kWh: 0.02 });
});

test("LF7: 24 Fragen, acht Themen, keine Längen- oder Positionslösung", () => {
  const fragen = kontrolle.FRAGEN;
  assert.equal(fragen.length, 24);
  const themen = Object.groupBy(fragen, f => f.quelle);
  assert.equal(Object.keys(themen).length, 8);
  for (const gruppe of Object.values(themen)) assert.equal(gruppe.length, 3);
  const schluessel = fragen.map(f => f.richtig).join("");
  for (let n = 1; n <= 12; n++) assert.notEqual(schluessel.slice(n), schluessel.slice(0, -n));
  const rang = [0, 0, 0];
  for (const f of fragen) {
    assert.equal(new Set(f.optionen).size, 3);
    const laengen = f.optionen.map(o => o.length);
    assert.ok(Math.max(...laengen) <= Math.min(...laengen) * 1.6, f.text);
    const richtig = laengen["abc".indexOf(f.richtig)];
    rang[laengen.filter(l => l < richtig).length]++;
  }
  assert.ok(rang.every(n => n <= 12), JSON.stringify(rang));
  assert.deepEqual(kontrolle.mischen(3, () => 0), [1, 2, 0]);
  assert.deepEqual(kontrolle.mischen(3, () => 0.99), [0, 1, 2]);
});

test("LF7: Altstand und neue Fassung verwenden nur den jeweils eigenen Schlüssel", () => {
  const alt = Array.from("abc".repeat(8));
  const neu = kontrolle.FRAGEN.map(f => f.richtig);
  assert.deepEqual(kontrolle.FRAGEN_V1.map(f => f.richtig), alt);
  assert.deepEqual(kontrolle.FRAGEN_V1.map(f => f.quelle), kontrolle.FRAGEN.map(f => f.quelle));
  assert.ok(kontrolle.evaluate(alt, kontrolle.FRAGEN_V1).allCorrect);
  assert.ok(!kontrolle.evaluate(alt).allCorrect);
  assert.ok(kontrolle.evaluate(neu).allCorrect);
  assert.ok(!kontrolle.evaluate(neu, kontrolle.FRAGEN_V1).allCorrect);
  assert.equal(kontrolle.normalize({ answers: {}, finish: false }).fassung, 2);
  assert.equal(kontrolle.normalize({ answers: { 0: "b" }, finish: false }).fassung, undefined);
  assert.throws(() => kontrolle.normalize({ fassung: 3 }), /Unbekannte Fassung/);
});

const browser = { skip: !chromePfad() && "Kein lokaler Testbrowser" };
test("LF7 im Browser: Soll vor Ist, Fehler, Nachtest, Energie und neue Eingabe getrennt vom Wissensstand", browser, async () => {
  const b = await starte();
  try {
    await b.gehe("module/lf7-pruefung.html");
    const run = code => b.auswerten(`(() => {
      const el = id => document.getElementById(id), wahl = [...document.querySelectorAll('#messreihe select')];
      const ist = () => [...document.querySelectorAll('#messreihe p')].map(e => e.textContent);
      ${code}
    })()`);
    const stand = await run(`document.querySelector('[data-step="exercise"]').click();
      document.querySelector('#questions input').click(); return localStorage.getItem('${lektion.KEY}');`);
    assert.ok(stand);
    assert.deepEqual(await run(`el('ist-zeigen').click(); return [el('befund').hidden, ...ist()];`), [true, "", "", "", "", ""]);
    const zeilen = await run(`wahl.forEach((s,i) => s.value = ['aus','aus','an','stoerung','stoerung'][i]);
      el('ist-zeigen').click(); el('nachtest').click(); return [wahl.every(s => s.disabled), el('wiederholung').hidden, ...ist()];`);
    assert.deepEqual(zeilen.slice(0, 2), [true, true]);
    assert.match(zeilen[3], /Ist 1: Leuchte an/);
    assert.match(zeilen[5], /Störung/);
    assert.match(zeilen[6], /Störung/);
    assert.match(await run(`el('beobachtung').value = '26 °C: an statt aus'; el('hypothese').value = 'Vergleich prüfen';
      el('nachtest').click(); return ist()[1];`), /Ist 1: Leuchte an.*Ist 2: Leuchte aus/);
    assert.match(await run(`el('ursache').value = 'Gleichheit mitgezählt'; el('leistung').value = '1';
      el('energie-wh').value = '10'; el('energie-kwh').value = '0,1'; el('protokoll').requestSubmit();
      return el('rechenvergleich').textContent;`), /Prüfe.*kWh/);
    assert.equal(await run(`el('energie-kwh').value = '0,01'; el('energie-kwh').dispatchEvent(new Event('input',{bubbles:true}));
      return el('muster').hidden;`), true);
    assert.match(await run(`el('protokoll').requestSubmit(); return el('muster').innerText;`), /drei Zahlen stimmen/);
    assert.deepEqual(await run(`el('protokoll-neu').click(); return [wahl.every(s => !s.disabled && !s.value), ist().join(''),
      el('beobachtung').value, el('muster').hidden, localStorage.getItem('${lektion.KEY}')];`), [true, "", "", true, stand]);
    assert.deepEqual(b.fehler, []);
  } finally { await b.beenden(); }
});

test("LF7 im Browser: gemischte Anzeige, Wiederaufnahme, Abgabesperre, Passwort und alte Auswahl", browser, async () => {
  const b = await starte();
  try {
    const seite = "module/lf7-kontrolle.html";
    const run = code => b.auswerten(`(() => {
      const el = id => document.getElementById(id), k = window.LF7_KONTROLLE;
      const status = () => el('lernziel-status').textContent;
      ${code}
    })()`);
    await b.gehe(seite);
    assert.match(await run(`el('lernziel-abgeben').click(); return status();`), /Noch offen/);
    const vorher = await run(`el('f0b').click(); return [el('f0b').parentNode.textContent.trim(), JSON.parse(localStorage.getItem(k.KEY)),
      [...document.querySelectorAll('#lernziel-fragen fieldset')].map(f => [...f.querySelectorAll('input')].map(i => i.value).join(''))];`);
    assert.equal(vorher[0], kontrolle.FRAGEN[0].optionen[1]);
    assert.deepEqual(vorher[1], { answers: { 0: "b" }, finish: false, fassung: 2 });
    assert.ok(new Set(vorher[2]).size > 1);
    await b.gehe(seite);
    assert.equal(await run(`return el('f0b').checked;`), true);
    assert.match(await run(`k.FRAGEN.forEach((f,i) => el('f'+i+f.richtig).click()); el('lernziel-abgeben').click(); return status();`), /^Bestanden/);
    await b.gehe(seite);
    assert.equal(await run(`el('lernziel-reset').click(); el('reset-bestaetigen').click(); return document.querySelectorAll('#lernziel-fragen input:disabled').length;`), 72);
    assert.match(await run(`return el('reset-hinweis').textContent;`), /Kein Passwort/);
    await run(`localStorage.setItem(k.KEY,JSON.stringify({answers:{0:'a'},finish:false}));`);
    await b.gehe(seite);
    assert.deepEqual(await run(`return [el('alter-versuch').hidden, el('f0a').checked, el('f0a').parentNode.textContent.trim()];`), [false, true, kontrolle.FRAGEN_V1[0].optionen[0]]);
    assert.match(await run(`k.FRAGEN_V1.forEach((f,i) => el('f'+i+f.richtig).click()); el('lernziel-abgeben').click(); return status();`), /^Bestanden/);
    await b.gehe(seite);
    assert.deepEqual(await run(`return [el('lernziel-form').dataset.fassung, el('f0a').disabled, status().startsWith('Bestanden')];`), ["1", true, true]);
    assert.deepEqual(b.fehler, []);
  } finally { await b.beenden(); }
});

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

test("LF7: zentraler Fortschritt wertet Fassung 2 mit dem neuen Schlüssel", () => {
  const store = new Map();
  const ctx = {
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k)
    }
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../modules/it-systemintegration/web/js/fortschritt.js"), "utf8"), ctx);
  const key = "it-ausbildung.lf7-kontrolle.v1";
  const alsStand = buchstaben => {
    const answers = {};
    buchstaben.forEach((b, i) => { answers[i] = b; });
    return answers;
  };
  const neu = kontrolle.FRAGEN.map(f => f.richtig);
  const alt = Array.from("abc".repeat(8));
  store.set(key, JSON.stringify({ answers: alsStand(neu), finish: true, fassung: 2 }));
  assert.equal(ctx.LERNFORTSCHRITT.abgeschlossen("lf7-kontrolle"), true);
  store.set(key, JSON.stringify({ answers: alsStand(alt), finish: true, fassung: 2 }));
  assert.equal(ctx.LERNFORTSCHRITT.abgeschlossen("lf7-kontrolle"), false);
  store.set(key, JSON.stringify({ answers: alsStand(alt), finish: true }));
  assert.equal(ctx.LERNFORTSCHRITT.abgeschlossen("lf7-kontrolle"), true);
});
