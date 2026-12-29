"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const root = path.join(__dirname, "..", "modules", "it-systemintegration", "web");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const ids = ["lf3-osi", "lf3-ethernet-mac-arp", "lf3-switching-routing", "lf3-tcp-udp", "lf3-ports-dienste", "lf3-ipv6"];
const client = "lf3-client-anbindung";
const reihe = [...ids, client, "lf3-dhcp", "lf3-ipv4-konfiguration", "lf3-dns"];

function katalog(letzte) {
  const context = vm.createContext({ localStorage: { getItem: () => letzte } });
  for (const script of ["module-daten", "katalog-hilfe"]) {
    vm.runInContext(read(`js/${script}.js`), context);
  }
  return context.KATALOG_HILFE;
}

test("LF3: Der Kurs führt bis DNS über DHCP vor der IPv4-Konfiguration", () => {
  const kurs = JSON.parse(read("../content/course.json"));
  const lf3 = kurs.sections.flatMap(s => s.lessons).find(l => l.id === "lf3");
  assert.deepEqual(lf3.blocks.slice(0, reihe.length).map(b => b.id), reihe);
});

test("LF3: Lernfeld und Weiter-Links führen vom Einstieg bis DNS", () => {
  const k = katalog();
  const field = k.findeId(client).field;
  assert.deepEqual(Array.from(field.unterthemen, x => x.id).slice(0, reihe.length), reihe);
  const netz = k.themen.find(t => t.id === "netzwerke");
  assert.deepEqual(Array.from(netz.lektionen).filter(x => ids.includes(x)), ids);
  for (const [i, id] of reihe.entries()) {
    const { lesson } = k.findeId(id);
    assert.equal(k.lektionen().filter(x => x.lesson.id === id).length, 1);
    assert.equal(k.offen(lesson, field), true);
    assert.equal(lesson.typ, "lektion");
    assert.equal(lesson.datei, `module/${id}.html`);
    const html = read(lesson.datei);
    assert.equal(k.findeSeite(html.match(/<body data-page="([^"]+)"/)[1]).lesson.id, id);
    assert.ok(html.includes('src="../js/navigation.js"'));
    if (i === reihe.length - 1) break;
    assert.deepEqual([...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>Weiter:/g)].map(m => m[1]), [k.findeId(reihe[i+1]).lesson.datei.slice(7)], id);
  }
});

test("LF3: Leseseiten bleiben ohne Abschluss, auch bei gespeichertem Lesezeichen", () => {
  for (const id of ids) {
    const k = katalog(id);
    const { lesson } = k.findeId(id);
    assert.equal(lesson.fortschritt, "isoliert");
    assert.notEqual(k.weiterZiel().row.lesson.id, id);
    const html = read(lesson.datei);
    assert.doesNotMatch(html, /data-progress-id|<(?:input|form|textarea|select)\b|<script(?! src=)|\son\w+=|javascript:/i);
    assert.match(html, /<svg\b/);
    for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const [file, hash] = ref.split("#");
      const target = file ? read(path.join("module", file.split("?")[0])) : html;
      if (hash) assert.ok(target.includes(`id="${hash}"`), ref);
    }
  }
});

test("LF3: Netzwerkdiagnose erweitert die bestehende Übung vor der Aufgabenstellung", () => {
  const k = katalog();
  const id = "lf3-verbindung-eingrenzen";
  const row = k.findeId(id);
  assert.equal(k.lektionen().filter(x => x.lesson.datei === row.lesson.datei).length, 1);
  assert.ok(k.themen.find(t => t.id === "netzwerke").lektionen.includes(id));
  assert.notEqual(row.lesson.fortschritt, "isoliert");
  const html = read(row.lesson.datei);
  const [vorher, danach] = html.split('<section id="exercise"');
  for (const begriff of ["ipconfig", "ping", "nslookup", "tracert", "NXDOMAIN", "404 Not Found"]) {
    assert.ok(vorher.includes(begriff), begriff);
  }
  assert.ok(danach.includes('id="questions"'));
  assert.ok(danach.includes(`src="../js/${id}.js"`));
});

test("LF3: Lernfeld-Links zu Leseseiten überschreiben kein reguläres Lesezeichen", () => {
  const k = katalog();
  const src = read("js/startseite.js");
  const code = src.slice(src.indexOf("function erzeuge("), src.indexOf("function configureDisclosure("));
  function element() {
    return {
      children: [], classList: { add() {} },
      appendChild(child) { this.children.push(child); },
      setAttribute(key, value) { this[key] = value; }
    };
  }
  const makeLesson = vm.runInNewContext(code + "\nmakeLesson", { window: {}, document: { createElement: element } });
  for (const id of [...ids, client]) {
    const { lesson, field } = k.findeId(id);
    const [link] = makeLesson(lesson, field).children;
    assert.equal(link["data-progress-id"], id === client ? client : undefined);
    if (id !== client) assert.equal(link["data-herkunft"], "");
  }
});
