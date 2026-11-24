"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const kern = require("../../modules/it-systemintegration/web/js/lf3-diagnose-kern.js");
const lab = require("./szene.js");

const hier = __dirname;

test("nur der physische Fall ist spielbar, der Kern bleibt Simulation", function () {
  assert.equal(kern.simulation, true);
  assert.equal(kern.netzwerkzugriff, false);
  assert.equal(lab.FALL, "physisch");
  assert.equal(kern.fallVon("physisch").ursache, "physisch");
  assert.equal(kern.konsistent(kern.fallVon("physisch")), true);
});

test("die Anfangszeichnung verrät den Bruch nicht", function () {
  const stand = lab.starten();
  const bild = lab.zeichnung(stand);
  assert.equal(stand.gesehen, false);
  assert.equal(bild.luecke, false);
  assert.equal(bild.stecker, "sitz");
  assert.equal(bild.ledDose, "nicht geprüft");
  assert.equal(bild.ledP12, "nicht geprüft");
  assert.equal(bild.ledP14, "nicht geprüft");
  assert.equal(bild.schirm, "nicht erreichbar");
  assert.equal(stand.meldung.includes("Dose D-12"), false);
  assert.equal(stand.meldung.toLowerCase().includes("kabel"), false);
});

test("Einstellungen am Rechner nennen die Ursache nicht", function () {
  const stand = lab.untersuche(lab.starten(), "mira", kern);
  assert.equal(stand.gesehen, false);
  assert.equal(stand.befunde.includes("config-passend"), true);
  assert.equal(stand.meldung.includes("10.20.30.21"), true);
  assert.equal(stand.meldung.toLowerCase().includes("sitzt nicht"), false);
  assert.equal(lab.zeichnung(stand).luecke, false);
});

test("Link prüfen an der Dose zeigt den Bruch erst danach", function () {
  const stand = lab.untersuche(lab.starten(), "dose", kern);
  assert.equal(stand.gesehen, true);
  assert.equal(stand.befunde.includes("link-mira-down"), true);
  assert.equal(lab.zeichnung(stand).luecke, true);
  assert.equal(lab.zeichnung(stand).ledDose, "Link aus");
  assert.equal(lab.darfZiehen(stand), true);
});

test("blindes Stecken und der falsche Port ändern den Fortschritt nicht", function () {
  let stand = lab.starten();
  stand = lab.stecke(stand, "dose");
  assert.equal(stand.kabel, "schein");
  assert.equal(stand.gesehen, false);
  stand = lab.untersuche(stand, "dose", kern);
  const befunde = stand.befunde.slice();
  stand = lab.nimmKabel(stand);
  stand = lab.stecke(stand, "port14");
  assert.equal(stand.kabel, "hand");
  assert.deepEqual(stand.befunde, befunde);
  assert.equal(stand.versuche.includes("falsch:port14"), true);
  stand = lab.stecke(stand, "mira");
  assert.equal(stand.kabel, "hand");
  stand = lab.falsch(stand, "adresse", kern);
  assert.equal(stand.kabel, "hand");
  assert.deepEqual(stand.befunde, befunde);
});

test("aufnehmen und an D-12 stecken, danach besteht der Test", function () {
  let stand = lab.untersuche(lab.starten(), "kabel", kern);
  stand = lab.untersuche(stand, "switch", kern);
  stand = lab.untersuche(stand, "ping-ip", kern);
  assert.equal(stand.befunde.includes("ping-ip-fail"), true);
  stand = lab.verbindungstest(stand);
  assert.equal(stand.test, "fail");
  assert.equal(lab.gewonnen(stand), false);
  stand = lab.nimmKabel(stand);
  assert.equal(stand.kabel, "hand");
  stand = lab.stecke(stand, "dose");
  assert.equal(stand.kabel, "gesteckt");
  assert.equal(lab.zeichnung(stand).luecke, false);
  stand = lab.verbindungstest(stand);
  assert.equal(stand.test, "ok");
  assert.equal(lab.gewonnen(stand), true);
  const rueck = lab.rueckblick(stand);
  assert.equal(rueck.titel, "Fehler behoben");
  assert.equal(rueck.weg.some(function (zeile) { return zeile.includes("Port 14"); }), true);
  assert.equal(stand.befunde.includes("link-mira-down"), true);
});

test("der Switch nennt den Link, nicht den losen Stecker", function () {
  const stand = lab.untersuche(lab.starten(), "switch", kern);
  assert.equal(stand.gesehen, false);
  assert.equal(lab.zeichnung(stand).luecke, false);
  assert.equal(/steckt nicht|sitzt nicht|lose/i.test(stand.meldung), false);
  assert.equal(stand.meldung.includes("Port 12"), true);
  assert.equal(stand.befunde.includes("link-mira-down"), true);
  const gezogen = lab.nimmKabel(stand);
  assert.equal(gezogen.kabel, "schein");
});

