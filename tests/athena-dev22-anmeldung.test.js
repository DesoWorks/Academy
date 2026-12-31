"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const reg = require("../src/core/athena/registrierung");
const { erstelleSpeicher } = require("../src/core/athena/speicher");
const { erstelleTransport } = require("../src/core/athena/transport");
const { tutorNachAnmeldung } = require("../src/core/athena/live");
const { MODELLE, ENDPUNKT } = require("../src/core/athena/inferenz");
const { registerAthenaIpc } = require("../src/core/athena/ipc");
const { angenommen, hinweis, DATENFLUSS_ID } = require("../src/core/athena/datenschutz");

const alt = "143174df8ec78b760eb697d22de2b9ceed73ef18bdeb5f37ba771a433ab290b3";
const ziel = { clientId: "ausgegeben", subject: "person" };
const neu = { access_token: "neu", refresh_token: "ersatz", expires_in: 3600 };
const spaeter = () => new Date(Date.now() + 3600000).toISOString();
const schirm = { schuetzen: s => s, entsperren: s => s }; // nur Attrappen

async function aufbau(t, felder = {}) {
  const wurzel = fs.mkdtempSync(path.join(__dirname, ".athena-test-"));
  t.after(() => fs.rmSync(wurzel, { recursive: true, force: true }));
  const lager = erstelleSpeicher({ wurzel, schirm });
  const datei = path.join(wurzel, "datenschutz.json");
  fs.writeFileSync(datei, JSON.stringify({ version: alt, am: "gestern" }));
  lager.hostIdSetzen("urn:uuid:lokal");
  await lager.sichern({ client_id: ziel.clientId, subject: ziel.subject, plan: true,
    access_token: "alt", refresh_token: "drehbar", id_token: "id", ext_agent_host_id: lager.hostId(), ...felder });
  const aufrufe = [];
  const lesen = () => lager.lesen(ziel.clientId, ziel.subject);
  function senden(antwort, auftrag = {}) {
    const transport = erstelleTransport({ verbinden: async req => {
      aufrufe.push(req);
      const abweichung = await antwort?.(req);
      if (abweichung) return abweichung;
      if (req.url === reg.TOKEN) return { status: 200, body: neu };
      if (req.url === MODELLE) return { status: 200, body: { data: [{ id: "gpt-6.2-sol" }] } };
      if (req.url === ENDPUNKT) return { status: 200, body: 'data: {"type":"response.output_text.delta","delta":"OK"}\ndata: {"type":"response.completed"}' };
      throw Error("Unerwartetes Ziel");
    } });
    return tutorNachAnmeldung(lager, ziel.clientId, ziel.subject, transport, {}, true, auftrag);
  }
  return { lager, aufrufe, senden, lesen, datei };
}

test("DEV.21 bleibt gültig, andere Fassungen und fehlendes Datum nicht", async t => {
  const { lager, datei } = await aufbau(t);
  assert.equal(lager.hinweisGueltig(), true);
  assert.equal(angenommen({ version: "fremd", am: "gestern" }, "fremd"), false);
  assert.equal(angenommen({ version: alt }), false);
  assert.equal(angenommen({ datenfluss: DATENFLUSS_ID, version: "andere Anzeige", am: "heute" }), true);
  assert.equal(angenommen({ datenfluss: "anderer Datenfluss", am: "heute" }), false);
  const info = hinweis();
  assert.equal(info.abschnitte.length, 7);
  for (const abschnitt of info.abschnitte) assert.ok(info.text.includes(abschnitt.text));
  assert.equal(lager.hinweisAnnehmen(info.version, "heute").ok, true);
  assert.deepEqual(JSON.parse(fs.readFileSync(datei)), { version: info.version, am: "heute", datenfluss: "dev21-lernkontext" });
  lager.hinweisAnnehmen("");
  assert.equal(lager.hinweisGueltig(), false);
});

