"use strict";

const { contextBridge, ipcRenderer } = require("electron");

// Isolated app world only. Never expose a port factory or an IPC primitive to web content.
if (process.isMainFrame && location.origin === "academy://app" && location.pathname === "/module.html") {
  const origin = "academy://desoworks.fachinformatiker-systemintegration";
  const offered = new WeakSet();
  window.addEventListener("message", event => {
    if (event.origin !== origin || event.data !== "classroom:d1" || event.ports.length !== 1) {
      // Every discarded port is closed actively before returning. No second bind.
      for (const port of event.ports || []) port.close();
      return;
    }
    const frame = document.querySelector("#inhalt > iframe.modul-frame");
    if (!frame || event.source !== frame.contentWindow || offered.has(frame) ||
        !frame.src.startsWith(origin + "/index.html?") || document.querySelectorAll("iframe").length !== 1) {
      for (const port of event.ports) port.close();
      return;
    }
    offered.add(frame);
    const observer = new MutationObserver(() => {
      if (frame.isConnected) return;
      observer.disconnect();
      ipcRenderer.send("classroom:removed");
    });
    observer.observe(document, { childList: true, subtree: true });
    ipcRenderer.postMessage("classroom:offer", null, [event.ports[0]]);
  });
}

contextBridge.exposeInMainWorld("academyDesktop", {
  storageLoadAll() {
    return ipcRenderer.sendSync("academy:storage-load-all");
  },
  storageSet(key, value) {
    return ipcRenderer.sendSync("academy:storage-set", String(key), String(value));
  },
  storageRemove(key) {
    return ipcRenderer.sendSync("academy:storage-remove", String(key));
  },
  storageClear() {
    return ipcRenderer.sendSync("academy:storage-clear");
  },
  status() {
    return ipcRenderer.invoke("academy:status");
  },
  backup() {
    return ipcRenderer.invoke("academy:backup");
  },
  backups() {
    return ipcRenderer.invoke("academy:backups");
  },
  restore(name) {
    return ipcRenderer.invoke("academy:restore", name);
  },
  policy(partial) {
    return ipcRenderer.invoke("academy:policy", partial || null);
  },
  importBundle(choice) {
    return ipcRenderer.invoke("academy:import", choice || {});
  },
  exportFile() {
    return ipcRenderer.invoke("academy:export-file");
  },
  saveReport(text) {
    return ipcRenderer.invoke("academy:save-report", String(text || ""));
  },
  openReportMail(data) {
    if (!process.isMainFrame || location.origin !== "academy://app") return Promise.resolve({ ok: false, code: "forbidden" });
    return ipcRenderer.invoke("academy:open-report-mail", data);
  },
  pickImport() {
    return ipcRenderer.invoke("academy:pick-import");
  },
  checkUpdate() {
    return ipcRenderer.invoke("academy:update-check");
  },
  downloadUpdate() {
    return ipcRenderer.invoke("academy:update-download");
  },
  abortUpdate() {
    return ipcRenderer.invoke("academy:update-abort");
  },
  installUpdate() {
    return ipcRenderer.invoke("academy:update-install");
  },
  updateChannel() {
    return ipcRenderer.invoke("academy:update-channel");
  },
  setUpdateChannel(channel) {
    return ipcRenderer.invoke("academy:update-channel-set", String(channel || ""));
  },
  downloadModuleUpdate(id) {
    return ipcRenderer.invoke("academy:module-update-download", String(id || ""));
  },
  installModuleUpdate(id) {
    return ipcRenderer.invoke("academy:module-update-install", String(id || ""));
  },
  modules() {
    return ipcRenderer.invoke("academy:modules");
  },
  moduleInstall() {
    return ipcRenderer.invoke("academy:modules-install");
  },
  moduleInstallCatalog(id) {
    return ipcRenderer.invoke("academy:modules-install-catalog", String(id || ""));
  },
  moduleInstallExample() {
    return ipcRenderer.invoke("academy:modules-install-example");
  },
  moduleOpen(id) {
    return ipcRenderer.invoke("academy:modules-open", String(id || ""));
  },
  moduleSetState(id, state) {
    return ipcRenderer.invoke("academy:modules-state", String(id || ""), String(state || ""));
  },
  moduleUninstall(id) {
    return ipcRenderer.invoke("academy:modules-uninstall", String(id || ""));
  },
  moduleCheck(id, taskId, response) {
    return ipcRenderer.invoke("academy:modules-check", String(id || ""), String(taskId || ""), String(response == null ? "" : response));
  },
  moduleCatalog() {
    return ipcRenderer.invoke("academy:modules-catalog");
  },
  onMenu(callback) {
    ipcRenderer.on("academy:menu", (_event, action) => callback(action));
  },
  duelStand() {
    const value = process.env.ACADEMY_DEV_STAND || "";
    return /^[A-Za-z0-9 .:\-]{0,160}$/.test(value) ? value : "";
  },
  kiStatus() {
    if (!process.isMainFrame || location.origin !== "academy://app") return Promise.resolve({ ok: false, code: "forbidden" });
    return ipcRenderer.invoke("academy:ki-status");
  },
  kiFrage(text) {
    if (!process.isMainFrame || location.origin !== "academy://app") return Promise.resolve({ ok: false, code: "forbidden" });
    return ipcRenderer.invoke("academy:ki-frage", String(text || "").slice(0, 400));
  },
  kiAbbrechen() {
    if (!process.isMainFrame || location.origin !== "academy://app") return Promise.resolve({ ok: false, code: "forbidden" });
    return ipcRenderer.invoke("academy:ki-abbrechen");
  },
  kiNeuerChat() {
    if (!process.isMainFrame || location.origin !== "academy://app") return Promise.resolve({ ok: false, code: "forbidden" });
    return ipcRenderer.invoke("academy:ki-neuer-chat");
  },
  kiVerlauf() {
    if (!process.isMainFrame || location.origin !== "academy://app") return Promise.resolve({ ok: false, code: "forbidden" });
    return ipcRenderer.invoke("academy:ki-verlauf");
  },
  kiAngebot(anfrage) {
    if (!process.isMainFrame || location.origin !== "academy://app") return Promise.resolve({ ok: false, code: "forbidden" });
    return ipcRenderer.invoke("academy:ki-angebot", anfrage);
  },
  kiAngebotVergessen() {
    if (!process.isMainFrame || location.origin !== "academy://app") return Promise.resolve({ ok: false, code: "forbidden" });
    return ipcRenderer.invoke("academy:ki-angebot-vergessen");
  },
  kiKontrolle(kurs) {
    if (!process.isMainFrame || location.origin !== "academy://app") return Promise.resolve({ ok: false, code: "forbidden" });
    if (kurs != null) return ipcRenderer.invoke("academy:ki-kontrolle", kurs);
    return ipcRenderer.invoke("academy:ki-kontrolle");
  },
  kiKontrolleAbbrechen(id) {
    if (!process.isMainFrame || location.origin !== "academy://app") return Promise.resolve({ ok: false, code: "forbidden" });
    return ipcRenderer.invoke("academy:ki-kontrolle-abbrechen", String(id || "").slice(0, 40));
  },
  kiKontrolleAbschliessen(versuchId, antworten) {
    if (!process.isMainFrame || location.origin !== "academy://app") return Promise.resolve({ ok: false, code: "forbidden" });
    return ipcRenderer.invoke("academy:ki-kontrolle-abschliessen", String(versuchId || "").slice(0, 40), antworten || {});
  },
  kiLiveHinweis() {
    if (!process.isMainFrame || location.origin !== "academy://app") return Promise.resolve({ ok: false, code: "forbidden" });
    return ipcRenderer.invoke("academy:ki-live-hinweis");
  },
  kiLiveAnnehmen(version) {
    if (!process.isMainFrame || location.origin !== "academy://app") return Promise.resolve({ ok: false, code: "forbidden" });
    return ipcRenderer.invoke("academy:ki-live-annehmen", String(version || ""));
  },
  kiLiveStart(ziel) {
    if (!process.isMainFrame || location.origin !== "academy://app") return Promise.resolve({ ok: false, code: "forbidden" });
    return ipcRenderer.invoke("academy:ki-live-start", ziel);
  },
  kiLiveKonten() {
    if (!process.isMainFrame || location.origin !== "academy://app") return Promise.resolve({ ok: false, code: "forbidden" });
    return ipcRenderer.invoke("academy:ki-live-konten");
  },
  kiLiveWechseln(ziel) {
    if (!process.isMainFrame || location.origin !== "academy://app") return Promise.resolve({ ok: false, code: "forbidden" });
    return ipcRenderer.invoke("academy:ki-live-wechseln", ziel);
  },
  kiLiveAbmelden(ziel) {
    if (!process.isMainFrame || location.origin !== "academy://app") return Promise.resolve({ ok: false, code: "forbidden" });
    return ipcRenderer.invoke("academy:ki-live-abmelden", ziel || {});
  },
  kiLiveEntfernen(ziel) {
    if (!process.isMainFrame || location.origin !== "academy://app") return Promise.resolve({ ok: false, code: "forbidden" });
    return ipcRenderer.invoke("academy:ki-live-entfernen", ziel || {});
  },
  kiLiveTutor(ziel) {
    if (!process.isMainFrame || location.origin !== "academy://app") return Promise.resolve({ ok: false, code: "forbidden" });
    return ipcRenderer.invoke("academy:ki-live-tutor", ziel || {});
  },
  kiLiveModelle() {
    if (!process.isMainFrame || location.origin !== "academy://app") return Promise.resolve({ ok: false, code: "forbidden" });
    return ipcRenderer.invoke("academy:ki-live-modelle");
  },
  kiLiveEinstellung(wahl) {
    if (!process.isMainFrame || location.origin !== "academy://app") return Promise.resolve({ ok: false, code: "forbidden" });
    return ipcRenderer.invoke("academy:ki-live-einstellung", wahl || {});
  }
});
