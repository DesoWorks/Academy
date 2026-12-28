"use strict";
/* LF3 J1: Praxisauftrag „Arbeitsplatz anbinden und nachweisen“. Kernlogik und Oberfläche, kein Netz, keine Speicherung. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const WEB = path.join(__dirname, "..", "modules", "it-systemintegration", "web");
const K = require(path.join(WEB, "js", "lf3-anbindung-auftrag-kern.js"));
const P = K.PLAENE;

/* Gültige Korrektur für MP-3 laut Plan und Ticket. */
const RICHTIG_MP3 = { quelle: "statisch", adresse: "192.168.20.45", praefix: "27", gateway: "192.168.20.33", dns: "192.168.20.34" };

test("Randadressen im /27: Netz, Broadcast, nutzbar, außerhalb", () => {
  assert.equal(K.maske(27), "255.255.255.224");
  assert.equal(K.maske(25), "255.255.255.128");
  assert.equal(K.rolle("192.168.20.32", "192.168.20.32", 27), "netz");
  assert.equal(K.rolle("192.168.20.63", "192.168.20.32", 27), "broadcast");
  assert.equal(K.rolle("192.168.20.33", "192.168.20.32", 27), "nutzbar");
  assert.equal(K.rolle("192.168.20.62", "192.168.20.32", 27), "nutzbar");
  assert.equal(K.rolle("192.168.20.64", "192.168.20.32", 27), "ausserhalb");
  assert.equal(K.rolle("192.168.20.65", "192.168.20.32", 27), "ausserhalb");
});

test("Statische Variante: Fehlkonfiguration aus der gespeicherten Ausgabe erkannt, Korrektur passt", () => {
  assert.deepEqual(K.pruefeKonfiguration(K.AUSGABEN.b1, P.labor), ["praefix", "gateway-ausserhalb"]);
  assert.deepEqual(K.pruefeKonfiguration(K.AUSGABEN.b2, P.labor), []);
});

test("Schon vergebene, nicht zugewiesene und Randadressen werden abgelehnt", () => {
  const basis = { link: true, quelle: "statisch", praefix: 27, gateway: "192.168.20.33", dns: "192.168.20.34" };
  assert.ok(K.pruefeKonfiguration({ ...basis, adresse: "192.168.20.34" }, P.labor).includes("adresse-vergeben"));
  assert.ok(K.pruefeKonfiguration({ ...basis, adresse: "192.168.20.50" }, P.labor).includes("adresse-nicht-zugewiesen"));
  assert.ok(K.pruefeKonfiguration({ ...basis, adresse: "192.168.20.32" }, P.labor).includes("adresse-netz"));
  assert.ok(K.pruefeKonfiguration({ ...basis, adresse: "192.168.20.63" }, P.labor).includes("adresse-broadcast"));
  assert.ok(K.pruefeKonfiguration({ ...basis, adresse: "192.168.20.45", gateway: "192.168.20.40" }, P.labor).includes("gateway-falsch"));
  assert.ok(K.pruefeKonfiguration({ ...basis, adresse: "192.168.20.45", dns: "192.168.20.35" }, P.labor).includes("dns"));
});

test("Vergabeart gehört zur Konfiguration: statisch im DHCP-Segment und DHCP im statischen Segment abgelehnt", () => {
  assert.deepEqual(K.pruefeKonfiguration({ ...K.AUSGABEN.a2, quelle: "statisch" }, P.buero), ["vergabe"]);
  assert.deepEqual(K.pruefeKonfiguration({ ...K.AUSGABEN.b2, quelle: "dhcp" }, P.labor), ["vergabe"]);
});

test("DHCP-Variante: ohne Antwort Link-Local als Indiz, mit Lease nach Plan", () => {
  assert.equal(K.linkLocal(K.AUSGABEN.a1.adresse), true);
  assert.deepEqual(K.pruefeKonfiguration(K.AUSGABEN.a1, P.buero), ["dhcp-ohne-antwort"]);
  assert.deepEqual(K.pruefeKonfiguration(K.AUSGABEN.a2, P.buero), []);
  assert.deepEqual(K.pruefeKonfiguration(K.AUSGABEN.c1, P.mobil), []);
  /* Gateway-Adresse als Client ist vergeben. */
  assert.ok(K.pruefeKonfiguration({ ...K.AUSGABEN.a2, adresse: "10.40.8.1" }, P.buero).includes("adresse-vergeben"));
});

