"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const vm = require("node:vm");
const { registerAthenaIpc } = require("../src/core/athena/ipc");
const { registerIpc, fromApp } = require("../src/ipc");
const { erstelleKern } = require("../src/core/athena/kern");
const { erstelleTestadapter } = require("../src/core/athena/anbieter");
const { erstelleSpeicher } = require("../src/core/athena/speicher");
const { fassung } = require("../src/core/athena/datenschutz");
const { verbinden } = require("../src/core/athena/transport");

function flag(t, name) {
  const alt = process.env[name];
  process.env[name] = "1";
  t.after(() => { if (alt === undefined) delete process.env[name]; else process.env[name] = alt; });
}
function rahmen() {
  const senderFrame = { url: "academy://app/module.html", parent: null, frames: [] };
  const sender = Object.assign(new EventEmitter(), { mainFrame: senderFrame });
  return { sender, senderFrame };
}
function aufbau(adapter, opts) {
  const handlers = {};
  const kern = erstelleKern({ anbieter: adapter, vorschau: true });
  registerAthenaIpc({ handle(k, fn) { handlers[k] = fn; } }, fromApp, kern, opts);
  const event = rahmen();
  const ruf = (name, ...args) => handlers["academy:ki-" + name](event, ...args);
  return { ruf, kern, event, handlers };
}
function lager(t, rechte = false) {
  const wurzel = fs.mkdtempSync(path.join(os.tmpdir(), "athena-integration-"));
  t.after(() => fs.rmSync(wurzel, { force: true, recursive: true }));
  const schirm = { schuetzen: s => s, entsperren: s => s };
  const speicher = erstelleSpeicher({ wurzel, schirm, rechte });
  speicher.hinweisAnnehmen(fassung());
  return speicher;
}
const a = { clientId: "test-a", subject: "eins" };
const b = { clientId: "test-b", subject: "zwei" };
async function dev(t, transport) {
  flag(t, "ACADEMY_ATHENA_LIVE");
  const speicher = lager(t);
  for (const ziel of [a, b]) await speicher.sichern({ client_id: ziel.clientId, subject: ziel.subject,
    plan: true, expires_at: new Date(Date.now() + 3600000).toISOString(),
    access_token: "nur-test", refresh_token: "lokal-test", id_token: "testwert" });
  return { ...aufbau(erstelleTestadapter(), { speicher, transport, packaged: false }), speicher };
}

for (const aktion of ["abbrechen", "neuer-chat", "kontrolle", "angebot", "navigation"]) {
  test("Offene Vorschau wird im Kern beendet: " + aktion, async () => {
    const offen = Promise.withResolvers();
    let signal;
    const { ruf, event } = aufbau(erstelleTestadapter({ haengen(_, s) { signal = s; return offen.promise; } }));
    const antwort = ruf("frage", "Lernfrage");
    if (aktion === "navigation") {
      event.sender.emit("did-start-navigation", { isMainFrame: false, url: "academy://schule/modul/lf2-kontrolle.html" });
    } else if (aktion === "angebot") {
      const kontext = { version: "v2", modul: "schule", seitenId: "test", modus: "pruefung", kontrolle: "laufend" };
      assert.equal(ruf(aktion, { kontext, beobachtet: { modulId: "schule", seitenId: "test", modus: "pruefung" } }).gesperrt, true);
    } else await ruf(aktion);
    assert.equal(signal.aborted, true);
    assert.equal((await antwort).code, "verworfen");
    offen.resolve({ ok: true, test: true, text: "zu spät" });
    await new Promise(resolve => setImmediate(resolve));
    if (["abbrechen", "neuer-chat"].includes(aktion)) assert.deepEqual(ruf("verlauf").verlauf, []);
    else {
      assert.equal(ruf("verlauf").code, "gesperrt");
      assert.equal((await ruf("frage", "Noch da?")).code, "gesperrt");
    }
  });
}

