"use strict";
// Regression: the installed LF01 module 0.1.2 opens the "classroom:d1" channel and throws
// "Core-Verbindung beendet." when the host never answers. The host handler is ported from Nightfall.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const vm = require("node:vm");
const { EventEmitter, once } = require("node:events");
const { MessageChannel } = require("node:worker_threads");
const { createModuleManager } = require("../src/modules/manager");
const { registerIpc } = require("../src/ipc");
const { MODULE_ID, createTarget } = require("../src/classroom/d1-target");
const { openRegistry } = require("../src/modules/registry");
const { ORIGIN, bindPort } = require("../src/classroom/d1-port");
const { readWithOldAdapter } = require("../src/classroom/d1-migration");
// Client side exactly as shipped in the installed 0.1.2 module.
const SP = require("./fixtures/classroom-speicher-0.1.2.js");

const SOURCE_MODULE = path.join(__dirname, "..", "modules", "fachinformatiker-systemintegration");

// The worktree payload is 0.1.1 (no channel). Build a 0.1.2 package from it in a temp folder; the payload stays untouched.
function stage012() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "academy-lf01-012-"));
  const dir = path.join(root, "fachinformatiker-systemintegration");
  fs.cpSync(SOURCE_MODULE, dir, { recursive: true });
  const manifestFile = path.join(dir, "academy-module.json");
  const manifestText = fs.readFileSync(manifestFile, "utf8");
  assert.ok(manifestText.includes('"version": "0.1.1"'));
  fs.writeFileSync(manifestFile, manifestText.replace('"version": "0.1.1"', '"version": "0.1.2"'));
  const speicher = path.join(dir, "web", "js", "classroom-speicher.js");
  fs.copyFileSync(path.join(__dirname, "fixtures", "classroom-speicher-0.1.2.js"), speicher);
  // Keep the staged payload index truthful for the replaced file.
  const indexFile = path.join(dir, "content", "payload-index.json");
  const indexText = fs.readFileSync(indexFile, "utf8");
  const index = JSON.parse(indexText);
  const bytes = fs.readFileSync(speicher);
  const entry = index.files.find(item => item.path === "web/js/classroom-speicher.js");
  assert.ok(entry, "payload index lists classroom-speicher.js");
  const sha256 = require("node:crypto").createHash("sha256").update(bytes).digest("hex");
  // Textual replacement keeps the index bytes (and the declared package size) stable.
  fs.writeFileSync(indexFile, indexText.replace(entry.sha256, sha256).replace('"size": ' + entry.size + "\n", '"size": ' + bytes.length + "\n"));
  assert.equal(JSON.parse(fs.readFileSync(indexFile, "utf8")).files.find(item => item.path === entry.path).size, bytes.length);
  return { root, dir };
}

