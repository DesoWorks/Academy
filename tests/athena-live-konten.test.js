"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { zeichne, erstelleKontoZustand, kontoSchluessel } = require("../src/renderer/athena-live");

/* Minimale Ersatz-DOM, damit die Oberfläche ohne Electron und ohne Browser läuft. */
function element(tag) {
  const knoten = {
    tagName: tag,
    id: "",
    children: [],
    attributes: {},
    style: {},
    textContent: "",
    hidden: false,
    disabled: false,
    checked: false,
    type: "",
    value: "",
    lauscher: {},
    parent: null,
    setAttribute(name, wert) { this.attributes[name] = String(wert); },
    getAttribute(name) { return this.attributes[name]; },
    appendChild(kind) { kind.parent = this; this.children.push(kind); return kind; },
    replaceChildren() { this.children = []; },
    remove() { if (this.parent) this.parent.children = this.parent.children.filter((k) => k !== this); this.entfernt = true; },
    addEventListener(name, fn) { (this.lauscher[name] = this.lauscher[name] || []).push(fn); },
    ausloesen(name) { (this.lauscher[name] || []).forEach((fn) => fn({ target: this })); }
  };
  return knoten;
}

function dokument() {
  const body = element("body");
  const host = body.appendChild(element("div"));
  host.id = "academy-konto";
  return {
    body,
    createElement: element,
    createTextNode(text) { const k = element("#text"); k.textContent = text; return k; },
    getElementById(id) { return alle(body).find(k => k.id === id); }
  };
}

function alle(wurzel) {
  const liste = [wurzel];
  wurzel.children.forEach((kind) => liste.push(...alle(kind)));
  return liste;
}

function text(wurzel) {
  return alle(wurzel).map((k) => k.textContent).join("\n");
}

async function warten() {
  for (let i = 0; i < 10; i += 1) await new Promise((r) => setImmediate(r));
}

const LISTE = [
  { email: "erste@example.com", client_id: "oaiapp_academy", subject: "konto-1", plan: true, access_token: "zugriff-geheim-1" },
  { email: "zweite@example.com", client_id: "oaiapp_academy", subject: "konto-2", plan: true, refresh_token: "erneuern-geheim-2" }
];

test("Kein Anmeldeoverlay außerhalb der KI-Seite oder bei abgewiesenem Hinweis", async () => {
  const doc = dokument();
  zeichne(doc, { kiLiveHinweis: async () => ({ ok: false }) });
  await warten();
  assert.equal(doc.getElementById("academy-live"), undefined);
  doc.getElementById("academy-konto").remove();
  assert.equal(zeichne(doc, {}).sichtbar, false);
});

test("Der Kontozustand trennt Anmeldung, aktives Konto und Abmeldung", () => {
  const z = erstelleKontoZustand();
  assert.equal(z.ansicht().anmeldung, "Anmeldung: kein Konto aktiv");
  assert.equal(z.ziel(), null);
  z.kontenUebernehmen(LISTE);
  assert.equal(z.ansicht().konten.length, 2);
  assert.equal(z.anmeldungErfolgt({ clientId: "oaiapp_academy", subject: "konto-1", plan: true }).ok, true);
  assert.equal(z.ansicht().anmeldung, "Anmeldung: liegt vor");
  assert.deepEqual(z.ziel(), { clientId: "oaiapp_academy", subject: "konto-1" });
  assert.equal(z.aktivSetzen(kontoSchluessel("oaiapp_academy", "konto-2")).ok, true);
  assert.deepEqual(z.ziel(), { clientId: "oaiapp_academy", subject: "konto-2" });
  assert.equal(z.ansicht().anmeldung, "Anmeldung: in dieser Sitzung nicht geprüft");
  assert.equal(z.abgemeldet({ ok: false, code: "kein-konto" }).ok, false);
  assert.equal(z.ansicht().abmeldenMoeglich, true);
  assert.equal(z.abgemeldet({ ok: true }).ok, true);
  assert.equal(z.ansicht().anmeldung, "Anmeldung: liegt nicht vor, abgemeldet");
  assert.equal(z.ansicht().abmeldenMoeglich, false);
  assert.equal(z.ansicht().tutorMoeglich, false);
  assert.equal(z.aktivSetzen("unbekannt").ok, false);
  assert.equal(JSON.stringify(z.ansicht()).includes("geheim"), false);
});