test("Abgelaufener Zugriff rotiert vor Modellliste und Responses ohne neue Zustimmung", async t => {
  const { senden, aufrufe, lesen, lager, datei } = await aufbau(t, { expires_at: new Date(0).toISOString() });
  const vorher = fs.readFileSync(datei, "utf8");
  const frist = Math.floor(Date.now() / 1000) + 360;
  assert.equal((await senden(req => req.url === reg.TOKEN && { status: 200, body: { ...neu, earliest_refresh_at: frist } })).ok, true);
  assert.deepEqual(aufrufe.map(req => req.url), [reg.TOKEN, MODELLE, ENDPUNKT]);
  const [tausch, modelle, antwort] = aufrufe;
  assert.equal(tausch.method, "POST");
  assert.equal(tausch.headers["content-type"], "application/x-www-form-urlencoded");
  assert.deepEqual(Object.fromEntries(new URLSearchParams(tausch.body)), { grant_type: "refresh_token", client_id: ziel.clientId,
    resource: reg.RESOURCE, refresh_token: "drehbar" });
  assert.equal(modelle.headers.authorization, "Bearer neu");
  assert.equal(antwort.headers.authorization, "Bearer neu");
  assert.equal(JSON.parse(antwort.body).store, false);
  assert.equal((await lesen()).earliest_refresh_at, frist);
  assert.equal((await lesen()).refresh_token, "ersatz");
  assert.equal(fs.readFileSync(datei, "utf8"), vorher);
  assert.equal(lager.hinweisGueltig(), true);
});

test("Parallele Aufträge ohne Ablaufzeit teilen die Rotation", async t => {
  const { senden, aufrufe } = await aufbau(t);
  const zusammen = await Promise.all([senden(), senden()]);
  assert.ok(zusammen.every(a => a.ok));
  assert.equal(aufrufe.filter(r => r.url === reg.TOKEN).length, 1);
  assert.ok(aufrufe.filter(r => r.url !== reg.TOKEN).every(r => r.headers.authorization === "Bearer neu"));
});

for (const url of [MODELLE, ENDPUNKT]) {
  test("401 wiederholt nur den betroffenen Auftrag genau einmal: " + url, async t => {
    const { senden, aufrufe } = await aufbau(t, { expires_at: spaeter() });
    const ergebnis = await senden(req => req.url === url && { status: 401 });
    assert.equal(ergebnis.ok, false);
    assert.deepEqual(aufrufe.map(r => r.url), [...(url === ENDPUNKT ? [MODELLE] : []), url, reg.TOKEN, url]);
    assert.equal(aufrufe.at(-1).headers.authorization, "Bearer neu");
    assert.equal(aufrufe.at(-1).body, aufrufe.at(-3).body);
  });
}

test("invalid_grant und terminale Fehler löschen nur die Token des betroffenen Kontos", async t => {
  for (const error of ["invalid_grant", "invalid_refresh_token", "token_expired", "refresh_token_expired", "refresh_token_invalidated", "refresh_token_reused"]) {
    const { senden, lesen, lager } = await aufbau(t);
    await lager.sichern({ ...await lesen(), subject: "andere" });
    assert.equal((await senden(() => ({ status: 400, body: { error } }))).code, "anmelden-erneut");
    const satz = await lesen();
    assert.equal(satz.ext_agent_host_id, lager.hostId());
    for (const feld of ["access_token", "refresh_token", "id_token"]) assert.equal(satz[feld], "");
    assert.equal((await lager.lesen(ziel.clientId, "andere")).refresh_token, "drehbar");
  }
});

test("Netzausfall, 5xx und unvollständige Antworten behalten die Token", async t => {
  const { senden, lesen } = await aufbau(t);
  const vorher = await lesen();
  for (const antwort of [() => { throw Error("offline"); }, () => ({ status: 503, body: { error: "invalid_grant" } }), () => ({ status: 200, body: {} })]) {
    assert.equal((await senden(antwort)).ok, false);
    assert.deepEqual(await lesen(), vorher);
  }
});

