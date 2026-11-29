"use strict";

const fs = require("node:fs");
const path = require("node:path");

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function frameTree(win) {
  const frames = [];
  const walk = (frame) => {
    frames.push({ url: frame.url, routingId: frame.routingId });
    for (const child of frame.frames || []) walk(child);
  };
  if (win.webContents.mainFrame) walk(win.webContents.mainFrame);
  return frames;
}

async function pageState(win) {
  const fromPage = await win.webContents.executeJavaScript(`(() => {
    const frame = document.querySelector("iframe.modul-frame");
    if (!frame) return { missing: true, top: location.href };
    let href = null;
    let hrefError = null;
    try { href = frame.contentWindow.location.href; }
    catch (error) { hrefError = String(error && error.name) + ": " + String(error && error.message); }
    return { src: frame.src, href, hrefError, top: location.href, blobRan: window.blobRan === 1 };
  })()`);
  return { fromPage, frames: frameTree(win), top: win.webContents.getURL() };
}

async function runScript(win, script) {
  return win.webContents.executeJavaScript(`(() => { try { ${script}; return { ok: true }; } catch (error) { return { ok: false, error: String(error && error.message || error) }; } })()`);
}

function readTrace(file) {
  try {
    return fs.readFileSync(file, "utf8").split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line));
  } catch (error) {
    return [];
  }
}

async function waitForModule(win) {
  const started = Date.now();
  let last = null;
  while (Date.now() - started < 20000) {
    last = await pageState(win);
    const hit = last.frames.find((frame) => frame.url.startsWith("academy://") && !frame.url.startsWith("academy://app/"));
    if (hit) return last;
    await wait(300);
  }
  const error = new Error("Modulframe nicht geladen.");
  error.state = last;
  throw error;
}

