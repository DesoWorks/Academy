"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync, spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");
const MODULE_DIR = path.join(ROOT, "modules", "fachinformatiker-systemintegration");
const NEW_ID = "desoworks.fachinformatiker-systemintegration";

const spec = require("../src/modules/spec");
const learn = require("../src/renderer/learn/machine.js");
const daten = require(path.join(MODULE_DIR, "web", "js", "daten.js"));
const bewertung = require(path.join(MODULE_DIR, "web", "js", "bewertung.js"));
const speicherModul = require(path.join(MODULE_DIR, "web", "js", "speicher.js"));

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function sha256(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

function fakeStorage(start) {
  const map = new Map(Object.entries(start || {}));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
    keys: () => [...map.keys()]
  };
}

function frageSpec(frage) {
  return (task) => ({ verdict: bewertung.urteilFuerMaschine(bewertung.bewerteFrage(frage, task.value)) });
}

/* ---------- Manifest, Paket, Katalog ---------- */

test("Manifest validiert gegen src/modules/spec.js und trägt die festgelegte Identität", () => {
  const manifest = readJson(path.join(MODULE_DIR, "academy-module.json"));
  assert.doesNotThrow(() => spec.validateManifest(manifest));
  assert.equal(manifest.id, NEW_ID);
  assert.equal(manifest.name, "Fachinformatiker – Fachrichtung Systemintegration");
  assert.equal(manifest.version, "0.1.1");
  assert.equal(manifest.publisher.id, "publisher.desoworks");
  assert.equal(manifest.trust, "private");
  assert.equal(manifest.runtime.kind, "hosted-web");
  assert.equal(manifest.runtime.themeContract, 1);
  assert.deepEqual([...manifest.permissions].sort(), ["content.read", "progress.write"]);
  assert.notEqual(manifest.id, "desoworks.it-systemintegration");
  assert.ok(spec.satisfies("0.3.1", manifest.core), "Core 0.3.1 muss passen");
});

test("Deklarierte Dateien haben erlaubte Endungen und sizeBytes ist ihre Summe", () => {
  const manifest = readJson(path.join(MODULE_DIR, "academy-module.json"));
  let summe = 0;
  for (const rel of manifest.files) {
    assert.doesNotThrow(() => spec.assertRelativeFile(rel));
    summe += fs.statSync(path.join(MODULE_DIR, rel)).size;
  }
  assert.equal(manifest.sizeBytes, summe);
});

test("Nutzlastindex stimmt mit allen Dateien unter web/ überein und kennt keine Werkstatt", () => {
  const index = readJson(path.join(MODULE_DIR, "content", "payload-index.json"));
  assert.equal(index.format, "desoworks.academy.payload-index");
  assert.equal(index.formatVersion, 1);
  assert.ok(index.files.length > 0);
  const gelistet = new Set();
  for (const eintrag of index.files) {
    assert.doesNotThrow(() => spec.assertPayloadPath(eintrag.path));
    const bytes = fs.readFileSync(path.join(MODULE_DIR, eintrag.path));
    assert.equal(bytes.length, eintrag.size, eintrag.path);
    assert.equal(sha256(bytes), eintrag.sha256, eintrag.path);
    assert.ok(!bytes.includes(0x0d), "reines LF erwartet: " + eintrag.path);
    assert.ok(!/werkstatt|referenzwerkstatt/i.test(eintrag.path), eintrag.path);
    gelistet.add(eintrag.path);
  }
  const tatsaechlich = [];
  (function lauf(dir, base) {
    for (const name of fs.readdirSync(dir)) {
      const voll = path.join(dir, name);
      if (fs.statSync(voll).isDirectory()) lauf(voll, base + name + "/");
      else tatsaechlich.push(base + name);
    }
  })(path.join(MODULE_DIR, "web"), "web/");
  assert.deepEqual([...gelistet].sort(), tatsaechlich.sort());
  assert.ok(index.files.length <= spec.PAYLOAD_LIMITS.maxFiles);
});

