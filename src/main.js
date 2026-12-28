"use strict";

const { app, BrowserWindow, dialog, session } = require("electron");

// N-2: Debug-Schalter vor allem anderen entfernen. Bleibt einer bestehen, endet der Start hier:
// kein Fenster, kein Protokoll, keine Datenbank.
const debugGuard = require("./debug-guard").applyDebugGuard(app, process.env);
if (debugGuard.refused) return;

const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { resolveChannel, contentRootFrom, dataDirFrom } = require("./config");
const { openDatabase } = require("./store/database");
const { createUpdateService } = require("./updates/service");
const { verifyPublisher } = require("./updates/signature");
const { PINNED_REPOSITORY, resolveFeedUrl } = require("./updates/feed");
const { devFeedKeyFile } = require("./updates/dev-feed");
const { PREFERENCE_KEY } = require("./updates/channel-preference");
const { declareScheme, registerProtocol } = require("./protocol");
const { registerIpc } = require("./ipc");
const { createModuleManager } = require("./modules/manager");
const { catalogPath } = require("./modules/catalog");
const { CORE_VERSION } = require("./core/version");
const { createWindow } = require("./window");

declareScheme();

// Parallele QA-Vorschau nur mit gesetzter Variable. Die installierte Academy setzt sie nicht.
const parallel = process.env.ACADEMY_ALLOW_PARALLEL === "1";
const gotLock = parallel ? true : app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  const dataDir = dataDirFrom(app);
  app.setPath("userData", dataDir);
  const modelId = process.env.ACADEMY_APP_USER_MODEL_ID;
  app.setAppUserModelId(/^dev\.desoworks\.academy-(?:duel-[ab]|fusion)$/.test(modelId || "") ? modelId : "dev.desoworks.academy");

  app.on("second-instance", () => {
    const win = BrowserWindow.getAllWindows()[0];
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });

  app.whenReady().then(() => {
    session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => callback(false));
    session.defaultSession.setPermissionCheckHandler(() => false);
    const channel = resolveChannel(app.isPackaged ? {} : process.env);
    function readDevKey() {
      try {
        return fs.readFileSync(devFeedKeyFile(dataDir), "utf8").trim();
      } catch (error) {
        return "";
      }
    }
    function readBuildInfo() {
      try {
        return JSON.parse(fs.readFileSync(path.join(__dirname, "..", "build", "build-info.json"), "utf8"));
      } catch (error) {
        return {};
      }
    }
    const buildInfo = readBuildInfo();
    const storeRef = { current: openDatabase({ dataDir }) };
    // Eine Katalogdatei für Modulmanager und IPC. Entwicklung nutzt catalogPath, gepackt liegt sie in den Resources.
    const catalogFile = app.isPackaged
      ? path.join(process.resourcesPath, "academy-catalog", "official.json")
      : catalogPath(path.join(__dirname, "renderer"));
    let modules = null;
    try {
      modules = createModuleManager({
        dataDir,
        coreVersion: CORE_VERSION,
        catalogFile,
        hostedWebRoots: [app.isPackaged
          ? path.join(process.resourcesPath, "academy-modules")
          : path.join(__dirname, "..", "modules"),
          path.join(dataDir, "updates", "modules", "verified")]
      });
    } catch (error) {
      modules = { available: false, list() { return { platform: null, installed: [], available: false, message: error.message }; }, close() {} };
    }
    const updates = createUpdateService({
      dataDir,
      channel,
      installedVersion: app.getVersion(),
      // Gepackter Build: ACADEMY_UPDATE_FEED wird ignoriert, nur der signierte GitHub-Weg gilt (H-1).
      // Ungepackt darf die Variable fuer Tests eine Feed-Adresse setzen. Kein stiller Loopback-Fallback.
      feedUrl: resolveFeedUrl({ isPackaged: app.isPackaged, env: process.env }),
      // Rohwert der gespeicherten Kanalwahl: ein fremder Wert wird im Service abgelehnt, nicht ersetzt.
      channelPreference() {
        return storeRef.current.get(PREFERENCE_KEY);
      },
      devFeedKey: readDevKey,
      coreVersion: CORE_VERSION,
      installedModules() {
        try {
          return modules && modules.available ? modules.list().installed.map((item) => ({ id: item.id, version: item.version })) : [];
        } catch (error) {
          return [];
        }
      },
      repository: PINNED_REPOSITORY,
      publisherThumbprint: app.isPackaged ? "" : (process.env.ACADEMY_PUBLISHER_THUMBPRINT || ""),
      verifyPublisher
    });
    updates.reconcile();
    try {
      if (storeRef.current.all()["academy.updateCheckOnStart"] === "1") {
        updates.check().catch(() => {});
      }
    } catch (error) {
      // Eine fehlgeschlagene Startprüfung darf den Start nicht abbrechen.
    }
    try {
      storeRef.current.ensureScheduledBackup();
    } catch (error) {
      dialog.showErrorBox("DesoWorks Academy", error && error.message ? error.message : "Die planmäßige Sicherung ist fehlgeschlagen. Sie wird nicht als erfolgreich angezeigt.");
    }
    registerProtocol({
      contentRoot: contentRootFrom(app),
      desktopRoot: path.join(__dirname, "renderer"),
      packaged: app.isPackaged === true,
      workshopRoot: app.isPackaged === true ? null : path.join(__dirname, "..", "internal", "referenzwerkstatt"),
      resolveModuleFile(id, requestPath) {
        if (!modules || typeof modules.resolveHostedFile !== "function") return null;
        return modules.resolveHostedFile(id, requestPath);
      }
    });
    registerIpc({
      ipcMain: require("electron").ipcMain,
      shell: require("electron").shell,
      packaged: app.isPackaged !== false,
      dialog,
      storeRef,
      updates,
      channel,
      versions: {
        desktop: app.getVersion(),
        core: CORE_VERSION,
        channel,
        commit: buildInfo.commit || "",
        builtAt: buildInfo.builtAt || "",
        name: "DesoWorks Academy"
      },
      modules,
      exampleModuleDir: app.isPackaged
        ? path.join(process.resourcesPath, "academy-modules", "wissen-weitergeben")
        : path.join(__dirname, "..", "modules", "wissen-weitergeben"),
      catalogFile,
      workshop: app.isPackaged !== true,
      onInstall(plan) {
        const child = spawn(plan.command, plan.args, { detached: true, stdio: "ignore" });
        child.unref();
        app.quit();
      }
    });
    const win = createWindow();
    if (!app.isPackaged && process.env.ACADEMY_BULKHEAD_PROBE === "1") {
      const { runBulkheadProbe } = require("./bulkhead-probe");
      runBulkheadProbe(win, app, dataDir);
    }
    if (!app.isPackaged && (process.env.ACADEMY_LAB === "seed" || process.env.ACADEMY_LAB === "read")) {
      const { runLaboratory } = require("./lab-run");
      runLaboratory(win, app);
    }
    if (!app.isPackaged && process.env.ACADEMY_SMOKE === "read") {
      win.webContents.once("did-finish-load", async () => {
        try {
          const value = await win.webContents.executeJavaScript("localStorage.getItem('academy.smoke');");
          fs.writeFileSync(path.join(dataDir, "smoke-result.txt"), String(value));
          app.exit(value === "gehalten" ? 0 : 2);
        } catch (error) {
          fs.writeFileSync(path.join(dataDir, "smoke-result.txt"), String(error && error.message));
          app.exit(3);
        }
      });
    }
    if (!app.isPackaged && process.env.ACADEMY_SMOKE === "1") {
      win.webContents.once("did-finish-load", async () => {
        try {
          const value = await win.webContents.executeJavaScript("localStorage.setItem('academy.smoke','gehalten'); localStorage.getItem('academy.smoke');");
          fs.writeFileSync(path.join(dataDir, "smoke-result.txt"), String(value));
          app.exit(value === "gehalten" ? 0 : 2);
        } catch (error) {
          fs.writeFileSync(path.join(dataDir, "smoke-result.txt"), String(error && error.message));
          app.exit(3);
        }
      });
    }
    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  }).catch((error) => {
    dialog.showErrorBox("DesoWorks Academy", error && error.message ? error.message : "Die Anwendung konnte nicht starten. Die Lerndaten wurden nicht gelöscht.");
    app.exit(1);
  });

  app.on("window-all-closed", () => {
    app.quit();
  });
}
