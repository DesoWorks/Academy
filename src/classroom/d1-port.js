"use strict";

const { MODULE_ID } = require("./d1-target");
const URL = `academy://${MODULE_ID}/__d1_probe__.html`;
const issued = new WeakSet();

const ORIGIN = `academy://${MODULE_ID}`;
function productHost(host) {
  return host.origin === "academy://app" && /^academy:\/\/app\/module\.html(?:[?#]|$)/.test(host.url);
}

// Capture the actual Electron child, not coordinates from a renderer message.
function identity(contents, frame, product) {
  const parent = contents.mainFrame;
  const token = frame.frameToken;
  const pid = frame.processId;
  const url = frame.url;
  return function valid() {
    try {
      const location = product ? productHost(parent) && frame.origin === ORIGIN &&
        (url === ORIGIN + "/index.html" || url.startsWith(ORIGIN + "/index.html?")) :
        parent.url === URL && url === URL && frame.origin === "null";
      return location && !contents.isDestroyed() && parent === contents.mainFrame && !frame.isDestroyed?.() &&
        parent.frames.length === 1 && parent.frames[0] === frame && frame.parent === parent && !frame.detached &&
        typeof token === "string" && !!token && Number.isInteger(pid) && pid > 0 &&
        frame.url === url && frame.frameToken === token && frame.processId === pid;
    } catch { return false; }
  };
}

function bindPort(contents, frame, port, target, product = false) {
  const live = identity(contents, frame, product);
  const events = ["did-start-navigation", "render-process-gone", "destroyed"];
  let closed = false;
  let lastRead;
  function valid() {
    return !closed && live();
  }
  function close() {
    if (closed) return;
    closed = true;
    for (const event of events) contents.off(event, close);
    port.off("message", receive);
    port.off("close", close);
    port.close();
  }
  function receive({ data, ports }) {
    if (!valid()) return close();
    if (ports?.length) {
      for (const extra of ports) extra.close();
      return;
    }
    if (!data || typeof data !== "object" || Array.isArray(data) || !Number.isSafeInteger(data.id) || data.id < 1) return;
    const keys = Object.keys(data).sort().join(",");
    const load = data.op === "load" && keys === "id,op";
    const save = data.op === "save" && keys === "id,op,text" && typeof data.text === "string";
    if (!load && !save) return;
    try {
      if (save) {
        if (lastRead === undefined) throw new Error("load-required");
        lastRead = target.save(data.text, lastRead);
      } else lastRead = target.load();
      port.postMessage({ id: data.id, ok: true, text: load ? lastRead : null });
    } catch (error) {
      const code = ["pending-diverges", "occupied-diverges", "source-divergent", "invalid-document", "source-corrupt", "stale-target", "source-or-target-unavailable"].includes(error.message) ? error.message : "request-denied";
      port.postMessage({ id: data.id, ok: false, code });
    }
  }
  if (!valid() || issued.has(frame)) {
    close();
    throw new Error("frame-denied");
  }
  issued.add(frame);
  for (const event of events) contents.once(event, close);
  port.once("close", close);
  port.on("message", receive);
  port.start();
  return close;
}

module.exports = { bindPort, URL, ORIGIN, identity, productHost };
