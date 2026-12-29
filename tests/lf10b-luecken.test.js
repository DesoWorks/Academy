"use strict";

/* Lückenpaket LF10b: Verzeichnisdienst, Fernadministration, Härtung, Virtualisierung, Linux-Shell.
 * Prüft Reihenfolge der Lektionen, alte Kontrollfragen unverändert, Fachrechnungen und die Abwesenheit
 * von echten Verbindungen, Adressen und Zugangsdaten auf den neuen Seiten. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const web = path.join(__dirname, "../modules/it-systemintegration/web");
const LEKTIONEN = require("../modules/it-systemintegration/web/js/lf10b-lektionen.js");
const kontrolle = require("../modules/it-systemintegration/web/js/lf10b-kontrolle.js");

const LUECKEN = ["lf10b-verzeichnis", "lf10b-fernwartung", "lf10b-haertung", "lf10b-virtualisierung", "lf10b-shell"];
const seite = (id) => fs.readFileSync(path.join(web, "module", id + ".html"), "utf8");

test("Lückenlektionen führen der Reihe nach weiter, die letzte zu Werkstatt und Kontrolle", () => {
  assert.match(seite("lf10b-sicherung"), /href="lf10b-verzeichnis\.html"/);
  for (let i = 0; i < LUECKEN.length - 1; i++) {
    assert.match(seite(LUECKEN[i]), new RegExp('href="' + LUECKEN[i + 1] + '\\.html"'), LUECKEN[i]);
  }
  const letzte = seite("lf10b-shell");
  assert.match(letzte, /href="lf10b-werkstatt\.html"/);
  assert.match(letzte, /href="lf10b-kontrolle\.html"/);
});

test("Alte Kontrollfragen k1 bis k18 bleiben, neue k19 bis k33 stammen aus den Lückenlektionen", () => {
  const ids = kontrolle.FRAGEN.map((q) => q.id);
  assert.deepEqual(ids.slice(0, 18), Array.from({ length: 18 }, (_, i) => "k" + (i + 1)));
  assert.equal(kontrolle.FRAGEN.find((q) => q.id === "k18").richtig, "probe");
  for (const q of kontrolle.FRAGEN_FASSUNG_1.slice(18)) assert.ok(LUECKEN.includes(q.quelle), q.id);
  for (const q of kontrolle.FRAGEN) assert.equal(q.optionen.length, 3, q.id);
});

test("Fachrechnungen in Virtualisierung stimmen mit dem Praxisbeispiel", () => {
  const host = 64, reserve = 8, zugewiesen = 16 + 24 + 8;
  assert.equal(host - reserve - zugewiesen, 8);
  assert.equal(LEKTIONEN["lf10b-virtualisierung"].fragen[1].richtig, "nein");
  assert.equal(32 - 4 - 3 * 8, 4);
  assert.equal(kontrolle.FRAGEN.find((q) => q.id === "k29").richtig, "vier");
  assert.match(seite("lf10b-virtualisierung"), /56 GB − 48 GB = 8 GB/);
});

test("Neue Seiten: fiktiv gekennzeichnet, keine echten Adressen, Schlüssel oder ausführbare Shell", () => {
  for (const id of LUECKEN) {
    const html = seite(id);
    assert.match(html, /Fiktiver Hinweis/, id);
    assert.doesNotMatch(html, /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/, id + " ohne IP-Adresse");
    assert.doesNotMatch(html, /BEGIN [A-Z ]*PRIVATE KEY|ssh-(rsa|ed25519) AAAA/, id + " ohne Schlüsselmaterial");
    assert.doesNotMatch(html, /<script(?![^>]*src="\.\.\/js\/)/, id + " nur lokale Skripte");
    assert.doesNotMatch(html, /fetch\(|XMLHttpRequest|WebSocket/, id);
  }
  const shell = seite("lf10b-shell");
  assert.match(shell, /nichts wird ausgeführt/);
  assert.match(shell, /<pre class="lesecode"/);
});

/* QA-Korrekturen (GLaDOS) im Lückenbaum: nicht zurückbauen. */
const werkstatt = require("../modules/it-systemintegration/web/js/lf10b-werkstatt.js");