test("Die Oberfläche wechselt das Konto und meldet über den vorhandenen Weg ab, ohne Zugangsdaten zu zeigen", async () => {
  const aufrufe = [];
  const desktop = {
    kiLiveHinweis: async () => ({ ok: true, version: "v1", text: "Hinweistext" }),
    kiLiveAnnehmen: async (v) => { aufrufe.push(["annehmen", v]); return { ok: true }; },
    kiLiveStart: async () => { aufrufe.push(["start"]); return { ok: true, clientId: "oaiapp_academy", subject: "konto-1", plan: true }; },
    kiLiveKonten: async () => { aufrufe.push(["konten"]); return { ok: true, konten: LISTE }; },
    kiLiveWechseln: async (ziel) => { aufrufe.push(["wechseln", ziel]); return { ok: true, ...ziel, plan: true }; },
    kiLiveAbmelden: async (ziel) => { aufrufe.push(["abmelden", ziel]); return { ok: true, lokal: true }; },
    kiLiveTutor: async (ziel) => { aufrufe.push(["tutor", ziel]); return { ok: false, code: "test" }; }
  };
  const doc = dokument();
  const { element: flaeche, sichtbar } = zeichne(doc, desktop);
  assert.equal(sichtbar, true);
  await warten();
  assert.equal(flaeche.parent, doc.getElementById("academy-konto"));
  assert.equal(alle(flaeche).some(k => k.tagName === "textarea"), false);
  const zeile = (name) => alle(flaeche).find((k) => k.attributes["data-live"] === name);
  const knopfMit = (t) => alle(flaeche).find((k) => k.tagName === "button" && k.textContent === t);
  const kontoListe = alle(flaeche).find((k) => k.attributes["aria-label"] === "Aktives Konto");

  assert.equal(zeile("anmeldung").textContent, "Anmeldung: kein Konto aktiv");
  assert.equal(kontoListe.children.length, 3);
  assert.equal(knopfMit("Abmelden").hidden, true);

  const kasten = alle(flaeche).find((k) => k.type === "checkbox");
  kasten.checked = true;
  kasten.ausloesen("change");
  knopfMit("Continue with ChatGPT").ausloesen("click");
  await warten();
  assert.equal(zeile("anmeldung").textContent, "Anmeldung: liegt vor");
  assert.match(zeile("konto").textContent, /erste@example\.com/);

  kontoListe.value = kontoSchluessel("oaiapp_academy", "konto-2");
  kontoListe.ausloesen("change");
  assert.match(zeile("konto").textContent, /erste@example\.com/, "erst die IPC-Bestätigung wechselt das Konto");
  await warten();
  assert.deepEqual(aufrufe.at(-1), ["wechseln", { clientId: "oaiapp_academy", subject: "konto-2" }]);
  assert.match(zeile("konto").textContent, /zweite@example\.com/);
  assert.equal(zeile("anmeldung").textContent, "Anmeldung: in dieser Sitzung nicht geprüft");

  const abmelden = knopfMit("Abmelden");
  assert.equal(abmelden.hidden, false);
  assert.equal(abmelden.disabled, false);
  abmelden.ausloesen("click");
  await warten();
  assert.deepEqual(aufrufe.filter((a) => a[0] === "abmelden"), [["abmelden", { clientId: "oaiapp_academy", subject: "konto-2" }]]);
  assert.equal(zeile("anmeldung").textContent, "Anmeldung: liegt nicht vor, abgemeldet");
  assert.equal(abmelden.disabled, true);

  kontoListe.value = kontoSchluessel("oaiapp_academy", "konto-1");
  kontoListe.ausloesen("change");
  await warten();
  assert.equal(zeile("anmeldung").textContent, "Anmeldung: liegt vor");
  assert.equal(aufrufe.some((a) => a[0] === "tutor"), false);

  const sichtbar2 = text(flaeche);
  assert.equal(sichtbar2.includes("geheim"), false);
  assert.equal(sichtbar2.includes("token"), false);
});

