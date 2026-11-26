"use strict";

/* Gemeinsame Zustandsmaschine. Kein DOM, keine Fachregel, kein Speicherkanal.
   Eine Fachregel liefert nur ein Urteil. Sichtbar wird es erst nach check(). */

const SCHEMA = "academy.learn.v1";

const COPY = Object.freeze({
  unbeantwortet: { title: "Nicht beantwortet", detail: "Eine erforderliche Antwort fehlt", symbol: "○" },
  beantwortet: { title: "Beantwortet – nicht geprüft", detail: "Die Antwort wartet auf die Auswertung", symbol: "●" },
  richtig: { title: "Richtig", detail: "", symbol: "✓" },
  falsch: { title: "Falsch", detail: "", symbol: "✕" },
  teilweise: { title: "Teilweise richtig", detail: "", symbol: "◐" },
  geaendert: { title: "Nach der Prüfung geändert", detail: "Bitte erneut prüfen", symbol: "↻" }
});

const VERDICTS = new Set(["richtig", "falsch", "teilweise"]);
const NEUTRAL = new Set(["unbeantwortet", "beantwortet", "geaendert"]);
const SINGLE = new Set(["single", "bool"]);

function clone(value) {
  if (value == null) return value;
  return JSON.parse(JSON.stringify(value));
}

function same(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}

function isIPv4(value) {
  if (typeof value !== "string") return false;
  const parts = value.trim().split(".");
  if (parts.length !== 4) return false;
  return parts.every((part) => /^\d{1,3}$/.test(part) && Number(part) <= 255 && String(Number(part)) === part);
}

function isDecimal(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim().replace(",", ".");
  return /^-?\d+(?:\.\d+)?$/.test(trimmed) && Number.isFinite(Number(trimmed));
}

function blank(type) {
  if (type === "multi") return [];
  if (type === "match") return {};
  return "";
}

function filled(type, value) {
  if (type === "single" || type === "bool" || type === "text") return typeof value === "string" && value.trim() !== "";
  if (type === "number") return isDecimal(value);
  if (type === "ip") return isIPv4(value);
  if (type === "multi") return Array.isArray(value) && value.length > 0;
  if (type === "match") {
    return value && typeof value === "object" && !Array.isArray(value)
      && Object.keys(value).length > 0
      && Object.values(value).every((entry) => typeof entry === "string" && entry !== "");
  }
  return false;
}

function compositeReady(parts) {
  return Array.isArray(parts) && parts.length > 0 && parts.every((part) => filled(part.type, part.value));
}

function snapshot(task) {
  if (task.type === "composite") {
    return (task.parts || []).map((part) => ({ id: part.id, value: part.value }));
  }
  return task.value;
}

function stateOf(task) {
  const ready = task.type === "composite" ? compositeReady(task.parts) : filled(task.type, task.value);
  if (!ready) return "unbeantwortet";
  if (task.checkedValue == null || !VERDICTS.has(task.verdict)) return "beantwortet";
  return same(snapshot(task), task.checkedValue) ? task.verdict : "geaendert";
}

function formatHint(task) {
  if (task.type === "ip" && typeof task.value === "string" && task.value.trim() && !isIPv4(task.value)) {
    return "Das ist noch keine gültige IPv4-Adresse. Das ist kein Fachurteil.";
  }
  if (task.type === "number" && typeof task.value === "string" && task.value.trim() && !isDecimal(task.value)) {
    return "Das ist noch keine Zahl. Das ist kein Fachurteil.";
  }
  return "";
}

function createTask(type, id) {
  return {
    id: id || type,
    type,
    value: blank(type),
    parts: type === "composite" ? [] : null,
    checkedValue: null,
    verdict: null,
    partVerdicts: null
  };
}

function setValue(task, value) {
  const next = clone(task);
  next.value = clone(value);
  return next;
}

function setPart(task, partId, value) {
  const next = clone(task);
  next.parts = (next.parts || []).map((part) => part.id === partId ? Object.assign({}, part, { value: clone(value) }) : part);
  return next;
}

function check(task, rule) {
  if (stateOf(task) === "unbeantwortet") return { task: clone(task), accepted: false, reason: "unbeantwortet" };
  const result = rule(task);
  if (!result || !VERDICTS.has(result.verdict)) {
    const error = new Error("Die Fachregel hat kein gültiges Urteil geliefert.");
    error.code = "bad-rule";
    throw error;
  }
  if (result.verdict === "teilweise" && SINGLE.has(task.type)) {
    const error = new Error("Eine Einfachauswahl hat kein Teilergebnis.");
    error.code = "bad-rule";
    throw error;
  }
  const next = clone(task);
  next.verdict = result.verdict;
  next.partVerdicts = result.parts || null;
  next.checkedValue = clone(snapshot(task));
  return { task: next, accepted: true, reason: "" };
}

function reset(task) {
  const next = createTask(task.type, task.id);
  if (task.type === "composite") {
    next.parts = (task.parts || []).map((part) => ({ id: part.id, type: part.type, value: blank(part.type) }));
  }
  return next;
}

function statusLine(task) {
  const state = stateOf(task);
  const copy = COPY[state];
  return {
    state,
    title: copy.title,
    detail: copy.detail,
    symbol: copy.symbol,
    reveal: !NEUTRAL.has(state),
    hint: formatHint(task)
  };
}

function schemaRank(schema) {
  const match = /^academy\.learn\.v(\d+)$/.exec(String(schema || ""));
  return match ? Number(match[1]) : 0;
}

function emptyDocument() {
  return { schema: SCHEMA, example: true, tasks: {}, closed: {} };
}

function readDocument(raw) {
  if (!raw) return emptyDocument();
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    return emptyDocument();
  }
  if (!parsed || typeof parsed !== "object" || parsed.schema !== SCHEMA) return emptyDocument();
  return {
    schema: SCHEMA,
    example: true,
    tasks: parsed.tasks && typeof parsed.tasks === "object" ? parsed.tasks : {},
    closed: parsed.closed && typeof parsed.closed === "object" ? parsed.closed : {}
  };
}

function acceptWrite(existingRaw, next) {
  if (!next || next.schema !== SCHEMA) return false;
  if (!existingRaw) return true;
  let existing;
  try {
    existing = JSON.parse(existingRaw);
  } catch (error) {
    return true;
  }
  if (!existing || !existing.schema) return true;
  return schemaRank(existing.schema) <= schemaRank(SCHEMA);
}

const api = {
  SCHEMA,
  COPY,
  stateOf,
  statusLine,
  createTask,
  setValue,
  setPart,
  check,
  reset,
  filled,
  isIPv4,
  isDecimal,
  same,
  emptyDocument,
  readDocument,
  acceptWrite
};

if (typeof module === "object" && module.exports) module.exports = api;
if (typeof globalThis !== "undefined") globalThis.AcademyLearn = api;
