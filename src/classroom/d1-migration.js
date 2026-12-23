"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

function loadClassroomModule(relative) {
  const packaged = path.join(process.resourcesPath || "", "academy-modules", relative);
  const source = path.join(__dirname, "..", "..", "modules", relative);
  return require(fs.existsSync(packaged) ? packaged : source);
}

const speicher = loadClassroomModule("fachinformatiker-systemintegration/web/js/classroom-speicher.js");
const daten = loadClassroomModule("fachinformatiker-systemintegration/web/js/daten.js");

const STORE_SCHEMA = "classroom.store.v1";
const SAME_ORIGIN_REMOVAL = false;

function sha256(text) {
  return crypto.createHash("sha256").update(Buffer.from(String(text), "utf8")).digest("hex");
}

function classifyDocument(text, moduleId) {
  const digest = sha256(text);
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    return { state: "corrupt", sha256: digest };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) || !parsed.schema) {
    return { state: "corrupt", sha256: digest };
  }
  if (parsed.schema !== STORE_SCHEMA) return { state: "unknown-schema", sha256: digest };
  if (parsed.moduleId !== moduleId) {
    return { state: "foreign-module", sha256: digest };
  }
  return { state: "present", sha256: digest, text, document: parsed };
}

function readOne(source) {
  if (source && source.status === "missing" && !Object.hasOwn(source, "text") && !source.error) {
    return { state: "missing" };
  }
  if (!source || source.error || source.status !== "present" || typeof source.text !== "string") {
    return { state: "error", sha256: typeof source?.text === "string" ? sha256(source.text) : "" };
  }
  return null;
}

function inspectSource(source, moduleId) {
  const direct = readOne(source);
  if (direct) return direct;
  if (source.status !== "present") {
    return { state: "error" };
  }
  return classifyDocument(source.text, moduleId);
}

function inspectLegacy(source) {
  const direct = readOne(source);
  if (direct) return direct;
  if (!source || source.status !== "present") return { state: "error" };
  const digest = sha256(source.text);
  let parsed;
  try {
    parsed = JSON.parse(source.text);
  } catch (error) {
    return { state: "corrupt", sha256: digest };
  }
  const record = (value) => !!value && typeof value === "object" && !Array.isArray(value);
  if (!record(parsed) || !record(parsed.lf01) ||
      ("texte" in parsed.lf01 && !record(parsed.lf01.texte)) || ("tasks" in parsed && !record(parsed.tasks))) {
    return { state: "corrupt", sha256: digest };
  }
  return { state: "present", sha256: digest, text: source.text, document: parsed };
}

function slotKey(profileId, moduleId) {
  return String(profileId) + "\0" + String(moduleId);
}

function importIdOf(profileId, moduleId, checksums) {
  return sha256([profileId, moduleId, checksums.indexedDb, checksums.localStorage, checksums.legacy].join("|"));
}

function checksumOf(source) {
  return source && source.sha256 ? source.sha256 : "";
}

function documentsEqual(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}

async function adoptLegacy(rawText, moduleId, clock) {
  let written = null;
  const backend = {
    art: "memory",
    lade() { return Promise.resolve(null); },
    schreibe(text) {
      written = text;
      return Promise.resolve(true);
    }
  };
  const legacyStorage = {
    getItem(key) { return key === speicher.LEGACY_KEY ? rawText : null; },
    setItem() { throw new Error("Der Altimport schreibt nicht in die Quelle."); }
  };
  const adapter = speicher.erzeuge({
    moduleId,
    clock,
    backend,
    legacyStorage,
    daten
  });
  const document = await adapter.lade();
  if (!Array.isArray(document.attempts) || document.attempts.length !== 0) {
    const error = new Error("Der Altimport hat Versuche erzeugt. Es wird nichts aktiviert.");
    error.code = "legacy-attempts";
    throw error;
  }
  if (written && JSON.parse(written).attempts.length !== 0) {
    const error = new Error("Der Altimport hat Versuche geschrieben. Es wird nichts aktiviert.");
    error.code = "legacy-attempts";
    throw error;
  }
  return document;
}

async function decideImport(input) {
  const moduleId = input.moduleId;
  const indexedDb = inspectSource(input.indexedDb, moduleId);
  const localStorage = inspectSource(input.localStorage, moduleId);
  const legacy = inspectLegacy(input.legacy);
  const sources = { indexedDb, localStorage, legacy };
  const checksums = {
    indexedDb: checksumOf(indexedDb),
    localStorage: checksumOf(localStorage),
    legacy: checksumOf(legacy)
  };
  const blocked = [indexedDb, localStorage, legacy].find((source) =>
    source.state === "error" || source.state === "corrupt" || source.state === "unknown-schema" || source.state === "foreign-module"
  );
  if (blocked) {
    return { action: "halt", reason: blocked.state, sources, checksums, document: null };
  }
  const v1 = [indexedDb, localStorage].filter((source) => source.state === "present");
  if (v1.length === 2 && v1[0].sha256 !== v1[1].sha256) {
    return { action: "halt", reason: "divergent", sources, checksums, document: null };
  }
  if (v1.length > 0) {
    const document = legacy.state === "present"
      ? await adoptV1WithLegacy(v1[0].text, input.legacy.text, moduleId, input.clock)
      : JSON.parse(JSON.stringify(v1[0].document));
    if (!Array.isArray(document.attempts)) {
      return { action: "halt", reason: "attempts-missing", sources, checksums, document: null };
    }
    return {
      action: "adopt-v1",
      reason: v1.length === 2 ? "identical" : "single-v1",
      sources,
      checksums,
      document,
      importId: importIdOf(input.profileId, moduleId, checksums)
    };
  }
  if (legacy.state === "present") {
    const document = await adoptLegacy(input.legacy.text, moduleId, input.clock);
    return {
      action: "adopt-legacy",
      reason: "lf01-only",
      sources,
      checksums,
      document,
      importId: importIdOf(input.profileId, moduleId, checksums)
    };
  }
  return { action: "empty-start", reason: "all-missing", sources, checksums, document: null };
}

