"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { starte, chromePfad, WEB } = require("./_browser-helper");

const lesen = (teil, datei) => fs.readFileSync(path.join(WEB, teil, datei), "utf8");

test("LF5: Vier Querverweise führen zum gemeinsamen Fall nach der bestehenden Praxis", () => {
  for (const thema of ["einordnen", "doku", "testfall", "prozess"]) {
    assert.match(lesen("module", `lf5-${thema}.html`), /<\/form>\s*<p><strong>Leihpool-Werkstatt:.*href="lf5-ablauf.html"/);
  }
  const html = lesen("module", "lf5-ablauf.html");
  assert.match(html, /<\/form>\s*<details class="step" id="lf5-werkstatt">/);
  assert.match(html, /<script src="\.\.\/js\/lf5-werkstatt.js"><\/script>/);
  assert.doesNotMatch(lesen("js", "lf5-werkstatt.js"), /innerHTML|eval\(|new Function|localStorage|sessionStorage|fetch\(|XMLHttpRequest/);
});

async function werkstatt(t) {
  const b = await starte();
  t.after(() => b.beenden());
  await b.gehe("module/lf5-ablauf.html");
  assert.deepEqual(b.fehler, []);
  const js = ausdruck => b.auswerten(`(() => {
    const w = document.getElementById('lf5-werkstatt');
    const feld = id => document.getElementById('pool-' + id);
    const tippe = (id, wert) => {
      feld(id).value = wert;
      feld(id).dispatchEvent(new Event('input', { bubbles: true }));
    };
    const klick = i => w.querySelectorAll('button')[i].click();
    const lauf = (wert, soll) => { tippe('eingabe', wert); tippe('soll', soll); klick(1); };
    const bericht = w.querySelector('textarea[readonly]');
    const meldung = () => w.querySelector(':scope > [role=status]').textContent;
    ${ausdruck}
  })()`);
  assert.equal(await js(`
    document.querySelector('[data-step=case]').click();
    w.querySelector('summary').click();
    w.querySelectorAll(':scope > details > summary').forEach(s => s.click());
    return w.getClientRects().length > 0 && w.querySelectorAll(':scope > details[open]').length === 5;
  `), true);
  return js;
}

const browser = { skip: !chromePfad() && "Kein lokales Chrome verfügbar" };
const plan = `tippe('plan', 'Anzeige ändern und beide Grenzen testen.');
  tippe('grund', 'Text verwenden, weil die Umwandlung in Zahlen führende Nullen entfernt.');`;
const richtig = 'wenn laenge = 3 dann "LP-" + kennung sonst "Fehler"';
const notizen = `
  tippe('verfuegbarkeit', 'Gestern ist veraltet. Zwei Stationen könnten doppelt buchen.');
  tippe('schutz', 'Nur Ausgabe schreibt, Änderungen protokollieren.');
  tippe('format', 'JSON-Text statt Zahl bewahrt 008.');
  tippe('speicher', 'Gemeinsame Datenbank, Ersatzserver und Rückspielprobe.');
  tippe('doku', 'Version 2: dreistellige Gerätekennung mit Präfix ausgeben.');
  tippe('anleitung', '008 eingeben, Anzeige testen. 08 ist zu kurz.');
  tippe('vergleich', 'Vergleich 008, 08 und 0008 mit dem Abnahmeziel.');
  tippe('eignung', 'Eignung nur am Auftrag beurteilen, weitere Kennungen testen.');
  tippe('rueckblick', 'Die Prüfung mit 008 hat die Zahlenumwandlung sichtbar gemacht.');
  tippe('besser', 'Beim nächsten Mal zuerst den Nullentest festlegen.');`;

test("LF5: Gestartete Karte, eigener Entwurf, ungültige Syntax und falsche Umsetzung", browser, async t => {
  const js = await werkstatt(t);
  assert.match(await js(`tippe('eingabe','008'); klick(0); return w.innerText;`), /Alte Anzeige: 8/);
  assert.equal(await js("return document.activeElement.id;"), "pool-plan");
  assert.match(await js(`${plan} klick(0); return w.innerText;`), /noch der alte Stand/);
  assert.match(await js(`tippe('regel', 'wenn laenge = 3 dann unbekannt sonst zahl'); klick(0); return w.innerText;`), /Verwende kennung/);
  assert.match(await js(`lauf('008','LP-008'); return w.innerText;`), /Übernimm zuerst/);
  const fehler = richtig.replace("kennung", "zahl");
  assert.match(await js(`tippe('regel', ${JSON.stringify(fehler)}); klick(0); lauf('XYZ', 'Fehler'); return w.innerText;`), /nur eine bis sechs Ziffern/);
  assert.match(await js(`lauf('008', 'LP-008'); klick(2); return meldung();`), /alle drei Fälle/);
  assert.match(await js(`lauf('08','Fehler'); lauf('0008','Fehler'); ${notizen} klick(2); return bericht.value;`), /Soll: LP-008 · Ist: LP-8 · Soll verfehlt/);
  assert.match(await js("return meldung();"), /weicht vom Auftrag ab/);
  assert.deepEqual(await js(`tippe('regel', ${JSON.stringify(richtig)}); return [bericht.hidden, w.querySelectorAll('ol li').length, feld('doku').value, feld('plan').value];`), [true, 0, "", "Anzeige ändern und beide Grenzen testen."]);
});

test("LF5: Eigenes Protokoll verbindet Entscheidung, geänderte Regel, Doku, Testbefunde und Rückblick", browser, async t => {
  const js = await werkstatt(t);
  const vorher = await js("return JSON.stringify(localStorage);");
  assert.equal(await js(`${plan} tippe('regel', ${JSON.stringify(richtig)}); klick(0); lauf('008',''); return w.querySelectorAll('ol li').length;`), 0);
  assert.match(await js(`lauf('008','LP-008'); lauf('08','Fehler'); lauf('0008','Fehler'); klick(2); return meldung();`), /Noch offen: Wie verfügbar/);
  const text = await js(`${notizen} klick(2); return bericht.value;`);
  for (const s of ["doppelt buchen", "Änderungen protokollieren", "JSON-Text", "Ersatzserver", richtig, "Version 2", "Alt: 8 · Soll: LP-008 · Ist: LP-008", "Eingabe 0008", "Eignung nur", "Nullentest"]) assert.ok(text.includes(s), s);
  assert.match(await js("return meldung();"), /stimmen Soll, Ist und Auftrag überein/);
  assert.equal(await js(`tippe('besser',''); klick(2); return bericht.hidden && document.activeElement.id;`), "pool-besser");
  assert.match(await js(`lauf('010','<b>10</b>'); ${notizen} klick(2); return meldung();`), /weicht vom Auftrag ab/);
  assert.equal(await js("return w.querySelector('ol b');"), null);
  assert.equal(await js("return JSON.stringify(localStorage);"), vorher);
});