test("Früheste Erneuerung, Prüfungssperre, Widerruf und Einstiegskennung verhindern Refresh", async t => {
  const { senden, aufrufe, lager } = await aufbau(t, { earliest_refresh_at: spaeter(), expires_at: new Date(0).toISOString() });
  assert.equal((await senden()).ok, false);
  assert.equal((await senden(null, { lernauftrag: { kontext: { modus: "pruefung", kontrolle: "laufend" } } })).code, "gesperrt");
  lager.hinweisAnnehmen("");
  assert.equal((await senden()).code, "datenschutz-offen");
  assert.equal((await reg.erneuern({ clientId: reg.EINSTIEG, refresh_token: "attrappe" }, req => aufrufe.push(req))).ok, false);
  assert.equal(aufrufe.length, 0);
});

test("Neustart behält Zuordnung und Ersatz-Token; Kontowahl und Status bleiben offline", async t => {
  const { lager, senden } = await aufbau(t, { expires_at: new Date(Date.now() + 45000).toISOString() });
  assert.equal((await senden()).ok, true);
  const speicher = erstelleSpeicher({ wurzel: lager.wurzel, schirm });
  assert.equal((await speicher.lesen(ziel.clientId, ziel.subject)).refresh_token, "ersatz");
  const h = {};
  const ruf = (name, ...args) => h["academy:ki-" + name]({}, ...args);
  const protokoll = [];
  const altFlag = process.env.ACADEMY_ATHENA_LIVE;
  process.env.ACADEMY_ATHENA_LIVE = "1";
  t.after(() => { if (altFlag === undefined) delete process.env.ACADEMY_ATHENA_LIVE; else process.env.ACADEMY_ATHENA_LIVE = altFlag; });
  registerAthenaIpc({ handle(k, fn) { h[k] = fn; } }, () => true, null, { speicher, packaged: true,
    oeffnen: () => protokoll.push("Browser"), transport: async req => {
      protokoll.push(req.url);
      return req.url === reg.TOKEN ? { status: 400, body: { error: { code: "invalid_grant" } } } : { status: 401 };
    } });
  assert.equal((await ruf("live-konten")).aktiv, null);
  assert.equal((await ruf("live-wechseln", ziel)).angemeldet, true);
  assert.equal(ruf("status").echt, true);
  assert.deepEqual(protokoll, []);
  const antwort = await ruf("live-tutor", { ...ziel, verbindungstest: true });
  assert.equal(antwort.code, "anmelden-erneut");
  assert.equal(ruf("status").echt, false);
  assert.deepEqual(protokoll, [MODELLE, reg.TOKEN]);
  assert.doesNotMatch(JSON.stringify(antwort), /ersatz|drehbar|invalid_grant/);
});

test("Abbruch stoppt die Lernfrage, eine laufende Rotation bleibt dauerhaft gespeichert", async t => {
  const { senden, lesen, aufrufe } = await aufbau(t);
  const lauf = new AbortController();
  await assert.rejects(senden(() => { lauf.abort(); return { status: 200, body: neu }; }, { signal: lauf.signal }), { name: "AbortError" });
  assert.deepEqual(aufrufe.map(r => r.url), [reg.TOKEN]);
  assert.equal((await lesen()).refresh_token, "ersatz");
});

test("401 mit erfolgreicher Wiederholung behält das Refresh-Token bei fehlendem Ersatz", async t => {
  const { senden, lesen, aufrufe } = await aufbau(t, { expires_at: spaeter() });
  const antwort = await senden(req => {
    if (req.url === reg.TOKEN) return { status: 200, body: { access_token: "neu", expires_in: 3600 } };
    if (req.url === ENDPUNKT && req.headers.authorization === "Bearer alt") return { status: 401 };
  });
  assert.equal(antwort.ok, true);
  assert.deepEqual(aufrufe.map(r => r.url), [MODELLE, ENDPUNKT, reg.TOKEN, ENDPUNKT]);
  assert.equal((await lesen()).refresh_token, "drehbar");
});
