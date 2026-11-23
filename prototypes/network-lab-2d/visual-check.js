"use strict";

const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = 9334;
const datei = path.resolve(__dirname, "index.html").replace(/\\/g, "/");
const url = "file:///" + datei;
const outDir = path.resolve(__dirname, "../../docs/operation-academy/visual-upgrade");

function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

let chromeChild = null;
async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const userDir = path.join(process.env.TEMP || ".", "nl2d-visual-" + Date.now());
  const child = spawn(chrome, [
    "--headless=new",
    "--disable-gpu",
    "--remote-debugging-port=" + port,
    "--window-size=1440,900",
    "--allow-file-access-from-files",
    "--user-data-dir=" + userDir,
    "about:blank"
  ], { stdio: "ignore" });
  chromeChild = child;
  let wsUrl = "";
  for (let i = 0; i < 40 && !wsUrl; i += 1) {
    await wait(200);
    try {
      const tabs = await (await fetch("http://127.0.0.1:" + port + "/json")).json();
      const page = tabs.find(function (t) { return t.type === "page" && t.webSocketDebuggerUrl; });
      if (page) wsUrl = page.webSocketDebuggerUrl;
    } catch (e) { /* noch nicht da */ }
  }
  if (!wsUrl) throw new Error("Chrome-Debug-Port nicht erreichbar");
  const ws = new WebSocket(wsUrl);
  let seq = 0;
  const pending = new Map();
  ws.addEventListener("message", function (ev) {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  });
  await new Promise(function (r) { ws.addEventListener("open", r); });
  function send(method, params) {
    seq += 1;
    const mine = seq;
    ws.send(JSON.stringify({ id: mine, method: method, params: params || {} }));
    return new Promise(function (resolve, reject) {
      pending.set(mine, function (msg) {
        if (msg.error) reject(new Error(method + ": " + JSON.stringify(msg.error)));
        else resolve(msg);
      });
    });
  }
  async function evaluate(expression) {
    const msg = await send("Runtime.evaluate", { expression: expression, returnByValue: true });
    if (msg.result.exceptionDetails) throw new Error(JSON.stringify(msg.result.exceptionDetails));
    return msg.result.result.value;
  }
  async function shot(name) {
    const msg = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(outDir, name), Buffer.from(msg.result.data, "base64"));
  }
  async function clickSelector(selector) {
    const box = await evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return null;
      el.scrollIntoView({ block: "center", inline: "center" });
      const r = el.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    })()`);
    if (!box) throw new Error("nicht gefunden: " + selector);
    await send("Input.dispatchMouseEvent", { type: "mousePressed", x: box.x, y: box.y, button: "left", clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: box.x, y: box.y, button: "left", clickCount: 1 });
    await wait(160);
    return box;
  }
  async function clickLabel(label) {
    const selector = await evaluate(`(() => {
      const buttons = Array.from(document.querySelectorAll("button"));
      const treffer = buttons.find((el) => el.textContent.trim() === ${JSON.stringify(label)});
      if (!treffer) return "";
      treffer.id = treffer.id || ("tmp-" + Math.random().toString(16).slice(2));
      return "#" + treffer.id;
    })()`);
    if (!selector) throw new Error("Schaltfläche fehlt: " + label);
    return clickSelector(selector);
  }
  function kreuzen(a, b) {
    return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
  }

  await send("Page.enable");
  await send("Page.navigate", { url: url });
  await wait(800);
  const geladen = await evaluate("!!document.getElementById('raum') && !!window.NETWORK_LAB");
  if (!geladen) throw new Error("Seite nicht gebunden: " + url);

  await shot("01-auftrag-hell.png");
  await evaluate(`document.documentElement.setAttribute("data-academy-theme","dunkel"); document.getElementById("darstellung").value = "dunkel";`);
  await wait(120);
  await shot("02-auftrag-dunkel.png");
  await evaluate(`document.documentElement.setAttribute("data-academy-theme","kontrast"); document.getElementById("darstellung").value = "kontrast";`);
  await wait(120);
  await shot("03-auftrag-kontrast.png");
  await evaluate(`document.documentElement.setAttribute("data-academy-theme","hell"); document.getElementById("darstellung").value = "hell";`);
  await wait(80);

  const kaesten = JSON.parse(await evaluate(`(() => {
    function k(sel) {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { sel: sel, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), text: (el.textContent || "").trim().slice(0, 40) };
    }
    return JSON.stringify([
      k("#hot-mira"), k(".schild-mira"), k("#hot-dose"), k(".schild-dose"), k("#led-dose"),
      k("#hot-switch"), k("#ziel-port12"), k("#ziel-port14"), k(".schild-p12"), k(".schild-p14"),
      k("#led-p12"), k("#led-p14"), k("#hot-dienst"), k(".schild-dienst"), k("#stecker")
    ]);
  })()`));
  const paare = [
    ["#hot-mira", ".schild-mira"],
    ["#hot-dose", ".schild-dose"],
    ["#hot-dose", "#led-dose"],
    ["#hot-switch", ".schild-p12"],
    ["#hot-switch", ".schild-p14"],
    ["#ziel-port12", ".schild-p12"],
    ["#ziel-port14", ".schild-p14"],
    ["#ziel-port12", "#led-p12"],
    ["#ziel-port14", "#led-p14"],
    ["#hot-dienst", ".schild-dienst"],
    ["#hot-switch", "#hot-dienst"],
    ["#ziel-port12", "#ziel-port14"]
  ];
  const index = {};
  kaesten.forEach(function (k) { if (k) index[k.sel] = k; });
  const treffer = paare.map(function (paar) {
    const a = index[paar[0]];
    const b = index[paar[1]];
    const kreuz = a && b ? kreuzen(
      { left: a.x, right: a.x + a.w, top: a.y, bottom: a.y + a.h },
      { left: b.x, right: b.x + b.w, top: b.y, bottom: b.y + b.h }
    ) : null;
    return { a: paar[0], b: paar[1], kreuz: kreuz };
  });

  await send("Emulation.setDeviceMetricsOverride", { width: 780, height: 980, deviceScaleFactor: 1, mobile: false });
  await wait(200);
  await shot("04-schmal.png");
  const abgeschnitten = await evaluate(`(() => {
    const feld = document.getElementById("feld");
    const knoepfe = Array.from(feld.querySelectorAll("button, select"));
    return knoepfe.some((el) => {
      const r = el.getBoundingClientRect();
      return r.width < 40 || r.bottom > window.innerHeight + 2 && r.top > window.innerHeight;
    });
  })()`);
  await send("Emulation.clearDeviceMetricsOverride");
  await wait(200);

  const protokoll = [];
  async function merke(schritt) {
    const wert = await evaluate(`JSON.stringify({
      schritt: ${JSON.stringify(schritt)},
      meldung: document.getElementById("meldung").textContent,
      gesehen: document.getElementById("raum").dataset.gesehen,
      kabel: document.getElementById("raum").dataset.kabel,
      test: document.getElementById("raum").dataset.test,
      led: document.getElementById("led-dose").textContent,
      schirm: document.getElementById("schirm-status").textContent,
      titel: document.getElementById("feld-titel").textContent,
      haupt: (document.querySelector(".aktionen .haupt") || {}).textContent || ""
    })`);
    protokoll.push(JSON.parse(wert));
  }

  await merke("start");
  await clickLabel("Einstellungen lesen");
  await merke("einstellungen");
  await clickSelector("#hot-dose");
  await merke("dose");
  await shot("05-befund.png");
  await clickLabel("Kabelende aufnehmen");
  await merke("hand");
  await shot("06-kabel-hand.png");
  await clickSelector("#ziel-port14");
  await merke("falscher-port");
  await clickSelector("#hot-dose");
  await merke("gesteckt");
  await clickLabel("Verbindungstest");
  await merke("test");
  await shot("07-erfolg.png");
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "ArrowLeft", windowsVirtualKeyCode: 37 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: "ArrowLeft", windowsVirtualKeyCode: 37 });
  await merke("pfeil");

  const netz = await evaluate(`performance.getEntriesByType("resource").map((e) => e.name).filter((n) => /^https?:/i.test(n) && !n.startsWith("file:"))`);

  const bericht = { url: url, kaesten: kaesten, treffer: treffer, abgeschnitten: abgeschnitten, protokoll: protokoll, netz: netz };
  fs.writeFileSync(path.join(outDir, "spielprotokoll.json"), JSON.stringify(bericht, null, 2));
  console.log(JSON.stringify({ treffer: treffer, abgeschnitten: abgeschnitten, protokoll: protokoll, netz: netz }, null, 2));
  ws.close();
  child.kill();
}

main().catch(function (err) {
  console.error(err);
  if (chromeChild) chromeChild.kill();
  process.exit(1);
});
