"use strict";
/* Vorschau der Lernplattform (Operation CLASSROOM) im isolierten QA-Profil.
   Das Profil liegt ausschliesslich unter %LOCALAPPDATA%\DesoWorks-QA\Academy-CLASSROOM.
   Das Nutzerprofil %APPDATA%\DesoWorks\Academy wird nie berührt. Weicht der Pfad ab, endet der Prozess.
   Kein Installer, kein Update-Check: Feed- und Kanalvariablen werden entfernt.
   Aufruf: node scripts/classroom-preview.js            startet Electron
           node scripts/classroom-preview.js --dry-run  prüft nur den Pfad und startet nichts */
const path = require("node:path");
const { spawn } = require("node:child_process");

const ROOT = path.join(__dirname, "..");

function erwartetesProfil(env) {
  if (!env.LOCALAPPDATA) return null;
  return path.join(env.LOCALAPPDATA, "DesoWorks-QA", "Academy-CLASSROOM");
}

function gleich(a, b) {
  return path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase();
}

function pruefeProfil(angefordert, env) {
  const soll = erwartetesProfil(env);
  if (!soll) return { ok: false, grund: "LOCALAPPDATA ist nicht gesetzt." };
  if (!angefordert || !gleich(angefordert, soll)) return { ok: false, grund: "Profilpfad weicht vom erlaubten QA-Pfad ab." };
  if (env.APPDATA && gleich(angefordert, path.join(env.APPDATA, "DesoWorks", "Academy"))) {
    return { ok: false, grund: "Das Nutzerprofil darf nicht verwendet werden." };
  }
  return { ok: true, pfad: soll };
}

function main(argv, env) {
  const soll = erwartetesProfil(env);
  const angefordert = env.ACADEMY_DATA_DIR || soll;
  const urteil = pruefeProfil(angefordert, env);
  if (!urteil.ok) {
    console.error("classroom-preview: Abbruch. " + urteil.grund);
    process.exit(2);
  }
  if (argv.includes("--dry-run")) {
    console.log("classroom-preview: Pfad geprüft, nichts gestartet. Profil: " + urteil.pfad);
    return;
  }
  const electron = require(path.join(ROOT, "node_modules", "electron"));
  const kind = Object.assign({}, env, {
    ACADEMY_DATA_DIR: urteil.pfad,
    ACADEMY_UPDATE_FEED: "",
    ACADEMY_CHANNEL: ""
  });
  delete kind.ACADEMY_UPDATE_FEED;
  delete kind.ACADEMY_CHANNEL;
  /* Der Hauptprozess liest ACADEMY_DATA_DIR (src/config.js, dataDirFrom). Zusätzlich wird der Pfad als Argument gesetzt. */
  const prozess = spawn(electron, [ROOT, "--user-data-dir=" + urteil.pfad], { env: kind, stdio: "inherit", cwd: ROOT });
  prozess.on("exit", (code) => process.exit(code == null ? 0 : code));
}

if (require.main === module) main(process.argv.slice(2), process.env);

module.exports = { pruefeProfil, erwartetesProfil };
