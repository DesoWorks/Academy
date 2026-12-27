"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { app, BrowserWindow, Menu } = require("electron");
const { shouldToggleFullscreen, createFullscreenController } = require("./window-bounds");

const START_URL = "academy://app/home.html";
const ICON_FILE = path.join(__dirname, "..", "build", "icon.png");

function buildMenu(win, fullscreen) {
  const send = (action) => {
    if (!win.isDestroyed()) win.webContents.send("academy:menu", action);
  };
  const entry = (label, action, accelerator) => {
    const item = { label, click: () => send(action) };
    if (accelerator) item.accelerator = accelerator;
    return item;
  };
  return Menu.buildFromTemplate([
    {
      label: "Academy",
      submenu: [
        entry("Startseite", "home", "Ctrl+1"),
        entry("Meine Lernbereiche", "areas", "Ctrl+2"),
        entry("Modul-Katalog", "catalog", "Ctrl+3"),
        entry("Einstellungen", "settings", "Ctrl+,"),
        entry("Daten und Updates", "verwaltung", "F9"),
        entry("Sicherung anlegen", "backup", "Ctrl+Shift+S"),
        { type: "separator" },
        { role: "quit", label: "Beenden" }
      ]
    },
    {
      label: "Ansicht",
      // Bewusst ohne Accelerator: F11 liegt im Core (before-input-event), sonst würde doppelt umgeschaltet.
      submenu: [
        { label: "Vollbild / Vollbild beenden", click: () => fullscreen.toggle() }
      ]
    },
    {
      label: "Lernen",
      submenu: [
        { label: "KI-Lernassistent (vorgesehen)", enabled: false },
        { label: "Programmierwerkstatt (geplant)", enabled: false }
      ]
    },
    {
      label: "Aktualisierung",
      submenu: [entry("Erneut prüfen", "check")]
    },
    {
      label: "Hilfe",
      submenu: [entry("Über Academy", "about")]
    }
  ]);
}

