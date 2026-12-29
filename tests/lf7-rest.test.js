"use strict";
/* LF7-Restkompetenzen: eigene Inbetriebnahme im Lernmodell und eigene Messung. Eigene Fassung, eigene Schlüssel, nicht in der Lernzielkontrolle. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { starte, chromePfad, WEB } = require("./_browser-helper.js");
const ib = require("../modules/it-systemintegration/web/js/lf7-inbetriebnahme.js");
const mw = require("../modules/it-systemintegration/web/js/lf7-messung.js");
const zusammen = require("../modules/it-systemintegration/web/js/lf7-zusammenfuehren.js");
const pruefung = require("../modules/it-systemintegration/web/js/lf7-pruefung.js");

const richtig = () => ({
  rollen: { f2: "sensor", b2: "ungenutzt", s2: "steuerung", l2: "aktor", p2: "anzeige" },
  bus: "i2c", adresse: "0x41", versorgung: "3.3", anschlussPin: "27", steuerPin: "27", operator: ">", grenze: "60", takt: "60"
});
const mit = (aenderung) => Object.assign(richtig(), aenderung);

test("LF7 Inbetriebnahme: eigene Konfiguration bestimmt die Wirkung", () => {
  const ok = ib.inbetriebnehmen(richtig());
  assert.equal(ok.gestoppt, false);
  assert.equal(ok.abweichungen, 0);
  assert.deepEqual(ok.zeilen.map(z => z.ist), ["aus", "aus", "an", "stoerung", "stoerung"]);
  assert.ok(ib.urteilPasst(ok, "bestanden"));
  assert.ok(!ib.urteilPasst(ok, "nicht-bestanden"));
  /* Jede Stellschraube wirkt einzeln auf das Ist. */
  const groesserGleich = ib.inbetriebnehmen(mit({ operator: ">=" }));
  assert.deepEqual(groesserGleich.zeilen.map(z => z.passt), [true, false, true, true, true]);
  const adresse = ib.inbetriebnehmen(mit({ adresse: "0x40" }));
  assert.deepEqual(adresse.zeilen.map(z => z.ist), ["stoerung", "stoerung", "stoerung", "stoerung", "stoerung"]);
  assert.equal(adresse.abweichungen, 3);
  assert.match(adresse.beobachtungen.join(" "), /Busscan.*0x41/);
  const bus = ib.inbetriebnehmen(mit({ bus: "uart" }));
  assert.equal(bus.abweichungen, 3);
  const pins = ib.inbetriebnehmen(mit({ anschlussPin: "17" }));
  assert.deepEqual(pins.zeilen.map(z => z.ist), ["aus", "aus", "aus", "stoerung", "stoerung"]);
  assert.match(pins.beobachtungen.join(" "), /GPIO 27 eingeschaltet.*GPIO 17/);
  const takt = ib.inbetriebnehmen(mit({ takt: "300" }));
  assert.deepEqual(takt.zeilen.map(z => z.passt), [true, true, true, true, false]);
  assert.ok(ib.urteilPasst(takt, "nicht-bestanden"));
  assert.equal(ib.inbetriebnehmen(mit({ adresse: "0X41 " })).abweichungen, 0);
});

test("LF7 Inbetriebnahme: Sendetakt und Gültigkeit vor und an der Altersgrenze", () => {
  const frisch = { feuchte: 61, alter: 59 }, veraltet = { feuchte: 61, alter: 60 };
  assert.equal(ib.soll(frisch), "an");
  assert.equal(ib.soll(veraltet), "stoerung");
  for (const takt of [1, 59, 60, 61, 90]) {
    const k = mit({ takt: String(takt) });
    assert.equal(ib.ist(k, frisch), takt > 59 ? "an" : "stoerung");
    assert.equal(ib.ist(k, veraltet), takt > 60 ? "an" : "stoerung");
    const lauf = ib.inbetriebnehmen(k);
    assert.equal(lauf.gestoppt, false);
    assert.equal(ib.urteilPasst(lauf, "bestanden"), takt === 60, `${takt} s`);
    assert.equal(ib.urteilPasst(lauf, "nicht-bestanden"), takt !== 60);
    assert.equal(lauf.abweichungen > 0, takt !== 60);
  }
});

