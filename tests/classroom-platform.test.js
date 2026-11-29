"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

const WEB = path.join(__dirname, "..", "modules", "fachinformatiker-systemintegration", "web", "js");
const daten = require(path.join(WEB, "daten.js"));
const KAT = require(path.join(WEB, "katalog.js"));
const SP = require(path.join(WEB, "classroom-speicher.js"));

const M = daten.MODUL_ID;
const eid = (art, slug) => M + ":" + art + ":" + slug;

function fakeStorage(start) {
  const m = new Map(Object.entries(start || {}));
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    raw: m
  };
}
function neu(opts) {
  const storage = (opts && opts.storage) || fakeStorage();
  const backend = SP.localStorageBackend(storage, "classroom." + M + ".v1");
  const s = SP.erzeuge({ moduleId: M, backend, legacyStorage: (opts && opts.legacy) || null, daten, qualification: "test" });
  return { s, storage };
}
const versuch = (extra) => Object.assign({
  taskId: eid("task", "q-e1-unternehmen"), taskType: "single", contentVersion: "0.1.0",
  gradingRuleId: eid("rule", "lf01-frage"), gradingVersion: "lf01-1", verdict: "richtig", answer: "a"
}, extra || {});

test("Katalog ist gültig, IDs sind eindeutig und doppelte IDs werden erkannt", () => {
  const k = KAT.baue(daten);
  assert.deepEqual(KAT.pruefe(k, { moduleId: M, moduleVersion: "0.1.1" }), { ok: true, errors: [] });
  const kaputt = KAT.baue(daten);
  kaputt.years.push(Object.assign({}, kaputt.years[0]));
  const r = KAT.pruefe(kaputt);
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => e.startsWith("Doppelte ID")));
});

test("Nur e1 ist verfügbar, alles andere ist gesperrt und trägt den festen Grund", () => {
  const k = KAT.baue(daten);
  assert.equal(KAT.oeffenbar(k, eid("lesson", "e1")).ok, true);
  for (const n of ["e2", "e3", "e4", "e5", "e6"]) {
    const o = KAT.oeffenbar(k, eid("lesson", n));
    assert.equal(o.ok, false, n);
    assert.equal(o.reason, "Noch nicht in der Lernplattform");
  }
  assert.equal(KAT.oeffenbar(k, eid("field", "lf02")).ok, false);
  assert.equal(KAT.oeffenbar(k, eid("year", "2")).ok, false);
  assert.equal(KAT.oeffenbar(k, eid("assessment", "jahrestest-1")).ok, false);
  const tests = k.assessments;
  assert.ok(tests.length > 0);
  tests.forEach((a) => { assert.equal(a.availability, "unavailable"); assert.equal(a.items.length, 0); });
});

test("Zwei Prüfungen erzeugen zwei Versuche", async () => {
  const { s } = neu();
  await s.lade();
  await s.haengeVersuchAn(versuch());
  await s.haengeVersuchAn(versuch());
  assert.equal(s.dokument.attempts.length, 2);
  assert.notEqual(s.dokument.attempts[0].id, s.dokument.attempts[1].id);
});

test("Zurücksetzen löscht keine Versuche", async () => {
  const { s } = neu();
  await s.lade();
  await s.haengeVersuchAn(versuch());
  await s.setzeEntwurf("x", "text");
  await s.setzeFortschrittZurueck();
  assert.equal(s.dokument.attempts.length, 1);
  assert.deepEqual(s.dokument.progress.drafts, {});
});

test("Versionen werden nicht ungekennzeichnet verglichen", () => {
  const a = Object.assign({ schema: "classroom.attempt.v1" }, versuch());
  const b = Object.assign({ schema: "classroom.attempt.v1" }, versuch({ gradingVersion: "lf01-2" }));
  assert.equal(SP.vergleichbar(a, a), true);
  assert.equal(SP.vergleichbar(a, b), false);
  assert.equal(SP.gruppiere([a, a, b]).length, 2);
});

test("Altimport mappt e1, übernimmt nur kompatible Entwürfe und erfindet keine Versuche", async () => {
  const feldId = daten.PRODUKTE.filter((p) => p.etappe === "e1")[0].felder[0].id;
  const alt = { lf01: { position: "e1", texte: { [feldId]: "Entwurf", fremd: "soll nicht" } }, tasks: {} };
  const { s } = neu({ legacy: fakeStorage({ [SP.LEGACY_KEY]: JSON.stringify(alt) }) });
  await s.lade();
  const d = s.dokument;
  assert.equal(d.attempts.length, 0);
  assert.equal(d.progress.position.lessonId, "e1");
  assert.equal(d.progress.position.sectionId, "e1-orientierung");
  assert.equal(d.progress.drafts[feldId], "Entwurf");
  assert.equal(d.progress.drafts.fremd, undefined);
  assert.equal(d.legacy.imported, true);
});

