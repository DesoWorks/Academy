"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { BLOCKED_DEBUG_SWITCHES, applyDebugGuard } = require("../src/debug-guard");

function fakeApp(initial, options) {
  const switches = new Set(initial);
  const sticky = new Set((options && options.sticky) || []);
  const exits = [];
  return {
    isPackaged: Boolean(options && options.isPackaged),
    exits,
    switches,
    commandLine: {
      hasSwitch: (name) => switches.has(name),
      removeSwitch(name) {
        if (!sticky.has(name)) switches.delete(name);
      }
    },
    exit(code) {
      exits.push(code);
    }
  };
}

test("Die gesperrte Schalterliste ist vollständig", () => {
  assert.deepEqual([...BLOCKED_DEBUG_SWITCHES].sort(), [
    "inspect",
    "inspect-brk",
    "inspect-port",
    "inspect-publish-uid",
    "remote-debugging-pipe",
    "remote-debugging-port"
  ]);
});

test("Ungepackt ohne Umgebungsvariable ist der Guard ein No-op", () => {
  const app = fakeApp(["remote-debugging-port", "inspect"]);
  const result = applyDebugGuard(app, {});
  assert.deepEqual(result, { active: false });
  assert.equal(app.switches.has("remote-debugging-port"), true);
  assert.equal(app.switches.has("inspect"), true);
  assert.deepEqual(app.exits, []);
});

test("Mit ACADEMY_DEBUG_GUARD=1 werden alle Debug-Schalter entfernt", () => {
  const app = fakeApp(BLOCKED_DEBUG_SWITCHES);
  const result = applyDebugGuard(app, { ACADEMY_DEBUG_GUARD: "1" });
  assert.equal(result.active, true);
  assert.equal(result.refused, false);
  assert.deepEqual([...result.removed].sort(), [...BLOCKED_DEBUG_SWITCHES].sort());
  for (const name of BLOCKED_DEBUG_SWITCHES) assert.equal(app.switches.has(name), false, name);
  assert.deepEqual(app.exits, []);
});

test("Gepackt ist der Guard ohne Umgebungsvariable aktiv", () => {
  const app = fakeApp(["remote-debugging-port"], { isPackaged: true });
  const result = applyDebugGuard(app, {});
  assert.equal(result.active, true);
  assert.equal(result.refused, false);
  assert.equal(app.switches.has("remote-debugging-port"), false);
});

test("Ein Schalter, der nicht entfernt werden kann, verweigert den Start mit Exit 78", () => {
  const app = fakeApp(["remote-debugging-port", "inspect"], { sticky: ["remote-debugging-port"] });
  const result = applyDebugGuard(app, { ACADEMY_DEBUG_GUARD: "1" });
  assert.equal(result.active, true);
  assert.equal(result.refused, true);
  assert.deepEqual(result.remaining, ["remote-debugging-port"]);
  assert.deepEqual(app.exits, [78]);
});

test("Normale Schalter bleiben unberührt", () => {
  const app = fakeApp(["disable-http-cache", "remote-debugging-port"]);
  const result = applyDebugGuard(app, { ACADEMY_DEBUG_GUARD: "1" });
  assert.equal(result.refused, false);
  assert.equal(app.switches.has("disable-http-cache"), true);
  assert.equal(app.switches.has("remote-debugging-port"), false);
});
