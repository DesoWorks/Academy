"use strict";

const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = 9223;
const url = "http://127.0.0.1:8765/prototypes/network-lab-2d/index.html";
const outDir = path.resolve(__dirname, "../../docs/operation-academy/network-lab-2d");

function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const child = spawn(chrome, [
    "--headless=new",
    "--disable-gpu",
    "--remote-debugging-port=" + port,
    "--window-size=1440,900",
    "--user-data-dir=" + path.join(process.env.TEMP || ".", "nl2d-chrome-2"),
    "about:blank"
  ], { stdio: "ignore" });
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
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, text: el.textContent };
    })()`);
    if (!box) throw new Error("nicht gefunden: " + selector);
    await send("Input.dispatchMouseEvent", { type: "mousePressed", x: box.x, y: box.y, button: "left", clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: box.x, y: box.y, button: "left", clickCount: 1 });
    await wait(120);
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
  await send("Page.enable");
  await send("Network.enable");
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  await send("Page.navigate", { url: url });
  await wait(700);
  const protokoll = [];
  function merke(schritt) {
    return evaluate(`JSON.stringify({
      schritt: ${JSON.stringify(schritt)},
      meldung: document.getElementById("meldung").textContent,
      gesehen: document.getElementById("raum").dataset.gesehen,
      kabel: document.getElementById("raum").dataset.kabel,
      test: document.getElementById("raum").dataset.test,
      led: document.getElementById("led-dose").textContent,
      schirm: document.getElementById("schirm-status").textContent,
      titel: document.getElementById("feld-titel").textContent
    })`).then(function (wert) {
      protokoll.push(JSON.parse(wert));
    });
  }

  await shot("01-auftrag.png");
  await send("Emulation.setDeviceMetricsOverride", { width: 780, height: 900, deviceScaleFactor: 1, mobile: false });
  await wait(200);
  await shot("06-schmal.png");
  await send("Emulation.clearDeviceMetricsOverride");
  await wait(200);
  await merke("start");
  await clickLabel("Einstellungen lesen");
  await merke("einstellungen");
  await clickSelector("#hot-dose");
  await merke("dose");
  await shot("02-befund.png");
  await clickLabel("Kabelende aufnehmen");
  await merke("hand");
  await clickSelector("#hot-switch");
  await clickLabel("An Port 14 stecken");
  await merke("falscher-port");
  await clickSelector("#hot-dose");
  await merke("gesteckt");
  await clickLabel("Verbindungstest");
  await merke("test");
  await shot("03-erfolg.png");
  await evaluate(`document.documentElement.setAttribute("data-academy-theme","dunkel")`);
  await shot("04-dunkel.png");
  await evaluate(`document.documentElement.setAttribute("data-academy-theme","kontrast")`);
  await shot("05-kontrast.png");
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "ArrowLeft", windowsVirtualKeyCode: 37 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: "ArrowLeft", windowsVirtualKeyCode: 37 });
  await merke("pfeil");
  fs.writeFileSync(path.join(outDir, "spielprotokoll.json"), JSON.stringify(protokoll, null, 2));
  console.log(JSON.stringify(protokoll, null, 2));
  ws.close();
  child.kill();
}

main().catch(function (err) {
  console.error(err);
  process.exit(1);
});