test("LF7 Inbetriebnahme: Schaltregel auch zwischen den Messpunkten prüfen", () => {
  const fall = { feuchte: 60.3, alter: 0 };
  assert.equal(ib.soll(fall), "an");
  assert.equal(ib.ist(mit({ grenze: "60,5" }), fall), "aus");
  for (const grenze of ["60,5", "60.5", "60,01", "60,000001"]) {
    const lauf = ib.inbetriebnehmen(mit({ grenze }));
    assert.equal(lauf.gestoppt, false);
    assert.ok(lauf.abweichungen > 0, grenze);
    assert.equal(ib.urteilPasst(lauf, "bestanden"), false);
    assert.equal(ib.urteilPasst(lauf, "nicht-bestanden"), true);
  }
  for (const pin of ["17", "27"]) {
    const k = mit({ anschlussPin: pin, steuerPin: pin, grenze: "60,0", takt: "60.0" });
    assert.equal(ib.ist(k, fall), "an");
    assert.ok(ib.urteilPasst(ib.inbetriebnehmen(k), "bestanden"), pin);
  }
});

test("LF7 Inbetriebnahme: Stopp vor dem Zuschalten bei Versorgung, Rollen und fehlenden Angaben", () => {
  const strom = ib.inbetriebnehmen(mit({ versorgung: "5" }));
  assert.equal(strom.gestoppt, true);
  assert.match(strom.befunde.join(" "), /nicht 5-V-fest/);
  const rolle = ib.inbetriebnehmen(mit({ rollen: Object.assign(richtig().rollen, { b2: "sensor" }) }));
  assert.equal(rolle.gestoppt, true);
  assert.match(rolle.befunde.join(" "), /B2 Bewegungsmelder/);
  assert.equal(ib.inbetriebnehmen(mit({ adresse: "41" })).gestoppt, true);
  assert.equal(ib.inbetriebnehmen({}).befunde.length >= 10, true);
  assert.equal(ib.urteilPasst(strom, "nicht-bestanden"), false);
  assert.deepEqual(ib.normalisieren({ bus: "funk", rollen: { f2: "chef" } }).bus, "");
});

test("LF7 Messung: Verfahren vor dem Messen prüfen", () => {
  const basis = { zustand: "normal", spannung: "parallel", strom: "mittel", dauer: "300" };
  assert.deepEqual(mw.vorpruefung(basis), []);
  assert.match(mw.vorpruefung({ ...basis, spannung: "reihe" }).join(" "), /Innenwiderstand/);
  assert.match(mw.vorpruefung({ ...basis, spannung: "netz" }).join(" "), /Stopp.*230-V/);
  assert.match(mw.vorpruefung({ ...basis, strom: "zange" }).join(" "), /Wechselstromzange/);
  assert.match(mw.vorpruefung({ ...basis, dauer: "" }).join(" "), /Messdauer/);
  assert.equal(mw.messen({ ...basis, spannung: "netz" }).gestoppt, true);
});

test("LF7 Messung: Anzeige folgt Zustand, Verfahren und Messdauer", () => {
  const folge = (...werte) => () => werte.shift();
  const basis = { zustand: "normal", spannung: "parallel", strom: "mittel", dauer: "300" };
  assert.deepEqual(mw.messen(basis, folge(0.5, 0)).anzeige, { spannung: 5.06, strom: 0.189, dauer: 300, art: "mittel" });
  assert.equal(mw.messen({ ...basis, dauer: "10" }, folge(0, 0)).anzeige.strom, 0.234);
  assert.equal(mw.messen({ ...basis, dauer: "10" }, folge(0, 0.5)).anzeige.strom, 0.18);
  assert.equal(mw.messen({ ...basis, strom: "momentan" }, folge(0, 0.5)).anzeige.strom, 0.18);
  assert.equal(mw.messen({ ...basis, zustand: "leuchte" }, folge(0, 0)).anzeige.strom, 0.269);
  assert.ok(Math.abs(mw.mittelstrom("normal") - 0.189) < 1e-9);
});

