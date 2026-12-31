"use strict";

/* Startet die Suite und raeumt danach nur verwaiste eigene Register.
   Loescht keine fremden Temp-Ordner und keine lebenden Testlaeufe. */

const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");
const spur = require("../tests/temp-spur");

const wurzel = path.join(__dirname, "..");
const preload = path.join(wurzel, "tests", "temp-spur-preload.js").replace(/\\/g, "/");

function dateien(muster) {
  if (!muster.includes("*")) return [muster];
  const ordner = path.resolve(wurzel, path.dirname(muster));
  const rx = new RegExp("^" + path.basename(muster).replace(/\./g, "\\.").replace(/\*/g, ".*") + "$");
  return fs.readdirSync(ordner).filter((name) => rx.test(name)).map((name) => path.join(ordner, name));
}

const vorgabe = process.argv.slice(2);
const ziele = (vorgabe.length ? vorgabe : ["tests/*.test.js"]).flatMap(dateien);
const env = Object.assign({}, process.env);
const requireFlag = "--require " + preload;
if (!String(env.NODE_OPTIONS || "").includes("temp-spur-preload.js")) {
  env.NODE_OPTIONS = (String(env.NODE_OPTIONS || "") + " " + requireFlag).trim();
}

const kind = spawn(process.execPath, ["--test", ...ziele], {
  cwd: wurzel,
  env,
  stdio: "inherit"
});

kind.on("exit", (code) => {
  spur.verwaisteAufraeumen();
  process.exit(code == null ? 1 : code);
});
