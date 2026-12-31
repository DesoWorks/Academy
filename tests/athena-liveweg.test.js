"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { registerAthenaIpc } = require("../src/core/athena/ipc");
const { registerIpc, fromApp } = require("../src/ipc");
const { fassung, angenommen, DATENFLUSS_ID } = require("../src/core/athena/datenschutz");
const { uebernimmVerlauf } = require("../src/renderer/athena-tutor");
const a = { clientId: "client-test", subject: "person-a" };
const b = { ...a, subject: "person-b" };
const wahl = { model: "gpt-6.3-astra", effort: "high" };
const frage = "Warum brauche ich\nein Gateway?";

async function aufbau(t, fehler, vorschau = false) {
  const alt = process.env.ACADEMY_ATHENA_LIVE;
  process.env.ACADEMY_ATHENA_LIVE = "1";
  t.after(() => { if (alt === undefined) delete process.env.ACADEMY_ATHENA_LIVE; else process.env.ACADEMY_ATHENA_LIVE = alt; });
  const protokoll = [];
  const handler = {};
  const senderFrame = { url: "academy://app/module.html", parent: null, frames: [] };
  const sender = Object.assign(new EventEmitter(), { mainFrame: senderFrame });
  const ruf = (name, ...args) => handler["academy:ki-" + name]({ sender, senderFrame }, ...args);
  let eintrag = { version: "alte-fassung", am: "gestern" };
  let auswahl = {};
  const speicher = {
    bereit: Promise.resolve(true),
    hinweisGueltig: () => angenommen(eintrag),
    hinweisAnnehmen(version) {
      if (version && version !== fassung()) return { ok: false };
      eintrag = version ? { version, datenfluss: DATENFLUSS_ID, am: "heute" } : null;
      return { ok: true };
    },
    async lesen(client_id, subject) { return { client_id, subject, plan: true, access_token: "attrappe-" + subject }; },
    einstellungLesen: () => auswahl,
    async einstellungSetzen(wert) { auswahl = wert; return { ok: true }; },
    async nutzungMerken() { return { ok: true }; }
  };
  const transport = async req => {
    protokoll.push(req);
    if (fehler) {
      const antwort = await fehler(req);
      if (antwort) return antwort;
    }
    if (req.url === "https://api.openai.com/v1/models") return { status: 200, body: { data: [{ id: wahl.model }, { id: "gpt-6.2-sol" }] } };
    return { status: 200, body: 'data: {"type":"response.output_text.delta","delta":"Zum Weiterleiten."}\ndata: {"type":"response.completed"}\n' };
  };
  registerAthenaIpc({ handle(k, fn) { handler[k] = fn; } }, fromApp, null, { speicher, transport, packaged: true, vorschau });
  assert.equal((await ruf("live-wechseln", b)).ok, true);
  await ruf("live-einstellung", wahl);
  return { ruf, protokoll, sender, senderFrame };
}

async function shell(ruf) {
  let optionen;
  const document = { readyState: "complete", documentElement: { setAttribute() {}, getAttribute() { return null; } },
    getElementById() { return null; }, addEventListener() {}, body: { getAttribute() { return ""; } } };
  const window = { document, addEventListener() {}, AcademyTutor: { uebernimmVerlauf, oeffneTutor(doc, opts) { optionen = opts; } },
    academyDesktop: { kiStatus: async () => ruf("status"), kiVerlauf: async () => ruf("verlauf"),
      kiLiveTutor: ziel => ruf("live-tutor", ziel), kiFrage: () => assert.fail("Kein Testadapter"), kiNeuerChat: () => ruf("neuer-chat") } };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../src/renderer/shell.js"), "utf8"), { window, document });
  await new Promise(resolve => setImmediate(resolve));
  return optionen;
}

test("DEV-Version schaltet allein keinen Testadapter frei", t => {
  const alt = process.env.ACADEMY_ATHENA_VORSCHAU;
  delete process.env.ACADEMY_ATHENA_VORSCHAU;
  t.after(() => { if (alt !== undefined) process.env.ACADEMY_ATHENA_VORSCHAU = alt; });
  const h = {};
  registerIpc({ ipcMain: { handle(k, fn) { h[k] = fn; }, on() {} }, storeRef: {}, packaged: true, versions: { desktop: "0.3.1-dev.19" } });
  const status = h["academy:ki-status"]({ senderFrame: { url: "academy://app/home.html" } });
  assert.equal(status.test, false);
  assert.equal(status.vorschau, false);
});

