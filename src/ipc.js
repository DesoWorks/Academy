"use strict";

const { listPorts } = require("./extensions/ports");
const report = require("./renderer/fehlerbericht");
const { CHANNELS, switchConsequences } = require("./updates/channels");
const { PREFERENCE_KEY, isChannelName, readPreference } = require("./updates/channel-preference");

function fromApp(event) {
  const frame = event && event.senderFrame;
  const url = frame && frame.url;
  if (typeof url !== "string" || !url.startsWith("academy://app/")) return false;
  // Ein Unterframe hat ein Elternobjekt. Fehlendes parent gilt als Hauptframe, damit bestehende Testattrappen gelten.
  if (frame.parent != null) return false;
  return true;
}

function reject(event, sync) {
  const result = { ok: false, code: "forbidden", message: "Diese Anfrage kommt nicht aus der Anwendung." };
  if (sync) event.returnValue = result;
  return result;
}

function ok(value) {
  return Object.assign({ ok: true }, value || {});
}

function fail(error) {
  return {
    ok: false,
    code: error.code || "error",
    message: error.message || "Die Aktion ist fehlgeschlagen."
  };
}

// Die Startadresse im iframe bleibt nach interner Navigation unverändert.
// Nur den aktiven direkten Modulrahmen auswerten, nie seine Query oder Freitextanker.
function reportPage(host) {
  try {
    if (new URL(host.url).pathname !== "/module.html") return null;
    const frames = host.frames;
    if (!frames || frames.length !== 1) return null;
    const url = new URL(frames[0].url);
    if (url.protocol !== "academy:" || url.hostname === "app" || url.username || url.password || url.port ||
        !/^[a-z0-9][a-z0-9.-]{0,179}$/.test(url.hostname) || !isReportPath(url.pathname)) return null;
    const anchor = /^#[a-z0-9-]{1,40}$/.test(url.hash) ? url.hash : "";
    const seite = url.pathname + anchor;
    return { modul: url.hostname, seite: seite.length <= 180 ? seite : url.pathname };
  } catch {
    return null; // Frame beim Seitenwechsel bereits entfernt.
  }
}

function isReportPath(value) {
  return value.length <= 180 && /^\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_.-]+\.html$/i.test(value);
}

function validReport(data) {
  if (!data || typeof data !== "object" || Array.isArray(data) || Object.keys(data).length !== 5) return false;
  const keys = ["academy", "modul", "modulVersion", "seite", "beschreibung"];
  if (!keys.every(key => Object.hasOwn(data, key) && typeof data[key] === "string")) return false;
  const meta = [data.academy, data.modul, data.modulVersion];
  const [page, anchor = "", extra] = data.seite.split("#");
  return meta.every(value => value === "entfällt" || /^[a-zA-Z0-9 ._+-]{1,180}$/.test(value)) &&
    data.seite.length <= 180 && isReportPath(page) && extra === undefined && /^[a-z0-9-]*$/.test(anchor) &&
    data.beschreibung.length <= 2000 && data.beschreibung.trim().length > 0 &&
    !/[\x00-\x08\x0b-\x1f\x7f]/.test(data.beschreibung);
}

