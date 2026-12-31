"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn, spawnSync } = require("node:child_process");
const spur = require("./temp-spur");

const MODUL = path.join(__dirname, "temp-spur.js");
const PRELOAD = path.join(__dirname, "temp-spur-preload.js");

function warten(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

test("erfolgreiches Aufraeumen entfernt nur den eigenen Ordner", () => {
  const eigen = spur.anlegen("academy-spur-ok-");
  const nachbar = spur.anlegen("academy-spur-nachbar-");
  fs.writeFileSync(path.join(eigen, "datei.txt"), "x");
  assert.equal(spur.liegtIn(spur.basisPfad(), eigen), true);
  assert.equal(spur.aufraeumen(eigen), true);
  assert.equal(fs.existsSync(eigen), false);
  assert.equal(fs.existsSync(nachbar), true);
  assert.equal(spur.aufraeumen(nachbar), true);
});

test("ein Ordner ausserhalb der eigenen Merkliste bleibt", () => {
  const fremd = path.join(spur.basisPfad(), "StarNet-nicht-anfassen-" + process.pid);
  fs.mkdirSync(fremd, { recursive: true });
  try {
    assert.equal(spur.aufraeumen(fremd), false);
    assert.equal(fs.existsSync(fremd), true);
    assert.equal(spur.aufraeumen(path.join(spur.basisPfad(), "..", "Windows")), false);
  } finally {
    fs.rmSync(fremd, { recursive: true, force: true });
  }
});

test("Kindprozess raeumt nach einem Fehler auf und respektiert TEMP", () => {
  const basis = fs.mkdtempSync(path.join(os.tmpdir(), "spur-basis-"));
  const script = [
    "const spur = require(" + JSON.stringify(MODUL) + ");",
    "const dir = spur.anlegen('academy-spur-fail-');",
    "if (!spur.liegtIn(spur.basisPfad(), dir)) process.exit(2);",
    "console.log(dir);",
    "throw new Error('absichtlich');"
  ].join("\n");
  const lauf = spawnSync(process.execPath, ["-e", script], {
    env: Object.assign({}, process.env, { TEMP: basis, TMP: basis }),
    encoding: "utf8"
  });
  try {
    assert.notEqual(lauf.status, 0);
    const dir = String(lauf.stdout || "").trim().split(/\r?\n/).pop();
    assert.ok(dir && dir.startsWith(basis), lauf.stderr);
    assert.equal(fs.existsSync(dir), false);
  } finally {
    fs.rmSync(basis, { recursive: true, force: true });
  }
});

test("ein lebender Nachbarlauf wird nicht mitgeloescht", async () => {
  const script = [
    "const spur = require(" + JSON.stringify(MODUL) + ");",
    "const dir = spur.anlegen('academy-spur-halt-');",
    "console.log(dir);",
    "setInterval(() => {}, 1000);"
  ].join("\n");
  const kind = spawn(process.execPath, ["-e", script], { stdio: ["ignore", "pipe", "pipe"] });
  let daten = "";
  kind.stdout.on("data", (chunk) => { daten += chunk; });
  try {
    for (let i = 0; i < 50 && !daten.includes("academy-spur-halt-"); i++) await warten(50);
    const dir = daten.trim().split(/\r?\n/).pop();
    assert.ok(dir, "Kind hat keinen Pfad gemeldet");
    assert.equal(fs.existsSync(dir), true);
    spur.verwaisteAufraeumen();
    assert.equal(fs.existsSync(dir), true, "lebender Lauf wurde geloescht");
    kind.kill();
    await new Promise((resolve) => kind.on("exit", resolve));
    await warten(200);
    spur.verwaisteAufraeumen();
    assert.equal(fs.existsSync(dir), false);
  } finally {
    kind.kill();
  }
});

test("Altlasten loeschen nur tote scoped_dir und Academy-Prefixe", () => {
  const basis = fs.mkdtempSync(path.join(os.tmpdir(), "spur-altlast-"));
  const tot = spawnSync(process.execPath, ["-e", "process.exit(0)"]);
  assert.equal(tot.status, 0);
  const toterPid = String(tot.pid);
  assert.equal(spur.pidLebt(toterPid), false);
  fs.mkdirSync(path.join(basis, "scoped_dir" + toterPid + "_10"));
  fs.mkdirSync(path.join(basis, "scoped_dir" + process.pid + "_11"));
  fs.mkdirSync(path.join(basis, "academy-alt-" + process.pid));
  fs.mkdirSync(path.join(basis, "StarNet-0.17.0-updater-test"));
  fs.mkdirSync(path.join(basis, "codex-artifact-session-test"));
  const lebenDir = path.join(basis, "academy-lebt-" + process.pid);
  fs.mkdirSync(lebenDir);
  fs.writeFileSync(path.join(basis, "academy-spur-registry-" + process.pid + ".json"), JSON.stringify({
    pid: process.pid,
    dirs: [lebenDir]
  }));
  try {
    const bericht = spur.altlastenEntfernen({ basis, anwenden: true });
    assert.equal(fs.existsSync(path.join(basis, "scoped_dir" + toterPid + "_10")), false);
    assert.equal(fs.existsSync(path.join(basis, "scoped_dir" + process.pid + "_11")), true);
    assert.equal(fs.existsSync(path.join(basis, "academy-alt-" + process.pid)), false);
    assert.equal(fs.existsSync(lebenDir), true);
    assert.equal(fs.existsSync(path.join(basis, "StarNet-0.17.0-updater-test")), true);
    assert.equal(fs.existsSync(path.join(basis, "codex-artifact-session-test")), true);
    assert.ok(bericht.entfernt.includes("scoped_dir" + toterPid + "_10"));
  } finally {
    fs.rmSync(basis, { recursive: true, force: true });
  }
});

test("Browser-Kind bekommt TMP und TEMP auf das eigene Profil", () => {
  const profil = spur.anlegen("academy-spur-profil-");
  try {
    const ziel = spur.kindTemp("C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", [
      "--user-data-dir=" + profil
    ]);
    assert.equal(ziel, path.resolve(profil));
    assert.equal(spur.istBrowser("electron.exe"), true);
    assert.equal(spur.istBrowser("node.exe"), false);
    const env = spur.umgebung(profil);
    assert.equal(env.TEMP, profil);
    assert.equal(env.TMP, profil);
  } finally {
    spur.aufraeumen(profil);
  }
});

test("Preload merkt mkdtempSync", () => {
  const basis = fs.mkdtempSync(path.join(os.tmpdir(), "spur-preload-"));
  const script = [
    "const fs = require('node:fs');",
    "const path = require('node:path');",
    "const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'academy-preload-'));",
    "const reg = path.join(require('node:os').tmpdir(), 'academy-spur-registry-' + process.pid + '.json');",
    "const stand = JSON.parse(fs.readFileSync(reg, 'utf8'));",
    "if (!stand.dirs.includes(path.resolve(dir))) process.exit(2);",
    "console.log(dir);"
  ].join("\n");
  const lauf = spawnSync(process.execPath, ["-e", script], {
    env: Object.assign({}, process.env, {
      TEMP: basis,
      TMP: basis,
      NODE_OPTIONS: "--require " + PRELOAD.replace(/\\/g, "/")
    }),
    encoding: "utf8"
  });
  try {
    assert.equal(lauf.status, 0, lauf.stderr);
    const dir = String(lauf.stdout || "").trim().split(/\r?\n/).pop();
    assert.ok(dir && dir.startsWith(basis), lauf.stderr);
    assert.equal(fs.existsSync(dir), false);
  } finally {
    fs.rmSync(basis, { recursive: true, force: true });
  }
});

test("npm test laeuft ueber die Spur", () => {
  const paket = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "package.json"), "utf8"));
  assert.match(paket.scripts.test, /test-mit-spur\.js/);
});
