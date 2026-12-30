"use strict";
/* LF9 Inhaltspaket: Lasttest, Mindestkapazität und Zugriffsgrenze getrennt auswerten (GLaDOS LF9-Auftrag, K8),
 * zwei Fallfragen in Fassung 2 der Kontrolle, Altstände bleiben Fassung 1. Nur fiktive lokale Daten. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const WEB = path.join(__dirname, "..", "modules", "it-systemintegration", "web");
const read = (...p) => fs.readFileSync(path.join(WEB, ...p), "utf8");
const plain = (wert) => JSON.parse(JSON.stringify(wert));

function laden(datei, name) {
  const ctx = { console };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(read("js", datei), ctx);
  return ctx[name];
}
const P = laden("lf9-praxis.js", "LF9_PRAXIS");
const K = laden("lf9-kontrolle.js", "LF9_KONTROLLE");

const cfg = (aenderung) => Object.assign({}, P.DEFAULT, aenderung || {});
const text = (r) => r.bericht.join("\n");

test("Vorgabe .20–.29 mit neun Geräten: 9/9 Teillast bestanden, Minimum noch nicht erprobt", () => {
  const r = P.simulate(cfg(), 9);
  assert.equal(r.leases, 9);
  assert.equal(r.pass, true, "pass gilt für die gewählte Last");
  assert.equal(r.mindestErreicht, false);
  assert.equal(r.kapazitaetsluecke, false, "Pool hat zehn Adressen, keine Kapazitätslücke");
  assert.equal(r.kundeErfuellt, false, "unter zehn getesteten Geräten kein pauschaler Erfolg");
  assert.match(text(r), /Versorgte Geräte: 9\/9/);
  assert.match(text(r), /Mindestkapazität: noch nicht erprobt/);
  assert.match(text(r), /Kundenanforderung: noch nicht nachgewiesen/);
  assert.doesNotMatch(text(r), /im Modell nachgewiesen|Modellkriterien erfüllt/);
});

test("10/10: Mindestlast erreicht, Kundenanforderung im Modell nachgewiesen", () => {
  const r = P.simulate(cfg(), 10);
  assert.equal(r.pass, true);
  assert.equal(r.mindestErreicht, true);
  assert.equal(r.kundeErfuellt, true);
  assert.match(text(r), /Mindestkapazität: erreicht: 10 gleichzeitige Leases/);
  assert.match(text(r), /keine reale Abnahme/);
});

test("10/15: fünf Adressen fehlen, Mindestlast trotzdem erreicht", () => {
  const r = P.simulate(cfg(), 15);
  assert.equal(r.leases, 10);
  assert.equal(r.pass, false, "gewählte Last nicht bestanden");
  assert.equal(r.fehlend, 5);
  assert.equal(r.mindestErreicht, true);
  assert.equal(r.kapazitaetsluecke, false);
  assert.match(text(r), /Lasttest \(15 Geräte\): nicht bestanden: 5 von 15/);
  assert.match(text(r), /fehlen 5 Adressen im Pool/);
  assert.doesNotMatch(text(r), /Mindestkapazität: verfehlt/);
  assert.match(text(r), /Kundenanforderung: im Modell nachgewiesen/);
});

test(".20–.34 ergibt 15/15", () => {
  const r = P.simulate(cfg({ end: "34" }), 15);
  assert.equal(r.leases, 15);
  assert.equal(r.pass, true);
  assert.equal(r.fehlend, 0);
  assert.match(text(r), /kein Erweiterungsbedarf/);
});

test("Pool mit weniger als zehn Leases: eigene Kapazitätslücke, auch wenn die gewählte Last besteht", () => {
  const r = P.simulate(cfg({ end: "27" }), 8);
  assert.equal(r.pass, true);
  assert.equal(r.kapazitaetsluecke, true);
  assert.equal(r.kundeErfuellt, false);
  assert.match(text(r), /Kapazitätslücke der Konfiguration: Pool erlaubt nur 8 Leases, 2 fehlen/);
  assert.match(text(r), /Kundenanforderung: nicht erfüllt: Kapazitätslücke/);
});

test("DHCP aus: kein Lease, Kasse nicht prüfbar, kein beobachteter Zugriffstest", () => {
  const r = P.simulate(cfg({ dhcp: false }), 10);
  assert.equal(r.leases, 0);
  assert.equal(r.zugriffBeobachtet, false);
  assert.ok(r.clients.every((c) => c.kasseErreichbar === null && c.adresse === "keine Lease"));
  assert.match(text(r), /Zugriffsgrenze: nicht beobachtet: ohne Lease kein Zugriffstest, Kasse nicht prüfbar/);
  assert.match(text(r), /Kapazitätslücke der Konfiguration: DHCP aus/);
  assert.equal(r.kundeErfuellt, false);
  assert.doesNotMatch(text(r), /gesperrt im Modell/, "fehlendes Lease ist kein Sperrnachweis");
});

test("Konfigurationsfehler bei der Trennung ist auch ohne Verkehr sichtbar", () => {
  const r = P.simulate(cfg({ dhcp: false, block: false }), 10);
  assert.match(text(r), /Konfigurationsfehler bereits sichtbar: Sperrregel Gast → Kasse fehlt/);
  assert.match(text(r), /kein Zugriffstest möglich/);
  assert.doesNotMatch(text(r), /Zugriffsgrenze nicht wirksam/);
});

test("eine fehlende Pooladresse bleibt im Singular", () => {
  const r = P.simulate(cfg({ end: "28" }), 10);
  assert.equal(r.available, 9);
  assert.equal(r.fehlend, 1);
  assert.match(text(r), /fehlt eine Adresse im Pool/);
  assert.match(text(r), /eine fehlt bis zur Mindestanforderung 10/);
  assert.doesNotMatch(text(r), /fehlen 1/);
  assert.doesNotMatch(text(r), /1 fehlen/);
});

test("Gleiche Netze oder fehlende Sperrregel bei vergebenen Adressen: Trennung gescheitert", () => {
  for (const [aenderung, grund] of [[{ cash: "192.0.2" }, /gleiche Netzpräfixe/], [{ block: false }, /Sperrregel Gast → Kasse fehlt/]]) {
    const r = P.simulate(cfg(aenderung), 10);
    assert.equal(r.leases, 10);
    assert.equal(r.trennungGescheitert, true);
    assert.equal(r.pass, false);
    assert.equal(r.kundeErfuellt, false);
    assert.ok(r.clients.every((c) => c.kasseErreichbar === true));
    assert.match(text(r), /Trennung gescheitert: Kasse aus dem Gästenetz erreichbar/);
    assert.match(text(r), grund);
    assert.match(text(r), /Mindestkapazität: erreicht/, "Kapazität und Trennung bleiben getrennte Befunde");
  }
});

test("Variante B wird auch bei niedrigerem Preis abgelehnt", () => {
  const w = P.variantenwahl(0, 3);
  assert.equal(w.bGuenstiger, true, "ohne Stromkosten ist B billiger");
  assert.equal(w.gewaehlt, "A");
  assert.deepEqual(plain(w.zulaessig), ["A"]);
  const quelle = read("js", "lf9-praxis.js");
  assert.match(quelle, /auch wenn sie hier günstiger rechnet/);
  assert.match(quelle, /Technisch unzulässige Variante B bleibt unabhängig vom Preis ausgeschlossen/);
});

test("Anzeige und kopierbares Protokoll tragen dieselbe Aussage", () => {
  const applied = P.configure(cfg());
  for (const n of [9, 10, 15]) {
    const r = P.simulate(applied, n);
    const p = P.protokoll(applied, r);
    assert.ok(p.startsWith(r.bericht.join("\n") + "\n"), "Protokoll beginnt mit den Berichtszeilen");
    assert.equal(r.summary, r.bericht.join(" "));
    assert.match(p, /keine Sicherheitsabnahme/);
    assert.match(p, /Ein fehlendes Lease beweist keine Sperre zur Kasse/);
  }
  const quelle = read("js", "lf9-praxis.js");
  assert.match(quelle, /\$\("netz-status"\)\.textContent = result\.summary/);
  assert.match(quelle, /\$\("netz-protokoll"\)\.value = protokoll\(applied, result\)/);
  assert.match(quelle, /netz-bericht/);
});

test("Erhalt: Konfiguration vor Test, veraltete Ergebnisse verwerfen, Wiederherstellung, Eingabefehler", () => {
  const quelle = read("js", "lf9-praxis.js");
  assert.match(quelle, /Zuerst die aktuelle Konfiguration anwenden/);
  assert.match(quelle, /function dirty\(\) \{ applied = null; hideResults\(\)/);
  assert.match(quelle, /alte Ergebnisse werden nicht als aktuell ausgegeben/);
  assert.throws(() => P.configure(cfg({ gateway: "192.0.2.20" })), /Modellgateway/);
  assert.throws(() => P.configure(cfg({ start: "1" })), /Gateway \.1 darf nicht im Vergabepool liegen/);
  assert.throws(() => P.simulate(cfg(), 51), /1 bis 50/);
  assert.equal(P.KEY, "it-ausbildung.lf9-praxis.v1");
});

test("K8: TEST-NET-Aussage nur für Voreinstellung, frei wählbare Präfixe bleiben erlaubt", () => {
  const html = read("module", "lf9-infrastruktur.html");
  assert.match(html, /Die voreingestellten Beispieladressen stammen aus TEST-NET/);
  assert.doesNotMatch(html, /Die angezeigten Adressen sind reine Dokumentationsdaten/);
  assert.doesNotThrow(() => P.configure(cfg({ guest: "10.20.30", cash: "10.20.31", gateway: "10.20.30.1" })), "kein neuer Präfixfilter");
  const voreinstellung = P.simulate(cfg(), 10);
  assert.match(voreinstellung.summary, /P2, Gateway 192\.0\.2\.1/);
  assert.doesNotMatch(voreinstellung.summary, /getrennte Laborvariante/);
  const eigene = P.simulate(cfg({ guest: "10.44.0", cash: "10.44.1", gateway: "10.44.0.1" }), 10);
  assert.match(eigene.summary, /getrennte Laborvariante/);
  assert.match(eigene.summary, /Für AP-Gast gilt weiter nur P2 mit Gateway 192\.0\.2\.1/);
  assert.doesNotMatch(eigene.summary, /Anschlusszuordnung \(P2, Gateway 10\.44\.0\.1\)/);
  assert.equal(P.protokoll(cfg({ guest: "10.44.0", cash: "10.44.1", gateway: "10.44.0.1" }), eigene).split("\n")[0], eigene.bericht[0]);
  assert.match(html, /<ul id="netz-bericht"><\/ul>/);
  for (const id of ["netz-anwenden", "netz-beispiel", "netz-testen", "netz-protokoll", "netz-kopieren", "netz-rechnen", "netz-notiz", "netz-zeilen"]) assert.match(html, new RegExp('id="' + id + '"'));
  assert.match(html, /Person A konfiguriert das Modell\. Person B prüft/);
  assert.match(html, /RFC 2131, Einleitung/);
});

test("Kontrolle: Fassung 2 ändert nur Frage 18 und 23, Lösungsbuchstaben und zentraler Schlüssel unverändert", () => {
  assert.equal(K.FASSUNG, 2);
  assert.equal(K.FRAGEN.length, 24);
  assert.equal(K.FRAGEN_V1.length, 24);
  const geaendert = K.FRAGEN.map((q, i) => (q.text !== K.FRAGEN_V1[i].text ? i : -1)).filter((i) => i >= 0);
  assert.deepEqual(plain(geaendert), [17, 22]);
  const v1 = plain(K.FRAGEN_V1.map((q) => q.richtig)), v2 = plain(K.FRAGEN.map((q) => q.richtig));
  assert.deepEqual(v2, v1);
  const m = read("js", "fortschritt.js").match(/"lf9-kontrolle":\s*(\[[^\]]+\])/);
  assert.deepEqual(JSON.parse(m[1]), v1);
  assert.doesNotMatch(read("js", "fortschritt.js"), /lf9-kontrolle" && state\.fassung/, "kein eigener LF9-Fassungsschlüssel in fortschritt.js");
});

test("Kontrolle: die zwei Fallfragen bringen ihre Werte selbst mit und sind nicht mit der kürzesten Antwort lösbar", () => {
  for (const i of [17, 22]) {
    const q = K.FRAGEN[i];
    assert.equal(q.optionen.length, 3);
    assert.match(q.text, /fiktive/);
    assert.match(q.text, /\d+\/\d+ versorgt/);
    assert.doesNotMatch(q.text + q.optionen.join(" "), /\b(deine?[nmrs]?|du hast|zuvor eingegeben|vorherige)\b/i);
    const richtig = q.optionen["abc".indexOf(q.richtig)].length;
    const andere = q.optionen.filter((_, j) => j !== "abc".indexOf(q.richtig)).map((o) => o.length);
    assert.ok(andere.some((l) => l <= richtig), "Frage " + (i + 1) + ": richtige Antwort ist nicht die eindeutig kürzeste");
  }
  const p = P.simulate(cfg({ start: "40", end: "48" }), 9);
  assert.equal(p.pass, true); assert.equal(p.kapazitaetsluecke, true);
  const q = P.simulate(cfg({ start: "40", end: "51" }), 15);
  assert.equal(q.mindestErreicht, true); assert.equal(q.fehlend, 3); assert.equal(q.trennungGescheitert, false);
});

test("Kontrolle: Altstände bleiben Fassung 1, neue und zurückgesetzte Versuche nutzen Fassung 2", () => {
  assert.equal(K.fassungVon(null), 2);
  assert.equal(K.fassungVon({ answers: {}, finish: false }), 2);
  assert.equal(K.fassungVon({ answers: { 3: "a" }, finish: false }), 1, "begonnener Altentwurf wird nicht auf neue Fragen übertragen");
  assert.equal(K.fassungVon({ answers: {}, finish: true }), 1);
  assert.equal(K.fassungVon({ answers: { 0: "a" }, finish: true, fassung: 2 }), 2);
  assert.equal(K.normalize().fassung, 2, "Reset erzeugt Fassung 2");
  assert.equal(K.fragenFuer(1), K.FRAGEN_V1);
  assert.equal(K.fragenFuer(2), K.FRAGEN);
  const alle = {}; K.FRAGEN_V1.forEach((q, i) => { alle[i] = q.richtig; });
  assert.equal(K.evaluate(alle, 1).allCorrect, true);
  assert.equal(K.evaluate(alle, 2).allCorrect, true);
  const quelle = read("js", "lf9-kontrolle.js");
  assert.match(quelle, /var HASH = "15fb2a9581621437953d399ad3e4eb44e51c9df2d10c19b9754dba7d432fcd84"/);
  assert.match(quelle, /function mischen\(n, rnd\)/);
  assert.match(quelle, /state = normalize\(\); save\(\); render\(\)/);
});

test("Fortschritt: bestandener Altstand ohne Fassung bleibt bestanden, Fassung 2 zählt ebenfalls", () => {
  class Storage { constructor() { this.m = new Map(); } setItem(k, v) { this.m.set(k, String(v)); } getItem(k) { return this.m.has(k) ? this.m.get(k) : null; } removeItem(k) { this.m.delete(k); } }
  const ctx = { Storage, Event: class { constructor(t) { this.type = t; } }, setTimeout, document: {}, dispatchEvent() {} };
  ctx.window = ctx; ctx.localStorage = new Storage();
  vm.runInNewContext(read("js", "fortschritt.js"), ctx);
  const L = ctx.LERNFORTSCHRITT;
  const alle = {}; K.FRAGEN_V1.forEach((q, i) => { alle[i] = q.richtig; });
  ctx.localStorage.setItem(K.KEY, JSON.stringify({ answers: alle, finish: true }));
  assert.equal(L.abgeschlossen("lf9-kontrolle"), true, "erworbener Abschluss geht nicht verloren");
  ctx.localStorage.setItem(K.KEY, JSON.stringify({ answers: alle, finish: true, fassung: 2 }));
  assert.equal(L.abgeschlossen("lf9-kontrolle"), true);
  const falsch = Object.assign({}, alle, { 17: "a" });
  ctx.localStorage.setItem(K.KEY, JSON.stringify({ answers: falsch, finish: true, fassung: 2 }));
  assert.equal(L.abgeschlossen("lf9-kontrolle"), false);
});

test("Katalog und Lektionen unverändert: kommt-bald, available:false, acht Lektionen, Glossar", () => {
  const kurs = JSON.parse(fs.readFileSync(path.join(WEB, "..", "content", "course.json"), "utf8"));
  const lf9 = kurs.sections.flatMap((s) => s.lessons).find((l) => l.id === "lf9");
  assert.equal(lf9.blocks.length, 9);
  assert.ok(lf9.blocks.every((b) => b.available === false));
  assert.equal(lf9.blocks.filter((b) => b.type === "lerninhalt").length, 8);
  assert.match(read("js", "module-daten.js"), /id: "lf9", lernfeld: "Lernfeld 9",[^\n]*status: "kommt-bald"/);
  const html = read("module", "lf9-infrastruktur.html");
  assert.match(html, /glossar-daten\.js/);
  assert.match(html, /id="goals"/);
  for (const b of lf9.blocks) assert.ok(fs.existsSync(path.join(WEB, b.page)), b.page);
});

test("Sprache: keine Gendersprache und keine KMK-Passage in den geänderten LF9-Dateien", () => {
  for (const inhalt of [read("js", "lf9-praxis.js"), read("js", "lf9-kontrolle.js"), read("module", "lf9-infrastruktur.html")]) {
    assert.doesNotMatch(inhalt, /[*:_]innen\b|Innen\b/);
    assert.doesNotMatch(inhalt, /KMK/);
  }
});

const standard = read("module", "lf9-standard.html");
const blatt = standard.match(/<section id="lf9-pruefauftrag"[\s\S]*?<\/section>/)?.[0] || "";

test("LF9: fünf beschriftete Notizen außerhalb der gewerteten Fragen, Altstand bleibt bei 100 Prozent", () => {
  assert.ok(blatt && standard.indexOf(blatt) > standard.indexOf('id="case"'));
  assert.ok(standard.indexOf(blatt) < standard.indexOf('id="exercise"'));
  assert.doesNotMatch(blatt, /<script|<form|<input|\bname=|data-step|data-next|[*:_]innen\b|Innen\b|KMK/);
  for (const id of ["quelle", "geraet", "plan", "urteil", "rueckblick"]) {
    assert.ok(blatt.includes(`<label for="auftrag-${id}">`));
    assert.ok(blatt.includes(`<textarea id="auftrag-${id}"`));
  }
  const lektion = require(path.join(WEB, "js", "lf9-standard.js"));
  const alt = lektion.normalize({ answers: { q1: "regel", q2: "kasse", q3: "weg", q4: "mess" }, checked: true, finish: true });
  assert.equal(lektion.KEY, "it-ausbildung.lf9-standard.v1");
  assert.equal(lektion.progress(alt), 5);
  assert.equal(lektion.barWidth(alt), 100);
});

test("LF9: Offline-Treffer, englische Fachabschnitte, Ressourcenvergleich und begründeter Rückblick", () => {
  const [aufgabe, muster] = blatt.split("<summary>Nach der Bearbeitung:");
  assert.equal((aufgabe.match(/Treffer:/g) || []).length, 3);
  assert.match(aufgabe, /RFC 2131[\s\S]*?<summary lang="en">4\.1[^<]*<\/summary>\s*<p lang="en">[^<]*port 67[^<]*port 68/);
  assert.match(aufgabe, /16 connected devices[^<]*Client isolation/);
  assert.match(aufgabe, /90 Euro[^<]*180 Euro[^<]*120 Euro/);
  assert.match(muster, /zweite Prüfer am Termin/);
  assert.match(aufgabe, /Annahme[^<]*Messzeile[^<]*nächsten Durchlauf[^<]*Begründe/);
});

test("LF9: Paketdaten ergeben gegenläufige Urteile zu Portregel und Kundenlimit", () => {
  const [aufgabe, muster] = blatt.split("<summary>Nach der Bearbeitung:");
  const limit = Number(aufgabe.match(/binnen (\d+) ms/)[1]);
  const pakete = [...aufgabe.matchAll(/([AB][12])\s+(\d+) ms\s+Kennung (\d+)\s+(\w+)\s+(\w+:\d+) → (\w+:\d+)/g)];
  assert.equal(pakete.length, 4);
  for (const i of [0, 2]) {
    const anfrage = pakete[i], angebot = pakete[i + 1];
    assert.equal(anfrage[3], angebot[3]);
    assert.deepEqual(anfrage.slice(4), ["DHCPDISCOVER", "Client:68", "Server:67"]);
    assert.deepEqual(angebot.slice(4, 6), ["DHCPOFFER", "Server:67"]);
    const zeit = Number(angebot[2]) - Number(anfrage[2]);
    assert.equal(angebot[6], i === 0 ? "Client:68" : "Client:67");
    assert.equal(zeit <= limit, i !== 0);
    assert.ok(muster.includes(`${zeit} ms`));
    if (zeit > limit) assert.ok(muster.includes(`um ${zeit - limit} ms`));
  }
  assert.match(muster, /B2: Ziel 67 statt 68, Portregel verletzt/);
  assert.match(muster, /weder den Empfang am Client noch die vollständige Standardkonformität/);
});
