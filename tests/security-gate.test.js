"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { allowAcademyNavigation, frameNavigationFromEvent } = require("../src/window");
const { fromApp } = require("../src/ipc");
const { verifiedUpdateDir } = require("../src/updates/module-manifest");
const { createModuleManager } = require("../src/modules/manager");
const { CORE_VERSION } = require("../src/core/version");

function tempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "academy-gate-"));
}

test("Navigation bleibt auf der zugewiesenen Origin", () => {
  assert.equal(allowAcademyNavigation("academy://app/home.html", true, ""), true);
  assert.equal(allowAcademyNavigation("https://example.test/", true, ""), false);
  assert.equal(allowAcademyNavigation("about:blank", false, ""), true);
  assert.equal(allowAcademyNavigation("academy://desoworks.fachinformatiker-systemintegration/index.html", false, ""), true);
  assert.equal(allowAcademyNavigation("academy://app/home.html", false, "desoworks.fachinformatiker-systemintegration"), false);
  assert.equal(allowAcademyNavigation("academy://anderes.modul/index.html", false, "desoworks.fachinformatiker-systemintegration"), false);
  assert.equal(allowAcademyNavigation("https://example.test/weg", false, "desoworks.fachinformatiker-systemintegration"), false);
  assert.equal(allowAcademyNavigation("academy://desoworks.fachinformatiker-systemintegration/js/app.js", false, "desoworks.fachinformatiker-systemintegration"), true);
});

test("Frame-Ereignis liest die Adresse aus dem Electron-45-Objekt", () => {
  const event = {
    url: "academy://desoworks.fachinformatiker-systemintegration/index.html",
    isMainFrame: false,
    frame: { routingId: 7 }
  };
  assert.deepEqual(frameNavigationFromEvent(event), {
    url: event.url,
    isMainFrame: false,
    frame: event.frame
  });
  assert.equal(frameNavigationFromEvent(undefined).url, undefined);
});

test("IPC nimmt nur den Hauptframe der App-Origin an", () => {
  assert.equal(fromApp({ senderFrame: { url: "academy://app/module.html" } }), true);
  assert.equal(fromApp({ senderFrame: { url: "academy://app/module.html", parent: null } }), true);
  assert.equal(fromApp({ senderFrame: { url: "academy://desoworks.fachinformatiker-systemintegration/index.html", parent: null } }), false);
  assert.equal(fromApp({ senderFrame: { url: "academy://app/home.html", parent: { url: "academy://app/module.html" } } }), false);
  assert.equal(fromApp({}), false);
});

test("Modulupdate löscht nur verified/id/version", () => {
  const dataDir = tempDir();
  const dest = verifiedUpdateDir(dataDir, "desoworks.fachinformatiker-systemintegration", "0.1.1");
  assert.equal(dest.endsWith(path.join("updates", "modules", "verified", "desoworks.fachinformatiker-systemintegration", "0.1.1")), true);
  assert.throws(() => verifiedUpdateDir(dataDir, "../fremd", "0.1.1"), (error) => error.code === "bad-path");
  assert.throws(() => verifiedUpdateDir(dataDir, "desoworks.fachinformatiker-systemintegration", "../0.1.1"), (error) => error.code === "bad-path");
});

test("ohne content.read gibt es keinen Inhalt und keine Aufgabenprüfung", () => {
  const dir = tempDir();
  const source = path.join(dir, "paket");
  fs.mkdirSync(path.join(source, "content"), { recursive: true });
  fs.writeFileSync(path.join(source, "content", "course.json"), JSON.stringify({
    offer: { id: "kurs", kind: "self-study", title: "Kurs" },
    path: { id: "pfad", title: "Pfad" },
    area: { id: "gebiet", title: "Gebiet" },
    responsibility: "Probe",
    sections: [{ id: "s", title: "Abschnitt", lessons: [{ id: "l", title: "Lektion", blocks: [{ type: "task", id: "aufgabe-1", prompt: "Frage", answer: "antwort" }] }] }]
  }));
  const stat = fs.statSync(path.join(source, "content", "course.json"));
  fs.writeFileSync(path.join(source, "academy-module.json"), JSON.stringify({
    format: "desoworks.academy.module",
    formatVersion: 1,
    id: "example.publisher.ohne-lesen",
    name: "Ohne Lesen",
    description: "Testpaket",
    publisher: { id: "example.publisher", name: "Beispiel" },
    version: "1.0.0",
    license: "MIT",
    language: "de",
    core: ">=0.2.0 <0.4.0",
    dependencies: [],
    permissions: ["progress.write"],
    sizeBytes: stat.size,
    subject: "Test",
    audience: "Selbststudium",
    status: "private",
    review: { state: "private", signed: false },
    trust: "private",
    entry: "content/course.json",
    files: ["content/course.json"]
  }));
  const app = createModuleManager({ dataDir: dir, coreVersion: CORE_VERSION });
  app.installFromDirectory(source);
  assert.throws(() => app.open("example.publisher.ohne-lesen"), (error) => error.code === "permission-denied");
  assert.throws(() => app.check("example.publisher.ohne-lesen", "aufgabe-1", "antwort"), (error) => error.code === "permission-denied");
  assert.deepEqual(app.progress("example.publisher.ohne-lesen"), { tasks: {}, assessment: {} });
  app.close();
});

test("manuelle Web-Lernumgebung kommt nicht aus dem Updateordner", () => {
  const dir = tempDir();
  const bundled = path.join(__dirname, "..", "modules");
  const verified = path.join(dir, "updates", "modules", "verified", "desoworks.fachinformatiker-systemintegration", "0.1.1");
  fs.cpSync(path.join(bundled, "fachinformatiker-systemintegration"), verified, { recursive: true });
  const app = createModuleManager({
    dataDir: dir,
    coreVersion: CORE_VERSION,
    hostedWebRoots: [bundled, path.join(dir, "updates", "modules", "verified")]
  });
  assert.equal(app.manualHostedSourceAllowed(path.join(bundled, "fachinformatiker-systemintegration")), true);
  assert.equal(app.manualHostedSourceAllowed(verified), false);
  app.installFromDirectory(verified);
  assert.equal(app.resolveHostedFile("desoworks.fachinformatiker-systemintegration", "/index.html") !== null, true);
  app.close();
});
