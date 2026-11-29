"use strict";
/* Kopiert das isolierte Fusions-QA-Paket in ein neues LEARNING-FLOW-Profil
   und setzt die Prüfsummen auf den Workspace. Kein Installer, kein Nutzerprofil. */
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const PROFIL = "Academy-CLASSROOM-LEARNING-FLOW";
const QUELLE = "Academy-CLASSROOM-FUSION";
const ID = "desoworks.fachinformatiker-systemintegration";
const ROOT = path.join(__dirname, "..");
const WEB = path.join(ROOT, "modules", "fachinformatiker-systemintegration", "web");

function sha256(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}
function copyTree(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const name of fs.readdirSync(from)) {
    const a = path.join(from, name);
    const b = path.join(to, name);
    if (fs.statSync(a).isDirectory()) copyTree(a, b);
    else fs.copyFileSync(a, b);
  }
}

function main() {
  const base = process.env.LOCALAPPDATA;
  if (!base) throw new Error("LOCALAPPDATA fehlt");
  const ziel = path.join(base, "DesoWorks-QA", PROFIL);
  const quelle = path.join(base, "DesoWorks-QA", QUELLE);
  const paketQuelle = path.join(quelle, "module-packages", ID, "0.1.1");
  const paketZiel = path.join(ziel, "module-packages", ID, "0.1.1");
  if (!fs.existsSync(paketQuelle)) throw new Error("Fusionspaket fehlt: " + paketQuelle);
  copyTree(paketQuelle, paketZiel);
  copyTree(WEB, path.join(paketZiel, "web"));
  fs.copyFileSync(path.join(ROOT, "modules", "fachinformatiker-systemintegration", "content", "payload-index.json"), path.join(paketZiel, "content", "payload-index.json"));
  fs.copyFileSync(path.join(quelle, "modules.sqlite"), path.join(ziel, "modules.sqlite"));
  const db = new DatabaseSync(path.join(ziel, "modules.sqlite"));
  const row = db.prepare("SELECT manifest_json FROM module_install WHERE id = ?").get(ID);
  const manifest = JSON.parse(row.manifest_json);
  for (const rel of Object.keys(manifest.payloadHashes || {})) {
    manifest.payloadHashes[rel] = sha256(path.join(paketZiel, rel));
  }
  for (const rel of Object.keys(manifest.fileHashes || {})) {
    const voll = path.join(paketZiel, rel);
    if (fs.existsSync(voll)) manifest.fileHashes[rel] = sha256(voll);
  }
  db.prepare("UPDATE module_install SET install_path = ?, manifest_json = ?, state = 'active', fault_reason = NULL WHERE id = ?").run(paketZiel, JSON.stringify(manifest), ID);
  db.close();
  const geladen = ["web/index.html", "web/css/classroom.css", "web/js/app.js", "web/js/katalog.js"];
  const bericht = geladen.map((rel) => ({ datei: rel, sha256: sha256(path.join(WEB, rel.slice(4))), paket: sha256(path.join(paketZiel, rel)) }));
  const gleich = bericht.every((e) => e.sha256 === e.paket);
  console.log(JSON.stringify({ profil: ziel, paket: paketZiel, gleich, bericht }, null, 2));
  if (!gleich) process.exit(1);
}

main();
