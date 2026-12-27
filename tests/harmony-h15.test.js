"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { spawnSync } = require("node:child_process");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const web = path.join(root, "modules", "it-systemintegration", "web");

function read(file) {
  return fs.readFileSync(file, "utf8");
}

test("H15-01: Shell und Menü nennen die Programmierwerkstatt nicht", () => {
  const shell = read(path.join(root, "src", "renderer", "shell.js"));
  const fenster = read(path.join(root, "src", "window.js"));
  const start = read(path.join(root, "src", "renderer", "home.html"));
  const about = read(path.join(root, "src", "renderer", "about.html"));
  for (const text of [shell, fenster, start, about]) {
    assert.equal(text.includes("Programmierwerkstatt"), false);
  }
  assert.equal(shell.includes('href: "/ide.html"'), false);
  const werkstatt = read(path.join(web, "js", "module-daten.js"));
  assert.match(werkstatt, /id: "programmierwerkstatt", status: "geplant"/);
  assert.equal(werkstatt.includes('datei: "ide.html"'), false);
});

test("H15-02: Modulstartseite ohne Ausbildungspfade, Katalog nur als Ankündigung", () => {
  const seite = read(path.join(web, "js", "bereich-seite.js"));
  assert.equal(seite.includes("Geplante Ausbildungspfade"), false);
  assert.equal(seite.includes("AUSBILDUNGSPFADE"), false);
  const katalog = JSON.parse(read(path.join(root, "catalog", "official.json")));
  const geplant = katalog.modules.filter((eintrag) => eintrag.availability === "planned");
  assert.deepEqual(geplant.map((eintrag) => eintrag.id), [
    "desoworks.fi-anwendungsentwicklung",
    "desoworks.fi-daten-prozessanalyse",
    "desoworks.fi-digitale-vernetzung",
    "desoworks.verwaltungsausbildung"
  ]);
  for (const eintrag of geplant) {
    assert.equal(Object.hasOwn(eintrag, "localPackage"), false);
    assert.equal(/Mission|Architektur|Beta|nicht kopiert/i.test(JSON.stringify(eintrag)), false);
  }
  const karte = read(path.join(root, "src", "renderer", "catalog.js"));
  const start = karte.indexOf('entry.availability === "planned"');
  const ast = karte.slice(start, start + 420);
  assert.equal(ast.includes("moduleInstallCatalog"), false);
  assert.match(ast, /noch kein Installationspaket/);
});