test("LF7 Messung: Auswertung rechnet mit den eigenen Werten und bewertet das Verfahren", () => {
  const folge = (...werte) => () => werte.shift();
  const wahl = { zustand: "normal", spannung: "parallel", strom: "mittel", dauer: "300" };
  const m = mw.messen(wahl, folge(0.5, 0));
  const gut = mw.auswerten(wahl, m, { u: "5,06", i: "0,189", p: "0,956", e: "9,56", urteil: "zu-hoch" });
  assert.equal(gut.alleOk, true, gut.hinweise.join(" | "));
  assert.equal(mw.auswerten(wahl, m, { u: "5", i: "0,2", p: "1", e: "10", urteil: "zu-hoch" }).erfassungOk, false);
  assert.equal(mw.auswerten(wahl, m, { u: "5,06", i: "0,189", p: "9,56", e: "95,6", urteil: "plausibel" }).rechnungOk, false);
  assert.equal(mw.auswerten(wahl, m, { u: "5,06", i: "0,189", p: "0,956", e: "9,56", urteil: "plausibel" }).urteilOk, false);
  const momentan = { ...wahl, strom: "momentan" };
  const mm = mw.messen(momentan, folge(0.5, 30));
  const schwach = mw.auswerten(momentan, mm, { u: "5,06", i: "0,18", p: "0,911", e: "9,11", urteil: "zu-hoch" });
  assert.equal(schwach.rechnungOk, true);
  assert.equal(schwach.verfahrenOk, false);
  assert.match(schwach.hinweise.join(" "), /Momentanwert/);
  const kurz = { ...wahl, dauer: "10" };
  assert.equal(mw.auswerten(kurz, mw.messen(kurz, folge(0.5, 0)), {}).verfahrenOk, false);
  const zustand = { ...wahl, zustand: "ohneFunk" };
  assert.match(mw.auswerten(zustand, mw.messen(zustand, folge(0.5, 0)), {}).hinweise.join(" "), /Normalbetrieb/);
  assert.equal(mw.auswerten(wahl, null, {}).gueltig, false);
});

test("LF7 Messung: Ein vollständiger Sendezyklus ist unabhängig vom Startzeitpunkt", () => {
  const wahl = { zustand: "normal", spannung: "parallel", strom: "mittel", dauer: "60" };
  const eingabe = { u: "5,06", i: "0,189", p: "0,956", e: "9,56", urteil: "zu-hoch" };
  for (let start = 0; start < 60; start++) {
    const werte = [0.5, (start + 0.5) / 60];
    const messung = mw.messen(wahl, () => werte.shift());
    assert.equal(messung.anzeige.strom, 0.189);
    const ergebnis = mw.auswerten(wahl, messung, eingabe);
    assert.ok(ergebnis.alleOk, ergebnis.hinweise.join(" | "));
    assert.match(ergebnis.hinweise.join(" "), /vollständigen Sendezyklus.*unabhängig vom Startzeitpunkt/);
  }
});

test("LF7 Rest: eigene Schlüssel, nicht im Fortschritt, bestehende Fragen unverändert", () => {
  assert.equal(ib.KEY, "it-ausbildung.lf7-inbetriebnahme-werkstatt.v1");
  assert.equal(mw.KEY, "it-ausbildung.lf7-messung-werkstatt.v1");
  assert.equal(ib.FASSUNG, 1);
  assert.equal(mw.FASSUNG, 1);
  const fortschritt = fs.readFileSync(path.join(WEB, "js", "fortschritt.js"), "utf8");
  assert.doesNotMatch(fortschritt, /lf7-inbetriebnahme|lf7-messung/);
  const kontrolle = fs.readFileSync(path.join(WEB, "js", "lf7-kontrolle.js"), "utf8");
  assert.doesNotMatch(kontrolle, /lf7-inbetriebnahme|lf7-messung/);
  assert.notEqual(ib.KEY, zusammen.KEY);
  assert.notEqual(mw.KEY, pruefung.KEY);
  assert.equal(zusammen.QUESTIONS.length, 4);
  assert.equal(pruefung.QUESTIONS.length, 4);
  for (const [seite, skript] of [["lf7-zusammenfuehren.html", "lf7-inbetriebnahme.js"], ["lf7-pruefung.html", "lf7-messung.js"]]) {
    const html = fs.readFileSync(path.join(WEB, "module", seite), "utf8");
    assert.match(html, new RegExp('<script src="\\.\\./js/' + skript.replace(".", "\\.") + '"></script>'));
    assert.doesNotMatch(html, /<script(?! src=)|\son\w+=|javascript:/i);
    assert.doesNotMatch(html, /\*innen|:innen|_innen|Innen\b/);
  }
});