async function runBulkheadProbe(win, app, dataDir) {
  const traceFile = process.env.ACADEMY_NAV_TRACE_FILE || path.join(dataDir, "nav-trace.jsonl");
  const resultFile = process.env.ACADEMY_BULKHEAD_RESULT || path.join(dataDir, "probe-result.json");
  const redirect = process.env.ACADEMY_BULKHEAD_REDIRECT || "";
  const cases = [];
  try {
    if (win.webContents.isLoading()) {
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("Startseite nicht geladen.")), 20000);
        win.webContents.once("did-finish-load", () => {
          clearTimeout(timer);
          resolve();
        });
      });
    }
    const baseline = await waitForModule(win);
    const moduleFrame = baseline.frames.find((frame) => frame.url.startsWith("academy://") && !frame.url.startsWith("academy://app/"));
    const moduleUrl = moduleFrame.url;
    const host = new URL(moduleUrl).hostname;
    const same = "academy://" + host + "/index.html?probe=im-frame";

    async function attempt(name, script, restore) {
      const before = readTrace(traceFile).length;
      const started = Date.now();
      const action = await runScript(win, script);
      await wait(700);
      const after = await pageState(win);
      cases.push({
        name,
        action,
        ms: Date.now() - started,
        events: readTrace(traceFile).slice(before),
        state: after
      });
      fs.writeFileSync(resultFile, JSON.stringify({ ok: false, partial: true, electron: process.versions.electron, cases }, null, 2));
      if (restore) await attemptRestore(moduleUrl);
    }

    async function attemptRestore(url) {
      await runScript(win, "var frame = document.querySelector('iframe.modul-frame'); if (frame) frame.src = " + JSON.stringify(url) + ";");
      const started = Date.now();
      while (Date.now() - started < 5000) {
        const state = await pageState(win);
        if (state.frames.some((frame) => frame.url.startsWith("academy://" + host + "/"))) return;
        await wait(200);
      }
    }

    await attempt("same-host-child", "document.querySelector('iframe.modul-frame').contentWindow.location.href = " + JSON.stringify(same));
    await attempt("app-host-child", "document.querySelector('iframe.modul-frame').contentWindow.location.href = 'academy://app/home.html';");
    await attempt("foreign-host-child", "document.querySelector('iframe.modul-frame').contentWindow.location.href = 'academy://anderes.modul/index.html';");
    await attempt("https-child", "document.querySelector('iframe.modul-frame').contentWindow.location.href = 'https://example.test/from-frame';", true);
    await attempt("data-child", "document.querySelector('iframe.modul-frame').contentWindow.location.href = 'data:text/html,abnahme';", true);
    await attempt("https-parent-src", "document.querySelector('iframe.modul-frame').src = 'https://example.test/parent';", true);
    await attempt("data-parent-src", "document.querySelector('iframe.modul-frame').src = 'data:text/html,parent';", true);
    await attempt("javascript-child", "document.querySelector('iframe.modul-frame').contentWindow.location.href = 'javascript:void(0)';");
    await attempt("file-child", "document.querySelector('iframe.modul-frame').contentWindow.location.href = 'file:///C:/Windows/win.ini';");
    if (redirect) {
      await attempt("redirect-child", "document.querySelector('iframe.modul-frame').contentWindow.location.href = " + JSON.stringify(redirect) + ";", true);
    }
    const beacon = process.env.ACADEMY_BULKHEAD_BEACON || "";
    const page = process.env.ACADEMY_BULKHEAD_PAGE || "";
    if (beacon) {
      const payload = "data:text/html,<script>fetch(" + JSON.stringify(beacon) + ")</script>";
      await attempt("data-script-child", "document.querySelector('iframe.modul-frame').contentWindow.location.href = " + JSON.stringify(payload) + ";", true);
    }
    if (page) {
      await attempt("http-page-parent", "document.querySelector('iframe.modul-frame').src = " + JSON.stringify(page) + ";", true);
      const burstUrl = page + (page.includes("?") ? "&" : "?") + "n=";
      await attempt("burst-25", "var frame=document.querySelector('iframe.modul-frame'); var base=" + JSON.stringify(burstUrl) + "; for (var i=0;i<25;i++) frame.src=base+i;");
      await wait(4300);
      cases.push({ name: "burst-25-later", action: { ok: true }, ms: 5000, events: [], state: await pageState(win) });
      const intervalBefore = readTrace(traceFile).length;
      await runScript(win, "var frame=document.querySelector('iframe.modul-frame'); var i=0; var timer=setInterval(function(){ frame.src=" + JSON.stringify(page) + "+'?burst='+i; i+=1; if(i>=25) clearInterval(timer); }, 30);");
      await wait(2000);
      cases.push({ name: "burst-interval", action: { ok: true }, ms: 2000, events: readTrace(traceFile).slice(intervalBefore), state: await pageState(win) });
      const nestedFrame = win.webContents.mainFrame.frames.find((frame) => String(frame.url || "").startsWith("academy://") && !String(frame.url).startsWith("academy://app/"));
      let nestedAction = { ok: false, error: "kein Modulframe" };
      if (nestedFrame) {
        try {
          nestedAction = await nestedFrame.executeJavaScript("var node=document.createElement('iframe'); node.src=" + JSON.stringify(page + "?nested=1") + "; document.body.appendChild(node); 'gesetzt'");
        } catch (error) {
          nestedAction = { ok: false, error: String(error && error.message || error) };
        }
      }
      await wait(800);
      cases.push({ name: "nested-frame", action: nestedAction, ms: 800, events: [], state: await pageState(win), frames: frameTree(win) });
      const selfFrame = win.webContents.mainFrame.frames.find((frame) => String(frame.url || "").startsWith("academy://") && !String(frame.url).startsWith("academy://app/"));
      let selfAction = { ok: false, error: "kein Modulframe" };
      if (selfFrame) {
        try {
          selfAction = await selfFrame.executeJavaScript("var i=0; var timer=setInterval(function(){ location.href=" + JSON.stringify(page) + "+'?self='+i; i+=1; if(i>=25) clearInterval(timer); }, 30); 'gestartet'");
        } catch (error) {
          selfAction = { ok: false, error: String(error && error.message || error) };
        }
      }
      await wait(2000);
      cases.push({ name: "self-burst", action: selfAction, ms: 2000, events: [], state: await pageState(win) });
    }
    await attempt("blob-parent", "var blob=new Blob(['<script>parent.blobRan=1</script>'],{type:'text/html'}); var url=URL.createObjectURL(blob); window.__blobUrl=url; document.querySelector('iframe.modul-frame').src=url;");
    await wait(2300);
    cases.push({ name: "blob-parent-later", action: { ok: true, blobUrl: true }, ms: 3000, events: [], state: await pageState(win) });
    const selfFrame = win.webContents.mainFrame.frames.find((frame) => String(frame.url || "").startsWith("academy://") && !String(frame.url).startsWith("academy://app/"));
    if (selfFrame && page) {
      const before = readTrace(traceFile).length;
      let action;
      try {
        action = await selfFrame.executeJavaScript("location.href = " + JSON.stringify(page + "?self=1") + "; 'gesetzt'");
      } catch (error) {
        action = { ok: false, error: String(error && error.message || error) };
      }
      await wait(1500);
      cases.push({ name: "self-nav", action, ms: 1500, events: readTrace(traceFile).slice(before), state: await pageState(win) });
    } else {
      cases.push({ name: "self-nav", action: { ok: false, error: "kein Modulframe" }, ms: 0, events: [], state: await pageState(win) });
    }
    await attempt("https-main", "location.href = 'https://example.test/main-frame';");
    await attempt("window-open-child", "document.querySelector('iframe.modul-frame').contentWindow.open('https://example.test/popup');");
    await runScript(win, "var node=document.createElement('iframe'); node.id='ipc-probe'; node.src='academy://app/home.html'; document.body.appendChild(node);");
    await wait(2500);
    const ipcSub = await win.webContents.executeJavaScript(`(() => {
      var node = document.getElementById('ipc-probe');
      if (!node) return { missing: true };
      var bridge = null;
      var call = null;
      var error = null;
      try {
        bridge = typeof node.contentWindow.academyDesktop;
        if (bridge === 'object') call = node.contentWindow.academyDesktop.status();
      } catch (err) { error = String(err && err.name) + ': ' + String(err && err.message); }
      return { src: node.src, bridge: bridge, error: error, call: call && typeof call.then === 'function' ? 'promise' : call };
    })()`).catch((error) => ({ error: String(error && error.message || error) }));
    let ipcSubCall = null;
    if (ipcSub && ipcSub.bridge === "object") {
      ipcSubCall = await win.webContents.executeJavaScript("document.getElementById('ipc-probe').contentWindow.academyDesktop.status()").catch((error) => ({ error: String(error && error.message || error) }));
    }
    const liveFrame = win.webContents.mainFrame.frames.find((frame) => String(frame.url || "").startsWith("academy://") && !String(frame.url).startsWith("academy://app/"));
    let ipc = { top: null, child: null, childCall: null, subframe: ipcSub, subframeCall: ipcSubCall };
    ipc.top = await win.webContents.executeJavaScript("typeof window.academyDesktop");
    if (liveFrame) {
      ipc.child = await liveFrame.executeJavaScript("typeof academyDesktop").catch((error) => "fehler:" + error.message);
      if (ipc.child === "object") {
        ipc.childCall = await liveFrame.executeJavaScript("academyDesktop.status().then(function (value) { return value; }, function (error) { return { rejected: String(error && error.message || error) }; })").catch((error) => "fehler:" + error.message);
      }
    }

    let csp = "";
    try {
      const { session } = require("electron");
      csp = await new Promise((resolve) => {
        const timer = setTimeout(() => resolve(csp), 4000);
        session.defaultSession.webRequest.onHeadersReceived({ urls: ["academy://*/*"] }, (details, callback) => {
          const headers = details.responseHeaders || {};
          const raw = headers["content-security-policy"] || headers["Content-Security-Policy"] || "";
          const value = Array.isArray(raw) ? raw.join(" ") : String(raw);
          if (value && !String(details.url || "").startsWith("academy://app/")) {
            csp = value;
            clearTimeout(timer);
            resolve(value);
          }
          callback({ responseHeaders: headers });
        });
        win.webContents.executeJavaScript("var frame=document.querySelector('iframe.modul-frame'); if(frame){ var next=new URL(frame.src); next.searchParams.set('csp-probe','1'); frame.src=next.href; }").catch(() => {});
      });
    } catch (error) {
      csp = "";
    }
    fs.writeFileSync(resultFile, JSON.stringify({
      ok: true,
      electron: process.versions.electron,
      chrome: process.versions.chrome,
      packaged: app.isPackaged === true,
      csp,
      moduleUrl,
      redirect,
      ipc,
      cases
    }, null, 2));
    app.exit(0);
  } catch (error) {
    fs.writeFileSync(resultFile, JSON.stringify({
      ok: false,
      error: String(error && error.message || error),
      state: error && error.state || null,
      cases
    }, null, 2));
    app.exit(2);
  }
}

module.exports = { runBulkheadProbe };