test("Kursprüfung bindet den Satz an die geöffnete Shell, Abbruch löst die Sperre", async t => {
  flag(t, "ACADEMY_ATHENA_VORSCHAU");
  const handler = {};
  const event = rahmen();
  registerIpc({ storeRef: {}, ipcMain: { handle(k, f) { handler[k] = f; }, on() {} }, modules: {
    open(id) { return { module: { id }, course: { assessment: { title: "Grundlagen", questions: [{ id: "ziel" }] } } }; }
  } });
  const start = handler["academy:ki-kontrolle"];
  assert.equal((await start(event, "schule")).code, "bindung");
  assert.equal(handler["academy:modules-open"](event, "schule").ok, true);
  assert.equal((await start(rahmen(), "schule")).code, "bindung");
  const ergebnis = await start(event, "schule");
  assert.equal(ergebnis.fragen.length, 10);
  assert.equal(ergebnis.generiert, true);
  assert.match(ergebnis.fragen[0].text, /Grundlagen \(ziel\)/);
  assert.doesNotMatch(JSON.stringify(ergebnis), /richtig|korrekt/);
  const ende = handler["academy:ki-kontrolle-abbrechen"];
  assert.equal(ende(event, "fremd").ok, false);
  assert.equal(ende(event, ergebnis.versuchId).ok, true);
  assert.equal((await handler["academy:ki-frage"](event, "weiter")).ok, true);
});

test("Keine Fremdwahl, keine Zugangsdaten, lokales Abmelden auch bei Transportfehler", async t => {
  const { ruf, speicher } = await dev(t, async () => { throw Error("offline"); });
  assert.equal((await ruf("live-konten")).aktiv, null);
  assert.equal((await ruf("live-wechseln", { ...a, subject: b.subject })).ok, false);
  assert.equal((await ruf("live-wechseln", a)).ok, true);
  assert.equal((await ruf("live-abmelden", b)).ok, false);
  assert.equal((await ruf("live-tutor", { ...b, frage: "Test" })).code, "konto-inaktiv");
  assert.doesNotMatch(JSON.stringify(await ruf("live-konten")), /token|nur-test|lokal-test/);
  assert.equal((await ruf("live-entfernen", a)).code, "erst-abmelden");
  const ende = await ruf("live-abmelden", a);
  assert.equal(ende.widerruf, "nicht-bestaetigt");
  assert.equal(ende.lokal, true);
  assert.equal((await speicher.lesen(a.clientId, a.subject)).access_token, "");
  assert.equal((await ruf("live-entfernen", a)).ok, true);
  assert.equal((await ruf("live-konten")).aktiv, null);
  assert.equal((await ruf("live-konten")).konten.length, 1);
});

test("Fremder Frame bleibt gesperrt, das Paket kommt nur bis zum Hinweis", async t => {
  const wurzel = fs.mkdtempSync(path.join(os.tmpdir(), "athena-paket-"));
  t.after(() => fs.rmSync(wurzel, { force: true, recursive: true }));
  const speicher = erstelleSpeicher({ wurzel, schirm: { schuetzen: s => s, entsperren: s => s }, rechte: false });
  const { handlers, event } = aufbau(erstelleTestadapter(), { packaged: true, speicher });
  for (const [name, fn] of Object.entries(handlers)) {
    assert.equal((await fn({ senderFrame: { url: event.senderFrame.url, parent: {} } })).code, "forbidden", name);
  }
  const hinweis = await handlers["academy:ki-live-hinweis"](event);
  assert.equal(hinweis.ok, true);
  const start = await handlers["academy:ki-live-start"](event);
  assert.equal(start.ok, false);
  assert.equal(start.code, "datenschutz-offen");
  assert.notEqual(start.netz, true);
});

for (const phase of ["models", "responses"]) {
  test("Abbruch im Transport während " + phase + " verhindert späte Antworten", async t => {
    const start = Promise.withResolvers();
    const ende = Promise.withResolvers();
    let anzahl = 0;
    const { ruf, speicher } = await dev(t, async req => {
      anzahl++;
      if (req.url.endsWith(phase)) { start.resolve(req.signal); return ende.promise; }
      return { status: 200, body: { data: [{ id: "gpt-6.2-sol" }] } };
    });
    await ruf("live-wechseln", a);
    const antwort = ruf("live-tutor", { ...a, verbindungstest: true });
    const signal = await start.promise;
    if (phase === "models") await ruf("abbrechen"); else await ruf("live-wechseln", b);
    assert.equal(signal.aborted, true);
    assert.equal((await antwort).code, "verworfen");
    ende.resolve({ status: 200, body: { data: [{ id: "gpt-6.2-sol" }] } });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(anzahl, phase === "models" ? 1 : 2);
    assert.deepEqual(speicher.nutzungLesen(), []);
  });
}

