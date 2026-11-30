"use strict";

// N-2: Chromium und Node nehmen Debug-Schalter aus der Kommandozeile an, auch wenn devTools:false gesetzt ist.
// Die gepackte Academy entfernt sie vor "ready" und verweigert den Start, wenn einer bleibt.
// Ungepackt ist der Guard nur mit ACADEMY_DEBUG_GUARD=1 aktiv, damit Tests ihn pruefen koennen.

const BLOCKED_DEBUG_SWITCHES = Object.freeze([
  "remote-debugging-port",
  "remote-debugging-pipe",
  "inspect",
  "inspect-brk",
  "inspect-port",
  "inspect-publish-uid"
]);

const EXIT_REFUSED = 78;

function applyDebugGuard(app, env) {
  const environment = env || {};
  if (!(app && app.isPackaged === true) && environment.ACADEMY_DEBUG_GUARD !== "1") {
    return { active: false };
  }
  const removed = [];
  for (const name of BLOCKED_DEBUG_SWITCHES) {
    app.commandLine.removeSwitch(name);
    if (!app.commandLine.hasSwitch(name)) removed.push(name);
  }
  const remaining = BLOCKED_DEBUG_SWITCHES.filter((name) => app.commandLine.hasSwitch(name));
  if (remaining.length > 0) {
    app.exit(EXIT_REFUSED);
    return { active: true, refused: true, remaining };
  }
  return { active: true, refused: false, removed };
}

module.exports = { BLOCKED_DEBUG_SWITCHES, EXIT_REFUSED, applyDebugGuard };
