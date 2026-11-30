"use strict";

// N-2 Laufzeitbeweis: Die ungepackte electron.exe startet den echten src/main.js mit
// --remote-debugging-port. Mit aktivem Guard darf kein Debug-Port öffnen.
// Es wird nie die gepackte Exe gestartet und nie das Produktivprofil berührt.

const assert = require("node:assert/strict");
const { spawn, spawnSync } = require("node:child_process");
const fs = require("node:fs");
const net = require("node:net");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const ROOT = path.join(__dirname, "..");
const ELECTRON = path.join(ROOT, "node_modules", "electron", "dist", "electron.exe");
const TIMEOUT_MS = 20000;

function findFreePort(start) {
  return new Promise((resolve, reject) => {
    const attempt = (port) => {
      if (port > start + 200) {
        reject(new Error("Kein freier Port gefunden"));
        return;
      }
      const server = net.createServer();
      server.once("error", () => attempt(port + 1));
      server.listen(port, "127.0.0.1", () => server.close(() => resolve(port)));
    };
    attempt(start);
  });
}

function portOpen(port) {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host: "127.0.0.1" });
    socket.setTimeout(1000);
    socket.once("connect", () => { socket.destroy(); resolve(true); });
    socket.once("timeout", () => { socket.destroy(); resolve(false); });
    socket.once("error", () => resolve(false));
  });
}

function killTree(pid) {
  if (!pid) return;
  spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], { stdio: "ignore" });
}

test("Guard verhindert den Debug-Port in der echten Electron-Laufzeit", { timeout: 40000, skip: process.platform !== "win32" || !fs.existsSync(ELECTRON) }, async () => {
  assert.equal(path.basename(ELECTRON), "electron.exe");
  assert.equal(ELECTRON.includes(path.join("dist", "win-unpacked")), false);
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "academy-guard-data-"));
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), "academy-guard-profile-"));
  const port = await findFreePort(9477);
  const child = spawn(ELECTRON, [ROOT, "--user-data-dir=" + profileDir, "--remote-debugging-port=" + port], {
    cwd: ROOT,
    env: Object.assign({}, process.env, {
      ACADEMY_DEBUG_GUARD: "1",
      ACADEMY_ALLOW_PARALLEL: "1",
      ACADEMY_HEADLESS: "1",
      ACADEMY_DATA_DIR: dataDir,
      ACADEMY_SMOKE: "1"
    }),
    stdio: ["ignore", "pipe", "pipe"]
  });
  let log = "";
  child.stdout.on("data", (chunk) => { log += chunk; });
  child.stderr.on("data", (chunk) => { log += chunk; });
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    killTree(child.pid);
  }, TIMEOUT_MS);
  const code = await new Promise((resolve) => child.on("exit", resolve));
  clearTimeout(timer);
  killTree(child.pid);
  try {
    assert.equal(timedOut, false, "Start hing, Timeout. Log:\n" + log.slice(-1500));
    assert.equal(/DevTools listening/i.test(log), false, "Debug-Port wurde geöffnet:\n" + log.slice(-1500));
    assert.equal(code, 0, "Smoke-Lauf über main.js sollte mit 0 enden. Log:\n" + log.slice(-1500));
    assert.equal(fs.existsSync(path.join(dataDir, "smoke-result.txt")), true, "main.js lief nicht bis zum Fenster");
    assert.equal(await portOpen(port), false, "Port " + port + " ist nach dem Lauf offen");
  } finally {
    fs.rmSync(dataDir, { recursive: true, force: true });
    fs.rmSync(profileDir, { recursive: true, force: true });
  }
});