test("H15-03: Modulframe blockiert confirm, Rücksetzen bleibt lektionsscharf", () => {
  const rahmen = read(path.join(root, "src", "renderer", "module.js"));
  assert.equal(rahmen.includes('sandbox", "allow-scripts allow-forms allow-same-origin"'), true);
  assert.equal(rahmen.includes("allow-modals"), false);
  const nav = read(path.join(web, "js", "navigation.js"));
  assert.match(nav, /#reset-all, #reset-alles, #subnet-reset-progress, #raid-reset, #raid-reset-all/);
  assert.match(nav, /Andere Lektionen bleiben erhalten/);
  assert.equal(nav.includes("sandbox"), false);
});

test("H15-04: Beschreibung ist Pflichtfeld, Checkbox bleibt unabhängig", () => {
  const host = read(path.join(root, "src", "renderer", "meldung-host.js"));
  assert.match(host, /Pflichtfeld/);
  assert.match(host, /aria-required="true"/);
  assert.equal(host.includes("geprueft.disabled = !bereit || !eingabe.value.trim()"), false);
  assert.match(host, /feld\("mail"\)\.disabled = !bereit \|\| !beschreibung \|\| !geprueft\.checked/);
  assert.match(host, /if \(kopf && !beschaeftigt && fehlt\) status\.textContent = fehlt/);
  assert.match(read(path.join(root, "src", "renderer", "fehlerbericht.js")), /bug@desoworks\.dev/);
  const nodes = {};
  function element() {
    const handlers = {};
    return {
      addEventListener(type, fn) { handlers[type] = fn; },
      emit(type) { return handlers[type] && handlers[type](); },
      setAttribute() {}, focus() {},
      showModal() { this.open = true; }, close() { this.open = false; }
    };
  }
  nodes["academy-meldung"] = element();
  nodes.ansicht = { hidden: true };
  const document = {
    readyState: "complete",
    getElementById(id) { return nodes[id]; },
    createElement: element,
    body: { appendChild(dlg) {
      nodes[dlg.id] = dlg;
      for (const match of dlg.innerHTML.matchAll(/id="([^"]+)"/g)) nodes[match[1]] = element();
    } }
  };
  const window = {
    location: { origin: "academy://app", pathname: "/home.html", hash: "" },
    ACADEMY_FEHLERBERICHT: require(path.join(root, "src", "renderer", "fehlerbericht")),
    academyDesktop: { async status() { return { versions: { desktop: "0.3.1-dev.16" } }; }, async modules() { return { installed: [] }; } }
  };
  window.top = window;
  vm.runInNewContext(host, { window, document, navigator: {}, URL });
  const field = (name) => nodes["academy-meldung-" + name];
  return nodes["academy-meldung"].emit("click").then(() => {
    assert.equal(field("geprueft").disabled, false);
    assert.equal(field("mail").disabled, true);
    assert.match(field("status").textContent, /Pflichtfeld/);
    field("geprueft").checked = true;
    field("geprueft").emit("change");
    assert.equal(field("mail").disabled, true);
    field("text").value = "Der Knopf reagiert nicht.";
    field("text").emit("input");
    assert.equal(field("geprueft").checked, false);
    field("geprueft").checked = true;
    field("geprueft").emit("change");
    assert.equal(field("mail").disabled, false);
  });
});

test("H15-05: eine Kennzeichnung, Lernfeld 3 bleibt die Referenz", () => {
  const feedback = read(path.join(web, "js", "harmony-feedback.js"));
  const css = read(path.join(web, "css", "styles.css"));
  assert.equal(feedback.includes("Richtig ausgewählt"), false);
  assert.equal(feedback.includes("Falsch ausgewählt"), false);
  assert.equal(feedback.includes("createElement(\"strong\")"), false);
  assert.match(feedback, /if \(!input\.checked\) return/);
  assert.equal(css.includes('content: " Richtig gewählt"'), true);
  assert.equal(css.includes('content: " Nicht richtig"'), true);
  const lf3 = read(path.join(web, "module", "lf3-client-anbindung.html"));
  const lf2 = read(path.join(web, "module", "lf2-kriterien.html"));
  assert.equal(lf3.includes("harmony-feedback.js"), false);
  assert.equal(lf2.includes("harmony-feedback.js"), true);
  const dir = path.join(web, "module");
  for (const name of fs.readdirSync(dir).filter((item) => item.endsWith(".html"))) {
    const html = read(path.join(dir, name));
    if (!html.includes("harmony-feedback.js")) continue;
    assert.equal(html.includes('id="questions"'), true, name);
  }
});

test("H15-03: gespeicherter Lernstand wird nur für die bestätigte Lektion geleert", () => {
  const electron = require("electron");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "h15-reset-"));
  const nav = read(path.join(web, "js", "navigation.js"));
  const iife = nav.slice(nav.indexOf("/* H15-03:"));
  assert.ok(iife.startsWith("/* H15-03:"));
  const child = `<!doctype html><button id="reset-all" type="button">Fortschritt zurücksetzen</button>
<script>
localStorage.setItem("it-ausbildung.lf2-kriterien.v1", JSON.stringify({answers:{q1:"pflicht"},checked:true,finish:true}));
localStorage.setItem("it-ausbildung.lf3-client-anbindung.v1", JSON.stringify({answers:{q1:"mira"},checked:true,finish:true}));
document.getElementById("reset-all").addEventListener("click", function () {
  if (!window.confirm("Gespeicherten Lernfortschritt dieser Lektion zurücksetzen?")) return;
  localStorage.removeItem("it-ausbildung.lf2-kriterien.v1");
  document.body.dataset.geleert = "1";
});
</script>
<script>${iife}</script>`;
  fs.writeFileSync(path.join(dir, "child.html"), child);
  fs.writeFileSync(path.join(dir, "parent.html"), '<!doctype html><iframe id="f" sandbox="allow-scripts allow-forms allow-same-origin" src="child.html"></iframe>');
  const probe = `const {app,BrowserWindow}=require("electron");const path=require("path");
app.whenReady().then(async()=>{
  const win=new BrowserWindow({show:false,webPreferences:{sandbox:true,contextIsolation:true}});
  await win.loadFile(${JSON.stringify(path.join(dir, "parent.html"))});
  await new Promise(r=>setTimeout(r,300));
  const before=await win.webContents.executeJavaScript("document.getElementById('f').contentWindow.localStorage.getItem('it-ausbildung.lf2-kriterien.v1')");
  await win.webContents.executeJavaScript("document.getElementById('f').contentDocument.getElementById('reset-all').click()");
  await new Promise(r=>setTimeout(r,50));
  const mid=await win.webContents.executeJavaScript("(()=>{var d=document.getElementById('f').contentDocument;return {panel:!!d.querySelector('.reset-bestaetigung'),key:d.defaultView.localStorage.getItem('it-ausbildung.lf2-kriterien.v1'),other:d.defaultView.localStorage.getItem('it-ausbildung.lf3-client-anbindung.v1')};})()");
  await win.webContents.executeJavaScript("document.getElementById('f').contentDocument.querySelector('.reset-bestaetigung .knopf-warn').click()");
  await new Promise(r=>setTimeout(r,50));
  const after=await win.webContents.executeJavaScript("(()=>{var w=document.getElementById('f').contentWindow;return {gone:w.localStorage.getItem('it-ausbildung.lf2-kriterien.v1'),other:w.localStorage.getItem('it-ausbildung.lf3-client-anbindung.v1'),flag:w.document.body.dataset.geleert};})()");
  process.stdout.write(JSON.stringify({before,mid,after})+"\\n");
  app.exit(0);
}).catch(e=>{process.stderr.write(String(e.stack||e));app.exit(1);});`;
  fs.writeFileSync(path.join(dir, "probe.js"), probe);
  const run = spawnSync(electron, [path.join(dir, "probe.js")], { encoding: "utf8", timeout: 60000 });
  assert.equal(run.status, 0, run.stdout + run.stderr);
  const line = run.stdout.trim().split(/\r?\n/).pop();
  const proof = JSON.parse(line);
  assert.ok(proof.before.includes("pflicht"));
  assert.equal(proof.mid.panel, true);
  assert.ok(proof.mid.key.includes("pflicht"));
  assert.ok(proof.mid.other.includes("mira"));
  assert.equal(proof.after.gone, null);
  assert.ok(proof.after.other.includes("mira"));
  assert.equal(proof.after.flag, "1");
});
