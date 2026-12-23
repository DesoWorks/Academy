"use strict";

const { MODULE_ID } = require("./d1-target");
const { LEGACY_KEY } = require("./d1-migration");
const { bindPort, identity, productHost, ORIGIN } = require("./d1-port");
const sessions = new WeakMap();

// Executed only in the selected document. No data, script or storage key supplied by IPC.
async function readSources(key, legacyKey, origin) {
  if (self.origin !== origin || self.parent !== self.top || self === self.top) throw new Error("frame-denied");
  const indexedDb = await new Promise((resolve, reject) => {
    const request = indexedDB.open(key, 1);
    let abortedCreation = false;
    let blocked = false;
    request.onupgradeneeded = event => {
      abortedCreation = event.oldVersion === 0;
      request.transaction.abort();
    };
    request.onerror = () => {
      if (abortedCreation && request.error?.name === "AbortError") resolve(null);
      else reject(new Error("indexeddb-open"));
    };
    request.onblocked = () => { blocked = true; reject(new Error("indexeddb-blocked")); };
    request.onsuccess = () => {
      const db = request.result;
      try {
        if (blocked) return;
        const tx = db.transaction("doc", "readonly");
        const cursor = tx.objectStore("doc").openCursor("store");
        let text;
        cursor.onsuccess = () => {
          if (!cursor.result) text = null;
          else if (typeof cursor.result.value === "string") text = cursor.result.value;
          else tx.abort();
        };
        tx.oncomplete = () => resolve(text);
        tx.onabort = tx.onerror = () => reject(new Error("indexeddb-read"));
      } catch (error) { reject(error); }
      finally { db.close(); }
    };
  });
  return { indexedDb, localStorage: localStorage.getItem(key), legacy: localStorage.getItem(legacyKey) };
}
const READ = `(${readSources})(${JSON.stringify(`classroom.${MODULE_ID}.v1`)},${JSON.stringify(LEGACY_KEY)},${JSON.stringify(ORIGIN)})`;

function revoke(contents) { sessions.get(contents)?.(); }

// One verified modules.open authorizes one new navigation and one port from the app preload.
function arm(event, target) {
  const contents = event.sender;
  const host = event.senderFrame;
  if (!contents || host !== contents.mainFrame || !productHost(host)) throw new Error("frame-denied");
  revoke(contents);
  const inbox = host.ipc; // The frame itself may already be destroyed during cleanup.
  let started = false, consumed = false, closed = false, channel, unbind;
  const timer = setTimeout(close, 20000);
  timer.unref?.();
  function close() {
    if (closed) return;
    closed = true;
    clearTimeout(timer);
    sessions.delete(contents);
    contents.off("did-start-navigation", navigation);
    contents.off("destroyed", close);
    contents.off("render-process-gone", close);
    inbox.off("classroom:offer", accept);
    inbox.off("classroom:removed", removed);
    if (unbind) unbind();
    else channel?.close();
  }
  function removed(e) { if (e.senderFrame === host && consumed) close(); }
  function navigation(e, url, inPlace, main) {
    const next = e?.url || url || "";
    if (started || (e?.isMainFrame ?? main) !== false || (e?.isSameDocument ?? inPlace) ||
        !(next === ORIGIN + "/index.html" || next.startsWith(ORIGIN + "/index.html?"))) return close();
    started = true;
  }
  async function accept(e) {
    if (closed || !started || consumed || e.senderFrame !== host || e.ports?.length !== 1) {
      for (const port of e.ports || []) port.close();
      return;
    }
    consumed = true;
    channel = e.ports[0];
    channel.once("close", close);
    try {
      const frame = host.frames[0];
      const live = identity(contents, frame, true);
      const authorized = () => !closed && live();
      if (!authorized()) return close();
      let backend = target;
      try {
        const raw = await frame.executeJavaScript(READ);
        const inputs = {};
        for (const key of ["indexedDb", "localStorage", "legacy"]) {
          const text = raw[key];
          inputs[key] = text === null ? { status: "missing" } : { status: "present", text };
        }
        if (!authorized()) return close();
        await target.migrate(inputs, authorized);
      } catch (error) {
        // Never expose SQL, source contents or renderer exceptions. No writable fallback.
        const code = ["pending-diverges", "occupied-diverges", "source-divergent", "invalid-document", "source-corrupt"].includes(error.message)
          ? error.message : "source-or-target-unavailable";
        backend = { load() { throw new Error(code); } };
      }
      if (!authorized()) return close();
      clearTimeout(timer);
      unbind = bindPort(contents, frame, channel, backend, true);
    } catch { close(); }
  }
  sessions.set(contents, close);
  contents.on("did-start-navigation", navigation);
  contents.once("destroyed", close);
  contents.once("render-process-gone", close);
  inbox.on("classroom:offer", accept);
  inbox.on("classroom:removed", removed);
  return close;
}

module.exports = { arm, revoke, MODULE_ID, readSources };
