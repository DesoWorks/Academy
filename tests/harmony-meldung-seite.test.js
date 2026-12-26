"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { injectMeldung } = require("../src/protocol");

const root = path.join(__dirname, "..");
const SKRIPT = "/__academy/fehlerbericht.js";
const LF3 = path.join(root, "modules", "it-systemintegration", "web", "module", "lf3-switching-routing.html");
const LEGACY = path.join(root, "modules", "fachinformatiker-systemintegration", "web", "index.html");

function zaehle(text, teil) {
  return text.split(teil).length - 1;
}

function seiten(ordner) {
  const treffer = [];
  for (const eintrag of fs.readdirSync(ordner, { withFileTypes: true })) {
    const voll = path.join(ordner, eintrag.name);
    if (eintrag.isDirectory()) treffer.push(...seiten(voll));
    else if (eintrag.name.toLowerCase().endsWith(".html")) treffer.push(voll);
  }
  return treffer;
}

test("LF3-Seite mit Lernabschnitt id=\"fehler\" erhält den Meldeskript-Tag", () => {
  const html = fs.readFileSync(LF3, "utf8");
  assert.ok(html.includes('<section class="abschnitt" id="fehler">'), "Lernabschnitt fehlt in der Vorlage");
  assert.equal(html.includes(SKRIPT), false);
  const aus = injectMeldung(html);
  assert.equal(zaehle(aus, SKRIPT), 1);
  assert.ok(aus.includes('<section class="abschnitt" id="fehler">'), "Lernabschnitt muss unverändert bleiben");
  assert.ok(aus.indexOf(SKRIPT) < aus.toLowerCase().lastIndexOf("</body>"));
  assert.equal(injectMeldung(aus), aus, "zweites Einhängen darf nichts verdoppeln");
});

test("Legacy-Meldeknopf bleibt unverändert und erhält kein academy-meldung", () => {
  const html = fs.readFileSync(LEGACY, "utf8");
  assert.match(html, /<button[^>]*id="fehler"[^>]*aria-controls="meldung"/);
  const aus = injectMeldung(html);
  assert.equal(aus, html);
  assert.equal(aus.includes("academy-meldung"), false);
  assert.equal(aus.includes(SKRIPT), false);
});

test("Erkennung: Abschnitt zählt nicht, echter Knopf und vorhandener Tag zählen", () => {
  const abschnitt = '<body><section id="fehler">x</section></body>';
  assert.ok(injectMeldung(abschnitt).includes(SKRIPT));
  const knopfAnders = '<body><button aria-controls="meldung" type="button" id="fehler">m</button></body>';
  assert.equal(injectMeldung(knopfAnders), knopfAnders);
  const neu = '<body><button id="academy-meldung">m</button></body>';
  assert.equal(injectMeldung(neu), neu);
  const mitTag = `<body><script src="${SKRIPT}"></script></body>`;
  assert.equal(injectMeldung(mitTag), mitTag);
  const ohneKnopfMitFehlerKlasse = '<body><p class="fehler" id="fehlerhinweis">x</p></body>';
  assert.equal(zaehle(injectMeldung(ohneKnopfMitFehlerKlasse), SKRIPT), 1);
});

test("Alle regulären Modul- und Werkstattseiten haben genau einen Meldezugang", () => {
  const ordner = [
    path.join(root, "modules"),
    path.join(root, "internal", "referenzwerkstatt")
  ];
  let legacy = 0;
  let neu = 0;
  for (const wurzel of ordner) {
    for (const datei of seiten(wurzel)) {
      const html = fs.readFileSync(datei, "utf8");
      const aus = injectMeldung(html);
      const hatLegacy = (html.match(/<button\b[^>]*>/gi) || [])
        .some((t) => /id="fehler"/.test(t) && /aria-controls="meldung"/.test(t));
      if (hatLegacy) {
        legacy += 1;
        assert.equal(aus, html, datei);
      } else {
        neu += 1;
        assert.equal(zaehle(aus, SKRIPT), 1, datei);
      }
      assert.equal(zaehle(aus, 'id="academy-meldung"'), 0, datei);
    }
  }
  assert.equal(legacy, 1);
  assert.ok(neu > 100);
});
