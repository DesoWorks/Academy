"use strict";
/* Isolierte DESIGN-DUEL-Vorschau. Nur dieses QA-Profil.
   Nutzerprofil und die CLASSROOM-QA-Instanz werden abgelehnt.
   Kein Installer, kein Update-Feed. */
const path = require("node:path");
const { spawn, execFileSync } = require("node:child_process");

const PROFIL = "Academy-CLASSROOM-DUEL-JARVIS";
const TITEL = "DesoWorks Academy – DESIGN DUEL A – JARVIS";
const MODEL_ID = "dev.desoworks.academy-duel-a";
const FREMD = "Academy-CLASSROOM-DUEL-TERMINUS";
const ROOT = path.join(__dirname, "..");

function erwartetesProfil(env) {
  if (!env.LOCALAPPDATA) return null;
  return path.join(env.LOCALAPPDATA, "DesoWorks-QA", PROFIL);
}

function gleich(a, b) {
  return path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase();
}

function pruefeProfil(angefordert, env) {
  const soll = erwartetesProfil(env);
  if (!soll) return { ok: false, grund: "LOCALAPPDATA ist nicht gesetzt." };
  if (!angefordert || !gleich(angefordert, soll)) return { ok: false, grund: "Profilpfad weicht vom erlaubten QA-Pfad ab." };
  const verboten = [];
  if (env.APPDATA) verboten.push(path.join(env.APPDATA, "DesoWorks", "Academy"));
  if (env.LOCALAPPDATA) {
    verboten.push(path.join(env.LOCALAPPDATA, "DesoWorks-QA", "Academy-CLASSROOM"));
    verboten.push(path.join(env.LOCALAPPDATA, "DesoWorks-QA", FREMD));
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
  const soll = erwartetesProfil(env);
  const angefordert = env.ACADEMY_DATA_DIR || soll;
  const urteil = pruefeProfil(angefordert, env);
  if (!urteil.ok) {
    console.error("classroom-duel-preview: Abbruch. " + urteil.grund);
    process.exit(2);
  }
  if (argv.includes("--dry-run")) {
    console.log("classroom-duel-preview: Pfad geprüft, nichts gestartet. Profil: " + urteil.pfad);
    return;
  }
  const kurz = kurzCommit();
  const electron = require(path.join(ROOT, "node_modules", "electron"));
  const kind = Object.assign({}, env, {
    ACADEMY_DATA_DIR: urteil.pfad,
    ACADEMY_ALLOW_PARALLEL: "1",
    ACADEMY_APP_USER_MODEL_ID: MODEL_ID,
    ACADEMY_WINDOW_TITLE: TITEL + " – " + kurz,
    ACADEMY_DEV_STAND: "DEV DESIGN DUEL A JARVIS" + " " + kurz,
    ACADEMY_START_URL: "academy://app/module.html#desoworks.fachinformatiker-systemintegration",
    ACADEMY_WINDOW_X: env.ACADEMY_WINDOW_X || "40",
    ACADEMY_WINDOW_Y: env.ACADEMY_WINDOW_Y || "40"
  });
  delete kind.ACADEMY_UPDATE_FEED;
  delete kind.ACADEMY_CHANNEL;
  const prozess = spawn(electron, [ROOT, "--user-data-dir=" + urteil.pfad], {
    env: kind,
    stdio: "inherit",
    cwd: ROOT
  });
  prozess.on("exit", (code) => process.exit(code == null ? 0 : code));
}

if (require.main === module) main(process.argv.slice(2), process.env);

module.exports = { pruefeProfil, erwartetesProfil, PROFIL, TITEL };
