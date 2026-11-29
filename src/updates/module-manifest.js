"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { isSafeVersion } = require("./semver");

const MODULE_ID = /^[a-z0-9]+(?:[.-][a-z0-9]+){1,12}$/;

function verifiedUpdateDir(dataDir, id, version) {
  if (!MODULE_ID.test(String(id || "")) || !isSafeVersion(String(version || ""))) {
    const failure = new Error("Die Modulkennung oder Version ist ungültig. Es wurde nichts gelöscht.");
    failure.code = "bad-path";
    throw failure;
  }
  const root = path.resolve(dataDir, "updates", "modules", "verified");
  const dest = path.resolve(root, id, version);
  const relative = path.relative(root, dest);
  if (!relative || relative.startsWith("..") || path.isAbsolute(relative)) {
    const failure = new Error("Das Updateziel liegt außerhalb des geprüften Ordners. Es wurde nichts gelöscht.");
    failure.code = "bad-path";
    throw failure;
  }
  return dest;
}

// Prueft das entpackte Modulpaket gegen die Angaben des geprueften Updates.
// Wirft bei Abweichung; der Aufrufer loescht das Verzeichnis und installiert nicht.
function assertManifestMatches(dir, prepared) {
  const file = path.join(dir, "academy-module.json");
  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    const failure = new Error("Das Modulpaket enthaelt keine lesbare academy-module.json. Es wurde nichts installiert.");
    failure.code = "manifest-missing";
    throw failure;
  }
  if (!manifest || manifest.id !== prepared.id || manifest.version !== prepared.version) {
    const failure = new Error("Die academy-module.json im Paket passt nicht zum geprueften Update (id/version). Es wurde nichts installiert.");
    failure.code = "manifest-mismatch";
    throw failure;
  }
  return manifest;
}

module.exports = { assertManifestMatches, verifiedUpdateDir };
