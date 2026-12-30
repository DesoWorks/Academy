"use strict";
/* Enger Test der LF6-Servicefall-Werkstatt: drei eigene Handlungen.
 * 1. Ticket von der Aufnahme bis zur Lösung bzw. begründeten Übergabe (lf6-status)
 * 2. Selbst formulierte englische Rückfrage und nächster Schritt (lf6-gespraech)
 * 3. Reflexion der eigenen Antwort mit begründeter Alternative (lf6-qualitaet)
 * Falsche Fälle müssen durchfallen. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const web = path.join(__dirname, "../modules/it-systemintegration/web");
const SF = require(path.join(web, "js/lf6-servicefall.js"));

const GUT = {
  l1: {
    notiz: "Daniel Hughes meldet, dass er seit Mittag den Projektordner Delta nicht öffnen kann. Windows meldet eine fehlende Berechtigung. Er braucht die Folien für eine Präsentation morgen um 11 Uhr.",
    level: "first", status: "neu", fristTag: "fr", fristZeit: "9:20"
  },
  l2: { fragen: ["kollegen", "andere", "wortlaut"], status: "warten", fristOk: "ja", notiz: "Rückfragen per Nachricht an Mr Hughes geschickt, warte auf seine Antwort." },
  l3: {
    weg: "uebergabe", level: "second", status: "arbeit",
    notiz: "Mr Hughes kann den Ordner Delta nicht öffnen, Meldung: fehlende Berechtigung. Andere Ordner gehen, Ms Kraus kann Delta öffnen. Präsentation morgen um 11 Uhr. Seit Montag im Projektteam. Übergabe, weil das Second-Level Rechte nach Zustimmung der Projektleitung setzt."
  },
  l4: { schritt: "bitten", level: "first", status: "warten", notiz: "Mr Hughes gebeten, sich ab- und wieder anzumelden und den Zugriff zu bestätigen." },
  l5: { status: "erledigt", ablage: "sichtbar", notiz: "Recht über die Gruppe Projekt-Delta gesetzt. Mr Hughes hat nach neuer Anmeldung bestätigt." }
};
const mit = (lage, aenderung) => Object.assign({}, GUT, { [lage]: Object.assign({}, GUT[lage], aenderung) });

test("LF6-Servicefall: drei Seiten binden die Werkstatt ein", () => {
  assert.deepEqual(SF.TEILE, { "lf6-status": "ticket", "lf6-gespraech": "englisch", "lf6-qualitaet": "reflexion" });
  for (const seite of Object.keys(SF.TEILE)) {
    const html = fs.readFileSync(path.join(web, "module", seite + ".html"), "utf8");
    assert.match(html, /<script src="\.\.\/js\/lf6-servicefall\.js"><\/script>/, seite + " lädt das Skript");
    assert.match(html, /data-page="[^"]*"/, seite + " hat data-page");
    assert.match(html, /id="sf-werkstatt"/, seite + " hat den Werkstatt-Host");
  }
});

test("Handlung 1: Reaktionsfrist zählt nur Servicezeit", () => {
  assert.deepEqual(SF.FRIST, { tag: "fr", minute: 9 * 60 + 20 });
  assert.deepEqual(SF.fristBerechnen("fr", 15 * 60, 120), { tag: "mo", minute: 9 * 60 });
  assert.equal(SF.zeitLesen("9:20"), 560);
  assert.equal(SF.zeitLesen("25:00"), null);
});

test("Handlung 1: Ticket von der Aufnahme über die begründete Übergabe bis zur bestätigten Lösung", () => {
  const lauf = SF.fortschreiben(GUT);
  assert.equal(lauf.abgeschlossen, true, JSON.stringify(lauf));
  assert.equal(lauf.verlauf.length, 5);
  assert.deepEqual(lauf.verlauf.map((v) => v.status), ["neu", "warten", "arbeit", "warten", "erledigt"]);
  assert.deepEqual(lauf.verlauf.map((v) => v.level), ["first", "first", "second", "first", "first"]);
  assert.match(lauf.verlauf[2].text, /^Übergabe an das Second-Level: /);
  assert.deepEqual(SF.ticketKopf(lauf.verlauf), { status: "Erledigt", level: "First-Level", frist: "Freitag, 9:20 Uhr" });
  assert.equal(SF.fortschreiben({}).offen, "l1");
  assert.equal(SF.fortschreiben({}).verlauf.length, 0);
});

test("Handlung 1: falsche Ticketeinträge fallen durch", () => {
  const faelle = [
    ["l1", { fristZeit: "10:20" }, /Reaktionsfrist stimmt noch nicht/],
    ["l1", { level: "second" }, /zuerst im First-Level/],
    ["l1", { notiz: "Hughes kann Delta nicht öffnen, die Berechtigung wurde bestimmt gelöscht, seit Mittag, Präsentation morgen." }, /Ursache/],
    ["l1", { notiz: "Ordner geht nicht." }, /zu knapp/],
    ["l2", { fragen: ["kollegen", "andere", "passwort"] }, /Passwort/],
    ["l2", { fragen: ["kollegen", "beginn"] }, /schon genannt/],
    ["l2", { status: "arbeit" }, /nicht mehr am Zug/],
    ["l3", { weg: "selbst" }, /ändert das First-Level nicht/],
    ["l3", { weg: "usb" }, /umgeht die Berechtigung/],
    ["l3", { weg: "schliessen" }, /nicht gelöst/],
    ["l3", { status: "erledigt" }, /Übergeben heißt nicht erledigt/],
    ["l3", { level: "first" }, /Berechtigungen auf Projektordner/],
    ["l3", { notiz: "Mr Hughes kann den Ordner Delta nicht öffnen, die Präsentation ist um 11 Uhr, bitte schnell erledigen." }, /fehlt noch: .*was schon geklärt ist.*warum du übergibst/],
    ["l4", { schritt: "schliessen" }, /noch nicht bestätigt/],
    ["l4", { schritt: "nichts" }, /scheitert/],
    ["l5", { ablage: "loeschen" }, /nicht unsichtbar/],
    ["l5", { notiz: "Vorgang ist fertig und kann jetzt zu, alles gut so weit." }, /was das Problem gelöst hat/]
  ];
  for (const [lage, aenderung, erwartung] of faelle) {
    const index = SF.LAGEN.findIndex((l) => l.id === lage);
    const r = SF.pruefeLage(index, mit(lage, aenderung)[lage]);
    assert.equal(r.ok, false, lage + " " + JSON.stringify(aenderung) + " darf nicht bestehen");
    assert.equal(r.eintrag, null);
    assert.ok(r.hinweise.some((h) => erwartung.test(h)), lage + ": erwarteter Hinweis " + erwartung + " in " + JSON.stringify(r.hinweise));
    const lauf = SF.fortschreiben(mit(lage, aenderung));
    assert.equal(lauf.abgeschlossen, false);
    assert.equal(lauf.offen, lage, "Ticket bleibt bei " + lage + " stehen");
  }
});

test("Handlung 2: selbst formulierte englische Rückfrage", () => {
  for (const gut of [
    "Could you tell me whether your colleagues in the Delta team can open the folder?",
    "Could you please send me the exact error message?",
    "Can you open other folders on the same drive?"
  ]) {
    const r = SF.pruefeFrage(gut);
    assert.equal(r.ok, true, gut + " " + JSON.stringify(r.hinweise));
  }
  const falsch = [
    ["Können Ihre Kollegen den Ordner öffnen?", /Englisch/],
    ["Could you tell me whether your colleagues can open it.", /Fragezeichen/],
    ["Could you please send me your password for the account?", /Passwort/],
    ["When did the problem start for you?", /steht schon im Ticket/],
    ["Is it broken on your computer now?", /offene Angabe/],
    ["Why not?", /fünf Wörtern/],
    ["As I said, can your colleagues open the folder?", /Vorwurf/]
  ];
  for (const [text, erwartung] of falsch) {
    const r = SF.pruefeFrage(text);
    assert.equal(r.ok, false, text + " darf nicht bestehen");
    assert.ok(r.hinweise.some((h) => erwartung.test(h)), text + ": " + JSON.stringify(r.hinweise));
  }
});

test("Handlung 2: selbst formulierter englischer nächster Schritt", () => {
  const gut = SF.ENGLISCH.vergleich[1];
  assert.equal(SF.pruefeSchritt(gut).ok, true, JSON.stringify(SF.pruefeSchritt(gut)));
  assert.equal(SF.pruefeSchritt("We have forwarded your request to our admins for approval. I will update you by 9:45.").ok, true);
  const spaet = SF.pruefeSchritt("We have forwarded your request to our admins for approval. I will update you by 2 p.m.");
  assert.equal(spaet.ok, true);
  assert.ok(spaet.tipps.some((t) => /11 Uhr/.test(t)), "späte Uhrzeit erzeugt einen Tipp");
  const falsch = [
    ["We have forwarded your request to our admins for approval and will update you soon.", /Uhrzeit/],
    ["I guarantee our team will grant the permission by 10 a.m. today for you.", /nichts zu/],
    ["Wir haben Ihre Anfrage an das Team weitergegeben, bis 10 Uhr.", /Englisch/],
    ["The request is in the system now and it will be done by 10 a.m.", /nächsten Schritt/],
    ["Forwarded to second level by 10 a.m.", /acht Wörtern/]
  ];
  for (const [text, erwartung] of falsch) {
    const r = SF.pruefeSchritt(text);
    assert.equal(r.ok, false, text + " darf nicht bestehen");
    assert.ok(r.hinweise.some((h) => erwartung.test(h)), text + ": " + JSON.stringify(r.hinweise));
  }
});

const REFLEXION_GUT = {
  antwort: "The permission is set now, please try again later.",
  ernst: "nein", schritt: "nein", rueckmeldung: "nein",
  wirkung: "Die Antwort wirkt kurz und kühl. Mr Hughes fühlt sich vermutlich nicht ernst genommen und weiß nicht, was er tun soll.",
  alternative: "I am sorry for the stress before your presentation. The permission is set, please sign out and sign in again. Please let me know if the folder opens.",
  begruendung: "Die Alternative nimmt den Ärger ernst, weil sie sich entschuldigt. Sie nennt den Schritt abmelden und anmelden und bittet um Bestätigung."
};

test("Handlung 3: Reflexion der eigenen Antwort mit begründeter Alternative", () => {
  const r = SF.pruefeReflexion(REFLEXION_GUT);
  assert.equal(r.ok, true, JSON.stringify(r.hinweise));
  assert.deepEqual(r.abgleich, []);
  assert.deepEqual(r.verbessert, ["ernst", "schritt", "rueckmeldung"]);
  assert.deepEqual(r.alternative, { ernst: true, schritt: true, rueckmeldung: true, vorwurf: false, zusage: false });
  const ehrlich = SF.pruefeReflexion(Object.assign({}, REFLEXION_GUT, { ernst: "ja" }));
  assert.equal(ehrlich.abgleich.length, 1, "falsche Selbsteinschätzung wird gespiegelt");
});

test("Handlung 3: falsche Reflexionen fallen durch", () => {
  const falsch = [
    [{ alternative: REFLEXION_GUT.antwort }, /Alternative (ist fast wortgleich|nimmt noch nicht)/],
    [{ alternative: "Sorry, you should have logged out, sign out again and let me know." }, /Vorwurf/],
    [{ alternative: "Sorry, I guarantee it works now, sign out and let me know please." }, /verspricht/],
    [{ alternative: "Es tut mir leid, bitte melden Sie sich neu an." }, /Alternative ebenfalls auf Englisch/],
    [{ begruendung: "" }, /Begründe/],
    [{ begruendung: "Die neue Fassung ist einfach netter geschrieben und auch länger als vorher." }, /weil, damit oder dadurch/],
    [{ wirkung: "Kurz." }, /mindestens zwei Sätzen/],
    [{ wirkung: "Meine Antwort enthält die Information zum gesetzten Recht und einen Satz dazu." }, /Wirkung auf Mr Hughes/],
    [{ schritt: "" }, /Schätze ein/],
    [{ antwort: "" }, /eigene Antwort/]
  ];
  for (const [aenderung, erwartung] of falsch) {
    const r = SF.pruefeReflexion(Object.assign({}, REFLEXION_GUT, aenderung));
    assert.equal(r.ok, false, JSON.stringify(aenderung) + " darf nicht bestehen");
    assert.ok(r.hinweise.some((h) => erwartung.test(h)), JSON.stringify(aenderung) + ": " + JSON.stringify(r.hinweise));
  }
  assert.equal(SF.pruefeReflexion({}).ok, false);
});
