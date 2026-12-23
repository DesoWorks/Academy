"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { evaluate, LOCAL_NOTE } = require("../scripts/release-gate");

test("nacktes 0.3.1 ist auf Kanal dev kein veröffentlichbarer Kandidat", () => {
  const errors = evaluate({
    release: true,
    channel: "dev",
    version: "0.3.1",
    commit: "91aac8c",
    builtAt: "2026-12-23T12:00:00.000Z"
  });
  assert.ok(errors.includes("dev-form"));
});

test("0.3.1-dev.11 ist kleiner als die installierte Stable-Form 0.3.1", () => {
  const errors = evaluate({
    release: true,
    channel: "dev",
    version: "0.3.1-dev.11",
    commit: "91aac8c",
    builtAt: "2026-12-23T12:00:00.000Z",
    base: "0.3.1"
  });
  assert.ok(errors.includes("not-ascending"));
});

test("eine schon vergebene DEV-Nummer wird abgewiesen", () => {
  const errors = evaluate({
    release: true,
    channel: "dev",
    version: "0.3.1-dev.10",
    commit: "abc",
    builtAt: "2026-12-23T12:00:00.000Z",
    base: "0.3.1-dev.9",
    taken: ["dev/v0.3.1-dev.10"]
  });
  assert.ok(errors.includes("already-released"));
});

test("ein aufsteigender, unvergebener DEV-Kandidat mit Commit besteht die Formprüfung", () => {
  const errors = evaluate({
    release: true,
    channel: "dev",
    version: "0.3.1-dev.11",
    commit: "91aac8c",
    builtAt: "2026-12-23T12:00:00.000Z",
    base: "0.3.1-dev.10",
    taken: ["dev/v0.3.1-dev.10"],
    payloadCommit: "91aac8c"
  });
  assert.deepEqual(errors, []);
});

test("fehlender Build-Commit und veralteter Payload-Index werden genannt", () => {
  const errors = evaluate({
    release: true,
    channel: "dev",
    version: "0.3.1-dev.11",
    commit: "",
    builtAt: "",
    payloadCommit: "older"
  });
  assert.ok(errors.includes("build-commit"));
  assert.ok(errors.includes("build-time"));
});

test("ein lokaler Build bleibt nur bestehen, wenn er als Nicht-Release gekennzeichnet ist", () => {
  assert.deepEqual(evaluate({
    release: false,
    channel: "dev",
    version: "0.3.1",
    buildInfo: { note: LOCAL_NOTE }
  }), []);
  assert.ok(evaluate({
    release: false,
    channel: "dev",
    version: "0.3.1",
    buildInfo: { note: "Wird vor jedem Build überschrieben. Kein Updatepaket." }
  }).includes("local-unmarked"));
});
