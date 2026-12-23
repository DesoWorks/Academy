"use strict";

// Vorpruefung vor dem Packaging. Sie beschafft nur Fakten und gibt sie an das
// vorhandene Gate (scripts/release-gate.js) weiter. Die Regeln selbst bleiben im Gate.
//
//  1. Tag-Belegung:   vergebene Tags und Releases des Kanals werden als --taken uebergeben.
//  2. Payload-Index:  scripts/regenerate-payload-index.js --check muss Exit 0 liefern.
//  3. Modulkonsistenz: hat sich ein Modulordner seit dem letzten Release des Kanals
//                      geaendert, muss die Modulversion in academy-module.json hoeher sein.
//                      Sonst wird --module-version-stale an das Gate uebergeben.
//
// Die Vorpruefung veroeffentlicht nichts und schreibt nichts in den Arbeitsbaum.
//
// Aufruf in der CI:
//   node scripts/release-preflight.js --github --version V --commit SHA --built-at ZEIT [--base BASIS]
// Lokal und in Tests:
//   --taken TAG (mehrfach), --taken-file DATEI, --base-ref GIT-REF (statt --github)

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { compare, isSafeVersion } = require("../src/updates/semver");

const ROOT = path.resolve(__dirname, "..");
const BASE_REF = "refs/preflight/base";
const MODULES_DIR = "modules";

function runGit(root, args, extraEnv) {
  const result = spawnSync("git", args, {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    env: Object.assign({}, process.env, extraEnv || {})
  });
  return {
    ok: result.status === 0,
    out: String(result.stdout || "").trim(),
    err: String(result.stderr || (result.error && result.error.message) || "").trim()
  };
}

