"use strict";

const fs = require("fs");
const path = require("path");
const { compare, isSafeVersion } = require("../src/updates/semver");

const DEV_FORM = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)-dev\.([1-9]\d*)$/;
const BETA_FORM = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)-beta\.([1-9]\d*)$/;
const STABLE_FORM = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const LOCAL_NOTE = "Kein Release. Lokaler Entwicklungsbuild.";

function evaluate(facts) {
  const errors = [];
  const version = String(facts.version || "");
  const channel = String(facts.channel || "");
  if (!isSafeVersion(version)) errors.push("version-unsafe");
  if (facts.release) {
    if (channel === "dev" && !DEV_FORM.test(version)) errors.push("dev-form");
    if (channel === "beta" && !BETA_FORM.test(version)) errors.push("beta-form");
    if (channel === "stable" && !STABLE_FORM.test(version)) errors.push("stable-form");
    if (channel !== "dev" && channel !== "beta" && channel !== "stable") errors.push("channel-unknown");
    if (!facts.commit) errors.push("build-commit");
    if (!facts.builtAt) errors.push("build-time");
    if (facts.base && compare(version, facts.base) <= 0) errors.push("not-ascending");
    const tag = facts.tag || defaultTag(channel, version);
    if (tag && Array.isArray(facts.taken) && facts.taken.indexOf(tag) !== -1) errors.push("already-released");
    if (facts.dirty) errors.push("unversioned-changes");
    if (facts.payloadCommit && facts.commit && facts.payloadCommit !== facts.commit) errors.push("payload-stale");
    if (facts.moduleVersionStale) errors.push("module-version");
  } else if (facts.buildInfo && facts.buildInfo.note !== LOCAL_NOTE) {
    errors.push("local-unmarked");
  }
  return errors;
}

function defaultTag(channel, version) {
  if (channel === "dev") return "dev/v" + version;
  if (channel === "beta") return "beta/v" + version;
  if (channel === "stable") return "stable/v" + version;
  return "";
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function parseArgs(argv) {
  const out = { release: false, taken: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--release") out.release = true;
    else if (arg === "--local") out.release = false;
    else if (arg === "--version") out.version = argv[++i];
    else if (arg === "--commit") out.commit = argv[++i];
    else if (arg === "--built-at") out.builtAt = argv[++i];
    else if (arg === "--base") out.base = argv[++i];
    else if (arg === "--taken") out.taken.push(argv[++i]);
    else if (arg === "--dirty") out.dirty = true;
    else if (arg === "--payload-commit") out.payloadCommit = argv[++i];
    else if (arg === "--module-version-stale") out.moduleVersionStale = true;
  }
  return out;
}

function main(argv, root) {
  const args = parseArgs(argv);
  const channel = readJson(path.join(root, "channel.json")).channel;
  const version = args.version || readJson(path.join(root, "package.json")).version;
  const infoPath = path.join(root, "build", "build-info.json");
  const builtAt = args.builtAt || new Date().toISOString();
  const commit = args.commit || "";
  if (!args.release) {
    const local = {
      commit: commit,
      builtAt: builtAt,
      channel: channel,
      note: LOCAL_NOTE
    };
    fs.writeFileSync(infoPath, JSON.stringify(local, null, 2) + "\n");
  }
  const info = readJson(infoPath);
  const errors = evaluate({
    release: args.release,
    channel: channel,
    version: version,
    commit: args.release ? (args.commit || info.commit) : info.commit,
    builtAt: args.release ? (args.builtAt || info.builtAt) : info.builtAt,
    base: args.base,
    taken: args.taken,
    dirty: args.dirty,
    payloadCommit: args.payloadCommit,
    moduleVersionStale: args.moduleVersionStale,
    buildInfo: info
  });
  if (errors.length) {
    process.stderr.write("Release-Gate abgewiesen: " + errors.join(", ") + "\n");
    return 1;
  }
  process.stdout.write(args.release ? "Release-Gate bestanden.\n" : "Lokaler Build gekennzeichnet, kein Release.\n");
  return 0;
}

module.exports = { evaluate, LOCAL_NOTE, DEV_FORM };

if (require.main === module) {
  process.exit(main(process.argv.slice(2), path.join(__dirname, "..")));
}
