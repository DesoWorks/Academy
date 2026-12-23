"use strict";

const migration = require("./d1-migration");
const MODULE_ID = "desoworks.fachinformatiker-systemintegration";
const PROFILE = "local";
const PREFIX = `classroom.d1.${PROFILE}.`;
const MAX_BYTES = 1500000;
const SOURCES = ["indexedDb", "localStorage", "legacy"];

function check(ok, code) {
  if (!ok) throw new Error(code);
}

function record(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function parse(text) {
  check(typeof text === "string" && Buffer.byteLength(text) <= MAX_BYTES, "invalid-size");
  let doc;
  try { doc = JSON.parse(text); } catch { throw new Error("invalid-document"); }
  const p = doc?.progress;
  check(doc?.schema === migration.STORE_SCHEMA && doc.moduleId === MODULE_ID &&
    p?.schema === "classroom.progress.v1" && (p.position === null || (record(p.position) &&
    typeof p.position.lessonId === "string" && typeof p.position.sectionId === "string")) &&
    [p.ui, p.sectionsSeen, p.drafts, p.tasks, p.closed, p.hints, doc.legacy].every(record) &&
    typeof doc.legacy.imported === "boolean" && Array.isArray(doc.attempts) && Array.isArray(doc.reports), "invalid-document");
  const ids = new Set();
  for (const a of doc.attempts) {
    check(a?.schema === "classroom.attempt.v1" && typeof a.id === "string" && a.id.trim() &&
      typeof a.taskId === "string" && a.taskId.trim() && !("moduleId" in a && a.moduleId !== MODULE_ID) &&
      !ids.has(a.id), "invalid-attempt");
    ids.add(a.id);
  }
  return doc;
}

// Only the Core supplies source snapshots and the export clock, never a renderer plan.
async function planImport(inputs, at = new Date().toISOString()) {
  check(new Date(at).toISOString() === at, "invalid-clock");
  for (const name of SOURCES) {
    const source = inputs[name];
    if (source?.status !== "present") continue;
    check(typeof source.text === "string" && Buffer.byteLength(source.text) <= MAX_BYTES, "invalid-source");
    if (name !== "legacy") parse(source.text); // before the legacy reader could repair invalid v1 fields
  }
  const plan = await migration.decideImport({ indexedDb: inputs.indexedDb, localStorage: inputs.localStorage,
    legacy: inputs.legacy, profileId: PROFILE, moduleId: MODULE_ID, clock: () => at });
  check(plan.action !== "halt", "source-" + plan.reason);
  const mark = { profileId: PROFILE, moduleId: MODULE_ID, checksums: plan.checksums,
    importId: migration.importIdOf(PROFILE, MODULE_ID, plan.checksums) };
  const text = migration.exportCompatible(plan.document);
  if (plan.document !== null) parse(text);
  return { action: plan.action, mark, text, at };
}

function createTarget(registry) {
  check(registry.available, "registry-unavailable");
  const { db } = registry;
  const read = db.prepare("SELECT value FROM module_kv WHERE module_id=? AND key=?");
  const write = db.prepare(`INSERT INTO module_kv(module_id,key,value,updated_at) VALUES(?,?,?,?)
    ON CONFLICT(module_id,key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at`);
  const get = (key) => read.get(MODULE_ID, PREFIX + key)?.value;
  function put(key, value) {
    write.run(MODULE_ID, PREFIX + key, value, registry.now().toISOString());
    check(get(key) === value, "readback-mismatch");
  }
  function transaction(fn) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = fn();
      db.exec("COMMIT");
      return result;
    } catch (error) {
      if (db.isTransaction) db.exec("ROLLBACK");
      throw error;
    }
  }
  function current(staging = false) {
    const active = get("active");
    const raw = get("mark");
    if (active === undefined && raw === undefined) return null;
    check(active !== undefined && raw !== undefined, "inconsistent-target");
    if (!staging) check(get("inactive") === undefined, "pending-diverges");
    const mark = JSON.parse(raw);
    check(mark.moduleId === MODULE_ID && mark.profileId === PROFILE &&
      SOURCES.every((name) => typeof mark.checksums[name] === "string" && /^(?:[a-f0-9]{64})?$/.test(mark.checksums[name])) &&
      mark.importId === migration.importIdOf(PROFILE, MODULE_ID, mark.checksums), "invalid-mark");
    if (active === "null") check(SOURCES.every((name) => !mark.checksums[name]), "invalid-empty");
    else parse(active);
    return { mark, active };
  }
  function existing(mark) {
    const pending = get("inactive");
    if (pending !== undefined) {
      let prior;
      try { prior = JSON.parse(pending); } catch { /* conflict */ }
      check(prior?.mark?.importId === mark.importId, "pending-diverges");
    }
    const slot = current(true);
    if (!slot) return false;
    // Only the validated null sentinel can have an empty source mark and yield its slot.
    if (slot.active === "null" && slot.mark.importId !== mark.importId) return false;
    check(slot.mark.importId === mark.importId, "occupied-diverges");
    check(pending === undefined, "pending-diverges");
    return true;
  }
  // Core maintenance only: compare the exact pending bytes observed by the operator.
  function discardPending(expectedDigest) {
    return transaction(() => {
      const pending = get("inactive");
      check(pending !== undefined, "no-pending");
      check(migration.sha256(pending) === expectedDigest, "pending-diverges");
      const before = [get("active"), get("mark")];
      db.prepare("DELETE FROM module_kv WHERE module_id=? AND key=?").run(MODULE_ID, PREFIX + "inactive");
      check(get("inactive") === undefined && before[0] === get("active") && before[1] === get("mark"), "discard-mismatch");
      return "discarded";
    });
  }
  async function migrate(inputs, at, expected, authorized = () => true) {
    const { mark, text } = await planImport(inputs, at);
    if (expected !== undefined) check(text === expected, "export-mismatch");
    const staged = JSON.stringify({ mark, text });
    // A durable inactive row survives process loss. A retry re-derives the document from the source.
    const already = transaction(() => {
      check(authorized(), "frame-denied");
      if (existing(mark)) return true;
      put("inactive", staged);
      return false;
    });
    if (already) return "already-imported";
    return transaction(() => {
      check(authorized(), "frame-denied");
      if (existing(mark)) return "already-imported";
      check(get("inactive") === staged, "readback-mismatch");
      put("active", text);
      put("mark", JSON.stringify(mark));
      db.prepare("DELETE FROM module_kv WHERE module_id=? AND key=?").run(MODULE_ID, PREFIX + "inactive");
      check(current()?.active === text && get("mark") === JSON.stringify(mark), "activation-mismatch");
      return "activated";
    });
  }
  function load() {
    const slot = current();
    check(slot, "not-adopted");
    return slot.active === "null" ? null : slot.active;
  }
  function save(text, expected) {
    const next = parse(text);
    return transaction(() => {
      const previous = load();
      if (expected !== undefined) check(previous === expected, "stale-target");
      const before = JSON.parse(previous);
      if (before) {
        check(before.attempts.every((item, index) => JSON.stringify(item) === JSON.stringify(next.attempts[index])), "attempts-changed");
        check(JSON.stringify(before.legacy) === JSON.stringify(next.legacy), "legacy-changed");
      }
      const saved = JSON.stringify(next);
      put("active", saved);
      return saved;
    });
  }
  return Object.freeze({ migrate, load, save, discardPending });
}

module.exports = { createTarget, planImport, MODULE_ID, PREFIX, MAX_BYTES };
