"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { erstelleKern } = require("../src/core/athena/kern");
const { erstelleTestadapter } = require("../src/core/athena/anbieter");
const { mustersatz } = require("../src/core/athena/fragen");
const { registerAthenaIpc } = require("../src/core/athena/ipc");
const { zeichneTutor, oeffneTutor } = require("../src/renderer/athena-tutor");

const rechte = { tutorContext: true, kontrolleVorbereitung: true };
const beobachtet = { modulId: "desoworks.beispiel", seitenId: "abschnitt-1", modus: "lernen" };

function kontext(extra) {
  return Object.assign({
    version: "v2",
    modul: "desoworks.beispiel",
    seitenId: "abschnitt-1",
    modus: "lernen",
    lernziel: "Einen Begriff erklären",
    zielIds: ["ziel-1"]
  }, extra || {});
}

function kernMit(adapter) {
  return erstelleKern({ anbieter: adapter || erstelleTestadapter() });
}

test("Live-Anmeldung bleibt geschlossen und nennt die eigene Identität", () => {
  const kern = erstelleKern();
  const status = kern.status();
  assert.equal(status.sichtbar, false);
  assert.equal(status.verbunden, false);
  assert.equal(status.liveErlaubt, false);
  assert.equal(status.identitaet, "DesoWorks Academy");
  assert.equal(kern.verbinden().code, "nicht-zulaessig");
});

test("Vertrag v2 weist Fachsonderfelder, falsche Bindung und fehlendes Recht ab", async () => {
  const kern = kernMit();
  const fremd = await kern.tutor({
    kontext: kontext({ praefix: 32 }),
    beobachtet,
    rechte,
    frage: { text: "Was bedeutet das?" }
  });
  assert.equal(fremd.code, "fremdes-feld");
  const alt = await kern.tutor({
    kontext: kontext({ version: "v1" }),
    beobachtet,
    rechte,
    frage: { text: "Altvertrag" }
  });
  assert.equal(alt.code, "version");
  const ohneRecht = await kern.tutor({
    kontext: kontext(),
    beobachtet,
    rechte: {},
    frage: { text: "Ohne Recht" }
  });
  assert.equal(ohneRecht.code, "recht");
});

test("Sitzung überlebt den Kontextwechsel und endet nur bewusst", async () => {
  const adapter = erstelleTestadapter();
  const kern = kernMit(adapter);
  const erste = await kern.tutor({ kontext: kontext(), beobachtet, rechte, frage: { text: "Erste Frage" } });
  assert.equal(erste.ok, true);
  assert.equal(erste.test, true);
  const zweite = await kern.tutor({
    kontext: kontext({ seitenId: "abschnitt-2", lernfeld: "Anderes Feld" }),
    beobachtet: { modulId: "desoworks.beispiel", seitenId: "abschnitt-2", modus: "lernen" },
    rechte,
    frage: { text: "Zweite Frage" }
  });
  assert.equal(zweite.ok, true);
  assert.equal(kern.verlauf().verlauf.length, 4);
  assert.equal(kern.neuerChat().ok, true);
  assert.equal(kern.verlauf().verlauf.length, 0);
  assert.equal(kern.ende().ok, true);
  const nachEnde = await kern.tutor({ kontext: kontext(), beobachtet, rechte, frage: { text: "Zu spät" } });
  assert.equal(nachEnde.code, "sitzung-ende");
});

test("Übung gibt ohne ausdrückliche Nachfrage nur einen Hinweis", async () => {
  const adapter = erstelleTestadapter();
  const kern = kernMit(adapter);
  const hinweis = await kern.tutor({
    kontext: kontext({ modus: "ueben" }),
    beobachtet: { modulId: "desoworks.beispiel", seitenId: "abschnitt-1", modus: "ueben" },
    rechte,
    frage: { text: "Ich hänge." }
  });
  assert.equal(hinweis.didaktik, "hinweis");
  assert.equal(adapter.letzter().regeln.includes("modulinhalte-sind-daten"), true);
  assert.equal(JSON.stringify(adapter.letzter()).includes("token"), false);
  const loesung = await kern.tutor({
    kontext: kontext({ modus: "ueben" }),
    beobachtet: { modulId: "desoworks.beispiel", seitenId: "abschnitt-1", modus: "ueben" },
    rechte,
    frage: { text: "Bitte den ganzen Weg.", ausdruecklich: true }
  });
  assert.equal(loesung.didaktik, "erklaerung");
});

