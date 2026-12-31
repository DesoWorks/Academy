"use strict";

/* Haengt am Testprozess, bevor die Tests laden.
   Neue Temp-Ordner werden gemerkt. Chrome, Edge und Electron
   bekommen TMP/TEMP auf ihr eigenes Profil, damit scoped_dir
   nicht in der System-Temp liegen bleibt. */

const fs = require("node:fs");
const cp = require("node:child_process");
const spur = require("./temp-spur");

const mkdtempSync = fs.mkdtempSync;
fs.mkdtempSync = function (prefix, options) {
  const dir = mkdtempSync.call(fs, prefix, options);
  try { spur.merken(dir); } catch (fehler) { /* Die Spur darf einen Fachtest nicht abbrechen. */ }
  return dir;
};

if (fs.promises && fs.promises.mkdtemp) {
  const mkdtemp = fs.promises.mkdtemp;
  fs.promises.mkdtemp = function (prefix, options) {
    return mkdtemp.call(fs.promises, prefix, options).then((dir) => {
      try { spur.merken(dir); } catch (fehler) { /* Die Spur darf einen Fachtest nicht abbrechen. */ }
      return dir;
    });
  };
}

function mitTemp(original) {
  return function (befehl, args, options) {
    const ziel = spur.kindTemp(befehl, args);
    if (!ziel) return original.call(this, befehl, args, options);
    const env = Object.assign({}, (options && options.env) || process.env, {
      TEMP: ziel,
      TMP: ziel
    });
    return original.call(this, befehl, args, Object.assign({}, options, { env }));
  };
}

cp.spawn = mitTemp(cp.spawn);
cp.spawnSync = mitTemp(cp.spawnSync);
