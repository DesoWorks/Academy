"use strict";

// Nur das lokale Webmodul. Kein Import aus dem historischen Quellprojekt.
// Ohne --write nur vergleichen. Danach den Nutzlastindex aus den Git-Blobs prüfen.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..", "modules", "it-systemintegration");
const web = path.join(root, "web");
const coursePath = path.join(root, "content", "course.json");
const structure = [["lf1", "lf2", "lf3", "lf4", "lf5"], ["lf6", "lf7", "lf8", "lf9"], ["lf10b", "lf11b", "lf12b"]];

function catalog() {
  const window = {};
  vm.runInNewContext(fs.readFileSync(path.join(web, "js", "module-daten.js"), "utf8"), { window }, { timeout: 1000 });
  return window;
}

function pages() {
  return fs.readdirSync(web, { recursive: true, withFileTypes: true })
    .filter(file => file.isFile() && /\.html$/i.test(file.name))
    .map(file => path.relative(web, path.join(file.parentPath, file.name)).split(path.sep).join("/"))
    .sort();
}

function sections(data = catalog(), files = pages()) {
  const remaining = new Set(files);
  const ids = new Set();
  function block(item, type, available) {
    const { id, datei, titel, beschreibung } = item;
    if (!type || !id || !titel || ids.has(id) || !remaining.delete(datei)) {
      throw Error(`Fehlende, doppelte oder unbekannte Zuordnung: ${id} / ${datei}`);
    }
    ids.add(id);
    if (item.page && datei !== `module/${item.page}.html`) throw Error(`Seitenkennung weicht ab: ${datei}`);
    return { type, id, page: datei, text: titel, available, ...(type === "lerninhalt" && beschreibung ? { objective: beschreibung } : {}) };
  }
  const fields = new Map();
  for (const year of data.MODULE_DATEN) {
    for (const field of year.module) {
      if (!structure[year.jahr - 1]?.includes(field.id) || fields.has(field.id)) throw Error(`Lernfeld falsch zugeordnet: ${field.id}`);
      fields.set(field.id, field);
    }
  }
  const years = structure.map((names, i) => ({
    id: `jahr-${i + 1}`, title: `${i + 1}. Ausbildungsjahr`,
    lessons: names.map(id => {
      const field = fields.get(id);
      const items = (field?.unterthemen || []).filter(t => t.datei || t.status === "verfuegbar");
      const blocks = items.map(t => block(t, { lektion: "lerninhalt", lernzielkontrolle: "lernzielkontrolle" }[t.typ], data.UEBERSICHT_STATUS.lektionOffen(t, field)));
      if (blocks.length > 40) throw Error(`Zu viele Blöcke für sanitizeCourse: ${id}`);
      const info = field && data.UEBERSICHT_STATUS.statusInfo(field);
      const content = blocks.some(b => b.type === "lerninhalt");
      const control = blocks.some(b => b.type === "lernzielkontrolle");
      const label = id.replace(/^lf/, "LF");
      return {
        id, title: `${label}${field ? ": " + field.titel : ""}${content ? (info.label ? " · " + info.label : "") : " · offen"}${control ? "" : " · Lernzielkontrolle offen"}`,
        coverage: content ? info.key : "offen", assessmentStatus: control ? "vorhanden" : "offen", blocks
      };
    })
  }));
  function group(id, title, type, entries) {
    const blocks = entries.filter(t => t.datei || t.status === "verfuegbar").map(t => block(t, type, t.status === "verfuegbar"));
    if (blocks.length > 40) throw Error(`Zu viele Blöcke für sanitizeCourse: ${id}`);
    return { id, title, blocks };
  }
  const overview = files.filter(p => !p.includes("/")).map(datei => {
    const title = fs.readFileSync(path.join(web, datei), "utf8").match(/<title>([^<]+)<\/title>/i)?.[1];
    return { id: path.basename(datei, ".html"), titel: title?.trim().replaceAll("&amp;", "&"), datei, status: "verfuegbar" };
  });
  years.push({ id: "begleitmaterial", title: "Jahrgangsübergreifend", lessons: [
    group("index", "Übersichten und Glossar", "navigation", overview),
    group("einstieg", "Einstieg", "einstieg", data.MODULE_EINSTIEG),
    group("werkzeuge", "Werkzeuge", "werkzeug", data.MODULE_TOOLS)
  ] });
  if (remaining.size) throw Error(`HTML ohne Katalogeintrag: ${[...remaining].join(", ")}`);
  return years;
}

function generate(course) {
  return { ...course,
    responsibility: "Das Modul liefert die Lerninhalte. Vorhandene Seiten und freigegebene Lernfelder sind getrennt ausgewiesen. Die Academy stellt den Rahmen bereit.",
    sections: sections(),
    sources: [{ title: "IT-Systemintegration", note: "Lokaler Webkatalog web/js/module-daten.js und die HTML-Seiten unter web/. Abgleich mit scripts/sync-it-course.js." }]
  };
}

if (require.main === module) {
  const mode = process.argv[2] || "--check";
  if (!["--check", "--write"].includes(mode) || process.argv.length > 3) throw Error("Erwartet: --check oder --write");
  const old = fs.readFileSync(coursePath, "utf8");
  const next = JSON.stringify(generate(JSON.parse(old)), null, 2) + "\n";
  if (old === next) console.log("Kurs, Webkatalog und HTML stimmen überein.");
  else if (mode === "--write") {
    fs.writeFileSync(coursePath, next);
    console.log("course.json aktualisiert. Anschließend sizeBytes mit regenerate-payload-index.js aus dem Git-Index aktualisieren.");
  } else {
    console.error("Kurs weicht vom Webkatalog ab. Mit --write abgleichen.");
    process.exitCode = 1;
  }
}
module.exports = { catalog, pages, sections, generate };
