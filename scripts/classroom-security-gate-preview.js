"use strict";
/* Isolierte SECURITY-GATE-Vorschau. Nur dieses QA-Profil.
   Laufende Learning-Flow-Fenster und Nutzerprofile werden nicht angefasst.
   Kein Installer, kein Update-Feed. */
const path = require("node:path");
const { spawn, execFileSync } = require("node:child_process");

const PROFIL = "Academy-CLASSROOM-SECURITY-GATE";
const PROFIL_BULKHEAD = "Academy-CLASSROOM-BULKHEAD";
const PROFIL_HARD_LOCK = "Academy-CLASSROOM-HARD-LOCK";
const TITEL = "DesoWorks Academy – SECURITY GATE";
const MODEL_ID = "dev.desoworks.academy-security-gate";
const ROOT = path.join(__dirname, "..");

function profilName(argv) {
  if (argv && argv.includes("--hard-lock")) return PROFIL_HARD_LOCK;
  return argv && argv.includes("--bulkhead") ? PROFIL_BULKHEAD : PROFIL;
}

function titelFuer(argv) {
  if (argv && argv.includes("--hard-lock")) return "DesoWorks Academy – HARD LOCK";
  return TITEL;
}

function modelFuer(argv) {
  if (argv && argv.includes("--hard-lock")) return "dev.desoworks.academy-hard-lock";
  return MODEL_ID;
}

function erwartetesProfil(env, argv) {
  if (!env.LOCALAPPDATA) return null;
  return path.join(env.LOCALAPPDATA, "DesoWorks-QA", profilName(argv));
}

function gleich(a, b) {
  return path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase();
}

function pruefeProfil(angefordert, env, argv) {
  const soll = erwartetesProfil(env, argv);
  if (!soll) return { ok: false, grund: "LOCALAPPDATA ist nicht gesetzt." };
  if (!angefordert || !gleich(angefordert, soll)) return { ok: false, grund: "Profilpfad weicht vom erlaubten QA-Pfad ab." };
  const verboten = [];
  if (env.APPDATA) verboten.push(path.join(env.APPDATA, "DesoWorks", "Academy"));
  if (env.LOCALAPPDATA) {
    [
      "Academy-CLASSROOM",
      "Academy-CLASSROOM-FUSION",
      "Academy-CLASSROOM-DUEL-JARVIS",
      "Academy-CLASSROOM-DUEL-TERMINUS",
      "Academy-CLASSROOM-LEARNING-FLOW",
      "Academy-CLASSROOM-LEARNING-FLOW-II",
      "Academy-CLASSROOM-LEARNING-FLOW-ABSCHLUSS",
      "Academy-CLASSROOM-SECURITY-GATE",
      "Academy-CLASSROOM-BULKHEAD",
      "Academy-CLASSROOM-HARD-LOCK"
    ].filter(function (name) { return name !== profilName(argv); }).forEach(function (name) {
      verboten.push(path.join(env.LOCALAPPDATA, "DesoWorks-QA", name));
    });
  }
  for (const kandidat of verboten) {
    if (gleich(angefordert, kandidat)) return { ok: false, grund: "Dieses Profil ist für diese Vorschau gesperrt." };
  }
  return { ok: true, pfad: soll };
}

function kurzCommit() {
  return execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: ROOT, encoding: "utf8" }).trim();
}

function main(argv, env) {
  const soll = erwartetesProfil(env, argv);
  const angefordert = env.ACADEMY_DATA_DIR || soll;
  const urteil = pruefeProfil(angefordert, env, argv);
  if (!urteil.ok) {
    console.error("classroom-security-gate-preview: Abbruch. " + urteil.grund);
    process.exit(2);
  }
  if (argv.includes("--dry-run")) {
    console.log("classroom-security-gate-preview: Pfad geprüft, nichts gestartet. Profil: " + urteil.pfad);
    return;
  }
  const kurz = kurzCommit();
  const electron = require(path.join(ROOT, "node_modules", "electron"));
  const kind = Object.assign({}, env, {
    ACADEMY_DATA_DIR: urteil.pfad,
    ACADEMY_ALLOW_PARALLEL: "1",
    ACADEMY_APP_USER_MODEL_ID: modelFuer(argv),
    ACADEMY_WINDOW_TITLE: titelFuer(argv) + " – " + kurz,
    ACADEMY_DEV_STAND: (argv.includes("--hard-lock") ? "DEV HARD LOCK " : "DEV SECURITY GATE ") + kurz,
    ACADEMY_START_URL: "academy://app/module.html?lernstart=e1#desoworks.fachinformatiker-systemintegration",
    ACADEMY_WINDOW_X: env.ACADEMY_WINDOW_X || "120",
    ACADEMY_WINDOW_Y: env.ACADEMY_WINDOW_Y || "72"
  });
  delete kind.ACADEMY_UPDATE_FEED;
  delete kind.ACADEMY_CHANNEL;
  const prozess = spawn(electron, [ROOT, "--user-data-dir=" + urteil.pfad], {
    env: kind,
    stdio: "ignore",
    cwd: ROOT,
    detached: true,
    windowsHide: false
  });
  prozess.unref();
  console.log("classroom-security-gate-preview: gestartet. pid " + prozess.pid + " titel " + kind.ACADEMY_WINDOW_TITLE);
}

if (require.main === module) main(process.argv.slice(2), process.env);

module.exports = { pruefeProfil, erwartetesProfil, PROFIL, TITEL };