test("Falsches /24 hält das Wiki für lokal, richtiges /27 nutzt ARP für den Router bei unveränderter Ziel-IP", () => {
  const falsch = K.naechsterEmpfaenger(K.AUSGABEN.b1, "192.168.20.80");
  assert.equal(falsch.lokal, true);
  assert.equal(falsch.arpFuer, "192.168.20.80");
  const richtig = K.naechsterEmpfaenger(K.AUSGABEN.b2, "192.168.20.80");
  assert.equal(richtig.lokal, false);
  assert.equal(richtig.arpFuer, "192.168.20.33");
  assert.equal(richtig.zielIp, "192.168.20.80");
});

test("Dienstnachweis nur mit richtigem Inhalt auf dem gemeldeten Pfad", () => {
  assert.deepEqual(K.dienstNachweis(K.AUSGABEN.aDienst, K.SOLL.ticket), { erbracht: true, fehlend: [] });
  assert.deepEqual(K.dienstNachweis(K.AUSGABEN.bDienst, K.SOLL.wiki), { erbracht: true, fehlend: [] });
  assert.deepEqual(K.dienstNachweis(K.AUSGABEN.cDienst, K.SOLL.ticket), { erbracht: false, fehlend: ["inhalt"] });
  const startseite = { ...K.AUSGABEN.bDienst, pfad: "/", inhalt: "Wiki Startseite" };
  assert.deepEqual(K.dienstNachweis(startseite, K.SOLL.wiki).fehlend, ["pfad", "inhalt"]);
});

test("Anzeige trennt Adresse und Maske", () => {
  const zeilen = K.konfigZeilen(K.AUSGABEN.b1);
  assert.ok(zeilen.includes("IPv4: 192.168.20.45"));
  assert.ok(zeilen.includes("Maske: 255.255.255.0 (/24)"));
  assert.equal(zeilen.some((z) => /\d+\.\d+\.\d+\.\d+\/\d+\.\d+/.test(z)), false);
});

test("MP-3: eigene Konfiguration wird geprüft, falsche Vergabeart, /24, .65, belegte .34 und falscher DNS abgewiesen", () => {
  const pk = (werte) => K.pruefeKorrektur("statisch", "korrektur", { ...RICHTIG_MP3, ...werte });
  assert.deepEqual(pk({ quelle: "dhcp" }).befunde, ["vergabe"]);
  assert.deepEqual(pk({ praefix: "24" }).befunde, ["praefix"]);
  assert.deepEqual(pk({ gateway: "192.168.20.65" }).befunde, ["gateway-ausserhalb"]);
  assert.deepEqual(pk({ adresse: "192.168.20.34" }).befunde, ["adresse-vergeben"]);
  assert.deepEqual(pk({ adresse: "192.168.20.63" }).befunde, ["adresse-broadcast"]);
  assert.deepEqual(pk({ gateway: "192.168.20.40" }).befunde, ["gateway-falsch"]);
  assert.deepEqual(pk({ dns: "192.168.20.33" }).befunde, ["dns"]);
  assert.deepEqual(pk({ dns: "10.40.8.2" }).befunde, ["dns"]);
  /* Die Ausgangslage der Vertretung (b1) als eigene Wahl wird ebenfalls abgewiesen. */
  assert.deepEqual(pk({ praefix: "24", gateway: "192.168.20.65" }).befunde, ["praefix", "gateway-ausserhalb"]);
  for (const r of [pk({ quelle: "dhcp" }), pk({ dns: "10.40.8.2" })]) {
    assert.equal(r.gueltig, false);
    assert.equal(r.konfig, null);
  }
  /* Unvollständig oder nicht angebotener Wert (kein Freitext). */
  assert.equal(K.pruefeKorrektur("statisch", "korrektur", { ...RICHTIG_MP3, dns: undefined }).gueltig, false);
  assert.equal(K.pruefeKorrektur("statisch", "korrektur", { ...RICHTIG_MP3, adresse: "192.168.20.46" }).gueltig, false);
  const ok = K.pruefeKorrektur("statisch", "korrektur", RICHTIG_MP3);
  assert.equal(ok.gueltig, true);
  assert.deepEqual(ok.konfig, { ...K.AUSGABEN.b2 });
});