function createWindow() {
  const options = {
    width: 1280,
    height: 840,
    minWidth: 960,
    minHeight: 640,
    show: process.env.ACADEMY_HEADLESS !== "1",
    title: process.env.ACADEMY_WINDOW_TITLE || "DesoWorks Academy",
    backgroundColor: "#10141c",
    autoHideMenuBar: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      experimentalFeatures: false,
      devTools: app.isPackaged !== true,
      navigateOnDragDrop: false
    }
  };
  // Ohne eigene Icon-Datei gilt der Electron-Standard. Das ist kein endgültiges Branding.
  if (fs.existsSync(ICON_FILE)) options.icon = ICON_FILE;
  const x = Number(process.env.ACADEMY_WINDOW_X);
  const y = Number(process.env.ACADEMY_WINDOW_Y);
  if (Number.isFinite(x) && Number.isFinite(y)) {
    options.x = Math.round(x);
    options.y = Math.round(y);
  }
  const win = new BrowserWindow(options);
  const duelTitle = process.env.ACADEMY_WINDOW_TITLE;
  if (duelTitle) {
    win.on("page-title-updated", (event) => {
      event.preventDefault();
      if (!win.isDestroyed()) win.setTitle(duelTitle);
    });
  }
  const fullscreen = createFullscreenController(win);

  win.webContents.on("before-input-event", (event, input) => {
    if (!shouldToggleFullscreen(input)) return;
    event.preventDefault();
    fullscreen.toggle();
  });
  win.on("enter-full-screen", () => win.setMenuBarVisibility(true));
  win.on("leave-full-screen", () => fullscreen.restore());

  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  win.webContents.on("will-navigate", (event, url) => {
    traceNav("will-navigate", { url, argCount: 2 });
    if (!url.startsWith("academy://app/")) event.preventDefault();
  });
  const frameHosts = new Map();
  const frameUrls = new Map();
  let lockedModuleUrl = "";
  let recheckTimer = null;
  let recheckTries = 0;
  const scheduleHardLock = () => {
    if (recheckTimer || !lockedModuleUrl || win.isDestroyed()) return;
    const tick = () => {
      recheckTimer = null;
      if (win.isDestroyed() || !lockedModuleUrl) return;
      const main = win.webContents.mainFrame;
      if (!main || main.isDestroyed()) return;
      const foreign = (main.frames || []).some((frame) => frame && !frame.isDestroyed() && subframeLeftAcademy(frame.url, false));
      if (!foreign) {
        recheckTries = 0;
        return;
      }
      restoreModuleFrame(main, lockedModuleUrl);
      recheckTries += 1;
      if (recheckTries < 6) recheckTimer = setTimeout(tick, 120);
    };
    recheckTimer = setTimeout(tick, 80);
  };
  // Electron 45 übergibt ein Ereignisobjekt. Das zweite Argument ist leer oder nur eine veraltete Textadresse.
  const guardFrame = (event) => {
    const nav = frameNavigationFromEvent(event);
    const allowed = allowAcademyNavigation(nav.url, nav.isMainFrame, frameHost(nav.frame, frameHosts));
    traceNav("guard", {
      url: nav.url,
      isMainFrame: nav.isMainFrame,
      allowed,
      frameUrl: nav.frame && nav.frame.url,
      routingId: nav.frame && nav.frame.routingId
    });
    if (!allowed) event.preventDefault();
  };
  win.webContents.on("will-frame-navigate", guardFrame);
  win.webContents.on("will-redirect", guardFrame);
  // Electron 45 feuert will-frame-navigate nicht, wenn ein Modulframe auf https, http oder data wechselt.
  // Die Adresse würde trotzdem übernommen. Diese Fälle werden hier abgebrochen und zurückgesetzt.
  win.webContents.on("did-start-navigation", (event, url, isInPlace, isMainFrame, processId, routingId) => {
    const navUrl = (event && event.url) || url;
    const inPlace = event && Object.prototype.hasOwnProperty.call(event, "isSameDocument") ? event.isSameDocument : isInPlace;
    const main = event && Object.prototype.hasOwnProperty.call(event, "isMainFrame") ? event.isMainFrame : isMainFrame;
    if (inPlace || !subframeLeftAcademy(navUrl, main)) return;
    const frame = (event && event.frame) || webFrameFrom(processId, routingId);
    const id = frame && frame.routingId != null ? frame.routingId : routingId;
    const previous = id != null ? frameUrls.get(id) : "";
    const parent = frame && frame.parent;
    const locked = previous || lockedModuleUrl;
    traceNav("bulkhead-stop", {
      url: navUrl,
      previous: previous || "",
      locked: locked || "",
      hasParent: !!parent,
      routingId: id == null ? null : id,
      frameUrl: frame && frame.url,
      storedHosts: frameHosts.size
    });
    // Eine neue Routing-ID hat keinen Eintrag. Die letzte Moduladresse des Fensters bleibt der Anker.
    if (locked) restoreModuleFrame(parent || win.webContents.mainFrame, locked);
    scheduleHardLock();
  });
  if (process.env.ACADEMY_NAV_TRACE_FILE) {
    win.webContents.on("did-start-navigation", (_event, url, isInPlace, isMainFrame) => {
      traceNav("did-start-navigation", { url, isInPlace, isMainFrame });
    });
    win.webContents.on("did-frame-navigate", (_event, url, code, status, isMainFrame) => {
      traceNav("did-frame-navigate", { url, code, status, isMainFrame });
    });
    win.webContents.on("did-fail-load", (_event, code, desc, url, isMainFrame) => {
      traceNav("did-fail-load", { code, desc, url, isMainFrame });
    });
    win.webContents.on("will-redirect", (event, url) => {
      traceNav("will-redirect-args", {
        eventUrl: event && event.url,
        url,
        isMainFrame: event && event.isMainFrame
      });
    });
  }
  win.webContents.on("did-frame-navigate", (_event, url, _code, _status, isMainFrame, _processId, routingId) => {
    if (isMainFrame) return;
    const host = academyHost(url);
    if (host && host !== "app" && routingId != null) {
      frameHosts.set(routingId, host);
      frameUrls.set(routingId, url);
      lockedModuleUrl = url;
    }
  });
  win.webContents.on("destroyed", () => {
    frameHosts.clear();
    frameUrls.clear();
    lockedModuleUrl = "";
    if (recheckTimer) clearTimeout(recheckTimer);
  });
  win.webContents.on("will-attach-webview", (event) => {
    event.preventDefault();
  });

  Menu.setApplicationMenu(buildMenu(win, fullscreen));
  installRequestBulkhead();
  win.webContents.on("context-menu", (_event, params) => {
    const menu = Menu.buildFromTemplate([
      { role: "copy", label: "Kopieren", enabled: params.editFlags.canCopy },
      { role: "paste", label: "Einfügen", enabled: params.editFlags.canPaste },
      { role: "selectAll", label: "Alles auswählen" }
    ]);
    menu.popup({ window: win });
  });
  const start = process.env.ACADEMY_START_URL;
  const safeStart = start && /^academy:\/\/app\/[A-Za-z0-9./_-]+(\?lernstart=(?:e1-verstaendnis|e1-abschluss|e1))?(#[A-Za-z0-9._-]+)?$/.test(start) ? start : START_URL;
  win.loadURL(safeStart);
  return win;
}