test("Reasoning-Wechsel bleibt erhalten; Abbruch unterdrückt die verspätete Dev-Antwort", async () => {
  const { liste } = require("../src/core/athena/modelle");
  const offen = Promise.withResolvers();
  const auftraege = [];
  let abbrueche = 0;
  const desktop = {
    kiLiveHinweis: async () => ({ ok: true, version: "v1", text: "Test" }),
    kiLiveAnnehmen: async v => ({ ok: v === "v1" }),
    kiLiveKonten: async () => ({ ok: true, konten: LISTE, aktiv: { clientId: LISTE[0].client_id, subject: LISTE[0].subject } }),
    kiLiveModelle: async () => ({ ok: true, modelle: liste() }),
    kiLiveEinstellung: async wahl => ({ ok: true, ...wahl }),
    kiLiveTutor: ziel => { auftraege.push(ziel); return offen.promise; },
    kiAbbrechen: async () => { abbrueche++; },
    kiLiveWechseln: async ziel => ({ ok: true, ...ziel, subject: "abweichend" })
  };
  const { element } = zeichne(dokument(), desktop);
  await warten();
  const feld = name => alle(element).find(k => k.attributes["aria-label"] === name);
  const klick = name => alle(element).find(k => k.textContent === name).ausloesen("click");
  const stufe = feld("Reasoning-Stufe");
  assert.equal(stufe.value, "medium");
  stufe.value = "high";
  stufe.ausloesen("change");
  klick("Verbindung testen");
  await warten();
  assert.equal(auftraege.length, 0);
  const kasten = alle(element).find(k => k.type === "checkbox");
  kasten.checked = true;
  kasten.ausloesen("change");
  klick("Verbindung testen");
  await warten();
  assert.equal(auftraege[0].verbindungstest, true);
  assert.equal(Object.hasOwn(auftraege[0], "frage"), false);
  assert.deepEqual(auftraege[0].wahl, { model: "gpt-6.2-sol", effort: "high" });
  klick("Abbrechen");
  assert.equal(abbrueche, 1);
  offen.resolve({ ok: true, text: "zu spät" });
  await warten();
  assert.doesNotMatch(text(element), /zu spät/);
  const konto = feld("Aktives Konto");
  konto.value = kontoSchluessel(LISTE[1].client_id, LISTE[1].subject);
  konto.ausloesen("change");
  await warten();
  assert.equal(konto.value, kontoSchluessel(LISTE[0].client_id, LISTE[0].subject));
  assert.match(text(element), /Kontowechsel abgelehnt/);
});

test("DEV.22 gliedert den Hinweis und bestätigt ihn nicht erneut beim Verbindungstest", async () => {
  const { hinweis } = require("../src/core/athena/datenschutz");
  const { liste } = require("../src/core/athena/modelle");
  const aufrufe = [];
  const desktop = {
    kiLiveHinweis: async () => ({ ...hinweis(), ok: true, angenommen: true }),
    kiLiveKonten: async () => ({ ok: true, konten: LISTE, aktiv: { clientId: LISTE[0].client_id, subject: LISTE[0].subject } }),
    kiLiveModelle: async () => ({ ok: true, modelle: liste() }),
    kiLiveAnnehmen: async () => { aufrufe.push("Annahme"); return { ok: true }; },
    kiLiveTutor: async () => { aufrufe.push("Test"); return { ok: true, text: "OK" }; }
  };
  const { element } = zeichne(dokument(), desktop);
  await warten();
  const bloecke = alle(element).filter(k => k.className === "athena-hinweis-block");
  assert.deepEqual(bloecke.map(k => k.children.map(e => [e.tagName, e.textContent])),
    hinweis().abschnitte.map(a => [["h3", a.titel], ["p", a.text]]));
  alle(element).find(k => k.textContent === "Verbindung testen").ausloesen("click");
  await warten();
  assert.deepEqual(aufrufe, ["Test"]);
});