const browser = { skip: !chromePfad() && "Kein lokaler Testbrowser" };

test("LF7 im Browser: Werkstatt Inbetriebnahme mit eigener Konfiguration und Wiederaufnahme", browser, async () => {
  const b = await starte();
  try {
    const seite = "module/lf7-zusammenfuehren.html";
    await b.gehe(seite);
    const run = code => b.auswerten(`(() => {
      const el = id => document.getElementById(id);
      const setze = (id, wert) => { el(id).value = wert; el(id).dispatchEvent(new Event('change', { bubbles: true })); };
      ${code}
    })()`);
    const lektionVorher = await run(`document.querySelector('[data-step="exercise"]').click(); return localStorage.getItem('${zusammen.KEY}');`);
    assert.equal(await run(`return document.querySelectorAll('#ib-komponenten select').length;`), 5);
    assert.match(await run(`el('ib-starten').click(); return el('ib-ergebnis').textContent;`), /gestoppt.*Rolle fehlt/);
    const k = richtig();
    const setzen = Object.entries(k.rollen).map(([id, r]) => `setze('ib-rolle-${id}', '${r}');`).join("")
      + ["bus", "adresse", "versorgung", "anschlussPin", "steuerPin", "operator", "grenze", "takt"].map(f => `setze('ib-${f}', ${JSON.stringify(k[f])});`).join("");
    await run(setzen + `setze('ib-operator', '>='); return true;`);
    const erster = await run(`el('ib-starten').click(); return [el('ib-abnahme').hidden, [...document.querySelectorAll('#ib-ergebnis tbody tr td:last-child')].map(t => t.textContent)];`);
    assert.deepEqual(erster, [false, ["passt", "Abweichung", "passt", "passt", "passt"]]);
    assert.match(await run(`setze('ib-urteil', 'bestanden'); el('ib-notiz').value = 'alles gut'; el('ib-form').requestSubmit(); return el('ib-rueckmeldung').textContent;`), /passt nicht zu deinem eigenen Lauf: 1 von 5/);
    assert.equal(await run(`setze('ib-operator', '>'); return el('ib-ergebnis').hidden;`), true);
    for (const [feld, wert, hinweis] of [["takt", "1", /Abweichung: Sendetakt 1 s statt 60 s/], ["grenze", "60,5", /Abweichung: Schaltregel > 60,5 % statt > 60 %/]]) {
      const feedback = await run(`setze('ib-${feld}', '${wert}'); el('ib-starten').click();
        setze('ib-urteil', 'bestanden'); el('ib-form').requestSubmit();
        const falsch = el('ib-rueckmeldung').textContent;
        setze('ib-urteil', 'nicht-bestanden'); el('ib-form').requestSubmit();
        return [el('ib-ergebnis').textContent, falsch, el('ib-rueckmeldung').textContent];`);
      for (const text of feedback) assert.match(text, hinweis);
      assert.match(feedback[1], /passt nicht/);
      assert.match(feedback[2], /Richtig festgehalten: nicht bestanden/);
      await run(`setze('ib-${feld}', '60'); return true;`);
    }
    assert.match(await run(`el('ib-starten').click(); setze('ib-urteil', 'bestanden'); el('ib-notiz').value = 'Alle fünf Prüfpunkte passen.';
      el('ib-notiz').dispatchEvent(new Event('input', { bubbles: true })); el('ib-form').requestSubmit(); return el('ib-rueckmeldung').textContent;`), /Abnahme im Lernmodell bestanden/);
    const gespeichert = JSON.parse(await run(`return localStorage.getItem('${ib.KEY}');`));
    assert.equal(gespeichert.fassung, 1);
    assert.equal(gespeichert.konfiguration.operator, ">");
    assert.equal(await run(`return localStorage.getItem('${zusammen.KEY}');`), lektionVorher);
    await b.gehe(seite);
    assert.deepEqual(await run(`return [el('ib-rolle-b2').value, el('ib-adresse').value, el('ib-urteil').value, el('ib-ergebnis').hidden];`), ["ungenutzt", "0x41", "bestanden", false]);
    assert.deepEqual(await run(`el('ib-neu').click(); return [localStorage.getItem('${ib.KEY}'), el('ib-adresse').value, document.querySelectorAll('#questions input').length];`), [null, "", 12]);
    assert.deepEqual(b.fehler, []);
  } finally { await b.beenden(); }
});