test("Shell → Konto B → Responses: echte Lernfrage, nur erlaubter Kontext, Sitzung und separater Test", async t => {
  const { ruf, protokoll, sender } = await aufbau(t, null, true);
  assert.equal(await shell(ruf), undefined);
  assert.equal((await ruf("live-tutor", { ...b, frage })).code, "datenschutz-offen");
  assert.equal(ruf("live-annehmen", fassung()).ok, true);
  assert.equal((await ruf("live-tutor", { ...a, frage })).code, "konto-inaktiv");
  assert.equal((await ruf("frage", frage)).ok, false);
  for (const wert of ["", " ", "x".repeat(401), {}, "x\x00"]) assert.equal((await ruf("live-tutor", { ...b, frage: wert })).ok, false);
  const kontext = { version: "v2", modul: "schule", seitenId: "netz", modus: "lernen", lektion: "Routing", lernziel: "Subnetze verbinden",
    aufgabe: "Nicht übertragen", fortschritt: 23, kontrolle: "abgeschlossen", ergebnis: { richtig: 9, von: 10 } };
  assert.equal(ruf("angebot", { kontext, beobachtet: { modulId: "schule", seitenId: "netz", modus: "lernen" } }).ok, true);
  const tutor = await shell(ruf);
  assert.equal(tutor.modus, "echt");
  assert.equal(tutor.modell, wahl.model);
  assert.equal(tutor.verbindung, "Konto verbunden");
  assert.equal(protokoll.length, 0);
  const antwort = await tutor.fragen(frage);
  assert.equal(antwort.test, false);
  assert.equal(antwort.text, "Zum Weiterleiten.");
  assert.equal(protokoll.length, 2);
  const post = protokoll[1];
  assert.equal(post.url, "https://api.openai.com/v1/responses");
  assert.equal(post.method, "POST");
  assert.ok(protokoll.every(req => req.headers.authorization === "Bearer attrappe-person-b"));
  const body = JSON.parse(post.body);
  assert.equal(body.store, false);
  assert.equal(body.model, wahl.model);
  assert.equal(body.reasoning.effort, wahl.effort);
  assert.deepEqual(body.input.at(-1), { role: "user", content: frage });
  assert.match(post.body, /Subnetze verbinden/);
  assert.doesNotMatch(post.body, /person-b|attrappe|Nicht übertragen|fortschritt|ergebnis|Antworte nur mit OK/);
  sender.emit("did-start-navigation", { isMainFrame: true });
  const nachWechsel = await shell(ruf);
  assert.equal(nachWechsel.texte.length, 2);
  assert.equal((await nachWechsel.fragen("Und warum?")).ok, true);
  assert.match(protokoll[3].body, /Zum Weiterleiten/);
  assert.doesNotMatch(protokoll[3].body, /Subnetze verbinden/);
  await ruf("live-tutor", { ...b, verbindungstest: true });
  assert.deepEqual(JSON.parse(protokoll[5].body).input, [{ role: "user", content: "Antworte nur mit OK." }]);
  assert.equal(ruf("verlauf").verlauf.length, 4);
  await ruf("live-wechseln", a);
  assert.deepEqual(ruf("verlauf").verlauf, []);
  ruf("live-annehmen", "");
  assert.equal((await shell(ruf)), undefined);
});

test("Lernzielkontrolle unterbricht Liveanfrage und sperrt Verlauf und beide Sendewege", async t => {
  const start = Promise.withResolvers();
  const { ruf, sender, protokoll } = await aufbau(t, req => { start.resolve(req.signal); return new Promise(() => {}); });
  ruf("live-annehmen", fassung());
  const offen = ruf("live-tutor", { ...b, frage });
  const signal = await start.promise;
  sender.emit("did-start-navigation", { isMainFrame: false, url: "academy://schule/module/lf1-lernziel.html" });
  assert.equal(signal.aborted, true);
  assert.equal((await offen).code, "verworfen");
  assert.equal((await ruf("live-tutor", { ...b, frage })).code, "gesperrt");
  assert.equal((await ruf("live-tutor", { ...b, verbindungstest: true })).code, "gesperrt");
  assert.equal(ruf("verlauf").code, "gesperrt");
  assert.equal(protokoll.length, 1);
});

for (const [status, code, kategorie] of [
  [429, "subscription_sharing_usage_unavailable", "nutzung-nicht-verfuegbar"], [429, "insufficient_quota", "kontingent-erschoepft"],
  [429, "rate_limit_exceeded", "anfragelimit"], [403, "permission_denied", "berechtigung-fehlt"], [404, "model_not_found", "modell"],
  [0, "ETIMEDOUT", "nicht-erreichbar"], [400, "unbekannt_42", "anbieter"], [200, "subscription_sharing_usage_limit_reached", "kontingent-erschoepft"]
]) test("Transportfehler ohne simulierte Antwort: " + code, async t => {
  const { ruf, protokoll } = await aufbau(t, req => {
    if (!status) throw Object.assign(new Error("Privat"), { code });
    if (req.method === "GET" && status !== 403) return;
    const error = { code, message: "Privat" };
    return { status, body: status === 200 ? "data: " + JSON.stringify({ type: "response.failed", response: { error } }) : { error } };
  });
  ruf("live-annehmen", fassung());
  const antwort = await ruf("live-tutor", { ...b, frage });
  assert.equal(antwort.ok, false);
  assert.equal(antwort.code, kategorie);
  assert.equal(antwort.rohcode, code);
  assert.ok(antwort.message.includes(code));
  assert.ok(antwort.meldung.slice(0, 200).includes(code));
  assert.doesNotMatch(JSON.stringify(antwort), /Privat|attrappe/);
  assert.equal(protokoll.length, !status || status === 403 ? 1 : 2);
  assert.deepEqual(ruf("verlauf").verlauf, []);
});