function product(t, { wired = true } = {}) {
  const staged = stage012();
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "academy-product-"));
  const modules = createModuleManager({ dataDir, coreVersion: "0.3.1", hostedWebRoots: [staged.root] });
  const registry = openRegistry({ dataDir });
  const target = createTarget(registry);
  const host = { origin: "academy://app", url: "academy://app/module.html#" + MODULE_ID, ipc: new EventEmitter() };
  const contents = Object.assign(new EventEmitter(), { mainFrame: host, isDestroyed: () => false });
  t.after(() => {
    contents.emit("destroyed");
    modules.close(); registry.close();
    fs.rmSync(dataDir, { recursive: true, force: true });
    fs.rmSync(staged.root, { recursive: true, force: true });
  });
  modules.installFromDirectory(staged.dir);
  const handlers = {};
  registerIpc({ ipcMain: { on() {}, handle(name, fn) { handlers[name] = fn; } }, storeRef: {}, modules });
  const open = senderFrame => handlers["academy:modules-open"]({ senderFrame, sender: contents }, MODULE_ID);
  const sources = new Map();
  const parent = {};
  const frame = { parent: host, url: ORIGIN + "/index.html?academy-theme=hell", origin: ORIGIN, frameToken: "actual", processId: 7 };
  const w = { parent, top: parent, origin: ORIGIN, location: { protocol: "academy:" }, MessageChannel, addEventListener() {} };
  const indexedDB = { open() {
    const request = { transaction: { abort() {} }, error: { name: "AbortError" } };
    queueMicrotask(() => { request.onupgradeneeded({ oldVersion: 0 }); request.onerror(); });
    return request;
  } };
  frame.executeJavaScript = code => vm.runInNewContext(code, { self: w, indexedDB, localStorage: {
    getItem(key) { return sources.has(key) ? sources.get(key) : null; }
  } });
  const node = { contentWindow: w, src: frame.url, isConnected: true };
  let receive, remove, main;
  const ipcRenderer = {
    send(name) { host.ipc.emit(name, { senderFrame: host }); },
    postMessage(name, payload, [port]) {
      main = Object.assign(new EventEmitter(), {
        start() { port.onmessage = event => main.emit("message", event); },
        postMessage(result) { port.postMessage(result); },
        close() { port.close(); }
      });
      port.on("close", () => main.emit("close"));
      host.ipc.emit(name, { senderFrame: host, ports: [main] }, payload);
    }
  };
  if (wired) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../src/preload.js"), "utf8"), {
      require: () => ({ ipcRenderer, contextBridge: { exposeInMainWorld() {} } }), process: { isMainFrame: true },
      location: { origin: host.origin, pathname: "/module.html" }, document: { querySelector: () => node, querySelectorAll: () => [node] },
      window: { addEventListener(name, fn) { if (name === "message") receive = fn; } },
      MutationObserver: class { constructor(cb) { remove = cb; } observe() {} disconnect() {} }
    });
    parent.postMessage = (data, origin, ports) => {
      assert.equal(origin, host.origin);
      receive({ source: w, origin: w.origin, data, ports });
    };
  } else {
    // Host without the handler: nobody answers; the Core side of the channel is dropped.
    parent.postMessage = (data, origin, ports) => { ports[0].close(); };
  }
  function start() {
    assert.equal(open(frame).ok, false);
    const result = open(host);
    assert.equal(result.ok, true, result.message);
    assert.equal(result.runtime.entry, "index.html");
    host.frames = [frame];
    contents.emit("did-start-navigation", { isMainFrame: false, isSameDocument: false, url: frame.url });
  }
  async function connect() {
    const backend = await SP.waehleBackend(w, MODULE_ID);
    return SP.erzeuge({ moduleId: MODULE_ID, backend, legacyStorage: { getItem() { assert.fail("renderer import"); } } });
  }
  return { frame, contents, target, modules, sources, indexedDB, start, connect, receive, w,
    get channel() { return main; }, remove() { node.isConnected = false; remove(); } };
}

test("Ohne Host-Antwort zeigt Modul 0.1.2 den Fehler 'Core-Verbindung beendet'", { timeout: 5000 }, async t => {
  const p = product(t, { wired: false });
  const outcome = Promise.race([
    p.connect().then(s => s.lade()).then(() => "loaded", error => error.message),
    new Promise(resolve => setTimeout(resolve, 1500, "no-answer"))
  ]);
  const result = await outcome;
  assert.match(result, /Core-Verbindung beendet/);
});

test("Mit portiertem Handler lädt das Modul den Lernstand aus LF01-Altdaten", { timeout: 5000 }, async t => {
  const p = product(t);
  const legacy = JSON.stringify({ lf01: { position: "e1", texte: { "p1-profil": "QA" } } });
  p.sources.set(SP.LEGACY_KEY, legacy);
  p.start();
  let rejected = false;
  p.receive({ source: {}, origin: ORIGIN, data: "classroom:d1", ports: [{ close() { rejected = true; } }] });
  assert.equal(rejected, true, "foreign message source must be refused");
  const s = await p.connect();
  assert.equal(s.backendArt, "Core D-1");
  const doc = await s.lade();
  assert.equal(doc.progress.drafts["p1-profil"], "QA");
  assert.deepEqual(doc.attempts, []);
  assert.equal(await s.setzeEntwurf("p1-profil", "neu"), true);
  assert.equal(p.sources.get(SP.LEGACY_KEY), legacy, "legacy source stays untouched");
  assert.deepEqual(await readWithOldAdapter(p.target.load(), MODULE_ID), doc);
  const closed = once(p.channel, "close");
  p.remove();
  await closed;
  assert.equal(p.channel.listenerCount("message"), 0);
  assert.equal(p.contents.mainFrame.ipc.listenerCount("classroom:offer"), 0);
});

test("Quellfehler sperren statt leer zu starten, kein Lernstand wird gelöscht", { timeout: 5000 }, async t => {
  const p = product(t);
  p.sources.set(SP.LEGACY_KEY, "{");
  p.start();
  const s = await p.connect();
  await assert.rejects(s.lade(), /source-corrupt|source-or-target-unavailable/);
  assert.throws(() => p.target.load(), /not-adopted/);
});