test("LF7 im Browser: Messwerkstatt mit eigener Ablesung und vorhandenes Prüfprotokoll unberührt", browser, async () => {
  const b = await starte();
  try {
    const seite = "module/lf7-pruefung.html";
    await b.gehe(seite);
    const run = code => b.auswerten(`(() => {
      const el = id => document.getElementById(id);
      const setze = (id, wert) => { el(id).value = wert; el(id).dispatchEvent(new Event('change', { bubbles: true })); };
      ${code}
    })()`);
    const lektionVorher = await run(`document.querySelector('[data-step="exercise"]').click(); return localStorage.getItem('${pruefung.KEY}');`);
    assert.equal(await run(`return document.querySelectorAll('#messreihe select').length;`), 5);
    assert.equal(await run(`return el('mw-dauer').disabled;`), true);
    assert.match(await run(`setze('mw-zustand','normal'); setze('mw-spannung','netz'); setze('mw-strom','mittel'); setze('mw-dauer','300');
      el('mw-messen').click(); return el('mw-anzeige').textContent + '|' + el('mw-protokoll').hidden;`), /nicht durchgeführt.*Stopp.*\|true/);
    const minute = await run(`Math.random = () => 0; setze('mw-spannung','parallel'); setze('mw-dauer','60'); el('mw-messen').click();
      el('mw-u').value='5,02'; el('mw-i').value='0,189'; el('mw-p').value='0,949'; el('mw-e').value='9,49'; setze('mw-urteil','zu-hoch');
      el('mw-form').requestSubmit(); return el('mw-auswertung').textContent;`);
    assert.match(minute, /Messung und Energieprüfung sind schlüssig.*vollständigen Sendezyklus.*unabhängig vom Startzeitpunkt/);
    assert.doesNotMatch(minute, /hängt dann davon ab/);
    const anzeige = await run(`setze('mw-dauer','300'); el('mw-messen').click(); return el('mw-anzeige').textContent;`);
    assert.match(anzeige, /5,02 V DC.*Mittelwert über 5 Minuten: 0,189 A DC/);
    assert.match(await run(`el('mw-u').value='5,02'; el('mw-i').value='0,189'; el('mw-p').value='0,949'; el('mw-e').value='9,49'; setze('mw-urteil','zu-hoch');
      el('mw-form').requestSubmit(); return el('mw-auswertung').textContent;`), /schlüssig/);
    assert.match(await run(`el('mw-e').value='94,9'; el('mw-form').requestSubmit(); return el('mw-auswertung').textContent;`), /Noch nicht schlüssig.*Rechnung/);
    const stand = JSON.parse(await run(`return localStorage.getItem('${mw.KEY}');`));
    assert.equal(stand.fassung, 1);
    assert.equal(stand.messung.anzeige.strom, 0.189);
    await b.gehe(seite);
    assert.deepEqual(await run(`return [el('mw-zustand').value, el('mw-protokoll').hidden, el('mw-u').value, /0,189 A/.test(el('mw-anzeige').textContent)];`), ["normal", false, "5,02", true]);
    assert.equal(await run(`return localStorage.getItem('${pruefung.KEY}');`), lektionVorher);
    assert.deepEqual(await run(`setze('mw-strom','momentan'); return [el('mw-dauer').disabled, el('mw-anzeige').hidden];`), [true, true]);
    assert.deepEqual(b.fehler, []);
  } finally { await b.beenden(); }
});