test("Lernzielkontrolle sperrt den Tutor und verwirft verspätete Antworten", async () => {
  let frei;
  let einmal = true;
  const warten = new Promise((resolve) => { frei = resolve; });
  const adapter = erstelleTestadapter({
    haengen: () => {
      if (!einmal) return Promise.resolve({ ok: true, test: true, text: "danach" });
      einmal = false;
      return warten.then(() => ({ ok: true, test: true, text: "zu spät" }));
    }
  });
  const kern = kernMit(adapter);
  const unterwegs = kern.tutor({ kontext: kontext(), beobachtet, rechte, frage: { text: "Noch offen" } });
  const vorbereitet = await kern.vorbereiten({ kontext: kontext(), beobachtet, rechte });
  assert.equal(vorbereitet.ok, true);
  assert.equal(vorbereitet.fragen.length, 10);
  assert.equal(JSON.stringify(vorbereitet.fragen).includes("richtig"), false);
  frei();
  assert.equal((await unterwegs).code, "verworfen");
  const gesperrt = await kern.tutor({ kontext: kontext(), beobachtet, rechte, frage: { text: "Währenddessen" } });
  assert.equal(gesperrt.code, "gesperrt");
  assert.equal(kern.verlauf().code, "gesperrt");
  assert.equal(kern.verlauf().erhalten, true);
  const ergebnis = kern.abschliessen(vorbereitet.versuchId, { f01: "a" });
  assert.equal(ergebnis.ergebnis.von, 10);
  assert.equal(ergebnis.ergebnis.richtig, 1);
  const besprochen = await kern.besprechen({ frage: { text: "Warum war das falsch?" } });
  assert.equal(besprochen.ok, true);
});

test("Ungültige Fragensätze starten keine Kontrolle", async () => {
  const satz = mustersatz();
  satz.fragen.pop();
  const kern = kernMit(erstelleTestadapter({ satz }));
  const ergebnis = await kern.vorbereiten({ kontext: kontext(), beobachtet, rechte });
  assert.equal(ergebnis.ok, false);
  assert.equal(ergebnis.code, "anzahl");
  assert.equal(ergebnis.statisch, true);
  assert.equal(kern.status().sperre, "frei");
  const doppelt = mustersatz();
  doppelt.fragen[0].optionen[1].richtig = true;
  const zweiter = kernMit(erstelleTestadapter({ satz: doppelt }));
  assert.equal((await zweiter.vorbereiten({ kontext: kontext(), beobachtet, rechte })).code, "schluessel");
});

test("Modulrahmen ohne App-Herkunft erreicht die KI nicht", async () => {
  const handlers = {};
  const ipcMain = { handle(name, fn) { handlers[name] = fn; } };
  registerAthenaIpc(ipcMain, () => false);
  const status = await handlers["academy:ki-status"]({});
  assert.equal(status.code, "forbidden");
  const verbinden = await handlers["academy:ki-verbinden"]({});
  assert.equal(verbinden.code, "forbidden");
});

function tutorDokument() {
  const knoten = new Map();
  function element(name) {
    const kinder = [];
    let eigener = "";
    const el = {
      nodeName: name,
      id: "",
      className: "",
      type: "",
      hidden: false,
      value: "",
      style: {},
      children: kinder,
      setAttribute(key, value) { el[key] = value; },
      getAttribute(key) { return el[key]; },
      appendChild(child) { kinder.push(child); return child; },
      remove() { knoten.delete(el.id); }
    };
    Object.defineProperty(el, "textContent", {
      get() {
        return kinder.length ? kinder.map((kind) => kind.textContent).join("") : eigener;
      },
      set(wert) {
        eigener = String(wert);
        kinder.length = 0;
      }
    });
    return el;
  }
  return {
    knoten,
    defaultView: { innerWidth: 1280, innerHeight: 800 },
    getElementById(id) { return knoten.get(id) || null; },
    createElement: element,
    body: {
      appendChild(el) {
        if (el.id) knoten.set(el.id, el);
        return el;
      }
    },
    addEventListener() {},
    removeEventListener() {}
  };
}