function registerIpc(options) {
  const { ipcMain, dialog, storeRef, updates, versions, channel } = options;
  const kurse = new WeakMap();
  const webkurse = new WeakMap();
  require("./core/athena/ipc").registerAthenaIpc(ipcMain, fromApp, null, {
    webKontext(event) {
      // Für statische Lektionen ohne v2-Angebot: nur der aktuell sichtbare Katalogeintrag.
      const kurs = webkurse.get(event.senderFrame);
      const seite = kurs && reportPage(event.senderFrame);
      if (!seite || seite.modul !== kurs.modul) return null;
      const pfad = seite.seite.split("#")[0].slice(1);
      for (const feld of kurs.felder) {
        const block = feld.blocks.find(b => b.available && b.page === pfad);
        if (block?.type === "lerninhalt") return {
          modul: kurs.modul, lernfeld: feld.id, lektion: block.text, lernziel: block.objective, modus: "lernen"
        };
      }
      return null;
    },
    webZiele(event) {
      const kurs = webkurse.get(event.senderFrame);
      if (!kurs) return undefined; // ältere Module ohne strukturierten Webkatalog
      const seite = reportPage(event.senderFrame);
      if (!seite || seite.modul !== kurs.modul) return null;
      const pfad = seite.seite.split("#")[0].slice(1);
      const feld = kurs.felder.find(f => f.blocks.some(b => b.type === "lernzielkontrolle" && b.page === pfad && b.available));
      if (!feld || !["im-aufbau", "verfuegbar", "inhaltlich"].includes(feld.coverage)) return null;
      return feld.blocks.filter(b => b.type === "lerninhalt" && b.available && b.objective && b.text && b.text.length <= 160)
        .map(b => ({ ziel: b.objective, titel: b.text }));
    },
    kurs(event, id) {
      const kurs = kurse.get(event.senderFrame);
      return kurs && kurs.modul === id ? kurs : null;
    },
    packaged: options.packaged === true ? true : options.packaged === false ? false : undefined,
    vorschau: options.vorschau === true,
    shell: options.shell
  });
  const fs = require("node:fs");
  let store = storeRef.current;
  let pendingImport = null;

  function replaceStore(next) {
    store = next;
    storeRef.current = next;
  }

  ipcMain.on("academy:storage-load-all", (event) => {
    if (!fromApp(event)) return reject(event, true);
    try {
      event.returnValue = ok({ items: store.all(), schemaVersion: store.schemaVersion });
    } catch (error) {
      event.returnValue = fail(error);
    }
  });

  ipcMain.on("academy:storage-set", (event, key, value) => {
    if (!fromApp(event)) return reject(event, true);
    try {
      store.set(key, value);
      event.returnValue = ok();
    } catch (error) {
      event.returnValue = fail(error);
    }
  });

  ipcMain.on("academy:storage-remove", (event, key) => {
    if (!fromApp(event)) return reject(event, true);
    try {
      store.remove(key);
      event.returnValue = ok();
    } catch (error) {
      event.returnValue = fail(error);
    }
  });

  ipcMain.on("academy:storage-clear", (event) => {
    if (!fromApp(event)) return reject(event, true);
    try {
      const result = store.clear();
      event.returnValue = ok({ backup: result.backup });
    } catch (error) {
      event.returnValue = fail(error);
    }
  });

  ipcMain.handle("academy:status", (event) => {
    if (!fromApp(event)) return reject(event, false);
    return ok({
      channel,
      versions,
      reportPage: reportPage(event.senderFrame),
      schemaVersion: store.schemaVersion,
      dataPath: store.path,
      backupDir: store.backupDir,
      lastBackup: store.lastBackup(),
      policy: store.readPolicy(),
      updates: updates.status(),
      extensions: listPorts(),
      runtime: {
        electron: process.versions.electron,
        platform: process.platform
      },
      workshop: options.workshop === true
    });
  });

  ipcMain.handle("academy:backup", (event) => {
    if (!fromApp(event)) return reject(event, false);
    try {
      return ok({ backup: store.backup("manual"), backups: store.listBackups() });
    } catch (error) {
      return fail(error);
    }
  });

  ipcMain.handle("academy:backups", (event) => {
    if (!fromApp(event)) return reject(event, false);
    return ok({ backups: store.listBackups() });
  });

  ipcMain.handle("academy:policy", (event, partial) => {
    if (!fromApp(event)) return reject(event, false);
    try {
      if (!partial) return ok({ policy: store.readPolicy() });
      return ok({ policy: store.writePolicy(partial) });
    } catch (error) {
      return fail(error);
    }
  });

  ipcMain.handle("academy:export-file", async (event) => {
    if (!fromApp(event)) return reject(event, false);
    if (!dialog) return { ok: false, code: "unavailable", message: "Der Export-Dialog ist nicht verfügbar. Es wurde nichts geschrieben." };
    const picked = await dialog.showSaveDialog({
      title: "Ausbildungsdaten exportieren",
      defaultPath: "academy-export.json",
      filters: [{ name: "Ausbildungsdaten", extensions: ["json"] }]
    });
    if (picked.canceled || !picked.filePath) {
      return { ok: false, code: "cancelled", message: "Export abgebrochen. Es wurde nichts geschrieben." };
    }
    try {
      const raw = store.exportBundle(versions && versions.desktop);
      fs.writeFileSync(picked.filePath, raw, "utf8");
      if (fs.readFileSync(picked.filePath, "utf8") !== raw) {
        return { ok: false, code: "export-failed", message: "Die Exportdatei ist unvollständig. Sie darf nicht als erfolgreich gelten." };
      }
      return ok({ file: picked.filePath });
    } catch (error) {
      return fail(error);
    }
  });

  ipcMain.handle("academy:open-report-mail", async (event, data) => {
    if (!fromApp(event) || !event.sender || event.sender.mainFrame !== event.senderFrame) return reject(event, false);
    if (!validReport(data)) return { ok: false, code: "rejected" };
    try {
      // Kein URL-Argument aus dem Renderer. Nur zwei kodierte Felder, kein Anhang.
      const body = report.baueBericht(data).replace(/\n/g, "\r\n");
      const url = `mailto:${report.empfaenger}?subject=${encodeURIComponent(report.betreff)}&body=${encodeURIComponent(body)}`;
      // Lange mailto-Links nicht still abschneiden: lokale Ausgabe bleibt möglich.
      if (url.length > 2000) return { ok: false, code: "too-long" };
      await options.shell.openExternal(url);
      return ok();
    } catch {
      return { ok: false, code: "unavailable" };
    }
  });

  ipcMain.handle("academy:save-report", async (event, text) => {
    if (!fromApp(event)) return reject(event, false);
    if (typeof text !== "string" || !text.startsWith("Academy-Fehlerbericht\n") || text.length > 6000) {
      return { ok: false, code: "rejected", message: "Der Bericht hat nicht das erwartete Format. Es wurde nichts geschrieben." };
    }
    if (!dialog) return { ok: false, code: "unavailable", message: "Der Speicherdialog ist nicht verfügbar. Es wurde nichts geschrieben." };
    const picked = await dialog.showSaveDialog({
      title: "Fehlerbericht speichern",
      defaultPath: "academy-fehlerbericht.txt",
      filters: [{ name: "Text", extensions: ["txt"] }]
    });
    if (picked.canceled || !picked.filePath) {
      return { ok: false, code: "cancelled", message: "Speichern abgebrochen. Es wurde nichts geschrieben." };
    }
    try {
      fs.writeFileSync(picked.filePath, text, "utf8");
      if (fs.readFileSync(picked.filePath, "utf8") !== text) {
        return { ok: false, code: "export-failed", message: "Die Datei ist unvollständig. Sie gilt nicht als gespeichert." };
      }
      return ok({});
    } catch (error) {
      return fail(error);
    }
  });

  ipcMain.handle("academy:pick-import", async (event) => {
    if (!fromApp(event)) return reject(event, false);
    if (!dialog) return { ok: false, code: "unavailable", message: "Der Import-Dialog ist nicht verfügbar. Es wurde nichts geändert." };
    const picked = await dialog.showOpenDialog({
      title: "Ausbildungsdaten importieren",
      filters: [{ name: "Ausbildungsdaten", extensions: ["json"] }],
      properties: ["openFile"]
    });
    if (picked.canceled || !picked.filePaths || !picked.filePaths[0]) {
      return { ok: false, code: "cancelled", message: "Import abgebrochen. Es wurde nichts geändert." };
    }
    try {
      const raw = fs.readFileSync(picked.filePaths[0], "utf8");
      pendingImport = { raw, file: picked.filePaths[0] };
      return ok({ file: picked.filePaths[0], bytes: Buffer.byteLength(raw) });
    } catch (error) {
      return fail(error);
    }
  });

  ipcMain.handle("academy:import", async (event, choice) => {
    if (!fromApp(event)) return reject(event, false);
    if (!pendingImport) return { ok: false, code: "missing-import", message: "Keine Importdatei ausgewählt. Es wurde nichts geändert." };
    const mode = choice && choice.mode;
    if (!dialog || typeof dialog.showMessageBox !== "function") {
      return { ok: false, code: "unavailable", message: "Ohne Bestätigung im Hauptprozess wird nichts importiert." };
    }
    const answer = await dialog.showMessageBox({
      type: "warning",
      buttons: ["Importieren", "Abbrechen"],
      defaultId: 1,
      cancelId: 1,
      message: "Ausbildungsdaten importieren?",
      detail: "Modus: " + (mode || "fehlt") + ". Datei: " + pendingImport.file + ". Ohne diese Bestätigung bleibt der aktuelle Stand."
    });
    if (!answer || answer.response !== 0) {
      return { ok: false, code: "cancelled", message: "Import nicht bestätigt. Es wurde nichts geändert." };
    }
    try {
      const result = store.importBundle(pendingImport.raw, { mode, confirm: true, allowLegacy: Boolean(choice && choice.allowLegacy === true) });
      pendingImport = null;
      return ok(result);
    } catch (error) {
      return fail(error);
    }
  });

  ipcMain.handle("academy:restore", async (event, name) => {
    if (!fromApp(event)) return reject(event, false);
    try {
      const match = store.listBackups().find((entry) => entry.name === name);
      if (!match) return { ok: false, code: "missing-backup", message: "Diese Sicherung gibt es nicht." };
      if (!dialog || typeof dialog.showMessageBox !== "function") {
        return { ok: false, code: "unavailable", message: "Ohne Bestätigung im Hauptprozess wird nichts zurückgeholt." };
      }
      const answer = await dialog.showMessageBox({
        type: "warning",
        buttons: ["Zurückholen", "Abbrechen"],
        defaultId: 1,
        cancelId: 1,
        message: "Sicherung zurückholen?",
        detail: match.name + " ersetzt den aktuellen Lernstand. Vorher wird ein Sicherheitsstand angelegt."
      });
      if (!answer || answer.response !== 0) {
        return { ok: false, code: "cancelled", message: "Wiederherstellung nicht bestätigt. Der aktuelle Stand bleibt." };
      }
      const next = store.restore(match.path);
      replaceStore(next);
      return ok({ schemaVersion: next.schemaVersion, items: Object.keys(next.all()).length });
    } catch (error) {
      return fail(error);
    }
  });

  ipcMain.handle("academy:update-check", async (event) => {
    if (!fromApp(event)) return reject(event, false);
    try {
      return ok({ state: await updates.check() });
    } catch (error) {
      return fail(error);
    }
  });

  ipcMain.handle("academy:update-download", async (event) => {
    if (!fromApp(event)) return reject(event, false);
    try {
      return ok({ state: await updates.download() });
    } catch (error) {
      return fail(error);
    }
  });

  ipcMain.handle("academy:update-abort", (event) => {
    if (!fromApp(event)) return reject(event, false);
    try {
      return ok({ state: updates.abort() });
    } catch (error) {
      return fail(error);
    }
  });

  ipcMain.handle("academy:modules", (event) => {
    if (!fromApp(event)) return reject(event, false);
    if (!options.modules) return { ok: false, code: "unavailable", message: "Die Modulverwaltung ist nicht geladen. Die Lernseiten bleiben nutzbar." };
    return ok(options.modules.list());
  });

  ipcMain.handle("academy:modules-install", async (event) => {
    if (!fromApp(event)) return reject(event, false);
    if (!options.modules || !dialog) return { ok: false, code: "unavailable", message: "Ohne Dialog im Hauptprozess wird kein Modul installiert." };
    const picked = await dialog.showOpenDialog({
      title: "Modulordner wählen",
      properties: ["openDirectory"]
    });
    if (picked.canceled || !picked.filePaths || !picked.filePaths[0]) {
      return { ok: false, code: "cancelled", message: "Installation abgebrochen. Es wurde nichts kopiert." };
    }
    let preview;
    try {
      preview = options.modules.preview(picked.filePaths[0]);
    } catch (error) {
      return fail(error);
    }
    if (preview.runtime === "hosted-web" && typeof options.modules.manualHostedSourceAllowed === "function" && !options.modules.manualHostedSourceAllowed(picked.filePaths[0])) {
      return {
        ok: false,
        code: "runtime-denied",
        message: "Eine Web-Lernumgebung wird nur aus dem mitgelieferten Modulordner installiert. Ein Ordner aus dem Updateverzeichnis oder von außerhalb wurde nicht übernommen."
      };
    }
    const answer = await dialog.showMessageBox({
      type: "warning",
      buttons: ["Installieren", "Abbrechen"],
      defaultId: 1,
      cancelId: 1,
      message: preview.replaces ? "Installiertes Modul ersetzen?" : "Modul installieren?",
      detail: [
        preview.name + " " + preview.version,
        "ID: " + preview.id,
        "Herausgeber: " + preview.publisher,
        "Vertrauen: " + preview.trust,
        "Rechte: " + preview.permissions.join(", "),
        preview.replaces ? "Ersetzt Version " + preview.replaces + ". Lernstände bleiben an dieser ID." : "Neue Installation.",
        "Unsignierte Pakete bleiben ungeprüft."
      ].join("\n")
    });
    if (!answer || answer.response !== 0) {
      return { ok: false, code: "cancelled", message: "Installation nicht bestätigt. Es wurde nichts kopiert." };
    }
    try {
      return ok({ module: options.modules.installFromDirectory(picked.filePaths[0]) });
    } catch (error) {
      return fail(error);
    }
  });

  ipcMain.handle("academy:modules-install-example", async (event) => {
    if (!fromApp(event)) return reject(event, false);
    if (!options.modules || !dialog || !options.exampleModuleDir) {
      return { ok: false, code: "unavailable", message: "Das Beispielmodul lässt sich ohne Modulverwaltung und Dialog nicht installieren." };
    }
    let preview;
    try {
      preview = options.modules.preview(options.exampleModuleDir);
    } catch (error) {
      return fail(error);
    }
    const answer = await dialog.showMessageBox({
      type: "warning",
      buttons: ["Installieren", "Abbrechen"],
      defaultId: 1,
      cancelId: 1,
      message: preview.replaces ? "Installiertes Modul ersetzen?" : "Beispielmodul installieren?",
      detail: [
        preview.name + " " + preview.version,
        "ID: " + preview.id,
        "Herausgeber: " + preview.publisher,
        "Vertrauen: " + preview.trust,
        "Rechte: " + preview.permissions.join(", "),
        preview.replaces ? "Ersetzt Version " + preview.replaces + ". Lernstände bleiben an dieser ID." : "Neue Installation.",
        "Das Paket liegt der Anwendung bei und durchläuft dieselbe Prüfung wie jedes andere Paket."
      ].join("\n")
    });
    if (!answer || answer.response !== 0) {
      return { ok: false, code: "cancelled", message: "Installation nicht bestätigt. Es wurde nichts kopiert." };
    }
    try {
      return ok({ module: options.modules.installFromDirectory(options.exampleModuleDir) });
    } catch (error) {
      return fail(error);
    }
  });

  ipcMain.handle("academy:modules-open", (event, id) => {
    if (!fromApp(event)) return reject(event, false);
    if (!options.modules) return { ok: false, code: "unavailable", message: "Die Modulverwaltung ist nicht geladen." };
    try {
      const classroom = require("./classroom/d1-product");
      classroom.revoke(event.sender);
      if (event.senderFrame) kurse.delete(event.senderFrame);
      if (event.senderFrame) webkurse.delete(event.senderFrame);
      const opened = options.modules.open(String(id || ""));
      const pruefung = opened.course?.assessment;
      if (event.senderFrame && pruefung?.questions?.length && opened.runtime?.kind !== "hosted-web") {
        const ziele = pruefung.questions.map(q => q.id).filter(id => /^[a-z0-9][a-z0-9.-]{0,39}$/.test(id)).slice(0, 8);
        kurse.set(event.senderFrame, {
          version: "v2", modul: opened.module.id, seitenId: "kurskontrolle", modus: "lernen",
          lernziel: (pruefung.title || "Lernzielkontrolle").slice(0, 120),
          fachrahmen: { ziele: ziele.length ? ziele : ["kurskontrolle"] }
        });
      }
      if (opened.module?.id === classroom.MODULE_ID && opened.runtime?.kind === "hosted-web") {
        // null = installed version predates D-1 (0.1.1): open as before, arm nothing.
        const target = options.modules.classroomTarget();
        if (target) classroom.arm(event, target);
      }
      if (event.senderFrame && opened.runtime?.kind === "hosted-web") {
        const felder = (opened.course?.sections || []).flatMap(s => s.lessons || []).filter(f => f.coverage);
        if (felder.length) webkurse.set(event.senderFrame, { modul: opened.module.id, felder });
      }
      return ok(opened);
    } catch (error) {
      return fail(error);
    }
  });

  ipcMain.handle("academy:modules-state", (event, id, state) => {
    if (!fromApp(event)) return reject(event, false);
    if (!options.modules) return { ok: false, code: "unavailable", message: "Die Modulverwaltung ist nicht geladen." };
    try {
      return ok({ module: options.modules.setState(String(id || ""), String(state || "")) });
    } catch (error) {
      return fail(error);
    }
  });

  ipcMain.handle("academy:modules-uninstall", async (event, id) => {
    if (!fromApp(event)) return reject(event, false);
    if (!options.modules || !dialog) return { ok: false, code: "unavailable", message: "Ohne Bestätigung im Hauptprozess wird nichts deinstalliert." };
    const answer = await dialog.showMessageBox({
      type: "warning",
      buttons: ["Deinstallieren", "Abbrechen"],
      defaultId: 1,
      cancelId: 1,
      message: "Moduldateien entfernen?",
      detail: "Lernstände dieses Moduls bleiben liegen."
    });
    if (!answer || answer.response !== 0) {
      return { ok: false, code: "cancelled", message: "Deinstallation nicht bestätigt. Es wurde nichts gelöscht." };
    }
    try {
      return ok(options.modules.uninstall(String(id || ""), { confirm: true }));
    } catch (error) {
      return fail(error);
    }
  });

  ipcMain.handle("academy:modules-check", (event, id, taskId, response) => {
    if (!fromApp(event)) return reject(event, false);
    if (!options.modules) return { ok: false, code: "unavailable", message: "Die Modulverwaltung ist nicht geladen." };
    try {
      return ok(options.modules.check(String(id || ""), String(taskId || ""), response));
    } catch (error) {
      return fail(error);
    }
  });

  ipcMain.handle("academy:modules-install-catalog", async (event, id) => {
    if (!fromApp(event)) return reject(event, false);
    if (!options.modules || !dialog || !options.catalogFile) {
      return { ok: false, code: "unavailable", message: "Der Katalog lässt sich ohne Modulverwaltung nicht installieren." };
    }
    let resolved;
    try {
      const { resolveBundledPackage } = require("./modules/catalog");
      resolved = resolveBundledPackage(options.catalogFile, String(id || ""));
    } catch (error) {
      return fail(error);
    }
    let preview;
    try {
      preview = options.modules.preview(resolved.dir);
    } catch (error) {
      return fail(error);
    }
    if (preview.id !== String(id || "")) {
      return { ok: false, code: "bad-path", message: "Das Paket gehört nicht zu diesem Katalogeintrag. Es wurde nichts installiert." };
    }
    const answer = await dialog.showMessageBox({
      type: "warning",
      buttons: ["Installieren", "Abbrechen"],
      defaultId: 1,
      cancelId: 1,
      message: preview.replaces ? "Installiertes Modul ersetzen?" : "Lernangebot installieren?",
      detail: [
        preview.name + " " + preview.version,
        "ID: " + preview.id,
        "Herausgeber: " + preview.publisher,
        "Vertrauen: " + preview.trust,
        "Rechte: " + preview.permissions.join(", "),
        preview.runtime ? "Laufzeit: " + preview.runtime + ". Kein Node, kein Core-Zugriff." : "Inhaltsmodul.",
        preview.replaces ? "Ersetzt Version " + preview.replaces + ". Lernstände bleiben an dieser ID." : "Neue Installation.",
        "Das Paket liegt der Anwendung bei und durchläuft dieselbe Prüfung wie jedes andere Paket."
      ].join("\n")
    });
    if (!answer || answer.response !== 0) {
      return { ok: false, code: "cancelled", message: "Installation nicht bestätigt. Es wurde nichts kopiert." };
    }
    try {
      return ok({ module: options.modules.installFromDirectory(resolved.dir) });
    } catch (error) {
      return fail(error);
    }
  });

  ipcMain.handle("academy:modules-catalog", (event) => {
    if (!fromApp(event)) return reject(event, false);
    try {
      const { readCatalog } = require("./modules/catalog");
      return ok(readCatalog(options.catalogFile || ""));
    } catch (error) {
      return fail(error);
    }
  });

  ipcMain.handle("academy:update-channel", (event) => {
    if (!fromApp(event)) return reject(event, false);
    return ok({
      preferred: readPreference(store),
      installed: {
        version: versions && versions.desktop,
        channel: versions && versions.channel
      },
      options: Object.keys(CHANNELS).map((id) => ({ id, title: CHANNELS[id].title }))
    });
  });

  // Der Wechsel aendert nur die gespeicherte Quelle. Er installiert nichts und beruehrt keine Module.
  ipcMain.handle("academy:update-channel-set", async (event, target) => {
    if (!fromApp(event)) return reject(event, false);
    if (!isChannelName(target)) {
      return { ok: false, code: "unknown-channel", message: "Dieser Updatekanal ist nicht bekannt. Die Auswahl bleibt unverändert." };
    }
    const current = readPreference(store);
    const plan = switchConsequences(current, target);
    if (!plan.changes) return ok({ preferred: current, plan });
    const phase = updates.status().phase;
    if (phase === "downloading" || phase === "verifying" || phase === "installing") {
      return { ok: false, code: "update-running", message: "Ein Update läuft gerade. Der Kanal wird erst nach Abbruch oder Ende gewechselt." };
    }
    if (plan.requiresOptIn) {
      if (!dialog || typeof dialog.showMessageBox !== "function") {
        return { ok: false, code: "unavailable", message: "Ohne Bestätigung im Hauptprozess wird der Kanal nicht gewechselt." };
      }
      const answer = await dialog.showMessageBox({
        type: "warning",
        buttons: ["Kanal wechseln", "Abbrechen"],
        defaultId: 1,
        cancelId: 1,
        message: "Auf " + CHANNELS[target].label + " wechseln?",
        detail: plan.messages.join("\n")
      });
      if (!answer || answer.response !== 0) {
        return { ok: false, code: "cancelled", message: "Wechsel nicht bestätigt. Der bisherige Kanal bleibt." };
      }
    }
    try {
      store.set(PREFERENCE_KEY, target);
      return ok({ preferred: target, plan });
    } catch (error) {
      return fail(error);
    }
  });

  ipcMain.handle("academy:update-install", (event) => {
    if (!fromApp(event)) return reject(event, false);
    try {
      const backup = store.backup("pre-update");
      const plan = updates.installPlan(backup);
      if (!plan.ok) return { ok: false, message: plan.message, code: "install-blocked" };
      if (options.onInstall) options.onInstall(plan);
      return ok({ plan });
    } catch (error) {
      return fail(error);
    }
  });

  ipcMain.handle("academy:module-update-download", async (event, id) => {
    if (!fromApp(event)) return reject(event, false);
    try {
      return ok({ state: await updates.downloadModule(String(id || "")) });
    } catch (error) {
      return fail(error);
    }
  });

  ipcMain.handle("academy:module-update-install", (event, id) => {
    if (!fromApp(event)) return reject(event, false);
    if (!options.modules || typeof options.modules.installFromDirectory !== "function") {
      return { ok: false, code: "unavailable", message: "Die Modulverwaltung ist nicht geladen. Der Core wurde nicht angetastet." };
    }
    const crypto = require("node:crypto");
    const path = require("node:path");
    const { extractZip } = require("./updates/zip");
    const prepared = updates.status().preparedModule;
    if (!prepared || prepared.kind !== "module" || prepared.id !== String(id || "")) {
      return { ok: false, code: "not-ready", message: "Es liegt kein geprüftes Modulpaket bereit. Der Core wurde nicht neu installiert." };
    }
    const actual = crypto.createHash("sha256").update(fs.readFileSync(prepared.zipPath)).digest("hex");
    if (actual !== prepared.expectedSha256) {
      return { ok: false, code: "hash-mismatch", message: "Die Integritätsprüfung des Modulpakets ist fehlgeschlagen. Es wurde nichts installiert." };
    }
    const dataDir = path.dirname(store.path);
    let dest;
    try {
      dest = require("./updates/module-manifest").verifiedUpdateDir(dataDir, prepared.id, prepared.version);
    } catch (error) {
      return fail(error);
    }
    const previous = typeof options.modules.installPath === "function" ? options.modules.installPath(prepared.id) : "";
    const snapshot = previous && fs.existsSync(previous)
      ? path.join(dataDir, "updates", "modules", "rollback", prepared.id, String(Date.now()))
      : "";
    if (snapshot) fs.cpSync(previous, snapshot, { recursive: true });
    try {
      fs.rmSync(dest, { recursive: true, force: true });
      extractZip(prepared.zipPath, dest);
      require("./updates/module-manifest").assertManifestMatches(dest, prepared);
      const installed = options.modules.installFromDirectory(dest);
      return ok({ module: installed, kind: "module", rollback: snapshot });
    } catch (error) {
      fs.rmSync(dest, { recursive: true, force: true });
      return {
        ok: false,
        code: error.code || "module-update-failed",
        message: (error.message || "Das Modulupdate ist fehlgeschlagen.") + " Die bisherige Modulversion bleibt. Der Academy-Core wurde nicht neu installiert.",
        rollback: snapshot
      };
    }
  });
}

module.exports = { registerIpc, fromApp };