function academyHost(url) {
  try {
    const parsed = new URL(String(url || ""));
    return parsed.protocol === "academy:" ? parsed.hostname : "";
  } catch (error) {
    return "";
  }
}

function subframeLeftAcademy(url, isMainFrame) {
  if (isMainFrame) return false;
  const value = String(url || "");
  if (value === "about:blank") return false;
  return academyHost(value) === "";
}

function webFrameFrom(processId, routingId) {
  try {
    const { webFrameMain } = require("electron");
    if (!webFrameMain || processId == null || routingId == null) return null;
    return webFrameMain.fromId(processId, routingId) || null;
  } catch (error) {
    return null;
  }
}

function restoreModuleFrame(parent, url) {
  if (!parent || parent.isDestroyed() || !url) return;
  const appParent = String(parent.url || "").startsWith("academy://app/");
  const script = appParent
    ? "(function(){var nodes=document.querySelectorAll('iframe');var next=" + JSON.stringify(url) + ";for(var i=0;i<nodes.length;i++){var node=nodes[i];if(String(node.className||'').indexOf('modul-frame')===-1)continue;node.src='about:blank';node.src=next;}})()"
    : "(function(){var nodes=document.querySelectorAll('iframe');for(var i=nodes.length-1;i>=0;i--){var src=String(nodes[i].src||'');if(src.indexOf('academy://')!==0)nodes[i].remove();}})()";
  parent.executeJavaScript(script).catch(() => {});
}

function installRequestBulkhead() {
  if (installRequestBulkhead.done) return;
  installRequestBulkhead.done = true;
  let target;
  try {
    target = require("electron").session.defaultSession;
  } catch (error) {
    return;
  }
  if (!target || !target.webRequest) return;
  target.webRequest.onBeforeRequest({
    urls: ["http://*/*", "https://*/*", "file://*/*", "ws://*/*", "wss://*/*"]
  }, (details, callback) => {
    if (details.resourceType !== "mainFrame" && details.resourceType !== "subFrame") {
      callback({});
      return;
    }
    callback({ cancel: true });
  });
}

function traceNav(kind, fields) {
  const file = process.env.ACADEMY_NAV_TRACE_FILE;
  if (!file || process.env.ACADEMY_BULKHEAD_PROBE !== "1") return;
  try {
    fs.appendFileSync(file, JSON.stringify({ t: Date.now(), kind, electron: process.versions.electron, ...fields }) + "\n");
  } catch (error) {
    // Die Spur darf die Navigation nicht verändern.
  }
}

function frameHost(frame, frameHosts) {
  if (!frame || frame.routingId == null) return "";
  return frameHosts.get(frame.routingId) || "";
}

function frameNavigationFromEvent(event) {
  return {
    url: event && event.url,
    isMainFrame: !!(event && event.isMainFrame),
    frame: event && event.frame
  };
}

// Hauptframe nur auf der App-Origin. Ein Modulframe darf seinen ersten academy-Host
// behalten, aber nicht auf app, einen anderen Modulhost oder eine fremde Adresse wechseln.
function allowAcademyNavigation(url, isMainFrame, lockedHost) {
  const value = String(url || "");
  if (isMainFrame) return value.startsWith("academy://app/");
  if (value === "about:blank") return true;
  const host = academyHost(value);
  if (!host || host === "app") return false;
  if (lockedHost && lockedHost !== host) return false;
  return true;
}

module.exports = { createWindow, START_URL, allowAcademyNavigation, academyHost, frameNavigationFromEvent, subframeLeftAcademy };
