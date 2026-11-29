"use strict";

const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { subframeLeftAcademy } = require("../src/window");

const ROOT = path.join(__dirname, "..");

test("Fremde Schemes im Unterframe lösen die Bulkhead-Rücksetzung aus", () => {
  assert.equal(subframeLeftAcademy("https://example.test/x", false), true);
  assert.equal(subframeLeftAcademy("data:text/html,a", false), true);
  assert.equal(subframeLeftAcademy("http://127.0.0.1/go", false), true);
  assert.equal(subframeLeftAcademy("about:blank", false), false);
  assert.equal(subframeLeftAcademy("academy://modul/index.html", false), false);
  assert.equal(subframeLeftAcademy("https://example.test/main", true), false);
});

function runProbe(extraEnv) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ["scripts/bulkhead-nav-probe.js"], {
      cwd: ROOT,
      env: Object.assign({}, process.env, extraEnv || {}),
      stdio: ["ignore", "pipe", "pipe"]
    });
    let log = "";
    child.stdout.on("data", (chunk) => { log += chunk; });
    child.stderr.on("data", (chunk) => { log += chunk; });
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error("Probe-Timeout\n" + log.slice(-2000)));
    }, 120000);
    child.on("exit", (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        reject(new Error("Probe exit " + code + "\n" + log.slice(-2000)));
        return;
      }
      resolve(JSON.parse(fs.readFileSync(path.join(ROOT, "test-results", "bulkhead-probe-raw.json"), "utf8")));
    });
  });
}

function childUrl(entry) {
  return (entry.state.frames || []).map((frame) => frame.url).find((url) => !url.startsWith("academy://app/")) || "";
}

function assertBoundary(report, label) {
  assert.equal(report.exit, 0, label);
  assert.equal(report.beacons, 0, label + " Beacon");
  const cases = new Map(report.result.cases.map((entry) => [entry.name, entry]));
  assert.match(childUrl(cases.get("same-host-child")), /^academy:\/\/desoworks\.fachinformatiker-systemintegration\/index\.html\?probe=im-frame/);
  for (const name of ["https-child", "data-child", "https-parent-src", "data-parent-src", "redirect-child", "data-script-child", "http-page-parent", "app-host-child", "foreign-host-child", "burst-25", "burst-25-later", "burst-interval", "self-nav", "self-burst", "blob-parent", "blob-parent-later", "nested-frame"]) {
    const url = childUrl(cases.get(name));
    assert.match(url, /^academy:\/\/desoworks\.fachinformatiker-systemintegration\//, label + " " + name + " " + url);
    assert.equal(url.startsWith("https:"), false);
    assert.equal(url.startsWith("data:"), false);
    assert.equal(url.startsWith("http:"), false);
  }
  assert.match(cases.get("https-main").state.top, /^academy:\/\/app\//);
  assert.equal(report.result.ipc.top, "object", label + " Hauptframe");
  assert.equal(report.result.ipc.child, "undefined", label + " Modulframe hat keine Bridge");
  assert.equal(report.result.ipc.childCall, null, label + " ohne Bridge kein IPC-Aufruf");
  assert.equal(report.result.ipc.subframe && report.result.ipc.subframe.bridge, "undefined", label + " App-Unterframe ohne Bridge");
  const nested = cases.get("nested-frame");
  const nestedUrls = ((nested && nested.frames) || []).map((frame) => frame.url);
  assert.equal(nestedUrls.some((url) => url.startsWith("http:") || url.startsWith("blob:") || url.startsWith("data:")), false, label + " verschachtelter Frame");
  if (label === "csp") {
    assert.match(report.result.csp || "", /navigate-to 'self'/);
    assert.match(report.result.csp || "", /frame-src 'none'/);
  }
}

test("Electron-Laufzeit hält die Modulgrenze, auch ohne CSP", { timeout: 400000 }, async () => {
  const withCsp = await runProbe({ ACADEMY_CSP_OFF: "" });
  assertBoundary(withCsp, "csp");
  const without = await runProbe({ ACADEMY_CSP_OFF: "1" });
  assertBoundary(without, "ohne-csp");
});

function runElectron(dataDir, extraEnv) {
  const electron = require(path.join(ROOT, "node_modules", "electron"));
  return new Promise((resolve, reject) => {
    const child = spawn(electron, [ROOT, "--user-data-dir=" + dataDir], {
      cwd: ROOT,
      env: Object.assign({}, process.env, extraEnv, {
        ACADEMY_DATA_DIR: dataDir,
        ACADEMY_ALLOW_PARALLEL: "1",
        ACADEMY_HEADLESS: "1",
        ACADEMY_WINDOW_TITLE: "BULKHEAD PERSIST"
      }),
      stdio: ["ignore", "pipe", "pipe"]
    });
    let log = "";
    child.stderr.on("data", (chunk) => { log += chunk; });
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error("Persistenz-Timeout\n" + log.slice(-1500)));
    }, 40000);
    child.on("exit", (code) => {
      clearTimeout(timer);
      resolve({ code, log, text: fs.existsSync(path.join(dataDir, "smoke-result.txt")) ? fs.readFileSync(path.join(dataDir, "smoke-result.txt"), "utf8") : "" });
    });
  });
}

test("Lernwert im Renderer übersteht einen Electron-Neustart", { timeout: 90000 }, async () => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "academy-bulkhead-persist-"));
  const first = await runElectron(dataDir, { ACADEMY_SMOKE: "1" });
  assert.equal(first.code, 0, first.log);
  assert.equal(first.text, "gehalten");
  const second = await runElectron(dataDir, { ACADEMY_SMOKE: "read" });
  assert.equal(second.code, 0, second.log);
  assert.equal(second.text, "gehalten");
});