test("eine falsche Behebung am Server löscht die Untersuchung nicht", function () {
  let stand = lab.untersuche(lab.starten(), "dose", kern);
  stand = lab.untersuche(stand, "switch", kern);
  stand = lab.falsch(stand, "dienst", kern);
  assert.equal(stand.gesehen, true);
  assert.equal(stand.befunde.includes("link-mira02-up"), true);
  assert.equal(stand.meldung.includes("Mira-02"), true);
  stand = lab.nimmKabel(stand);
  stand = lab.stecke(stand, "dose");
  stand = lab.verbindungstest(stand);
  assert.equal(lab.gewonnen(stand), true);
});

test("die erste Hilfe verrät Dose und Stecker nicht", function () {
  const stand = lab.hilfeZeigen(lab.starten(), kern);
  assert.equal(stand.hilfe, 1);
  assert.equal(/dose|stecker|d-12|patchkabel/i.test(stand.meldung), false);
  const zweite = lab.hilfeZeigen(stand, kern);
  assert.equal(zweite.hilfe, 2);
  assert.equal(zweite.meldung.includes("Linkstatus"), true);
});

test("aufgeben zeigt die Lösung und gilt nicht als Erfolg", function () {
  const stand = lab.aufgeben(lab.starten(), kern);
  assert.equal(stand.aufgegeben, true);
  assert.equal(lab.gewonnen(stand), false);
  assert.equal(stand.meldung.includes("Dose D-12"), true);
  assert.equal(lab.rueckblick(stand).titel, "Fall aufgegeben");
});

test("die sichtbare Seite nennt die Ursache nicht und ruft nichts Echtes auf", function () {
  const dateien = ["index.html", "lab.css", "app.js", "szene.js"];
  const text = dateien.map(function (name) {
    return fs.readFileSync(path.join(hier, name), "utf8");
  }).join("\n");
  assert.equal(/fetch\s*\(|localStorage|XMLHttpRequest|child_process|powershell|WebSocket/i.test(text), false);
  assert.equal(/https?:\/\//i.test(text), false);
  const html = fs.readFileSync(path.join(hier, "index.html"), "utf8");
  assert.equal(/unterbrochen|sitzt nicht|kein Link|Link aus|link-mira-down/i.test(html), false);
  assert.equal(html.includes("physisch"), false);
});

test("Ansichten, Trefferflächen und Panel sind getrennt", function () {
  const html = fs.readFileSync(path.join(hier, "index.html"), "utf8");
  const css = fs.readFileSync(path.join(hier, "lab.css"), "utf8");
  assert.match(html, /id="view-arbeitsplatz"/);
  assert.match(html, /id="view-anschluesse"/);
  assert.match(html, /id="view-schrank"/);
  assert.match(html, /id="view-desktop"/);
  assert.match(html, /Vorschau\. IP- und DNS-Fälle/);
  assert.match(html, /id="hot-mira"/);
  assert.match(html, /id="hot-dose"/);
  assert.match(html, /id="hot-switch"/);
  assert.match(html, /id="hot-dienst"/);
  assert.match(html, /id="ziel-port12"/);
  assert.match(html, /id="ziel-port14"/);
  assert.match(html, /id="ziel-dose"/);
  assert.match(html, /id="ziel-mira"/);
  const miraKnopf = html.match(/<button[^>]*id="hot-mira"[^>]*>[\s\S]*?<\/button>/);
  assert.ok(miraKnopf);
  assert.equal(miraKnopf[0].includes("Mira-01"), false);
  assert.match(html, /class="name mira-name"[^>]*>Mira-01</);
  assert.match(html, /class="name port-name p12"[^>]*>Port 12</);
  assert.match(html, /class="name port-name p14"[^>]*>Port 14</);
  assert.match(html, /assets\/pc-tower-trim\.png/);
  assert.match(html, /assets\/switch-front-trim\.png/);
  assert.match(css, /grid-template-columns:\s*minmax\(0,\s*1fr\)\s*clamp\(340px/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /data-bewegung="aus"/);
  assert.match(css, /data-academy-theme="kontrast"/);
  assert.equal(fs.existsSync(path.join(hier, "assets", "LIZENZ.txt")), true);
});

test("nach dem Stecken ist der Link da, der Dienst noch nicht geprüft", function () {
  let stand = lab.untersuche(lab.starten(), "dose", kern);
  stand = lab.nimmKabel(stand);
  stand = lab.stecke(stand, "dose");
  stand = lab.untersuche(stand, "dose", kern);
  assert.equal(stand.meldung.includes("sitzt nicht"), false);
  assert.equal(stand.meldung.includes("Link ist wieder da"), true);
  assert.equal(lab.zeichnung(stand).ledDose, "Link an");
  assert.equal(lab.zeichnung(stand).ledP12, "Link an");
  assert.equal(stand.test, "");
  stand = lab.untersuche(stand, "switch", kern);
  assert.equal(stand.meldung.includes("kein Link"), false);
  assert.equal(stand.meldung.includes("Port 12 hat jetzt Link"), true);
});

test("der alte Prototyp bleibt die gesicherte Fassung", function () {
  const alt = fs.readFileSync(path.join(hier, "..", "network-lab-2d", "szene.js"), "utf8");
  assert.equal(alt.includes("function stecke"), true);
  assert.equal(alt.includes("Die Zeichnung nennt die Ursache nicht"), true);
});
