"use strict";
/* Hilfsmodul fuer echte Browsertests: statischer Server fuer das Modul plus ferngesteuertes Chrome ueber das DevTools-Protokoll.
   Keine Abhaengigkeiten. Dateiname beginnt mit "_", damit `node --test tests/*.test.js` es nicht als Test startet. */
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const http = require("node:http");
const { spawn } = require("node:child_process");

const WEB = path.join(__dirname, "..", "modules", "it-systemintegration", "web");
const FIXTURES = path.join(__dirname, "fixtures", "horizon-mischung");
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml" };

function chromePfad() {
  const kandidaten = [
    process.env.CHROME_PATH,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe"
  ];
  return kandidaten.find((p) => p && fs.existsSync(p)) || null;
}

function server() {
  return new Promise((resolve) => {
    const s = http.createServer((req, res) => {
      const rel = decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/, "") || "index.html";
      const fixture = rel.startsWith("_fixtures/");
      const wurzel = fixture ? FIXTURES : WEB;
      const datei = path.join(wurzel, fixture ? rel.slice("_fixtures/".length) : rel);
      if (!datei.startsWith(wurzel) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) { res.writeHead(404); res.end("nicht gefunden"); return; }
      res.writeHead(200, { "Content-Type": MIME[path.extname(datei)] || "application/octet-stream" });
      fs.createReadStream(datei).pipe(res);
    });
    s.listen(0, "127.0.0.1", () => resolve({ s, port: s.address().port }));
  });
}

async function starte() {
  const exe = chromePfad();
  if (!exe) return null;
  const { s, port } = await server();
  const profil = fs.mkdtempSync(path.join(os.tmpdir(), "academy-ux-chrome-"));
  const proc = spawn(exe, ["--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check", "--remote-debugging-port=0", "--user-data-dir=" + profil, "about:blank"], { stdio: "ignore" });
  let dtPort = 0;
  for (let i = 0; i < 100 && !dtPort; i++) {
    await new Promise((r) => setTimeout(r, 100));
    try { dtPort = Number(fs.readFileSync(path.join(profil, "DevToolsActivePort"), "utf8").split(/\r?\n/)[0]); } catch (e) { /* noch nicht bereit */ }
  }
  if (!dtPort) { proc.kill(); s.close(); throw new Error("Chrome-DevTools nicht erreichbar"); }
  const ziele = await (await fetch("http://127.0.0.1:" + dtPort + "/json")).json();
  const seite = ziele.find((z) => z.type === "page");
  const ws = new WebSocket(seite.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0;
  const offen = new Map();
  const ereignisse = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && offen.has(d.id)) { const { r, j } = offen.get(d.id); offen.delete(d.id); d.error ? j(new Error(d.error.message)) : r(d.result); }
    else if (d.method) ereignisse.push(d);
  };
  const senden = (method, params) => new Promise((r, j) => { const n = ++id; offen.set(n, { r, j }); ws.send(JSON.stringify({ id: n, method, params: params || {} })); });
  await senden("Page.enable");
  await senden("Runtime.enable");
  const api = {
    port,
    fehler: [],
    async gehe(datei) {
      const vor = ereignisse.length;
      await senden("Page.navigate", { url: "http://127.0.0.1:" + port + "/" + datei });
      for (let i = 0; i < 200; i++) {
        await new Promise((r) => setTimeout(r, 50));
        if (ereignisse.slice(vor).some((e) => e.method === "Page.loadEventFired")) break;
      }
      await new Promise((r) => setTimeout(r, 150));
      ereignisse.slice(vor).filter((e) => e.method === "Runtime.exceptionThrown").forEach((e) => api.fehler.push(JSON.stringify(e.params.exceptionDetails.exception && e.params.exceptionDetails.exception.description || e.params.exceptionDetails.text)));
    },
    async auswerten(ausdruck) {
      const r = await senden("Runtime.evaluate", { expression: ausdruck, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error("Auswertung: " + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
      return r.result.value;
    },
    async taste(key, code, vk, modifiers, text) {
      const basis = { key, code: code || key, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: modifiers || 0 };
      if (text) basis.text = text;
      await senden("Input.dispatchKeyEvent", Object.assign({ type: text ? "keyDown" : "rawKeyDown" }, basis));
      await senden("Input.dispatchKeyEvent", Object.assign({ type: "keyUp" }, basis));
      await new Promise((r) => setTimeout(r, 60));
    },
    async beenden() {
      try { ws.close(); } catch (e) { /* egal */ }
      proc.kill();
      s.close();
      await new Promise((r) => setTimeout(r, 300));
      try { fs.rmSync(profil, { recursive: true, force: true }); } catch (e) { /* Profil noch gesperrt: im Temp-Ordner belassen */ }
    }
  };
  return api;
}

module.exports = { starte, chromePfad, WEB };