function runGh(args) {
  const result = spawnSync("gh", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (result.status !== 0) {
    const reason = String(result.stderr || (result.error && result.error.message) || "unbekannt").trim();
    throw new Error("gh " + args.slice(0, 2).join(" ") + " fehlgeschlagen: " + reason);
  }
  return String(result.stdout || "");
}

function parseTagList(text) {
  const seen = new Set();
  for (const line of String(text || "").split(/\r?\n/)) {
    const tag = line.trim();
    if (tag) seen.add(tag);
  }
  return Array.from(seen);
}

// Hoechster vergebener Tag des Kanals, z. B. dev/v0.3.1-dev.10. Null, wenn es keinen gibt.
function latestTag(tags, channel) {
  const prefix = channel + "/v";
  let best = null;
  let bestVersion = null;
  for (const tag of tags) {
    if (!tag.startsWith(prefix)) continue;
    const version = tag.slice(prefix.length);
    if (!isSafeVersion(version)) continue;
    if (best === null || compare(version, bestVersion) > 0) {
      best = tag;
      bestVersion = version;
    }
  }
  return best;
}

// Liefert die Module, deren Ordnerinhalt gegenueber baseRef abweicht, deren Version aber gleich blieb.
// Verglichen werden Git-Baeume von HEAD und baseRef, nicht die Arbeitskopie.
function moduleVersionStale(root, baseRef) {
  if (!runGit(root, ["rev-parse", "--verify", "--quiet", baseRef + "^{commit}"]).ok) {
    throw new Error("Der Vergleichsstand " + baseRef + " ist nicht lesbar.");
  }
  const stale = [];
  const modulesRoot = path.join(root, MODULES_DIR);
  for (const entry of fs.readdirSync(modulesRoot, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const rel = MODULES_DIR + "/" + entry.name;
    const manifestRel = rel + "/academy-module.json";
    const nowTree = runGit(root, ["rev-parse", "HEAD:" + rel]);
    if (!nowTree.ok) continue;
    const baseTree = runGit(root, ["rev-parse", baseRef + ":" + rel]);
    if (!baseTree.ok || baseTree.out === nowTree.out) continue;
    const baseManifest = runGit(root, ["show", baseRef + ":" + manifestRel]);
    if (!baseManifest.ok) continue;
    const nowManifest = runGit(root, ["show", "HEAD:" + manifestRel]);
    if (!nowManifest.ok) throw new Error("Modulmanifest fehlt im Stand HEAD: " + manifestRel);
    const nowVersion = JSON.parse(nowManifest.out).version;
    const baseVersion = JSON.parse(baseManifest.out).version;
    if (nowVersion === baseVersion) stale.push({ module: entry.name, version: nowVersion });
  }
  return stale;
}

function payloadCheck(root) {
  const result = spawnSync(process.execPath, [path.join(__dirname, "regenerate-payload-index.js"), "--check"], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024
  });
  return {
    ok: result.status === 0,
    detail: result.status === 0 ? "" : (String(result.stderr || "").trim() + "\n" + String(result.stdout || "").trim()).trim()
  };
}

function githubFacts(channel, root, env) {
  const repo = env.GITHUB_REPOSITORY;
  const token = env.GH_TOKEN || env.GITHUB_TOKEN;
  if (!repo || !token) throw new Error("--github braucht GITHUB_REPOSITORY und GH_TOKEN.");
  const refs = runGh(["api", "--paginate", "repos/" + repo + "/git/matching-refs/tags/" + channel + "/v", "--jq", ".[].ref"]);
  const releases = runGh(["api", "--paginate", "repos/" + repo + "/releases", "--jq", ".[].tag_name"]);
  const taken = parseTagList(refs.replace(/^refs\/tags\//gm, "") + "\n" + releases);
  const baseTag = latestTag(taken, channel);
  if (!baseTag) return { taken: taken, baseTag: null, baseRef: null };
  const server = env.GITHUB_SERVER_URL || "https://github.com";
  // Die Anmeldung laeuft ueber Umgebungsvariablen, damit sie in keiner Fehlermeldung auftaucht.
  const header = "AUTHORIZATION: basic " + Buffer.from("x-access-token:" + token).toString("base64");
  const fetched = runGit(root, ["fetch", "--no-tags", "--depth=1", server + "/" + repo + ".git", "+refs/tags/" + baseTag + ":" + BASE_REF], {
    GIT_CONFIG_COUNT: "1",
    GIT_CONFIG_KEY_0: "http." + server + "/.extraheader",
    GIT_CONFIG_VALUE_0: header,
    GIT_TERMINAL_PROMPT: "0"
  });
  if (!fetched.ok) throw new Error("Der Vorgaenger-Tag " + baseTag + " konnte nicht geholt werden: " + fetched.err.split(/\r?\n/)[0]);
  return { taken: taken, baseTag: baseTag, baseRef: BASE_REF };
}

function parseArgs(argv) {
  const out = { taken: [], pass: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--github") out.github = true;
    else if (arg === "--taken") out.taken.push(argv[++i]);
    else if (arg === "--taken-file") out.takenFile = argv[++i];
    else if (arg === "--base-ref") out.baseRef = argv[++i];
    else if (arg === "--version" || arg === "--commit" || arg === "--built-at" || arg === "--base") out.pass.push(arg, argv[++i]);
    else throw new Error("Unbekannte Option: " + arg);
  }
  return out;
}

function main(argv, root, env) {
  const args = parseArgs(argv);
  const channel = JSON.parse(fs.readFileSync(path.join(root, "channel.json"), "utf8")).channel;
  let taken = args.taken.slice();
  let baseRef = args.baseRef || null;
  let baseTag = null;
  if (args.takenFile) taken = taken.concat(parseTagList(fs.readFileSync(args.takenFile, "utf8")));
  if (args.github) {
    const facts = githubFacts(channel, root, env);
    taken = taken.concat(facts.taken);
    baseTag = facts.baseTag;
    if (!baseRef) baseRef = facts.baseRef;
  }
  taken = parseTagList(taken.join("\n"));
  process.stdout.write("Vorpruefung: Kanal " + channel + ", " + taken.length + " vergebene Tags gelesen.\n");

  let failed = false;

  const payload = payloadCheck(root);
  if (payload.ok) {
    process.stdout.write("Vorpruefung: Payload-Index stimmt mit den Git-Blobs ueberein.\n");
  } else {
    failed = true;
    process.stderr.write("Vorpruefung abgewiesen: payload-index\n" + payload.detail + "\n");
  }

  const gateArgs = ["--release"].concat(args.pass);
  for (const tag of taken) gateArgs.push("--taken", tag);

  if (baseRef) {
    const stale = moduleVersionStale(root, baseRef);
    if (stale.length) {
      gateArgs.push("--module-version-stale");
      process.stderr.write("Vorpruefung: Modulinhalt geaendert, Version gleich geblieben: " +
        stale.map((item) => item.module + "@" + item.version).join(", ") + "\n");
    } else {
      process.stdout.write("Vorpruefung: Modulversionen passen zum Inhalt" + (baseTag ? " (Vergleich mit " + baseTag + ")" : "") + ".\n");
    }
  } else {
    process.stdout.write("Vorpruefung: kein Vorgaenger-Tag im Kanal, Modulversionen nicht vergleichbar.\n");
  }

  const gate = spawnSync(process.execPath, [path.join(__dirname, "release-gate.js")].concat(gateArgs), { cwd: root, stdio: "inherit" });
  if (gate.status !== 0) failed = true;
  return failed ? 1 : 0;
}

module.exports = { parseTagList, latestTag, moduleVersionStale, main };

if (require.main === module) {
  try {
    process.exit(main(process.argv.slice(2), ROOT, process.env));
  } catch (error) {
    process.stderr.write("Vorpruefung abgebrochen: " + error.message + "\n");
    process.exit(1);
  }
}
