"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const { registerIpc } = require("../src/ipc");
const { baueBericht } = require("../src/renderer/fehlerbericht");
const renderer = path.join(__dirname, "..", "src", "renderer");
const read = file => fs.readFileSync(path.join(renderer, file), "utf8");

function setup() {
  const handlers = {};
  const opened = [];
  const senderFrame = { url: "academy://app/module.html#alter-stand", parent: null, frames: [] };
  const event = { senderFrame, sender: { mainFrame: senderFrame } };
  registerIpc({
    ipcMain: { on() {}, handle(name, fn) { handlers[name] = fn; } },
    storeRef: { current: { lastBackup() {}, readPolicy() {} } },
    versions: { desktop: "1.2.3" }, updates: { status() {} },
    shell: { async openExternal(url) { opened.push(url); } }
  });
  return { event, opened, mail: handlers["academy:open-report-mail"], status: handlers["academy:status"] };
}

const report = {
  academy: "1.2.3", modul: "desoworks.it", modulVersion: "1.0.0", seite: "/modul/lf.html",
  beschreibung: "Größe & Farbe? #1\n&bcc=anders%40example.invalid + 100%"
};

test("H14-04: genau ein Shell-Zugang je Seite, kein DOM-Eingriff durch das Modulschnittstellenskript", () => {
  for (const file of fs.readdirSync(renderer).filter(name => name.endsWith(".html"))) {
    const html = read(file);
    for (const script of ["shell.js", "fehlerbericht.js", "meldung-host.js"]) {
      assert.equal(html.split(`src="/${script}"`).length, 2, file + ": " + script);
    }
  }
  vm.runInNewContext(read("fehlerbericht.js"), { window: { document: {}, location: { hostname: "desoworks.it" } } });
  assert.doesNotMatch(read("fehlerbericht.js"), /createElement|postMessage|position:fixed/);
  assert.match(read("host.css"), /button#fehler\[aria-controls="meldung"\]\s*\{\s*display: none/);
  assert.match(read("shell.js"), /insertBefore\(report, toggle\)/);
});

test("H14-04: aktive Unterseite statt iframe-Startadresse; keine Queries, fremden Hosts oder beliebigen Fragmente", () => {
  const { event, status } = setup();
  const frame = { url: "academy://desoworks.it/modul/lf.html?antwort=privat#thema-switch" };
  event.senderFrame.frames.push(frame);
  assert.deepEqual(status(event).reportPage, { modul: "desoworks.it", seite: "/modul/lf.html#thema-switch" });
  frame.url = "academy://desoworks.it/index.html#token=privat";
  assert.equal(status(event).reportPage.seite, "/index.html");
  for (const url of ["https://example.invalid/x.html", "academy://app/index.html", "academy://desoworks.it//fremd.html", "about:blank"]) {
    frame.url = url;
    assert.equal(status(event).reportPage, null);
  }
});

test("H14-05: modale Shell-Vorschau mit Tastaturfokus und dynamischen Rollen", () => {
  const host = read("meldung-host.js");
  assert.match(host, /showModal\(/);
  assert.match(host, /\.focus\(/);
  assert.match(host, /aria-labelledby/);
  assert.doesNotMatch(host, /postMessage|\.style\.|capturePage|desktopCapturer/);
  assert.match(read("shell.css"), /#academy-meldung-dialog textarea:focus-visible/);
});

test("H14-06: nur festes Ziel, Betreff und exakt der Vorschautext, ohne echtes Mailprogramm", async () => {
  const { event, opened, mail } = setup();
  assert.equal((await mail(event, report)).ok, true);
  assert.equal(opened.length, 1);
  const url = new URL(opened[0]);
  assert.equal(url.protocol, "mailto:");
  assert.equal(url.pathname, "bug@desoworks.dev");
  assert.deepEqual([...url.searchParams.keys()], ["subject", "body"]);
  assert.equal(url.searchParams.get("subject"), "Academy-Fehlerbericht");
  assert.equal(url.searchParams.get("body").replace(/\r\n/g, "\n"), baueBericht(report));
});

test("H14-06: kein Aufruf aus Frames, mit Fremd-URL, Zusatzfeldern, leerem oder überlangem Inhalt", async () => {
  const { event, opened, mail } = setup();
  const child = { url: "academy://app/home.html", parent: event.senderFrame };
  assert.equal((await mail({ ...event, senderFrame: child }, report)).code, "forbidden");
  assert.equal((await mail({ ...event, sender: { mainFrame: {} } }, report)).code, "forbidden");
  for (const data of [null, "https://example.invalid", "mailto:fremd@example.invalid", { ...report, to: "fremd" },
    { ...report, url: "https://example.invalid" }, { ...report, seite: "https://example.invalid" },
    { ...report, beschreibung: " " }, { ...report, beschreibung: "x".repeat(2001) }]) {
    assert.equal((await mail(event, data)).ok, false);
  }
  assert.equal((await mail(event, { ...report, beschreibung: "ö".repeat(1000) })).code, "too-long");
  assert.deepEqual(opened, []);
});

test("H15-01: Programmierwerkstatt bleibt außerhalb der Academy-Shell", () => {
  for (const file of ["home.html", "about.html", "shell.js", "../window.js"]) {
    assert.doesNotMatch(read(file), /Programmierwerkstatt/);
    assert.doesNotMatch(read(file), /\bIDE\b/);
  }
  assert.doesNotMatch(read("shell.js"), /\/ide\.html/);
  assert.match(read("ide.html"), /Programmierwerkstatt/);
  assert.doesNotMatch(read("ide.html"), /\bIDE\b/);
});

test("H14-05/06: Vorschau, Freigabe nach Bearbeitung, identische Ausgaben und Fokus beim Schließen", async () => {
  const nodes = {};
  let focus, copied, saved, draft;
  function element() {
    const handlers = {};
    return {
      addEventListener(type, fn) { handlers[type] = fn; },
      emit(type) { return handlers[type](); },
      setAttribute() {}, focus() { focus = this; },
      showModal() { this.open = true; }, close() { this.open = false; this.emit("close"); }
    };
  }
  const button = nodes["academy-meldung"] = element();
  nodes.ansicht = { hidden: false };
  nodes.inhalt = { querySelector() { return { src: "academy://desoworks.it/index.html" }; } };
  const document = {
    readyState: "complete", getElementById(id) { return nodes[id]; }, createElement: element,
    body: { appendChild(dlg) {
      nodes[dlg.id] = dlg;
      for (const match of dlg.innerHTML.matchAll(/id="([^"]+)"/g)) nodes[match[1]] = element();
    } }
  };
  const window = {
    location: { origin: "academy://app", pathname: "/module.html" },
    ACADEMY_FEHLERBERICHT: require("../src/renderer/fehlerbericht"),
    academyDesktop: {
      async status() { return { versions: { desktop: report.academy }, reportPage: { modul: report.modul, seite: report.seite } }; },
      async modules() { return { installed: [{ id: report.modul, version: report.modulVersion, progress: "privat" }] }; },
      async saveReport(text) { saved = text; return { ok: true }; },
      async openReportMail(data) { draft = data; return { ok: true }; }
    }
  };
  window.top = window;
  const navigator = { clipboard: { async writeText(text) { copied = text; } } };
  vm.runInNewContext(read("meldung-host.js"), { window, document, navigator, URL });
  const field = name => nodes["academy-meldung-" + name];
  await button.emit("click");
  assert.equal(focus, field("text"));
  field("text").value = report.beschreibung;
  field("text").emit("input");
  assert.equal(field("mail").disabled, true);
  assert.equal(field("vorschau").textContent, baueBericht(report));
  await field("kopie").emit("click");
  await field("datei").emit("click");
  assert.equal(copied, baueBericht(report));
  assert.equal(saved, copied);
  assert.equal(draft, undefined);
  field("geprueft").checked = true;
  field("geprueft").emit("change");
  await field("mail").emit("click");
  assert.deepEqual({ ...draft }, report);
  field("text").value += "!";
  field("text").emit("input");
  assert.equal(field("geprueft").checked, false);
  assert.equal(field("mail").disabled, true);
  field("zu").emit("click");
  assert.equal(focus, button);
  assert.equal(field("text").value, "");
});