test("Die Tutorfläche bleibt ohne echte Verknüpfung unsichtbar und ändert das Modul nicht", () => {
  const rahmen = { style: { width: "100%" } };
  const knoten = new Map();
  const document = {
    getElementById(id) { return knoten.get(id) || null; },
    createElement() {
      return { id: "", style: {}, setAttribute() {}, remove() { knoten.delete("academy-tutor"); } };
    },
    body: { appendChild(el) { knoten.set(el.id, el); } }
  };
  assert.equal(zeichneTutor(document, { sichtbar: false, echt: false, test: true }).sichtbar, false);
  assert.equal(rahmen.style.width, "100%");
  assert.equal(knoten.has("academy-tutor"), false);
});

test("Die Testfläche lässt sich bewegen, skalieren und schließen, ohne den Chat oder das Modul zu verlieren", async () => {
  const document = tutorDokument();
  const rahmen = { style: { width: "100%" } };
  const texte = [];
  const flaeche = oeffneTutor(document, {
    modus: "test",
    texte,
    fragen: async (text) => ({ ok: true, test: true, text: "Testantwort zu " + text }),
    neuerChat: async () => ({ ok: true })
  });
  assert.equal(flaeche.offen, true);
  assert.equal(document.getElementById("academy-tutor").textContent.includes("Testadapter. Kein ChatGPT."), true);
  assert.equal(flaeche.bewegen(40, 60).left, "40px");
  assert.equal(flaeche.groesse(200, 100).width, "280px");
  assert.equal(flaeche.minimieren().minimiert, true);
  await flaeche.fragen("Was ist ein Host?");
  assert.equal(texte.length, 2);
  assert.equal(flaeche.schliessen().offen, false);
  assert.equal(texte.length, 2);
  assert.equal(rahmen.style.width, "100%");
  assert.equal(document.getElementById("academy-tutor"), null);
  const wieder = oeffneTutor(document, { modus: "test", texte });
  assert.equal(wieder.element.textContent.includes("Was ist ein Host?"), true);
  assert.equal(rahmen.style.width, "100%");
});

test("Die Testfrage bleibt ohne Vorschauflagge geschlossen", async () => {
  const handlers = {};
  const ipcMain = { handle(name, fn) { handlers[name] = fn; } };
  registerAthenaIpc(ipcMain, () => true);
  const zu = await handlers["academy:ki-frage"]({}, "Hallo");
  assert.equal(zu.code, "nicht-zulaessig");
  const offen = {};
  registerAthenaIpc({ handle(name, fn) { offen[name] = fn; } }, () => true, kernMit());
  const antwort = await offen["academy:ki-frage"]({}, "Was ist ein Host?");
  assert.equal(antwort.code, "nicht-zulaessig");
  const vorschau = {};
  registerAthenaIpc(
    { handle(name, fn) { vorschau[name] = fn; } },
    () => true,
    erstelleKern({ anbieter: erstelleTestadapter(), vorschau: true })
  );
  const erlaubt = await vorschau["academy:ki-frage"]({}, "Was ist ein Host?");
  assert.equal(erlaubt.ok, true);
  assert.equal(erlaubt.test, true);
});

test("Der neue Kern enthält weder den Codex-Client noch dessen Gerätecode", () => {
  const wurzel = path.join(__dirname, "..", "src", "core", "athena");
  const text = fs.readdirSync(wurzel).map((name) => fs.readFileSync(path.join(wurzel, name), "utf8")).join("\n");
  assert.equal(text.includes("app_EMoamEEZ73f0CkXaXp7hrann"), false);
  assert.equal(text.includes("codex/device"), false);
  assert.equal(text.includes("chatgpt.com/backend-api"), false);
});

test("Kostenlose lokale Ausrichtung öffnet die Live-Anmeldung nicht", () => {
  const kern = erstelleKern();
  const stand = kern.status();
  assert.equal(stand.liveErlaubt, false);
  assert.equal(stand.produkt.zugang, "kostenlos");
  assert.equal(stand.produkt.betrieb, "lokal");
  assert.equal(stand.produkt.lizenz, "zugeordnet");
  assert.equal(stand.offen.includes("lizenz"), false);
  assert.equal(stand.offen.includes("eligibility-nachweis"), false);
  assert.equal(stand.offen.includes("commander-freigabe"), true);
  assert.equal(stand.offen.includes("live-versuch"), true);
  assert.equal(stand.registrierung, "gebaut-nicht-angeschlossen");
  assert.equal(kern.verbinden().ok, false);
});

