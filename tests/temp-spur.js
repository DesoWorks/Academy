"use strict";

/* Testverzeichnisse liegen in os.tmpdir() (Windows: TMP, dann TEMP).
   Jeder Prozess merkt nur die Ordner, die er selbst angelegt hat.
   Ein anderer laufender Test wird nicht mitgeloescht.
   Verwaiste Register (Prozess tot) raeumt der naechste Lauf. */

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const REGISTER_PREFIX = "academy-spur-registry-";
const ALT_PREFIX = /^(academy-|athena-|h15-reset-|glados-datapacket-|datapacket-ux-)/;
const VERBOTEN = /^(StarNet|codex|claude|Adobe|CreativeCloud|node|npm)/i;
const SCOPED = /^scoped_dir(\d+)_\d+$/;

function basisPfad() {
  return path.resolve(os.tmpdir());
}

function registerPfad(pid, basis) {
  return path.join(basis || basisPfad(), REGISTER_PREFIX + pid + ".json");
}

function pidLebt(pid) {
  const n = Number(pid);
  if (!Number.isInteger(n) || n <= 0) return false;
  try {
    process.kill(n, 0);
    return true;
  } catch (fehler) {
    return fehler.code === "EPERM";
  }
}

function liegtIn(basis, ziel) {
  const wurzel = path.resolve(basis);
  const abs = path.resolve(ziel);
  if (abs === wurzel) return false;
  const rel = path.relative(wurzel, abs);
  return rel !== "" && !rel.startsWith("..") && !path.isAbsolute(rel);
}

function lesen(datei) {
  try {
    const wert = JSON.parse(fs.readFileSync(datei, "utf8"));
    return wert && Array.isArray(wert.dirs) ? wert : { pid: 0, dirs: [] };
  } catch (fehler) {
    return { pid: 0, dirs: [] };
  }
}

function schreiben(datei, wert) {
  const tmp = datei + "." + process.pid + "." + Math.random().toString(16).slice(2) + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(wert));
  try {
    if (fs.existsSync(datei)) fs.rmSync(datei, { force: true });
    fs.renameSync(tmp, datei);
  } catch (fehler) {
    fs.copyFileSync(tmp, datei);
    fs.rmSync(tmp, { force: true });
  }
}

function merken(dir, pid) {
  const basis = basisPfad();
  const ziel = path.resolve(dir);
  if (!liegtIn(basis, ziel)) return false;
  const owner = pid || process.pid;
  const datei = registerPfad(owner, basis);
  const stand = lesen(datei);
  stand.pid = owner;
  if (!stand.dirs.includes(ziel)) stand.dirs.push(ziel);
  schreiben(datei, stand);
  return true;
}

function entmerken(dir, pid) {
  const basis = basisPfad();
  const ziel = path.resolve(dir);
  const datei = registerPfad(pid || process.pid, basis);
  if (!fs.existsSync(datei)) return;
  const stand = lesen(datei);
  stand.dirs = stand.dirs.filter((eintrag) => path.resolve(eintrag) !== ziel);
  if (stand.dirs.length === 0) fs.rmSync(datei, { force: true });
  else schreiben(datei, stand);
}

function anlegen(prefix) {
  const name = String(prefix || "academy-test-").replace(/[^a-zA-Z0-9_-]/g, "") || "academy-test-";
  const stamm = name.endsWith("-") ? name : name + "-";
  const dir = fs.mkdtempSync(path.join(basisPfad(), stamm));
  merken(dir);
  return dir;
}

function darfWeg(dir) {
  const ziel = path.resolve(dir);
  if (!liegtIn(basisPfad(), ziel)) return false;
  const stand = lesen(registerPfad(process.pid));
  return stand.dirs.some((eintrag) => path.resolve(eintrag) === ziel);
}