test("Route und Dienst erst nach gültiger Korrektur; Route entscheidet naechsterEmpfaenger aus der eigenen Konfiguration", () => {
  for (const schritt of ["nachtest-route", "nachweis", "uebergabe"]) {
    assert.equal(K.bewerte("statisch", schritt, "router").gesperrt, true, schritt);
    assert.equal(K.bewerte("statisch", schritt, "ja", { konfig: K.AUSGABEN.b1 }).gesperrt, true, schritt);
    assert.equal(K.bewerte("statisch", schritt, "voll", { konfig: { ...K.AUSGABEN.b2, quelle: "dhcp" } }).gesperrt, true, schritt);
  }
  const konfig = K.pruefeKorrektur("statisch", "korrektur", RICHTIG_MP3).konfig;
  assert.equal(K.bewerte("statisch", "nachtest-route", "router", { konfig }).richtig, true);
  assert.equal(K.bewerte("statisch", "nachtest-route", "arp80", { konfig }).richtig, false);
  assert.equal(K.bewerte("statisch", "nachtest-route", "zielip", { konfig }).richtig, false);
  /* Vorhersage mit der fehlerhaften Ausgabe wird ebenfalls über den Helfer entschieden. */
  assert.equal(K.bewerte("statisch", "arp-falsch", "direkt").richtig, true);
  assert.equal(K.bewerte("statisch", "arp-falsch", "gateway").richtig, false);
  /* Befundvergleich über pruefeKonfiguration. */
  assert.equal(K.bewerte("statisch", "befund", "beides").richtig, true);
  assert.equal(K.bewerte("statisch", "befund", "nurgw").richtig, false);
  /* Der Konfigurationsschritt ist nicht über eine Options-ID abzukürzen. */
  assert.equal(K.bewerte("statisch", "korrektur", "statisch").richtig, false);
});

test("Jeder Auswahlschritt hat genau eine richtige Antwort, Erklärungen ohne Urteil, Wiederholung möglich", () => {
  const kontext = { konfig: K.pruefeKorrektur("statisch", "korrektur", RICHTIG_MP3).konfig };
  for (const fall of K.FAELLE) {
    for (const schritt of fall.schritte) {
      if (schritt.art === "konfig") continue;
      assert.equal(schritt.optionen.filter((o) => o.richtig).length, 1, fall.id + "/" + schritt.id);
      for (const o of schritt.optionen) {
        assert.doesNotMatch(o.erklaerung, /^(Richtig|Nicht richtig)\./, fall.id + "/" + schritt.id + "/" + o.id);
        const r = K.bewerte(fall.id, schritt.id, o.id, kontext);
        assert.equal(r.richtig, o.richtig, fall.id + "/" + schritt.id + "/" + o.id);
        assert.equal((r.text.match(/Richtig\.|Nicht richtig\./g) || []).length, 1);
      }
      assert.equal(K.bewerte(fall.id, schritt.id, null, kontext).richtig, false);
    }
  }
});

test("Richtige Optionen sind verteilt, nicht immer an erster Stelle", () => {
  const positionen = [0, 0, 0];
  for (const fall of K.FAELLE) {
    for (const schritt of fall.schritte) {
      if (schritt.art === "konfig") {
        /* Auch im Konfigurationsschritt ist kein Feld mit dem ersten Wert richtig. */
        for (const feld of schritt.felder) assert.notEqual(feld.optionen[0].wert, RICHTIG_MP3[feld.id], feld.id);
        continue;
      }
      positionen[schritt.optionen.findIndex((o) => o.richtig)] += 1;
    }
    assert.equal(fall.schritte[0].art === "konfig" || !fall.schritte[0].optionen[0].richtig, true, fall.id + ": erste Option des ersten Schritts");
  }
  for (const n of positionen) assert.ok(n >= 5, "Verteilung " + positionen.join("/"));
});

test("Mindestens ein vollständiger Erfolg und ein Fall mit dokumentierter Eskalation", () => {
  assert.ok(K.FAELLE.some((f) => f.ergebnis === "abgeschlossen"));
  const esk = K.FAELLE.find((f) => f.ergebnis === "eskaliert");
  assert.ok(esk);
  const ueb = esk.schritte.find((s) => s.id === "uebergabe").optionen.find((o) => o.richtig);
  for (const teil of ["Soll:", "Ausgangslage:", "Maßnahme:", "Nachweis:", "Offen:"]) assert.ok(ueb.text.includes(teil), teil);
});

test("Prüfvektor-Fall bleibt vom Wiki-Bestandsfall getrennt, gibt Rückroute vor und verrät die Korrektur nicht im Text", () => {
  const fall = K.findeFall("statisch");
  assert.ok(fall.plan.some((z) => z.includes("Rückroute")));
  assert.equal(JSON.stringify(fall).includes("lernnetz"), false);
  assert.equal(JSON.stringify(fall.schritte.map((s) => s.frage)).includes("ist korrigiert"), false);
  assert.equal(fall.plan.some((z) => z.includes("255.255.255.224")), false);
});

