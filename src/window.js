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
        { label: "IDE (vorgesehen)", enabled: false }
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
    if (!url.startsWith("academy://app/")) event.preventDefault();
  });
  const frameHosts = new Map();
  // Electron 45 übergibt ein Ereignisobjekt. Das zweite Argument ist leer oder nur eine veraltete Textadresse.
  const guardFrame = (event) => {
    const nav = frameNavigationFromEvent(event);
    const allowed = allowAcademyNavigation(nav.url, nav.isMainFrame, frameHost(nav.frame, frameHosts));
    if (!allowed) event.preventDefault();
  };
  win.webContents.on("will-frame-navigate", guardFrame);
  win.webContents.on("will-redirect", guardFrame);
  win.webContents.on("did-frame-navigate", (_event, url, _code, _status, isMainFrame, _processId, routingId) => {
    if (isMainFrame) return;
    const host = academyHost(url);
    if (host && host !== "app" && routingId != null) frameHosts.set(routingId, host);
  });
  win.webContents.on("destroyed", () => frameHosts.clear());
  win.webContents.on("will-attach-webview", (event) => {
    event.preventDefault();
  });

  Menu.setApplicationMenu(buildMenu(win, fullscreen));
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

module.exports = { createWindow, START_URL, allowAcademyNavigation, academyHost, frameNavigationFromEvent };