test("Produktport: kein opaker, fremder oder verschachtelter Frame, Entzug bei Prozess- und Tokenwechsel", () => {
  for (const change of [{ origin: "null" }, { processId: 8 }, { frameToken: "other" }, { parent: {} }, { detached: true }, { url: ORIGIN + "/other.html" }]) {
    const host = { origin: "academy://app", url: "academy://app/module.html" };
    const contents = Object.assign(new EventEmitter(), { mainFrame: host, isDestroyed: () => false });
    const frame = { parent: host, url: ORIGIN + "/index.html", origin: ORIGIN, frameToken: "one", processId: 7 };
    host.frames = [frame];
    const port = Object.assign(new EventEmitter(), { start() {}, close() { this.closed = true; }, postMessage() { assert.fail(); } });
    bindPort(contents, frame, port, {}, true);
    Object.assign(frame, change);
    port.emit("message", { data: { id: 1, op: "load" } });
    assert.equal(port.closed, true);
  }
});

test("Preload öffnet nur im App-Hauptframe module.html und legt keinen Speicherkanal in academyDesktop", () => {
  const source = fs.readFileSync(path.join(__dirname, "../src/preload.js"), "utf8");
  assert.match(source, /location\.pathname === "\/module\.html"/);
  const exposed = source.slice(source.indexOf("exposeInMainWorld"));
  assert.doesNotMatch(exposed, /classroom:|MessageChannel|\bport\b/i);
});

test("Nachbesserung A-QA-02: das mitgelieferte LF01 0.1.1 öffnet über academy:modules-open, ohne D-1 zu armieren", t => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "academy-lf01-011-"));
  const modules = createModuleManager({ dataDir, coreVersion: "0.3.1", hostedWebRoots: [path.dirname(SOURCE_MODULE)] });
  const host = { origin: "academy://app", url: "academy://app/module.html#" + MODULE_ID, ipc: new EventEmitter() };
  const contents = Object.assign(new EventEmitter(), { mainFrame: host, isDestroyed: () => false });
  t.after(() => {
    contents.emit("destroyed");
    modules.close();
    fs.rmSync(dataDir, { recursive: true, force: true });
  });
  const installed = modules.installFromDirectory(SOURCE_MODULE);
  assert.equal(installed.version, "0.1.1");
  // Direct target request stays closed for the old version; the opener must not depend on it.
  assert.equal(modules.classroomTarget(), null);
  const handlers = {};
  registerIpc({ ipcMain: { on() {}, handle(name, fn) { handlers[name] = fn; } }, storeRef: {}, modules });
  const result = handlers["academy:modules-open"]({ senderFrame: host, sender: contents }, MODULE_ID);
  assert.equal(result.ok, true, result.message);
  assert.equal(result.code, undefined);
  assert.equal(result.module.version, "0.1.1");
  assert.equal(result.runtime.entry, "index.html");
  assert.equal(host.ipc.listenerCount("classroom:offer"), 0, "no D-1 channel for 0.1.1");
  assert.equal(host.ipc.listenerCount("classroom:removed"), 0);
  // Nothing is deleted: the module stays installed and active.
  assert.equal(modules.list().installed.find(item => item.id === MODULE_ID).version, "0.1.1");
});

test("Nachbesserung A-QA-01: jeder verworfene Port wird vor der Rückkehr geschlossen, kein zweiter Bind", t => {
  const p = product(t);
  p.start();
  const offers = [];
  p.contents.mainFrame.ipc.on("classroom:offer", () => offers.push(1));
  const spy = () => { const port = { closed: 0, close() { this.closed += 1; } }; return port; };
  const cases = [
    { name: "fremde Origin", build: ports => ({ source: p.w, origin: "academy://evil", data: "classroom:d1", ports }) },
    { name: "falsche Nachricht", build: ports => ({ source: p.w, origin: ORIGIN, data: "other", ports }) },
    { name: "zwei Ports", build: ports => ({ source: p.w, origin: ORIGIN, data: "classroom:d1", ports }), count: 2 },
    { name: "fremde Quelle", build: ports => ({ source: {}, origin: ORIGIN, data: "classroom:d1", ports }) }
  ];
  for (const item of cases) {
    const ports = Array.from({ length: item.count || 1 }, spy);
    p.receive(item.build(ports));
    for (const port of ports) assert.equal(port.closed, 1, item.name + ": Port genau einmal geschlossen");
  }
  // No port at all must not throw.
  p.receive({ source: p.w, origin: ORIGIN, data: "classroom:d1", ports: [] });
  assert.equal(offers.length, 0, "verworfene Ports werden nicht an den Core angeboten");
});