test("Unbekanntes oder neueres Schema wird nicht überschrieben", async () => {
  const roh = JSON.stringify({ schema: "classroom.store.v9", geheim: true });
  const storage = fakeStorage({ ["classroom." + M + ".v1"]: roh });
  const { s } = neu({ storage });
  await s.lade();
  assert.equal(s.schreibgeschuetzt, true);
  await s.setzePosition({ lessonId: "x" });
  assert.equal(await s.haengeVersuchAn(versuch()), null);
  assert.equal(storage.getItem("classroom." + M + ".v1"), roh);

  const kaputt = fakeStorage({ ["classroom." + M + ".v1"]: "{nicht json" });
  const k = neu({ storage: kaputt });
  await k.s.lade();
  assert.equal(k.s.schreibgeschuetzt, true);
  await k.s.setzeEntwurf("a", "b");
  assert.equal(kaputt.getItem("classroom." + M + ".v1"), "{nicht json");
});

test("Das DEV-Flag kommt nicht aus Metadaten", () => {
  const k = KAT.baue(daten);
  assert.ok(!/"(qualification|devMode|isDev|dev)"\s*:/.test(JSON.stringify(k)));
  const manipuliert = KAT.baue(daten);
  manipuliert.lessons[0].qualification = "dev";
  const r = KAT.pruefe(manipuliert);
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => e.includes("Laufzeitmodus")));
});

test("Abschlussregeln sperren verfügbare Inhalte nicht", () => {
  const k = KAT.baue(daten);
  assert.ok(k.completionRules.length > 0);
  assert.equal(KAT.oeffenbar.length, 2);
  assert.equal(KAT.oeffenbar(k, eid("lesson", "e1")).ok, true);
});

test("Fehlgeschlagenes Speichern hängt keinen Versuch an", async () => {
  const backend = {
    art: "localStorage",
    lade: async () => null,
    schreibe: async () => { throw new Error("voll"); }
  };
  const s = SP.erzeuge({ moduleId: M, backend, daten, qualification: "test" });
  await s.lade();
  assert.equal(await s.haengeVersuchAn(versuch()), null);
  assert.equal(s.dokument.attempts.length, 0);
});

function fakeIdb() {
  const daten = new Map();
  return {
    open() {
      const db = {
        close() {},
        transaction() {
          const tx = {
            objectStore() {
              return {
                get(key) {
                  return { result: daten.has(key) ? daten.get(key) : undefined };
                },
                put(value, key) {
                  daten.set(key, value);
                  return { result: key };
                }
              };
            },
            set oncomplete(fn) { queueMicrotask(() => fn()); },
            set onerror(_) {}
          };
          return tx;
        }
      };
      const req = { result: db };
      queueMicrotask(() => { if (req.onsuccess) req.onsuccess(); });
      return req;
    }
  };
}

test("Fehlender IndexedDB-Schlüssel ist leer und beschreibbar", async () => {
  const backend = SP.indexedDbBackend(fakeIdb(), "classroom." + M + ".v1");
  assert.equal(await backend.lade(), null);
  const s = SP.erzeuge({ moduleId: M, backend, daten, qualification: "test" });
  await s.lade();
  assert.equal(s.schreibgeschuetzt, false);
  assert.equal(s.grund, "");
  const satz = await s.haengeVersuchAn(versuch());
  assert.ok(satz);
  const text = await backend.lade();
  assert.equal(typeof text, "string");
  assert.equal(JSON.parse(text).attempts.length, 1);
  const erneut = SP.erzeuge({ moduleId: M, backend, daten, qualification: "test" });
  await erneut.lade();
  assert.equal(erneut.dokument.attempts.length, 1);
  assert.equal(erneut.schreibgeschuetzt, false);
});

test("Widersprüchliche Schlüsselwörter sind keine fachliche Belegprüfung", () => {
  const bewertung = require(path.join(WEB, "bewertung.js"));
  const feld = daten.PRODUKTE.flatMap((p) => p.felder).find((f) => f.id === "p5-rueckfrage");
  assert.ok(feld);
  const widerspruch = "Die Teamleitung Okafor übernimmt die Übergabe. Der Druckertest war erfolgreich und der Drucker funktioniert. Nächster Schritt ist die Dokumentation.";
  const e = bewertung.bewerteFeld(feld, widerspruch, { arbeitsform: "allein" });
  assert.notEqual(e.status, "belegt");
  assert.match(e.hinweis, /nicht belegt|Druckertest/);
  const frage = daten.FRAGEN.find((q) => q.id === "q-e1-ausbildung");
  const lagen = bewertung.optionenUrteil(frage, ["a", "c"]);
  assert.deepEqual(lagen.map((o) => o.lage), ["richtig-gewaehlt", "neutral", "falsch-gewaehlt", "neutral"]);
});

test("Fehlerberichte überstehen das Neuladen und liegen nicht in den Versuchen", async () => {
  const { s, storage } = neu();
  await s.lade();
  s.dokument.reports = [{ at: "2026-11-29T12:00:00.000Z", category: "Technik", text: "Kategorie: Technik\nkeine Antwort", sent: false }];
  assert.equal(await s.sichere(), true);
  const backend = SP.localStorageBackend(storage, "classroom." + M + ".v1");
  const erneut = SP.erzeuge({ moduleId: M, backend, daten, qualification: "test" });
  await erneut.lade();
  assert.equal(erneut.dokument.reports.length, 1);
  assert.equal(erneut.dokument.reports[0].category, "Technik");
  assert.equal(erneut.dokument.reports[0].text.includes("keine Antwort"), true);
  assert.equal(erneut.dokument.attempts.length, 0);
});
