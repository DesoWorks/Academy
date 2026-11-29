"use strict";

const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { createModuleManager } = require("../src/modules/manager");
const { CORE_VERSION } = require("../src/core/version");

const ROOT = path.join(__dirname, "..");

function listen() {
  return new Promise((resolve) => {
    const hits = [];
    const server = http.createServer((req, res) => {
      if (req.url === "/beacon") {
        hits.push(Date.now());
        res.writeHead(204);
        res.end();
        return;
      }
      if (req.url === "/page" || req.url.startsWith("/page?") || req.url.startsWith("/owned")) {
        hits.push(req.url);
        res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
        res.end("<!doctype html><script>fetch('/beacon')</script>");
        return;
      }
      if (req.url === "/go") {
        res.writeHead(302, { Location: "https://example.test/redirected" });
        res.end();
        return;
      }
      res.writeHead(200, { "content-type": "text/plain" });
      res.end("bulkhead");
    });
    server.listen(0, "127.0.0.1", () => resolve({ server, hits }));
  });
}

async function main() {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "academy-bulkhead-"));
  const trace = path.join(dataDir, "nav-trace.jsonl");
  const result = path.join(dataDir, "probe-result.json");
  const modules = createModuleManager({
    dataDir,
    coreVersion: CORE_VERSION,
    hostedWebRoots: [path.join(ROOT, "modules")]
  });
  const installed = modules.installFromDirectory(path.join(ROOT, "modules", "fachinformatiker-systemintegration"));
  modules.close();
  const listening = await listen();
  const server = listening.server;
  const hits = listening.hits;
  const port = server.address().port;
  const electron = require(path.join(ROOT, "node_modules", "electron"));
  const child = spawn(electron, [ROOT, "--user-data-dir=" + dataDir], {
    cwd: ROOT,
    env: Object.assign({}, process.env, {
      ACADEMY_DATA_DIR: dataDir,
      ACADEMY_ALLOW_PARALLEL: "1",
      ACADEMY_HEADLESS: "1",
      ACADEMY_NAV_TRACE_FILE: trace,
      ACADEMY_BULKHEAD_PROBE: "1",
      ACADEMY_BULKHEAD_RESULT: result,
      ACADEMY_BULKHEAD_REDIRECT: "http://127.0.0.1:" + port + "/go",
      ACADEMY_BULKHEAD_BEACON: "http://127.0.0.1:" + port + "/beacon",
      ACADEMY_BULKHEAD_PAGE: "http://127.0.0.1:" + port + "/page",
      ACADEMY_START_URL: "academy://app/module.html?lernstart=e1#desoworks.fachinformatiker-systemintegration",
      ACADEMY_WINDOW_TITLE: "BULKHEAD PROBE"
    }),
    stdio: ["ignore", "pipe", "pipe"]
  });
  let log = "";
  child.stdout.on("data", (chunk) => { log += chunk; });
  child.stderr.on("data", (chunk) => { log += chunk; });
  const finished = await new Promise((resolve) => {
    const timer = setTimeout(() => {
      child.kill();
      resolve({ code: "timeout" });
    }, 150000);
    child.on("exit", (code) => {
      clearTimeout(timer);
      resolve({ code });
    });
  });
  server.close();
  const body = fs.existsSync(result) ? fs.readFileSync(result, "utf8") : "";
  const summary = path.join(ROOT, "test-results", "bulkhead-probe-raw.json");
  fs.mkdirSync(path.dirname(summary), { recursive: true });
  fs.writeFileSync(summary, JSON.stringify({
    dataDir,
    installed: installed && installed.id,
    beacons: hits.length,
    exit: finished.code,
    log: log.slice(-4000),
    result: body ? JSON.parse(body) : null
  }, null, 2));
  console.log(summary);
  console.log("exit", finished.code);
  if (!body) process.exit(3);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
