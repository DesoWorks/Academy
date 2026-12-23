"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { parseTagList, latestTag, moduleVersionStale } = require("../scripts/release-preflight");

const ROOT = path.resolve(__dirname, "..");
const WORKFLOWS = ["academy-dev.yml", "academy-beta.yml", "academy-stable.yml"];

function git(cwd, args) {
  const result = spawnSync("git", args, {
    cwd: cwd,
    encoding: "utf8",
    env: Object.assign({}, process.env, {
      GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.invalid",
      GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.invalid"
    })
  });
  assert.equal(result.status, 0, "git " + args.join(" ") + ": " + result.stderr);
  return String(result.stdout).trim();
}

function writeModule(repo, name, version, body) {
  const dir = path.join(repo, "modules", name);
  fs.mkdirSync(path.join(dir, "content"), { recursive: true });
  fs.writeFileSync(path.join(dir, "academy-module.json"), JSON.stringify({ id: "m." + name, version: version }, null, 2) + "\n");
  fs.writeFileSync(path.join(dir, "content", "course.json"), body + "\n");
}

function tempRepo() {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), "academy-preflight-"));
  git(repo, ["init", "-q"]);
  return repo;
}

test("parseTagList entfernt Leerzeilen und Doppelte", () => {
  assert.deepEqual(parseTagList("dev/v0.3.1-dev.1\r\n\n dev/v0.3.1-dev.2 \ndev/v0.3.1-dev.1\n"), ["dev/v0.3.1-dev.1", "dev/v0.3.1-dev.2"]);
  assert.deepEqual(parseTagList(""), []);
});

test("latestTag nimmt die hoechste Nummer des Kanals und ignoriert andere Kanaele und Fremdformen", () => {
  const tags = ["dev/v0.3.1-dev.9", "dev/v0.3.1-dev.10", "beta/v0.3.1-beta.99", "dev/vkaputt", "stable/v0.3.0"];
  assert.equal(latestTag(tags, "dev"), "dev/v0.3.1-dev.10");
  assert.equal(latestTag(tags, "beta"), "beta/v0.3.1-beta.99");
  assert.equal(latestTag(tags, "stable"), "stable/v0.3.0");
  assert.equal(latestTag([], "dev"), null);
});

test("Modulversion: geaenderter Inhalt bei gleicher Version ist veraltet, angehobene Version nicht", () => {
  const repo = tempRepo();
  try {
    writeModule(repo, "a", "1.0.0", "alt");
    writeModule(repo, "b", "1.0.0", "alt");
    writeModule(repo, "c", "1.0.0", "alt");
    git(repo, ["add", "-A"]);
    git(repo, ["commit", "-q", "-m", "basis"]);
    const base = git(repo, ["rev-parse", "HEAD"]);

    assert.deepEqual(moduleVersionStale(repo, base), [], "unveraendert");

    writeModule(repo, "a", "1.0.0", "neu");
    writeModule(repo, "b", "1.0.1", "neu");
    writeModule(repo, "d", "1.0.0", "ganz neues Modul");
    git(repo, ["add", "-A"]);
    git(repo, ["commit", "-q", "-m", "aenderung"]);

    assert.deepEqual(moduleVersionStale(repo, base), [{ module: "a", version: "1.0.0" }]);
    assert.throws(() => moduleVersionStale(repo, "refs/gibt-es-nicht"), /nicht lesbar/);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});

const channel = JSON.parse(fs.readFileSync(path.join(ROOT, "channel.json"), "utf8")).channel;
const canRun = channel === "dev" && fs.existsSync(path.join(ROOT, "build", "build-info.json"));

function preflight(extra) {
  return spawnSync(process.execPath, [
    path.join(ROOT, "scripts", "release-preflight.js"),
    "--version", "0.3.1-dev.11", "--commit", "abc", "--built-at", "2026-12-23T12:00:00.000Z",
    "--base", "0.3.1-dev.10"
  ].concat(extra), { cwd: ROOT, encoding: "utf8" });
}

test("Vorpruefung weist eine belegte Tag-Nummer ab, bevor irgendetwas gepackt wird", { skip: !canRun }, () => {
  const result = preflight(["--taken", "dev/v0.3.1-dev.11"]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /already-released/);
});

test("Vorpruefung laesst einen freien, aufsteigenden Kandidaten durch das Gate", { skip: !canRun }, () => {
  const result = preflight(["--taken", "dev/v0.3.1-dev.10"]);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Payload-Index stimmt/);
  assert.match(result.stdout, /Release-Gate bestanden/);
});

test("Quelltextpruefung: --taken und --module-version-stale werden an das Gate uebergeben (kein Verhaltenstest)", () => {
  // Das Verhalten der Modulpruefung belegt der Test mit dem temporaeren Repository oben.
  // Dieser Test sichert nur, dass die Flags im Aufruf des Gates vorkommen.
  const source = fs.readFileSync(path.join(ROOT, "scripts", "release-preflight.js"), "utf8");
  assert.match(source, /gateArgs\.push\("--module-version-stale"\)/);
  assert.match(source, /gateArgs\.push\("--taken", tag\)/);
});

for (const name of WORKFLOWS) {
  test(name + ": Vorpruefung steht vor dem Packaging, das Gate wird nicht mehr direkt umgangen", () => {
    const text = fs.readFileSync(path.join(ROOT, ".github", "workflows", name), "utf8");
    const preflightAt = text.indexOf("node scripts/release-preflight.js --github");
    const packAt = text.indexOf("npx electron-builder");
    assert.ok(preflightAt > 0, "Vorpruefung fehlt");
    assert.ok(packAt > preflightAt, "Packaging steht vor der Vorpruefung");
    assert.equal(text.indexOf("node scripts/release-gate.js"), -1, "Gate wird direkt aufgerufen");
    assert.match(text, /GH_TOKEN: \$\{\{ github\.token \}\}/);
    assert.equal(/continue-on-error/.test(text), false);
  });

  test(name + ": der Veroeffentlichungsschritt bleibt unveraendert genau einmal im Job publish", () => {
    const text = fs.readFileSync(path.join(ROOT, ".github", "workflows", name), "utf8");
    assert.equal(text.split("gh release create").length - 1, 1);
    assert.ok(text.indexOf("gh release create") > text.indexOf("\n  publish:"));
  });
}