test("Der Index-Generator meldet keine Abweichung (--check)", () => {
  const lauf = spawnSync(process.execPath, [path.join(ROOT, "scripts", "build-lf01-payload-index.js"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert.equal(lauf.status, 0, lauf.stdout + lauf.stderr);
});

test("Katalog führt das neue Modul zusätzlich, die vorhandenen Einträge bleiben", () => {
  const katalog = readJson(path.join(ROOT, "catalog", "official.json"));
  const ids = katalog.modules.map((m) => m.id);
  assert.ok(ids.includes("desoworks.it-systemintegration"));
  assert.ok(ids.includes("example.local.wissen-weitergeben"));
  const neu = katalog.modules.find((m) => m.id === NEW_ID);
  assert.ok(neu);
  assert.equal(neu.localPackage, "modules/fachinformatiker-systemintegration");
  assert.equal(neu.trust, "private");
  assert.equal(new Set(ids).size, ids.length);
  const alt = katalog.modules.find((m) => m.id === "desoworks.it-systemintegration");
  assert.equal(alt.localPackage, "modules/it-systemintegration");
});

test("Altmodul und Beispielmodul bleiben unberührt; Final Polish darf nur die gelisteten Hostdateien anfassen", () => {
  const status = execFileSync("git", ["status", "--porcelain", "--", "modules/it-systemintegration", "modules/wissen-weitergeben", "internal", "src", "package.json"], { cwd: ROOT, encoding: "utf8" });
  const erlaubt = new Set([
    "M internal/referenzwerkstatt/hilfslehrer.css",
    "M internal/referenzwerkstatt/hilfslehrer.html",
    "M src/renderer/design-tokens.css",
    "M src/renderer/module.js",
    "M src/window.js",
    "M src/protocol.js",
    "M src/renderer/learn/learn.css",
    "M src/renderer/learn/render.js",
    "?? src/renderer/learn/order.js",
    "?? src/renderer/learn/round.js"
  ]);
  const uebrig = status.split(/\r?\n/).map((z) => z.trim()).filter(Boolean).filter((z) => !erlaubt.has(z));
  assert.deepEqual(uebrig, [], "unerwartete Änderungen:\n" + status);
  const altManifest = readJson(path.join(ROOT, "modules", "it-systemintegration", "academy-module.json"));
  assert.equal(altManifest.id, "desoworks.it-systemintegration");
  assert.equal(altManifest.version, "1.0.5");
});

/* ---------- Seite und Styles ---------- */

test("Seite lädt nur Host-Komponenten und eigene Dateien, keine externen Ziele", () => {
  const html = fs.readFileSync(path.join(MODULE_DIR, "web", "index.html"), "utf8");
  assert.ok(!/https?:\/\//.test(html));
  const skripte = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(skripte.includes("/__academy/learn/machine.js"));
  assert.ok(skripte.includes("/__academy/learn/render.js"));
  for (const s of skripte) {
    if (s.startsWith("/__academy/")) continue;
    assert.ok(fs.existsSync(path.join(MODULE_DIR, "web", s)), s);
  }
  assert.ok(!/<style|style="/.test(html), "keine Inline-Styles (CSP)");
});

test("Eigene Styles nutzen nur vorhandene Theme-Variablen und keine neue Palette", () => {
  const css = fs.readFileSync(path.join(MODULE_DIR, "web", "css", "lf01.css"), "utf8");
  const tokens = fs.readFileSync(path.join(ROOT, "src", "renderer", "design-tokens.css"), "utf8");
  const benutzt = [...new Set([...css.matchAll(/var\((--[a-z0-9-]+)/g)].map((m) => m[1]))];
  assert.ok(benutzt.length > 0);
  for (const name of benutzt) assert.ok(tokens.includes(name + ":"), "Token fehlt im Host: " + name);
  /* Hexwerte stehen nur als Fallback hinter einer Variablen. */
  const ohneFallback = css.replace(/var\(--[a-z0-9-]+,\s*#[0-9a-fA-F]{3,8}\)/g, "");
  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(ohneFallback), "Farbwert ohne Theme-Variable");
  assert.ok(!/@import|url\(/.test(css));
});

/* ---------- Inhalt ---------- */

test("Inhaltsdaten: sechs Etappen, eindeutige IDs, alle Auszüge lösen auf", () => {
  assert.equal(daten.MODUL_ID, NEW_ID);
  assert.deepEqual(daten.ETAPPEN.map((e) => e.titel), [
    "Betrieb und Ausbildung",
    "Kunden, Markt und Ziele",
    "Leistung und Verantwortung",
    "Entwicklung",
    "Unternehmen vorstellen",
    "Prüfen und verbessern"
  ]);
  const dokIds = daten.DOKUMENTE.map((d) => d.id);
  assert.equal(new Set(dokIds).size, dokIds.length);
  const frageIds = daten.FRAGEN.map((f) => f.id);
  assert.equal(new Set(frageIds).size, frageIds.length);
  const feldIds = daten.PRODUKTE.flatMap((p) => p.felder.map((f) => f.id));
  assert.equal(new Set(feldIds).size, feldIds.length);
  const kriterien = new Set(daten.KRITERIEN.map((k) => k.id));
  const loese = (ref) => {
    const [dokId, zeilen] = ref.split(":");
    const d = daten.DOKUMENTE.find((x) => x.id === dokId);
    assert.ok(d, "Dokument fehlt: " + ref);
    if (zeilen) for (const z of zeilen.split(",")) assert.ok(d.zeilen.some((x) => x[0] === z), "Zeile fehlt: " + ref);
  };
  for (const f of daten.FRAGEN) {
    assert.ok(f.auszug && f.auszug.length > 0, "Frage ohne Auszug: " + f.id);
    f.auszug.forEach(loese);
    assert.equal(f.hilfe.length, 3, "drei Hilfestufen: " + f.id);
    assert.ok(daten.ETAPPEN.some((e) => e.id === f.etappe));
  }
  for (const p of daten.PRODUKTE) {
    for (const feld of p.felder) {
      assert.ok(feld.quellen.length > 0, "Feld ohne Fundstelle: " + feld.id);
      feld.quellen.forEach(loese);
      assert.equal(feld.hilfe.length, 3, "drei Hilfestufen: " + feld.id);
      assert.ok(kriterien.has(feld.kriterium), feld.kriterium);
    }
  }
  for (const e of daten.ETAPPEN) {
    assert.ok(e.wissen.length > 0 && e.begriffe.length > 0);
    e.dokumente.forEach(loese);
  }
});

test("Fragen sind eindeutig lösbar: Lösung liegt in den Optionen", () => {
  for (const f of daten.FRAGEN) {
    if (f.typ === "single") {
      assert.ok(f.optionen.some((o) => o[0] === f.richtig), f.id);
    } else if (f.typ === "multi") {
      for (const r of f.richtig) assert.ok(f.optionen.some((o) => o[0] === r), f.id);
      assert.ok(f.richtig.length >= 1 && f.richtig.length < f.optionen.length, f.id);
    } else if (f.typ === "match") {
      assert.deepEqual(Object.keys(f.richtig).sort(), f.zeilen.map((z) => z[0]).sort(), f.id);
      for (const v of Object.values(f.richtig)) assert.ok(f.wahl.some((w) => w[0] === v), f.id);
    } else {
      assert.fail("Unbekannter Typ: " + f.id);
    }
  }
});

test("Hilfe in Stufen: Denkhinweis verrät die Lösung nicht", () => {
  for (const f of daten.FRAGEN) {
    assert.notEqual(f.hilfe[0], f.hilfe[2], f.id);
    assert.ok(f.hilfe[0].length < f.hilfe[2].length + 200, f.id);
    if (f.typ === "single") {
      const richtigText = f.optionen.find((o) => o[0] === f.richtig)[1];
      assert.ok(!f.hilfe[0].includes(richtigText), "Denkhinweis nennt die Lösung: " + f.id);
    }
  }
  for (const p of daten.PRODUKTE) {
    for (const feld of p.felder) {
      assert.ok(!/^Beispiel:/.test(feld.hilfe[0]) && !/^Beispiel:/.test(feld.hilfe[1]), feld.id);
      assert.ok(/^Beispiel:/.test(feld.hilfe[2]), "Stufe 3 ist die Musterlösung: " + feld.id);
    }
  }
});

test("Regelmuster sind kleingeschrieben, ae/oe/ue/ss-normalisiert und kompilieren", () => {
  for (const p of daten.PRODUKTE) {
    for (const feld of p.felder) {
      const alle = feld.elemente.flatMap((e) => e.muster).concat(feld.behauptung ? feld.behauptung.muster : []);
      for (const muster of alle) {
        assert.doesNotThrow(() => new RegExp(muster), muster);
        assert.ok(!/[A-ZÄÖÜß]|[äöü]/.test(muster.replace(/\\[a-zA-Z]/g, "")), "Muster nicht normalisiert: " + muster);
      }
      assert.ok(feld.min >= 1 && feld.min <= feld.elemente.length, feld.id);
    }
  }
});

test("Keine Gendersprache in den Inhalten", () => {
  const quelle = fs.readFileSync(path.join(MODULE_DIR, "web", "js", "daten.js"), "utf8");
  assert.ok(!/[A-Za-zäöüß]\*in|[A-Za-zäöüß]:in\b|[a-zäöü]Innen|\/-?innen|_in\b|\(in\)/.test(quelle));
});

/* ---------- Bewertung: Wissensfragen ---------- */

test("Einfachauswahl: richtig, falsch mit gezieltem Feedback, leer ist offen", () => {
  const frage = daten.FRAGEN.find((f) => f.id === "q-e1-unternehmen");
  assert.equal(bewertung.bewerteFrage(frage, "a").verdict, "richtig");
  const falsch = bewertung.bewerteFrage(frage, "b");
  assert.equal(falsch.verdict, "falsch");
  assert.ok(falsch.rueckmeldung.length > 20);
  assert.equal(bewertung.bewerteFrage(frage, "").verdict, "offen");
  assert.equal(bewertung.bewerteFrage(frage, undefined).verdict, "offen");
});

test("Mehrfachauswahl: richtig, teilweise, falsch, offen", () => {
  const frage = daten.FRAGEN.find((f) => f.typ === "multi");
  const richtig = frage.richtig.slice();
  assert.equal(bewertung.bewerteFrage(frage, richtig).verdict, "richtig");
  assert.equal(bewertung.bewerteFrage(frage, [richtig[0]]).verdict, "teilweise");
  const falsche = frage.optionen.map((o) => o[0]).filter((id) => !richtig.includes(id));
  assert.equal(bewertung.bewerteFrage(frage, falsche).verdict, "falsch");
  assert.equal(bewertung.bewerteFrage(frage, []).verdict, "offen");
});

test("Zuordnung: richtig, teilweise, falsch, offen", () => {
  const frage = daten.FRAGEN.find((f) => f.id === "q-e2-ziele");
  assert.equal(bewertung.bewerteFrage(frage, frage.richtig).verdict, "richtig");
  assert.equal(bewertung.bewerteFrage(frage, { s1: "oeko", s2: "oekon", s3: "sozial" }).verdict, "teilweise");
  assert.equal(bewertung.bewerteFrage(frage, { s1: "sozial", s2: "oekon", s3: "oeko" }).verdict, "falsch");
  assert.equal(bewertung.bewerteFrage(frage, {}).verdict, "offen");
});

test("Jede Frage: Lösung wird als richtig bewertet", () => {
  for (const f of daten.FRAGEN) {
    const antwort = f.richtig;
    assert.equal(bewertung.bewerteFrage(f, antwort).verdict, "richtig", f.id);
  }
});

/* ---------- Bewertung: Handlungsprodukte ---------- */

function feldDaten(id) {
  for (const p of daten.PRODUKTE) for (const f of p.felder) if (f.id === id) return f;
  throw new Error("Feld fehlt: " + id);
}

test("Musterlösungen aller Felder werden als belegt bewertet (Bewertung und Daten sind konsistent)", () => {
  for (const p of daten.PRODUKTE) {
    for (const feld of p.felder) {
      const muster = feld.hilfe[2].replace(/^Beispiel:\s*/, "").replace(/\s*Fundstelle:.*$/, "");
      const e = bewertung.bewerteFeld(feld, muster, { arbeitsform: "team" });
      assert.equal(e.status, "belegt", feld.id + ": " + e.hinweis);
    }
  }
});

test("Leere Antwort ist offen, nicht falsch", () => {
  const feld = feldDaten("p1-profil");
  for (const leer of ["", "   ", undefined, null]) {
    const e = bewertung.bewerteFeld(feld, leer, {});
    assert.equal(e.status, "offen");
    assert.equal(e.verdict, null);
  }
});

test("«Test erfolgreich» ohne Nachweis gilt nicht als belegt; «Ergebnis offen» ist erlaubt", () => {
  const feld = feldDaten("p6-bericht");
  const behauptet = bewertung.bewerteFeld(feld, "Der Arbeitsplatz ist fertig. Der Test war erfolgreich, alles funktioniert und wurde geprueft. Test erfolgreich.", {});
  assert.notEqual(behauptet.status, "belegt");
  assert.equal(behauptet.status, "nicht");
  assert.ok(/behauptet|belegt/i.test(behauptet.hinweis));
  const ehrlich = bewertung.bewerteFeld(feld, "Anmeldung und Netzwerkzugriff sind bestanden. Der Druckertest ist offen: Ergebnis offen; wir pruefen und dokumentieren ihn nach der Lieferung.", {});
  assert.equal(ehrlich.status, "belegt");
});

test("Ein einzelnes Schlüsselwort genügt nicht: teilweise belegt mit Fundstelle der Lücke", () => {
  const feld = feldDaten("p1-profil");
  const nur = bewertung.bewerteFeld(feld, "Nordlicht ist eine GmbH und das ist alles was ich dazu sagen kann.", {});
  assert.equal(nur.status, "teilweise");
  assert.ok(nur.elemente.some((x) => x.belegt) && nur.elemente.some((x) => !x.belegt));
  assert.deepEqual(nur.quellen, ["D1"]);
  const kurz = bewertung.bewerteFeld(feld, "gmbh", {});
  assert.notEqual(kurz.status, "belegt");
});

test("Ohne jeden Beleg: noch nicht belegt", () => {
  const e = bewertung.bewerteFeld(feldDaten("p1-profil"), "Das Wetter in Hamburg ist heute sehr wechselhaft und kuehl, wie so oft im Herbst.", {});
  assert.ok(["nicht", "teilweise"].includes(e.status));
  const e2 = bewertung.bewerteFeld(feldDaten("p1-klaerung"), "Ich weiss nicht so recht was ich machen soll bei diesem Thema heute.", {});
  assert.equal(e2.status, "nicht");
});

test("Alleinarbeit wird nicht als Teamarbeit verbucht", () => {
  const feld = feldDaten("p5-team");
  const text = "Ich habe den Prozess gezeichnet, mein Partner hat den Sprechtext geschrieben, wir haben beide praesentiert.";
  const allein = bewertung.bewerteFeld(feld, text, { arbeitsform: "allein" });
  assert.equal(allein.status, "offen");
  assert.equal(allein.nichtAnwendbar, true);
  const team = bewertung.bewerteFeld(feld, text, { arbeitsform: "team" });
  assert.equal(team.status, "belegt");
  const einzeln = bewertung.bewerteFeld(feld, "Ich habe alles ganz allein erstellt und praesentiert.", { arbeitsform: "team" });
  assert.notEqual(einzeln.status, "belegt");
  const produkt = daten.PRODUKTE.find((p) => p.id === "p5");
  const gesamt = bewertung.bewerteProdukt(produkt, { "p5-team": text }, { arbeitsform: "allein" });
  assert.equal(gesamt.felder.find((f) => f.id === "p5-team").ergebnis.nichtAnwendbar, true);
});

test("Produktgesamtbild: leer ist offen, vollständige Musterlösungen sind belegt", () => {
  for (const p of daten.PRODUKTE) {
    assert.equal(bewertung.bewerteProdukt(p, {}, {}).gesamt, "offen", p.id);
    const texte = {};
    for (const f of p.felder) texte[f.id] = f.hilfe[2].replace(/^Beispiel:\s*/, "").replace(/\s*Fundstelle:.*$/, "");
    assert.equal(bewertung.bewerteProdukt(p, texte, { arbeitsform: "team" }).gesamt, "belegt", p.id);
  }
});

test("Prozessbild: Reihenfolge der Fallmappe wird geprüft", () => {
  const feld = feldDaten("p5-prozess");
  if (!feld.reihenfolge) return;
  const richtig = bewertung.bewerteFeld(feld, feld.hilfe[2].replace(/^Beispiel:\s*/, "").replace(/\s*Fundstelle:.*$/, ""), {});
  assert.equal(richtig.status, "belegt");
  const ids = feld.reihenfolge.slice().reverse();
  const umgekehrt = ids.map((id) => feld.elemente.find((e) => e.id === id).muster[0].replace(/[\\()|.*?]/g, "")).join(" dann ");
  const e = bewertung.bewerteFeld(feld, umgekehrt + " und noch ein paar weitere Worte dazu", {});
  assert.notEqual(e.status, "belegt");
});

/* ---------- Zustände mit der Standard-Zustandsmaschine ---------- */

test("Alle Standardzustände werden erreicht und Feedback verschwindet bei Antwortwechsel", () => {
  const frage = daten.FRAGEN.find((f) => f.id === "q-e2-ziele");
  const regel = frageSpec(frage);
  let task = learn.createTask("match", frage.id);
  assert.equal(learn.stateOf(task), "unbeantwortet");

  const leer = learn.check(task, regel);
  assert.equal(leer.accepted, false);
  assert.equal(learn.stateOf(leer.task), "unbeantwortet");

  task = learn.setValue(task, { s1: "oeko", s2: "sozial", s3: "oekon" });
  assert.equal(learn.stateOf(task), "beantwortet");
  assert.equal(learn.statusLine(task).reveal, false);

  let geprueft = learn.check(task, regel).task;
  assert.equal(learn.stateOf(geprueft), "richtig");
  assert.equal(learn.statusLine(geprueft).reveal, true);

  const geaendert = learn.setValue(geprueft, { s1: "oeko", s2: "oekon", s3: "sozial" });
  assert.equal(learn.stateOf(geaendert), "geaendert");
  assert.equal(learn.statusLine(geaendert).reveal, false, "altes Urteil darf nicht sichtbar bleiben");

  assert.equal(learn.stateOf(learn.check(geaendert, regel).task), "teilweise");
  const falsch = learn.setValue(task, { s1: "sozial", s2: "oekon", s3: "oeko" });
  assert.equal(learn.stateOf(learn.check(falsch, regel).task), "falsch");

  assert.equal(learn.stateOf(learn.reset(geprueft)), "unbeantwortet");
});

/* ---------- Lernstand: Speichern, Wiederaufnahme, Reset ---------- */

test("Lernstand wird gespeichert und nach dem Neuladen wiederhergestellt", () => {
  const storage = fakeStorage();
  let speicher = speicherModul.erzeuge(storage, learn);
  let dok = speicher.lese();
  assert.equal(dok.lf01.position, "e1");

  const frage = daten.FRAGEN.find((f) => f.id === "q-e1-unternehmen");
  let task = learn.setValue(learn.createTask("single", frage.id), "a");
  task = learn.check(task, frageSpec(frage)).task;
  dok.tasks[frage.id] = task;
  dok.lf01.position = "e4";
  dok.lf01.arbeitsform = "team";
  dok.lf01.hilfe[frage.id] = 2;
  dok.lf01.texte["p1-profil"] = "Nordlicht ist eine GmbH.";
  dok.lf01.geprueft["p1-profil"] = "Nordlicht ist eine GmbH.";
  assert.equal(speicher.speichere(dok), true);

  /* Neuladen: neue Speicherinstanz, derselbe Storage. */
  speicher = speicherModul.erzeuge(storage, learn);
  dok = speicher.lese();
  assert.equal(learn.stateOf(dok.tasks[frage.id]), "richtig");
  assert.equal(dok.tasks[frage.id].value, "a");
  assert.equal(dok.lf01.position, "e4");
  assert.equal(dok.lf01.arbeitsform, "team");
  assert.equal(dok.lf01.hilfe[frage.id], 2);
  assert.equal(dok.lf01.texte["p1-profil"], "Nordlicht ist eine GmbH.");
  assert.equal(dok.lf01.geprueft["p1-profil"], "Nordlicht ist eine GmbH.");

  /* Nach dem Neuladen ändert eine neue Antwort den Zustand auf «geändert». */
  dok.tasks[frage.id] = learn.setValue(dok.tasks[frage.id], "b");
  assert.equal(learn.stateOf(dok.tasks[frage.id]), "geaendert");
});

test("Lernstand liegt unter eigenem Schlüssel, getrennt von der alten Modul-ID", () => {
  const speicher = speicherModul.erzeuge(fakeStorage(), learn);
  assert.ok(speicher.schluessel.includes(NEW_ID));
  assert.ok(!speicher.schluessel.includes("desoworks.it-systemintegration"));
  assert.equal(speicherModul.MODUL_ID, NEW_ID);
});

test("Reset setzt nur das neue Modul zurück, fremde Schlüssel bleiben", () => {
  const fremd = { "academy.desoworks.it-systemintegration.fortschritt": "{\"lf1\":true}", "andere.app": "x" };
  const storage = fakeStorage(fremd);
  const speicher = speicherModul.erzeuge(storage, learn);
  const dok = speicher.lese();
  dok.tasks.x = learn.setValue(learn.createTask("single", "x"), "a");
  dok.lf01.position = "e3";
  speicher.speichere(dok);
  assert.ok(storage.getItem(speicher.schluessel));

  assert.equal(speicher.setzeZurueck(), true);
  assert.equal(storage.getItem(speicher.schluessel), null);
  for (const [k, v] of Object.entries(fremd)) assert.equal(storage.getItem(k), v, "fremder Schlüssel verändert: " + k);

  const neu = speicher.lese();
  assert.equal(neu.lf01.position, "e1");
  assert.deepEqual(neu.tasks, {});
});

test("Beschädigter oder fremdschematischer Stand führt nicht zum Absturz", () => {
  const storage = fakeStorage({ [speicherModul.SCHLUESSEL]: "{kaputt" });
  const speicher = speicherModul.erzeuge(storage, learn);
  const dok = speicher.lese();
  assert.equal(dok.lf01.position, "e1");
  assert.deepEqual(dok.tasks, {});

  /* Ein neueres Schema wird nicht überschrieben. */
  const neuer = JSON.stringify({ schema: "academy.learn.v9", tasks: {}, closed: {} });
  const s2 = fakeStorage({ [speicherModul.SCHLUESSEL]: neuer });
  const sp2 = speicherModul.erzeuge(s2, learn);
  assert.equal(sp2.speichere(sp2.lese()), false);
  assert.equal(s2.getItem(speicherModul.SCHLUESSEL), neuer);
});

test("Speicher übersteht einen ausfallenden Storage", () => {
  const kaputt = {
    getItem() { throw new Error("gesperrt"); },
    setItem() { throw new Error("voll"); },
    removeItem() { throw new Error("gesperrt"); }
  };
  const speicher = speicherModul.erzeuge(kaputt, learn);
  const dok = speicher.lese();
  assert.equal(dok.lf01.position, "e1");
  assert.equal(speicher.speichere(dok), false);
  assert.equal(speicher.setzeZurueck(), false);
});