async function adoptV1WithLegacy(v1Text, legacyText, moduleId, clock) {
  const before = JSON.parse(v1Text);
  const beforeAttempts = Array.isArray(before.attempts) ? before.attempts.map((item) => item.id) : [];
  const backend = {
    art: "memory",
    lade() { return Promise.resolve(v1Text); },
    schreibe() { return Promise.resolve(true); }
  };
  const legacyStorage = {
    getItem(key) { return key === speicher.LEGACY_KEY ? legacyText : null; },
    setItem() { throw new Error("Der Altimport schreibt nicht in die Quelle."); }
  };
  const adapter = speicher.erzeuge({ moduleId, backend, legacyStorage, daten, clock });
  const document = await adapter.lade();
  const after = Array.isArray(document.attempts) ? document.attempts.map((item) => item.id) : [];
  if (after.length !== beforeAttempts.length || after.some((id, index) => id !== beforeAttempts[index])) {
    const error = new Error("Vorhandene Versuche wurden ersetzt. Es wird nichts aktiviert.");
    error.code = "attempts-changed";
    throw error;
  }
  return document;
}

function createTarget() {
  return { slots: new Map() };
}

function restoreSlot(target, profileId, moduleId, active, mark) {
  if (!target || !active || !mark || !mark.importId) return false;
  target.slots.set(slotKey(profileId, moduleId), {
    inactive: null,
    active: JSON.parse(JSON.stringify(active)),
    mark: JSON.parse(JSON.stringify(mark))
  });
  return true;
}

function readActive(target, profileId, moduleId) {
  const slot = target.slots.get(slotKey(profileId, moduleId));
  return slot && slot.active ? JSON.parse(JSON.stringify(slot.active)) : null;
}

function commitImport(target, plan, input) {
  if (!plan || plan.action === "halt" || plan.action === "empty-start") {
    return { activated: false, reason: plan ? plan.reason : "halt", active: readActive(target, input.profileId, input.moduleId) };
  }
  const key = slotKey(input.profileId, input.moduleId);
  const slot = target.slots.get(key) || { inactive: null, active: null, mark: null };
  if (slot.mark && slot.mark.importId === plan.importId) {
    return { activated: false, reason: "already-imported", active: JSON.parse(JSON.stringify(slot.active)) };
  }
  if (slot.active && slot.mark && slot.mark.importId !== plan.importId) {
    return { activated: false, reason: "occupied-diverges", active: JSON.parse(JSON.stringify(slot.active)) };
  }
  const expected = JSON.parse(JSON.stringify(plan.document));
  slot.inactive = JSON.parse(JSON.stringify(expected));
  if (!documentsEqual(slot.inactive, expected)) {
    slot.inactive = null;
    target.slots.set(key, slot);
    return { activated: false, reason: "readback-mismatch", active: slot.active };
  }
  if (input.failActivation === true) {
    slot.inactive = null;
    target.slots.set(key, slot);
    return { activated: false, reason: "activation-aborted", active: slot.active ? JSON.parse(JSON.stringify(slot.active)) : null };
  }
  slot.active = slot.inactive;
  slot.mark = {
    importId: plan.importId,
    profileId: input.profileId,
    moduleId: input.moduleId,
    checksums: plan.checksums
  };
  slot.inactive = null;
  target.slots.set(key, slot);
  return { activated: true, reason: plan.reason, active: JSON.parse(JSON.stringify(slot.active)) };
}

function exportCompatible(document) {
  return JSON.stringify(document);
}

async function readWithOldAdapter(text, moduleId) {
  let stored = text;
  const backend = {
    art: "memory",
    lade() { return Promise.resolve(stored); },
    schreibe(next) {
      stored = next;
      return Promise.resolve(true);
    }
  };
  const adapter = speicher.erzeuge({
    moduleId,
    backend,
    legacyStorage: { getItem() { return null; }, setItem() { throw new Error("Quelle bleibt unverändert."); } },
    daten
  });
  return adapter.lade();
}

module.exports = {
  STORE_SCHEMA,
  SAME_ORIGIN_REMOVAL,
  LEGACY_KEY: speicher.LEGACY_KEY,
  sha256,
  importIdOf,
  decideImport,
  createTarget,
  restoreSlot,
  readActive,
  commitImport,
  slotKey,
  moduleSpeicherPath: path.join("modules", "fachinformatiker-systemintegration", "web", "js", "classroom-speicher.js"),
  exportCompatible,
  readWithOldAdapter
};