test("HTTPS erhält das Abbruchsignal ohne echten Socket", async t => {
  const lauf = new AbortController();
  t.mock.method(require("node:https"), "request", opts => {
    assert.equal(opts.signal, lauf.signal);
    const req = new EventEmitter();
    req.end = () => opts.signal.addEventListener("abort", () => req.emit("error", Error("abbruch")));
    return req;
  });
  const unterwegs = verbinden({ url: "https://api.openai.com/v1/models", signal: lauf.signal });
  lauf.abort();
  assert.equal((await unterwegs).status, 0);
});

test("IPC bis Testtransport: Standard, explizite Stufe, Instant und nur erlaubte Messwerte", async t => {
  const gesendet = [];
  const { ruf, speicher } = await dev(t, async req => {
    if (req.url.endsWith("models")) return { status: 200, body: { data: ["fremd", "chat-latest", "gpt-6.2-sol"].map(id => ({ id })) } };
    const body = JSON.parse(req.body);
    gesendet.push(body);
    const response = { model: body.model, usage: { input_tokens: 4, output_tokens: -1, total_tokens: 2.5,
      output_tokens_details: { reasoning_tokens: 2 } } };
    return { status: 200, body: 'data: {"type":"response.output_text.delta","delta":"Erklärung"}\n' +
      'data: ' + JSON.stringify({ type: "response.completed", response }) };
  });
  await ruf("live-wechseln", a);
  const frage = "Meine Lernfrage";
  const probe = { ...a, verbindungstest: true };
  assert.equal((await ruf("live-tutor", { ...probe, frage })).gesendet, false);
  assert.equal((await ruf("live-tutor", a)).gesendet, false);
  assert.equal((await ruf("live-tutor", probe)).ok, true);
  assert.deepEqual(gesendet[0].reasoning, { effort: "medium" });
  assert.equal(gesendet[0].model, "gpt-6.2-sol");
  assert.deepEqual(gesendet[0].input, [{ role: "user", content: "Antworte nur mit OK." }]);
  assert.equal(gesendet[0].store, false);
  const wahl = { model: "gpt-6.2-sol", effort: "xhigh" };
  await ruf("live-einstellung", { ...wahl, frage });
  await ruf("live-tutor", probe);
  assert.equal(gesendet[1].reasoning.effort, "xhigh");
  assert.equal((await ruf("live-tutor", { ...probe, wahl: { ...wahl, effort: "max" } })).ok, false);
  assert.equal((await ruf("live-tutor", { ...probe, wahl: { model: "fremd" } })).ok, false);
  await ruf("live-tutor", { ...probe, wahl: { model: "chat-latest" } });
  assert.equal(gesendet.length, 3);
  assert.equal(Object.hasOwn(gesendet[2], "reasoning"), false);
  const messung = speicher.nutzungLesen()[0];
  assert.equal(messung.reasoning_tokens, 2);
  assert.equal(messung.input_tokens, 4);
  assert.equal(messung.total_tokens, undefined);
  assert.equal(messung.output_tokens, undefined);
  for (const datei of ["modell.json", "nutzung.json"]) {
    assert.doesNotMatch(fs.readFileSync(path.join(speicher.wurzel, datei), "utf8"), /Lernfrage|nur-test|Erklärung/);
  }
});

test("Lernfragen und alter Verlauf bleiben nur in der lokalen Sitzung", async () => {
  const { ruf, kern } = aufbau(erstelleTestadapter());
  for (const text of ["Lernfrage alt", "Lernfrage neu"]) {
    assert.equal((await ruf("frage", text)).ok, true);
    assert.doesNotMatch(JSON.stringify(kern.letzterAuftrag()), /Lernfrage/);
  }
  assert.equal(ruf("verlauf").verlauf[0].text, "Lernfrage alt");
});

