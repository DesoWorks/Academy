"use strict";

// Erzeugt content/payload-index.json und sizeBytes für modules/fachinformatiker-systemintegration.
// Format wie scripts/regenerate-payload-index.js (desoworks.academy.payload-index, formatVersion 1).
// Das vorhandene Skript ist fest auf modules/it-systemintegration und auf Git-Blobs eines
// bereits committeten Moduls verdrahtet. Dieses Skript liest die Arbeitskopie des neuen Moduls.
//
// Aufruf aus dem Repository-Wurzelverzeichnis:
//   node scripts/build-lf01-payload-index.js          schreibt Index und sizeBytes
//   node scripts/build-lf01-payload-index.js --check  prüft nur, Exit 1 bei Abweichung
//
// Das Skript committet und pusht nie.

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");
const MODULE_DIR = path.join(ROOT, "modules", "fachinformatiker-systemintegration");
const WEB_DIR = path.join(MODULE_DIR, "web");
const INDEX_FILE = path.join(MODULE_DIR, "content", "payload-index.json");
const MANIFEST_FILE = path.join(MODULE_DIR, "academy-module.json");
const CHECK = process.argv.includes("--check");

function sha256(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

function walk(dir, base, out) {
  for (const name of fs.readdirSync(dir).sort()) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full, base + name + "/", out);
    else out.push(base + name);
  }
  return out;
}

function build() {
  const files = walk(WEB_DIR, "web/", []).map((rel) => {
    const bytes = fs.readFileSync(path.join(MODULE_DIR, rel));
    if (bytes.includes(0x0d)) throw new Error("CR in Datei, erwartet reines LF: " + rel);
    return { path: rel, sha256: sha256(bytes), size: bytes.length };
  });
  let head;
  try {
    head = execFileSync("git", ["rev-parse", "HEAD"], { cwd: ROOT }).toString("utf8").trim();
  } catch (error) {
    head = "0".repeat(40);
  }
  const index = { format: "desoworks.academy.payload-index", formatVersion: 1, sourceCommit: head, files };
  const indexBytes = Buffer.from(JSON.stringify(index, null, 2) + "\n", "utf8");

  const manifestText = fs.readFileSync(MANIFEST_FILE, "utf8");
  const manifest = JSON.parse(manifestText);
  let declared = 0;
  for (const rel of manifest.files) {
    const bytes = rel === "content/payload-index.json" ? indexBytes : fs.readFileSync(path.join(MODULE_DIR, rel));
    declared += bytes.length;
  }
  const nextManifest = manifestText.replace(/("sizeBytes"\s*:\s*)\d+/, "$1" + declared);
  return { indexBytes, nextManifest, declared, files: files.length, manifestText, head };
}

// sourceCommit ändert sich mit jedem Commit. Für Vergleiche zählt die Dateiliste mit Hashes.
function main() {
  let existing = null;
  try { existing = JSON.parse(fs.readFileSync(INDEX_FILE, "utf8")); } catch (error) { existing = null; }
  let result = build();
  if (existing && existing.sourceCommit) {
    // sourceCommit stabil halten, damit der Index nicht bei jedem Lauf wechselt.
    const keep = JSON.parse(result.indexBytes.toString("utf8"));
    keep.sourceCommit = existing.sourceCommit;
    const bytes = Buffer.from(JSON.stringify(keep, null, 2) + "\n", "utf8");
    const manifest = JSON.parse(result.manifestText);
    let declared = 0;
    for (const rel of manifest.files) {
      declared += rel === "content/payload-index.json" ? bytes.length : fs.readFileSync(path.join(MODULE_DIR, rel)).length;
    }
    result = Object.assign({}, result, {
      indexBytes: bytes,
      declared,
      nextManifest: result.manifestText.replace(/("sizeBytes"\s*:\s*)\d+/, "$1" + declared)
    });
  }
  const oldBytes = fs.existsSync(INDEX_FILE) ? fs.readFileSync(INDEX_FILE) : Buffer.alloc(0);
  const abweichend = !oldBytes.equals(result.indexBytes) || result.nextManifest !== result.manifestText;
  console.log(JSON.stringify({ modus: CHECK ? "check" : "schreiben", dateien: result.files, sizeBytes: result.declared, abweichend }, null, 2));
  if (CHECK) process.exit(abweichend ? 1 : 0);
  if (abweichend) {
    fs.writeFileSync(INDEX_FILE, result.indexBytes);
    fs.writeFileSync(MANIFEST_FILE, result.nextManifest);
    // Die Größe des Index hängt nicht von sizeBytes ab, ein zweiter Lauf ist stabil.
  }
}

main();