function aufraeumen(dir) {
  const ziel = path.resolve(dir);
  if (!darfWeg(ziel)) return false;
  try {
    fs.rmSync(ziel, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  } catch (fehler) {
    return false;
  }
  if (fs.existsSync(ziel)) return false;
  entmerken(ziel);
  return true;
}

function eigeneAufraeumen() {
  const stand = lesen(registerPfad(process.pid));
  for (const dir of stand.dirs.slice()) aufraeumen(dir);
}

function umgebung(dir) {
  return Object.assign({}, process.env, { TEMP: dir, TMP: dir });
}

function istBrowser(befehl) {
  const name = path.basename(String(befehl || "")).toLowerCase();
  return name === "chrome.exe" || name === "msedge.exe" || name === "electron.exe"
    || name === "chrome" || name === "msedge" || name === "electron";
}

function kindTemp(befehl, args) {
  if (!istBrowser(befehl)) return null;
  const liste = Array.isArray(args) ? args : [];
  for (const arg of liste) {
    if (typeof arg === "string" && arg.startsWith("--user-data-dir=")) {
      const profil = arg.slice("--user-data-dir=".length);
      if (liegtIn(basisPfad(), profil)) return path.resolve(profil);
    }
  }
  return anlegen("academy-kind-temp-");
}

function verwaisteAufraeumen(basis) {
  const wurzel = path.resolve(basis || basisPfad());
  let entfernt = 0;
  let namen;
  try {
    namen = fs.readdirSync(wurzel);
  } catch (fehler) {
    return 0;
  }
  for (const name of namen) {
    const treffer = name.match(/^academy-spur-registry-(\d+)\.json$/);
    if (!treffer || pidLebt(treffer[1])) continue;
    const datei = path.join(wurzel, name);
    const stand = lesen(datei);
    for (const dir of stand.dirs) {
      const ziel = path.resolve(dir);
      if (!liegtIn(wurzel, ziel)) continue;
      try {
        fs.rmSync(ziel, { recursive: true, force: true, maxRetries: 3, retryDelay: 50 });
        if (!fs.existsSync(ziel)) entfernt += 1;
      } catch (fehler) { /* beim naechsten Lauf */ }
    }
    try { fs.rmSync(datei, { force: true }); } catch (fehler) { /* Register bleibt */ }
  }
  return entfernt;
}

function lebendigePfade(wurzel) {
  const leben = new Set();
  for (const name of fs.readdirSync(wurzel)) {
    const treffer = name.match(/^academy-spur-registry-(\d+)\.json$/);
    if (!treffer || !pidLebt(treffer[1])) continue;
    for (const dir of lesen(path.join(wurzel, name)).dirs) leben.add(path.resolve(dir));
  }
  return leben;
}

function altlastenEntfernen(optionen) {
  const opt = optionen || {};
  const wurzel = path.resolve(opt.basis || basisPfad());
  const anwenden = opt.anwenden === true;
  const leben = lebendigePfade(wurzel);
  const bericht = { entfernt: [], behalten: [], gesperrt: [] };
  for (const name of fs.readdirSync(wurzel)) {
    if (VERBOTEN.test(name) || name.startsWith(REGISTER_PREFIX)) {
      bericht.behalten.push(name);
      continue;
    }
    const ziel = path.join(wurzel, name);
    let stat;
    try { stat = fs.lstatSync(ziel); } catch (fehler) { continue; }
    if (stat.isSymbolicLink() || !stat.isDirectory()) continue;
    const scoped = name.match(SCOPED);
    const prefix = ALT_PREFIX.test(name);
    if (!scoped && !prefix) continue;
    if (scoped && pidLebt(scoped[1])) {
      bericht.behalten.push(name);
      continue;
    }
    if (leben.has(path.resolve(ziel))) {
      bericht.behalten.push(name);
      continue;
    }
    if (!anwenden) {
      bericht.entfernt.push(name);
      continue;
    }
    try {
      fs.rmSync(ziel, { recursive: true, force: true, maxRetries: 2, retryDelay: 50 });
      if (fs.existsSync(ziel)) bericht.gesperrt.push(name);
      else bericht.entfernt.push(name);
    } catch (fehler) {
      bericht.gesperrt.push(name);
    }
  }
  if (anwenden) verwaisteAufraeumen(wurzel);
  return bericht;
}

let exitHak = false;
function exitSichern() {
  if (exitHak) return;
  exitHak = true;
  process.on("exit", eigeneAufraeumen);
}

exitSichern();

module.exports = {
  anlegen,
  merken,
  aufraeumen,
  eigeneAufraeumen,
  umgebung,
  istBrowser,
  kindTemp,
  verwaisteAufraeumen,
  altlastenEntfernen,
  pidLebt,
  liegtIn,
  basisPfad
};