test("Abgelöster Hauptframe liest auch bei gültiger Shell-URL keine Konten", async t => {
  const { event, ruf } = await dev(t, () => assert.fail("kein Transport"));
  event.senderFrame = { ...event.senderFrame };
  assert.equal((await ruf("live-konten")).code, "forbidden");
});

test("Wechsel des Modulrahmens beendet die gebundene Übung und entwertet den Versuch", async () => {
  const { event, ruf } = aufbau(erstelleTestadapter());
  const start = await ruf("kontrolle");
  assert.equal(start.ok, true);
  event.sender.emit("did-start-navigation", { isMainFrame: false, url: "academy://schule/module/lektion.html" });
  assert.equal(ruf("kontrolle-abschliessen", start.versuchId, {}).ok, false);
  assert.equal((await ruf("frage", "Weiter")).ok, true);
});

test("Gemeinsame Skriptumgebung lädt alle drei Academy-Flächen", () => {
  const ctx = vm.createContext({ window: {} });
  for (const name of ["tutor", "kontrolle", "live"]) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, "../src/renderer/athena-" + name + ".js"), "utf8"), ctx);
  }
  assert.equal(typeof ctx.window.AcademyTutor.oeffneTutor, "function");
  assert.equal(typeof ctx.window.AcademyKontrolle.oeffneKontrolle, "function");
  assert.equal(typeof ctx.window.AcademyLive.zeichne, "function");
});

test("Temporärer Windows-Speicher: Modell und Nutzung erben dieselbe eingeschränkte ACL wie Konten", { skip: process.platform !== "win32" }, async t => {
  const speicher = lager(t, true);
  const eintrag = { model: "gpt-6.2-sol", effort: "medium" };
  assert.equal((await speicher.sichern({ client_id: "test", subject: "attrappe" })).ok, true);
  assert.equal((await speicher.einstellungSetzen(eintrag)).ok, true);
  assert.equal((await speicher.nutzungMerken({ angefordert: eintrag.model, effort: eintrag.effort })).ok, true);
  const pruefen = [
    "$ErrorActionPreference='Stop'",
    "$dateien = @(Get-ChildItem -LiteralPath 'konten' -Filter '*.json') + @(Get-Item 'modell.json','nutzung.json')",
    "$regeln = @($dateien | ForEach-Object { $acl=Get-Acl -LiteralPath $_.FullName; if (-not $acl.AreAccessRulesProtected) { throw 'Vererbung aktiv' }; $acl.AccessToString } | Sort-Object -Unique)",
    "if ($dateien.Count -ne 3 -or $regeln.Count -ne 1) { throw 'ACL abweichend' }"
  ].join("; ");
  require("node:child_process").execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", pruefen],
    { cwd: speicher.wurzel, windowsHide: true });
});

test("Direkter Modulframe: Lernziel und Kontrolle sperren, Funktionstest-Lektion nicht", async () => {
  for (const seite of ["lf1-lernziel", "lf9-kontrolle"]) {
    const { ruf, event, kern } = aufbau(erstelleTestadapter({ dynamisch: true }));
    const frame = { url: "academy://schule/module/" + seite + ".html?x=keine-daten" };
    event.senderFrame.frames.push(frame);
    assert.equal((await ruf("frage", "Hilfe")).code, "gesperrt");
    const start = await ruf("kontrolle");
    assert.equal(start.generiert, true);
    assert.deepEqual(kern.letzterAuftrag().kontext.fachrahmen.ziele, [seite]);
    assert.doesNotMatch(JSON.stringify(start), /keine-daten|korrekt|richtig/);
    assert.equal(ruf("kontrolle-abschliessen", start.versuchId, {}).ok, true);
    assert.equal((await ruf("frage", "Hilfe")).code, "gesperrt");
    frame.url = "academy://schule/module/lf7-pruefung.html";
    event.sender.emit("did-frame-navigate");
    assert.equal((await ruf("frage", "Hilfe")).ok, true);
  }
});