test("Kern und Oberfläche ohne Netz, Speicherung oder Freitext; Seite ohne Inline-Skript", () => {
  for (const datei of ["lf3-anbindung-auftrag-kern.js", "lf3-anbindung-auftrag.js"]) {
    const code = fs.readFileSync(path.join(WEB, "js", datei), "utf8");
    assert.doesNotMatch(code, /fetch\(|XMLHttpRequest|WebSocket|localStorage|sessionStorage|textarea|innerHTML|eval\(/, datei);
    assert.doesNotMatch(code, /type\s*=\s*"text"|input\.type = "text"/, datei);
  }
  const html = fs.readFileSync(path.join(WEB, "module", "lf3-verbindung-eingrenzen.html"), "utf8");
  assert.match(html, /<script src="\.\.\/js\/lf3-anbindung-auftrag-kern\.js"><\/script>/);
  assert.match(html, /<script src="\.\.\/js\/lf3-anbindung-auftrag\.js"><\/script>/);
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    assert.match(m[1], /\bsrc\s*=/i);
    assert.equal(m[2].trim(), "");
  }
  assert.equal(/<[a-z][^>]*\son[a-z]+\s*=/i.test(html), false);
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
  const wahl = new Knoten("div"); const host = new Knoten("div");
  const document = {
    createElement: (t) => new Knoten(t),
    createTextNode: (t) => new Knoten(null, t),
    getElementById: (id) => (id === "auftrag-wahl" ? wahl : id === "auftrag-fall" ? host : null)
  };
  const ctx = { document, console };
  ctx.window = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const datei of ["lf3-anbindung-auftrag-kern.js", "lf3-anbindung-auftrag.js"]) {
    vm.runInContext(fs.readFileSync(path.join(WEB, "js", datei), "utf8"), ctx);
  }
  const knoepfe = (wurzel) => wurzel.alle().filter((n) => n.tagName === "BUTTON");
  const ui = {
    host,
    start(fallId) { knoepfe(wahl)[K.FAELLE.findIndex((f) => f.id === fallId)].click(); },
    radios() { return host.alle().filter((n) => n.tagName === "INPUT"); },
    gruppen() {
      const g = new Map();
      for (const r of ui.radios()) { if (!g.has(r.name)) g.set(r.name, []); g.get(r.name).push(r); }
      return g;
    },
    waehle(feldEndung, wert) {
      const [name, inputs] = [...ui.gruppen()].find(([n]) => n.endsWith(feldEndung));
      assert.ok(name, "Gruppe " + feldEndung);
      let treffer = false;
      for (const i of inputs) { i.checked = i.value === String(wert); treffer = treffer || i.checked; }
      assert.ok(treffer, feldEndung + "=" + wert + " nicht angeboten");
    },
    ersteJeGruppe() { for (const inputs of ui.gruppen().values()) inputs.forEach((i, n) => { i.checked = n === 0; }); },
    leeren() { for (const r of ui.radios()) r.checked = false; },
    pruefen() { knoepfe(host).find((b) => /prüfen$/.test(b.textContent)).click(); },
    rueck() { const p = host.alle().filter((n) => n.attrs["aria-live"] === "polite"); return p.length ? p[p.length - 1].textContent : ""; },
    legende() { const l = host.alle().filter((n) => n.tagName === "LEGEND"); return l.length ? l[0].textContent : ""; },
    fertig() { return knoepfe(host).some((b) => b.textContent === "Fall neu starten"); },
    neuStarten() { knoepfe(host).find((b) => b.textContent === "Fall neu starten").click(); }
  };
  return ui;
}

test("Oberfläche: Wer stets die erste sichtbare Option prüft, schließt keinen Fall ab", () => {
  for (const fall of K.FAELLE) {
    const ui = oberflaeche();
    ui.start(fall.id);
    for (let i = 0; i < 40 && !ui.fertig(); i++) { ui.ersteJeGruppe(); ui.pruefen(); }
    assert.equal(ui.fertig(), false, fall.id);
    assert.match(ui.rueck(), /^Nicht richtig\./, fall.id);
  }
});

test("Oberfläche MP-3: falsche Wahl, Wiederholung, eigene Korrektur, echter Nachtest, Abschluss und Neustart", () => {
  const ui = oberflaeche();
  const fall = K.findeFall("statisch");
  ui.start("statisch");
  const richtigId = (id) => fall.schritte.find((s) => s.id === id).optionen.find((o) => o.richtig).id;

  for (const id of ["grenzen", "adresse", "befund"]) { ui.waehle("-" + id, richtigId(id)); ui.pruefen(); }
  /* Vorhersage mit falscher Konfiguration: erst falsch, dann wiederholt. */
  assert.match(ui.legende(), /^4\. /);
  ui.waehle("-arp-falsch", "gateway"); ui.pruefen();
  assert.match(ui.rueck(), /^Nicht richtig\./);
  assert.match(ui.legende(), /^4\. /);
  ui.waehle("-arp-falsch", "direkt"); ui.pruefen();

  /* Konfigurationsschritt: jede Fehlwahl wird abgewiesen, die Seite bleibt beim Schritt. */
  assert.match(ui.legende(), /^5\. Stelle die Konfiguration/);
  const setze = (werte) => { for (const [k, v] of Object.entries({ ...RICHTIG_MP3, ...werte })) ui.waehle("-korrektur-" + k, v); };
  const faelle = [
    [{ quelle: "dhcp" }, /Vergabeart/],
    [{ praefix: "24" }, /Präfix/],
    [{ gateway: "192.168.20.65" }, /Gateway: Es liegt außerhalb/],
    [{ adresse: "192.168.20.34" }, /bereits vergeben/],
    [{ dns: "192.168.20.33" }, /DNS-Server/],
    [{ dns: "10.40.8.2" }, /DNS-Server/]
  ];
  for (const [werte, muster] of faelle) {
    setze(werte); ui.pruefen();
    assert.match(ui.rueck(), /^Nicht richtig\./, JSON.stringify(werte));
    assert.match(ui.rueck(), muster, JSON.stringify(werte));
    assert.match(ui.legende(), /^5\. /, JSON.stringify(werte));
  }
  ui.leeren(); ui.pruefen();
  assert.match(ui.rueck(), /Wähle für jedes Feld/);
  assert.match(ui.legende(), /^5\. /);

  /* Gültige eigene Korrektur: Nachtest zeigt genau diese Werte. */
  setze({}); ui.pruefen();
  assert.match(ui.legende(), /^6\. Nachtest mit deiner gültigen Konfiguration/);
  const text = ui.host.textContent;
  assert.ok(text.includes("Deine gültige Konfiguration im Nachtest"));
  assert.ok(text.includes("Maske: 255.255.255.224 (/27)"));
  assert.ok(text.includes("Gateway: 192.168.20.33"));
  assert.ok(text.includes("Herkunft: statisch eingetragen"));

  ui.waehle("-nachtest-route", "arp80"); ui.pruefen();
  assert.match(ui.rueck(), /^Nicht richtig\./);
  assert.match(ui.legende(), /^6\. /);
  ui.waehle("-nachtest-route", "router"); ui.pruefen();
  ui.waehle("-nachweis", "ping"); ui.pruefen();
  assert.match(ui.rueck(), /^Nicht richtig\./);
  ui.waehle("-nachweis", "ja"); ui.pruefen();
  ui.waehle("-uebergabe", "voll"); ui.pruefen();
  assert.equal(ui.fertig(), true);
  assert.ok(ui.host.textContent.includes("Auftrag abgeschlossen"));

  /* Neustart beginnt ohne übernommene Konfiguration. */
  ui.neuStarten();
  assert.match(ui.legende(), /^1\. /);
  assert.equal(ui.fertig(), false);
  assert.equal(ui.host.textContent.includes("Deine gültige Konfiguration"), false);
});

test("Oberfläche: Fall 1 und Fall 3 enden abgeschlossen bzw. eskaliert erst mit richtiger Wahl", () => {
  for (const [id, ende] of [["dhcp", "Auftrag abgeschlossen"], ["eskalation", "Auftrag sachlich eskaliert"]]) {
    const ui = oberflaeche();
    const fall = K.findeFall(id);
    ui.start(id);
    for (const s of fall.schritte) {
      const falsch = s.optionen.find((o) => !o.richtig).id;
      ui.waehle("-" + s.id, falsch); ui.pruefen();
      assert.match(ui.rueck(), /^Nicht richtig\./, id + "/" + s.id);
      ui.waehle("-" + s.id, s.optionen.find((o) => o.richtig).id); ui.pruefen();
    }
    assert.equal(ui.fertig(), true, id);
    assert.ok(ui.host.textContent.includes(ende), id);
  }
});