test("QA: leerer Messwert ist kein 0 und kein Alarm, 0 % ist keine kritische Grenze, 10-%-Regel bleibt streng", () => {
  const leer = werkstatt.stufe(null, 20, 10, "frei");
  assert.ok(leer.fehler && !leer.stufe);
  assert.match(leer.fehler, /keinen Alarm/);
  assert.ok(werkstatt.stufe(5, 20, 0, "frei").fehler, "0 % als kritische Grenze abgelehnt");
  assert.equal(werkstatt.stufe(10, 20, 10, "frei").stufe, "warnung", "genau 10 % ist noch nicht kritisch");
  assert.equal(werkstatt.stufe(9.5, 20, 10, "frei").stufe, "kritisch");
  assert.equal(werkstatt.tageBis(12, 0, 2), null);
  assert.ok(werkstatt.prognose(12, 0, 2).hinweis);
  assert.deepEqual(werkstatt.prognose(12, 10, 2), { tage: 2, unterNull: false });
  assert.equal(werkstatt.prognose(12, 10, 50).unterNull, true, "unmögliche Prognose wird markiert und erklärt");
  const src = fs.readFileSync(path.join(web, "js", "lf10b-werkstatt.js"), "utf8");
  assert.match(src, /Rechnerisch läge der Wert dann unter 0 %/);
  assert.doesNotMatch(src, /Number\(\$\("w-wert"\)\.value\)/, "leeres Feld wird nicht zu 0");
});

test("QA: Verlust ab dem letzten gesicherten Stand, Kette rekonstruiert Zielstand, Medienarten Platte und Band", () => {
  assert.match(werkstatt.kette("inkrementell", 3).verlust, /seit dem letzten gesicherten Stand \(Nacht zum Donnerstag\)/);
  const src = fs.readFileSync(path.join(web, "js", "lf10b-werkstatt.js"), "utf8");
  assert.match(src, /Zielstand nicht mehr vollständig rekonstruierbar/);
  const s = seite("lf10b-sicherung");
  assert.match(s, /Festplatte im Sicherungsgerät und Band\./);
  assert.doesNotMatch(s, /Band oder Wechselplatte/);
  assert.match(s, /seit dem letzten gesicherten Stand/);
  assert.doesNotMatch(s, /Donnerstagmorgen/);
});

test("QA: Skriptfall trennt Probelauf, bestätigte Ausführung und Fehler und prüft geänderte Liste erneut", () => {
  const s = seite("lf10b-skript");
  assert.match(s, /neue Liste zuerst wieder im Probelauf/);
  assert.match(s, /bestätigt zurückgemeldet/);
  assert.match(s, /Ein Fehler wird nie als angelegt gezählt/);
  assert.match(s, /<h3>Vorschau<\/h3>/);
  assert.match(s, /<h3>Echtlauf<\/h3>/);
  assert.match(s, /nicht indem sie nur <code>-Probelauf<\/code> aus der Vorschau streicht/);
});

test("QA: Härtung schaltet die Druckwarteschlange nur nach Abhängigkeitsprüfung ab", () => {
  const s = seite("lf10b-haertung");
  assert.match(s, /Druckrollen, Netzwerkdruck und abhängige Anwendungen sind geprüft und ausgeschlossen/);
  assert.match(s, /verlangten Neustart/);
  assert.doesNotMatch(s, /sobald eine Lücke bekannt ist/);
  assert.match(LEKTIONEN["lf10b-haertung"].fragen[0].text, /abhängige Anwendungen sind geprüft und ausgeschlossen/);
});

test("QA: Shell meldet Erfolg nur nach geschriebenem Bericht", () => {
  const s = seite("lf10b-shell");
  const kontrolle = require("../modules/it-systemintegration/web/js/lf10b-kontrolle.js");
  assert.match(s, /Bericht nicht beschreibbar/);
  assert.match(s, /done &lt; "\$LISTE" \|\| exit 1/);
  assert.match(s, /Öffnen der Liste nach der Existenzprüfung/);
  assert.doesNotMatch(s, /Am Ende meldet <code>exit 0<\/code> Erfolg\./);
  const k31 = kontrolle.FRAGEN.find((f) => f.id === "k31");
  assert.match(k31.text, /für dieses Skript vereinbart/);
  assert.equal(k31.richtig, "erfolg");
});
