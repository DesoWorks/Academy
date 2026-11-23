"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const kern = require("../../modules/it-systemintegration/web/js/lf3-diagnose-kern.js");
const flaeche = require("./labor-flaeche.js");

const hier = __dirname;

test("der Kern bleibt eine Simulation mit drei Fällen", function () {
  assert.equal(kern.simulation, true);
  assert.equal(kern.netzwerkzugriff, false);
  assert.equal(kern.faelle.length, 3);
  kern.faelle.forEach(function (eintrag) {
    assert.equal(kern.konsistent(eintrag), true);
  });
});

test("vor der Untersuchung verrät die Fläche den Bruch nicht", function () {
  const stand = flaeche.starten();
  flaeche.KNOTEN.filter(function (k) { return k.pfad; }).forEach(function (k) {
    assert.equal(flaeche.formAm(stand, k.id), "unbekannt");
    assert.equal(flaeche.statusWort("unbekannt"), "Noch nicht geprüft");
  });
  assert.equal(flaeche.loesungFrei(stand), false);
});

test("Leitung prüfen zeigt den Bruch erst danach, und nur am Weg", function () {
  let stand = flaeche.untersuche(flaeche.starten(), "link", kern);
  assert.equal(flaeche.formAm(stand, "kabel"), "bruch");
  assert.equal(flaeche.formAm(stand, "dose"), "bruch");
  assert.equal(flaeche.formAm(stand, "strecke"), "bruch");
  assert.equal(flaeche.formAm(stand, "switch"), "geraet");
  assert.match(flaeche.texteAm(stand, "kabel")[0].text, /Kein Link/);
  assert.equal(flaeche.texteAm(stand, "switch").some(function (ein) { return ein.id === "link-mira02-up"; }), true);
});

test("Raten ohne Untersuchung ist nicht vollständig", function () {
  let stand = flaeche.waehleUrsache(flaeche.starten(), "physisch", kern);
  stand = flaeche.waehleMassnahme(stand, "kabel", kern);
  stand = flaeche.pruefen(stand, kern);
  assert.equal(stand.ergebnis.vollstaendig, false);
  assert.equal(flaeche.loesungFrei(stand), false);
});

test("passende Untersuchung, Zitat und Behebung werden vollständig", function () {
  let stand = flaeche.untersuche(flaeche.starten(), "link", kern);
  stand = flaeche.untersuche(stand, "ping-ip", kern);
  stand = flaeche.zitiere(stand, "link-mira-down", true);
  stand = flaeche.waehleUrsache(stand, "physisch", kern);
  stand = flaeche.waehleMassnahme(stand, "kabel", kern);
  stand = flaeche.pruefen(stand, kern);
  assert.equal(stand.ergebnis.urteil, "tragfaehig");
  assert.equal(stand.ergebnis.vollstaendig, true);
  assert.equal(flaeche.loesungFrei(stand), true);
  assert.match(stand.loesung.massnahme, /Patchkabel/);
});

test("DNS als Ursache ist falsch, eine falsche Behebung auch", function () {
  let stand = flaeche.untersuche(flaeche.starten(), "link", kern);
  stand = flaeche.untersuche(stand, "ping-ip", kern);
  stand = flaeche.zitiere(stand, "link-mira-down", true);
  stand = flaeche.waehleUrsache(stand, "dns", kern);
  stand = flaeche.waehleMassnahme(stand, "dns-korrigieren", kern);
  stand = flaeche.pruefen(stand, kern);
  assert.equal(stand.ergebnis.urteil, "falsche-diagnose");
  stand = flaeche.waehleUrsache(stand, "physisch", kern);
  stand = flaeche.waehleMassnahme(stand, "adresse", kern);
  stand = flaeche.pruefen(stand, kern);
  assert.equal(stand.ergebnis.urteil, "unpassende-massnahme");
});

test("ohne das bestätigende Zitat gibt es keine volle Wertung", function () {
  let stand = flaeche.untersuche(flaeche.starten(), "link", kern);
  stand = flaeche.untersuche(stand, "ping-ip", kern);
  stand = flaeche.zitiere(stand, "ping-ip-fail", true);
  stand = flaeche.waehleUrsache(stand, "physisch", kern);
  stand = flaeche.waehleMassnahme(stand, "kabel", kern);
  stand = flaeche.pruefen(stand, kern);
  assert.equal(stand.ergebnis.urteil, "ohne-begruendung");
  assert.equal(flaeche.loesungFrei(stand), false);
});

test("Hilfen kommen einzeln und die erste verrät das Kabel nicht", function () {
  let stand = flaeche.zeigeHilfe(flaeche.starten(), 3, kern);
  assert.equal(stand.hilfe, 0);
  stand = flaeche.zeigeHilfe(stand, 1, kern);
  assert.equal(stand.hilfeAngezeigt, 1);
  assert.doesNotMatch(stand.hilfeText.text, /Patchkabel|sitzt nicht|Dose D-12/);
  stand = flaeche.zeigeHilfe(stand, 2, kern);
  assert.match(stand.hilfeText.text, /Linkstatus|Verkabelung/);
  assert.equal(stand.hilfeText.text.includes(stand.hilfeText && "Musterlösung"), false);
});

test("Aufgabe zeigt die Lösung, der Lernschritt nicht den Laborfall", function () {
  const stand = flaeche.aufgeben(flaeche.starten(), kern);
  assert.equal(flaeche.loesungFrei(stand), true);
  assert.match(stand.loesung.ursache, /physische Verbindung/);
  const frage = flaeche.LERNFRAGE.frage + flaeche.LERNFRAGE.optionen.map(function (o) { return o.text; }).join(" ");
  assert.doesNotMatch(frage, /Dose D-12|Patchkabel sitzt/);
  const antwort = flaeche.lernfrage(flaeche.starten(), "adresse-offen");
  assert.match(antwort.lernfeedback, /nicht aus/);
});

test("sichtbare Prototypdateien nennen die Ursache nicht und rufen nichts Echtes auf", function () {
  const dateien = ["index.html", "labor.js", "labor.css", "labor-flaeche.js"].map(function (name) {
    return fs.readFileSync(path.join(hier, name), "utf8");
  });
  const text = dateien.join("\n");
  assert.doesNotMatch(text, /10\.20\.40\.21|10\.20\.99\.53|Patchkabel sitzt nicht/);
  assert.doesNotMatch(text, /localStorage\s*\.|sessionStorage\s*\.|[^a-z]fetch\s*\(|new XMLHttpRequest|new WebSocket|child_process|powershell|cmd\.exe/i);
  assert.match(dateien[0], /Mira kann den Dienst nicht erreichen/);
  assert.match(dateien[0], /data-theme|darstellung/);
});