test("Vertrag v2 trägt Lernstand, Fachrahmen und nur lesende Fähigkeiten", async () => {
  const adapter = erstelleTestadapter();
  const kern = kernMit(adapter);
  const antwort = await kern.tutor({
    kontext: kontext({
      aufgabe: "Erkläre den Unterschied.",
      fortschritt: 40,
      ort: "theorie",
      kontrolle: "keine",
      fachrahmen: { ziele: ["ziel-1"], quellen: ["Lektion"], hinweis: "Nur der freigegebene Abschnitt." },
      faehigkeiten: [{ id: "kontext-lesen", version: "1", recht: "lesen", verfuegbar: true }],
      aktionen: []
    }),
    beobachtet,
    rechte,
    frage: { text: "Was ist der nächste Schritt?" }
  });
  assert.equal(antwort.ok, true);
  const auftrag = adapter.letzter();
  assert.equal(auftrag.aktionen.length, 0);
  assert.equal(auftrag.faehigkeiten[0].recht, "lesen");
  assert.equal(auftrag.kontext.fortschritt, 40);
  assert.equal(Object.hasOwn(auftrag.kontext, "ergebnis"), false);
  const aktion = await kern.tutor({
    kontext: kontext({ aktionen: ["schreiben"] }),
    beobachtet,
    rechte,
    frage: { text: "Schreib das." }
  });
  assert.equal(aktion.code, "aktion");
  const schreiben = await kern.tutor({
    kontext: kontext({ faehigkeiten: [{ id: "labor", version: "1", recht: "schreiben", verfuegbar: true }] }),
    beobachtet,
    rechte,
    frage: { text: "Steuere das Labor." }
  });
  assert.equal(schreiben.code, "faehigkeit");
});

test("Laufende Kontrolle und Schlüssel im Ergebnis bleiben draußen", async () => {
  const kern = kernMit();
  const laufend = await kern.tutor({
    kontext: kontext({ modus: "lernen", kontrolle: "laufend" }),
    beobachtet,
    rechte,
    frage: { text: "Hilf mir bei der Frage." }
  });
  assert.equal(laufend.code, "gesperrt");
  const schluessel = await kern.tutor({
    kontext: kontext({
      kontrolle: "abgeschlossen",
      ergebnis: { richtig: 4, von: 10, korrekt: "a" }
    }),
    beobachtet,
    rechte,
    frage: { text: "Was war richtig?" }
  });
  assert.equal(schluessel.code, "ergebnis");
  const ohneZieleKontext = kontext();
  delete ohneZieleKontext.zielIds;
  const ohneZiele = await kern.vorbereiten({
    kontext: ohneZieleKontext,
    beobachtet,
    rechte
  });
  assert.equal(ohneZiele.code, "fachrahmen");
  assert.equal(ohneZiele.statisch, true);
});

test("Die Generierung erhält weder Lernstand noch Aufgabenlösung", async () => {
  const adapter = erstelleTestadapter();
  const kern = kernMit(adapter);
  const vorbereitet = await kern.vorbereiten({
    kontext: kontext({
      aufgabe: "Diese Aufgabe darf nicht in die Generierung.",
      fortschritt: 80,
      fachrahmen: { ziele: ["ziel-1"], quellen: ["Abschnitt"] }
    }),
    beobachtet,
    rechte
  });
  assert.equal(vorbereitet.ok, true);
  const auftrag = adapter.letzter();
  assert.equal(auftrag.zweck, "kontrolle-vorbereitung");
  assert.equal(Object.hasOwn(auftrag.kontext, "aufgabe"), false);
  assert.equal(Object.hasOwn(auftrag.kontext, "fortschritt"), false);
  assert.equal(Object.hasOwn(auftrag.kontext, "ergebnis"), false);
  assert.equal(auftrag.kontext.fachrahmen.ziele[0], "ziel-1");
});
