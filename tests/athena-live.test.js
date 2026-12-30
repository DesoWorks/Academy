"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const http = require("node:http");
const { liveTor } = require("../src/core/athena/tor");
const { fassung, hinweis } = require("../src/core/athena/datenschutz");
const { zielErlaubt, erstelleTransport } = require("../src/core/athena/transport");
const { idTokenGegenJwks } = require("../src/core/athena/jwks");
const { fehlerEinordnen } = require("../src/core/athena/fehler");
const { erstelleSpeicher } = require("../src/core/athena/speicher");
const { vorbereiten, senden, FRAGE } = require("../src/core/athena/inferenz");
const live = require("../src/core/athena/live");
const reg = require("../src/core/athena/registrierung");
const eligibility = require("../src/core/athena/eligibility");
const { erstelleKern } = require("../src/core/athena/kern");
const { registerAthenaIpc } = require("../src/core/athena/ipc");

function schirm() {
  return {
    schuetzen: async (text) => Buffer.from(String(text), "utf8").toString("base64url"),
    entsperren: async (text) => Buffer.from(String(text), "base64url").toString("utf8")
  };
}

function speicher() {
  const wurzel = fs.mkdtempSync(path.join(os.tmpdir(), "athena-live-"));
  return erstelleSpeicher({ wurzel, schirm: schirm(), rechte: false });
}

function schluessel() {
  const paar = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
  const jwk = paar.publicKey.export({ format: "jwk" });
  jwk.kid = "test-1";
  return { privat: paar.privateKey, jwks: { keys: [jwk] } };
}

function jwt(payload, key, kopf) {
  const header = Buffer.from(JSON.stringify(kopf)).toString("base64url");
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signatur = crypto.sign("RSA-SHA256", Buffer.from(header + "." + body), key).toString("base64url");
  return header + "." + body + "." + signatur;
}

function token(key, extra) {
  const jetzt = Math.floor(Date.now() / 1000);
  return jwt(Object.assign({
    iss: "https://auth.openai.com",
    aud: "oaiapp_academy",
    sub: "konto-1",
    email: "lernende@example.com",
    nonce: "nonce-1",
    exp: jetzt + 600
  }, extra || {}), key, { alg: "RS256", kid: "test-1" });
}

test("Das Paket öffnet nur den Nutzerweg, unbekannte Umgebung und Sperre bleiben zu", () => {
  assert.equal(liveTor({}, false).erlaubt, false);
  assert.equal(liveTor({ ACADEMY_ATHENA_LIVE: "1" }, undefined).erlaubt, false);
  assert.equal(liveTor({ ACADEMY_ATHENA_LIVE: "0" }, true).erlaubt, false);
  const paket = liveTor({}, true);
  assert.equal(paket.erlaubt, true);
  assert.equal(paket.automatisch, false);
  assert.equal(paket.netz, false);
  assert.equal(liveTor({ ACADEMY_ATHENA_LIVE: "1" }, false).erlaubt, true);
  assert.equal(liveTor({ ACADEMY_ATHENA_LIVE: "1" }, false).automatisch, false);
});

test("Die Produktgrenze bleibt geschlossen, auch wenn die Dev-Flagge gesetzt ist", () => {
  const vorher = process.env.ACADEMY_ATHENA_LIVE;
  process.env.ACADEMY_ATHENA_LIVE = "1";
  try {
    assert.equal(eligibility.verbindungStarten().code, "nicht-zulaessig");
    assert.equal(reg.liveStarten().code, "nicht-zulaessig");
    assert.equal(erstelleKern().verbinden().code, "nicht-zulaessig");
  } finally {
    if (vorher === undefined) delete process.env.ACADEMY_ATHENA_LIVE;
    else process.env.ACADEMY_ATHENA_LIVE = vorher;
  }
});

test("Der Transport weist fremde Ziele ab und folgt keiner Umleitung", async () => {
  assert.equal(zielErlaubt("http://auth.openai.com/api/accounts/oauth/token"), false);
  assert.equal(zielErlaubt("https://auth.openai.com.evil/api/accounts/oauth/token"), false);
  assert.equal(zielErlaubt("https://api.openai.com/v1/responses"), true);
  assert.equal(zielErlaubt("https://example.com/v1/responses"), false);
  let gesendet = 0;
  const transport = erstelleTransport({
    verbinden: async () => {
      gesendet += 1;
      return { status: 302, headers: { location: "https://example.com" } };
    }
  });
  const abgewiesen = await transport({ url: "https://codex.openai.com/v1/responses", method: "POST" });
  assert.equal(abgewiesen.code, "ziel-abgewiesen");
  assert.equal(gesendet, 0);
});

test("Echte ID-Token werden gegen das JWKS geprüft", async () => {
  const paar = schluessel();
  const holen = async () => paar.jwks;
  const gut = await idTokenGegenJwks(token(paar.privat), {
    clientId: "oaiapp_academy",
    nonce: "nonce-1"
  }, holen);
  assert.equal(gut.ok, true);
  assert.equal(gut.claims.sub, "konto-1");
  const falsch = await idTokenGegenJwks(token(paar.privat, { nonce: "andere" }), {
    clientId: "oaiapp_academy",
    nonce: "nonce-1"
  }, holen);
  assert.equal(falsch.code, "nonce-falsch");
  const none = jwt({ alg: "none" }, paar.privat, { alg: "none", kid: "test-1" });
  assert.equal((await idTokenGegenJwks(none, { clientId: "oaiapp_academy", nonce: "nonce-1" }, holen)).code, "alg-abgewiesen");
});

test("Abgelehnte Konten und Ausfälle werden nicht wiederholt", () => {
  assert.equal(fehlerEinordnen({ oauthError: "access_denied" }).code, "zugang-abgelehnt");
  assert.equal(fehlerEinordnen({ oauthError: "access_denied" }).wiederholen, false);
  assert.equal(fehlerEinordnen({ status: 403, body: { error: { code: "subscription_sharing_user_not_eligible" } } }).code, "konto-nicht-berechtigt");
  assert.equal(fehlerEinordnen({ status: 503 }).code, "voruebergehend");
  assert.equal(fehlerEinordnen({ status: 503 }).zugangsdaten, "behalten");
  assert.equal(fehlerEinordnen({ status: 401 }).code, "berechtigung-fehlt");
});

test("Token werden verschlüsselt gespeichert, abgemeldet und entfernt", async () => {
  const laden = speicher();
  assert.equal(laden.hinweisGueltig(), false);
  assert.equal(laden.hinweisAnnehmen("alt").code, "hinweis-veraltet");
  assert.equal(laden.hinweisAnnehmen(fassung()).ok, true);
  const satz = {
    email: "lernende@example.com",
    issuer: "https://auth.openai.com",
    subject: "konto-1",
    client_id: "oaiapp_academy",
    ext_agent_host_id: "urn:uuid:11111111-1111-4111-8111-111111111111",
    access_token: "zugriff-geheim",
    refresh_token: "erneuern-geheim",
    id_token: "identitaet-geheim",
    scopes: ["openid", "chatgpt.tokens.use.direct"],
    plan: true
  };
  assert.equal((await laden.sichern(satz)).ok, true);
  const roh = fs.readFileSync(path.join(laden.wurzel, "konten", fs.readdirSync(path.join(laden.wurzel, "konten"))[0]), "utf8");
  assert.equal(roh.includes("zugriff-geheim"), false);
  assert.equal((await laden.konten())[0].email, "lernende@example.com");
  assert.equal(Object.hasOwn((await laden.konten())[0], "access_token"), false);
  assert.equal((await laden.abmelden(satz.client_id, satz.subject)).zugeordnet, true);
  assert.equal((await laden.lesen(satz.client_id, satz.subject)).access_token, "");
  assert.equal((await laden.entfernen(satz.client_id, satz.subject)).entfernt, true);
  fs.rmSync(laden.wurzel, { recursive: true, force: true });
});

test("Ohne Hinweis und ohne Öffner bleibt das Netz zu", async () => {
  const laden = speicher();
  let netz = 0;
  const transport = async () => {
    netz += 1;
    return { status: 500, body: {} };
  };
  const zu = await live.abschluss({ clientId: "oaiapp_academy" }, transport, laden, {
    env: { ACADEMY_ATHENA_LIVE: "1" },
    packaged: false
  });
  assert.equal(zu.code, "datenschutz-offen");
  assert.equal(netz, 0);
  const start = await live.anmeldungStarten({
    env: { ACADEMY_ATHENA_LIVE: "1" },
    packaged: false,
    speicher: laden
  });
  assert.equal(start.code, "datenschutz-offen");
  assert.equal(start.geoeffnet, false);
  fs.rmSync(laden.wurzel, { recursive: true, force: true });
});

test("Der Abschluss tauscht nur über den Transport und bereitet die Tutor-Anfrage vor", async () => {
  const paar = schluessel();
  const laden = speicher();
  laden.hinweisAnnehmen(fassung());
  const id = token(paar.privat);
  const transport = async (anfrage) => {
    if (anfrage.url.endsWith("/oauth/token")) {
      return {
        status: 200,
        body: {
          access_token: "zugriff-geheim",
          refresh_token: "erneuern-geheim",
          id_token: id,
          token_type: "Bearer",
          expires_in: 3600,
          scope: "openid profile email offline_access resource.invoke chatgpt.tokens.use.direct"
        }
      };
    }
    if (anfrage.url.endsWith("/jwks.json")) return { status: 200, body: paar.jwks };
    return { status: 404, body: {} };
  };
  const ergebnis = await live.abschluss({
    clientId: "oaiapp_academy",
    code: "code-1",
    verifier: "verifier-1",
    redirectUri: "http://127.0.0.1:1455/auth/callback",
    erwarteterRedirect: "http://127.0.0.1:1455/auth/callback",
    nonce: "nonce-1",
    hostId: "urn:uuid:11111111-1111-4111-8111-111111111111"
  }, transport, laden, { env: { ACADEMY_ATHENA_LIVE: "1" }, packaged: false });
  assert.equal(ergebnis.ok, true);
  assert.equal(ergebnis.tutor.bereit, true);
  assert.equal(ergebnis.tutor.gesendet, false);
  assert.equal(JSON.stringify(ergebnis).includes("zugriff-geheim"), false);
  const fremd = await live.abschluss({
    clientId: "oaiapp_academy", code: "code-2", verifier: "verifier-2", nonce: "nonce-1",
    redirectUri: "http://127.0.0.1:1455/auth/callback", erwarteterRedirect: "http://127.0.0.1:1455/auth/callback"
  }, transport, laden, { env: { ACADEMY_ATHENA_LIVE: "1" }, packaged: false,
    ziel: { clientId: "oaiapp_academy", subject: "abweichend" } });
  assert.equal(fremd.code, "identitaet-abweichend");
  const bereit = vorbereiten(await laden.lesen("oaiapp_academy", "konto-1"));
  assert.equal(bereit.anfrage.store, false);
  assert.equal(bereit.anfrage.input[0].content, FRAGE);
  fs.rmSync(laden.wurzel, { recursive: true, force: true });
});

test("Die minimale Tutor-Anfrage erzwingt store false und sendet erst auf Aufruf", async () => {
  const konto = { plan: true, access_token: "zugriff-geheim", client_id: "oaiapp_academy", subject: "konto-1" };
  let aufrufe = [];
  const transport = async (anfrage) => {
    aufrufe.push(anfrage.url);
    if (anfrage.url.endsWith("/models")) {
      return { status: 200, body: { models: [{ slug: "gpt-test", visibility: "list" }, { slug: "gpt-6.2-sol" }] } };
    }
    const body = JSON.parse(anfrage.body);
    assert.equal(body.model, "gpt-6.2-sol");
    assert.equal(body.reasoning.effort, "medium");
    assert.equal(body.store, false);
    assert.equal(body.stream, true);
    assert.equal(anfrage.headers.authorization, "Bearer zugriff-geheim");
    return {
      status: 200,
      body: "data: {\"type\":\"response.output_text.delta\",\"delta\":\"Ein Subnetz teilt ein Netz.\"}\n\ndata: {\"type\":\"response.completed\"}\n\n"
    };
  };
  const antwort = await senden(konto, transport);
  assert.equal(antwort.ok, true);
  assert.equal(antwort.text, "Ein Subnetz teilt ein Netz.");
  assert.equal(antwort.store, false);
  assert.equal(antwort.angefordert, "gpt-6.2-sol");
  assert.equal(antwort.abweichung, false);
  assert.deepEqual(aufrufe, [
    "https://api.openai.com/v1/models",
    "https://api.openai.com/v1/responses"
  ]);
});

test("Der Loopback nimmt nur den Callback von 127.0.0.1 an", async () => {
  const lauscher = await live.hoeren();
  const warten = lauscher.warten(5000);
  const fremd = await new Promise((resolve) => {
    const req = http.request({
      hostname: "127.0.0.1",
      port: lauscher.port,
      path: "/anders",
      method: "GET"
    }, (res) => {
      res.resume();
      resolve(res.statusCode);
    });
    req.end();
  });
  assert.equal(fremd, 404);
  const rueck = new Promise((resolve) => {
    http.get({
      hostname: "127.0.0.1",
      port: lauscher.port,
      path: "/auth/callback?code=abc&state=xyz"
    }, async (res) => {
      const teile = [];
      for await (const stueck of res) teile.push(stueck);
      resolve({ status: res.statusCode, text: Buffer.concat(teile).toString("utf8") });
    });
  });
  const query = await warten;
  const seite = await rueck;
  assert.equal(seite.status, 200);
  assert.equal(seite.text.includes("zugriff"), false);
  assert.equal(query.code, "abc");
  assert.equal(query.state, "xyz");
});

test("Eine erlaubte Umleitung wird nicht verfolgt", async () => {
  let gesendet = 0;
  const transport = erstelleTransport({
    verbinden: async () => {
      gesendet += 1;
      return { status: 302, body: "", headers: { location: "https://example.com/weg" } };
    }
  });
  const antwort = await transport({ url: "https://auth.openai.com/api/accounts/oauth/token", method: "POST" });
  assert.equal(antwort.code, "umleitung-abgewiesen");
  assert.equal(JSON.stringify(antwort).includes("example.com"), false);
  assert.equal(gesendet, 1);
});

test("Falsche Signatur, Aussteller, Zielgruppe, Ablauf und unbekannter Schlüssel fallen durch", async () => {
  const paar = schluessel();
  const holen = async () => paar.jwks;
  const erwartung = { clientId: "oaiapp_academy", nonce: "nonce-1" };
  const anderes = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey;
  assert.equal((await idTokenGegenJwks(token(anderes), erwartung, holen)).code, "signatur-ungueltig");
  assert.equal((await idTokenGegenJwks(token(paar.privat, { iss: "https://example.com" }), erwartung, holen)).code, "issuer-falsch");
  assert.equal((await idTokenGegenJwks(token(paar.privat), { clientId: "oaiapp_andere", nonce: "nonce-1" }, holen)).code, "audience-falsch");
  assert.equal((await idTokenGegenJwks(token(paar.privat, { exp: 1 }), erwartung, holen)).code, "abgelaufen");
  assert.equal((await idTokenGegenJwks(token(paar.privat), erwartung, async () => ({ keys: [] }))).code, "jwks-unpassend");
});

test("Unbekannter Paketstatus öffnet die IPC-Anmeldung nicht", async () => {
  const vorher = process.env.ACADEMY_ATHENA_LIVE;
  process.env.ACADEMY_ATHENA_LIVE = "1";
  try {
    for (const wert of [undefined, null, "false", 0]) {
      const handlers = {};
      registerAthenaIpc({ handle(name, fn) { handlers[name] = fn; } }, () => true, null, { packaged: wert });
      const start = await handlers["academy:ki-live-start"]({});
      assert.equal(start.ok, false);
      assert.notEqual(start.code, "datenschutz-offen");
      assert.equal(start.netz, false);
    }
  } finally {
    if (vorher === undefined) delete process.env.ACADEMY_ATHENA_LIVE;
    else process.env.ACADEMY_ATHENA_LIVE = vorher;
  }
});

test("Die Paket-Anmeldung stoppt am Datenschutzhinweis und öffnet keinen Browser", async (t) => {
  const wurzel = fs.mkdtempSync(path.join(os.tmpdir(), "athena-paket-"));
  t.after(() => fs.rmSync(wurzel, { force: true, recursive: true }));
  const speicher = erstelleSpeicher({ wurzel, schirm: schirm(), rechte: false });
  const handlers = {};
  registerAthenaIpc({ handle(name, fn) { handlers[name] = fn; } }, () => true, null, { packaged: true, speicher });
  const start = await handlers["academy:ki-live-start"]({});
  assert.equal(start.ok, false);
  assert.equal(start.code, "datenschutz-offen");
  assert.notEqual(start.netz, true);
  assert.equal(handlers["academy:ki-verbinden"]({}).code, "nicht-zulaessig");
});

test("Der Hinweis nennt die tatsächlich verarbeiteten Felder", () => {
  const text = hinweis();
  assert.match(text.text, /store false/);
  assert.match(text.text, /nicht protokolliert/);
  assert.equal(text.felder.includes("access_token"), true);
  assert.equal(text.felder.includes("refresh_token"), true);
  assert.equal(text.version, fassung());
});

test("Ein unbekanntes Konto-Modell wird nicht still gewählt", async () => {
  const konto = { plan: true, access_token: "zugriff-geheim" };
  const transport = async (anfrage) => {
    if (anfrage.url.endsWith("/models")) return { status: 200, body: { models: [{ slug: "gpt-test" }] } };
    throw new Error("Anfrage hätte nicht gesendet werden dürfen");
  };
  const antwort = await senden(konto, transport);
  assert.equal(antwort.ok, false);
  assert.equal(antwort.code, "katalog-unbelegt");
  assert.equal(antwort.gesendet, false);
});

test("Astra wird nicht zum Ersatz, wenn Sol im Konto fehlt", async () => {
  const konto = { plan: true, access_token: "zugriff-geheim" };
  const transport = async (anfrage) => {
    if (anfrage.url.endsWith("/models")) return { status: 200, body: { data: [{ id: "gpt-6.3-astra" }] } };
    throw new Error("Anfrage hätte nicht gesendet werden dürfen");
  };
  const antwort = await senden(konto, transport);
  assert.equal(antwort.code, "standard-nicht-im-konto");
  assert.equal(antwort.verfuegbar.includes("gpt-6.3-astra"), true);
});

test("Instant sendet keine Reasoning-Stufe, Sol lehnt none ab", async () => {
  const konto = { plan: true, access_token: "zugriff-geheim" };
  let body = null;
  const transport = async (anfrage) => {
    if (anfrage.url.endsWith("/models")) {
      return { status: 200, body: { models: [{ id: "chat-latest" }, { id: "gpt-6.2-sol" }] } };
    }
    body = JSON.parse(anfrage.body);
    return { status: 200, body: "data: {\"type\":\"response.output_text.delta\",\"delta\":\"Kurz.\"}\n\ndata: {\"type\":\"response.completed\",\"response\":{\"model\":\"chat-latest\"}}\n\n" };
  };
  const instant = await senden(konto, transport, { model: "chat-latest" });
  assert.equal(instant.ok, true);
  assert.equal(Object.hasOwn(body, "reasoning"), false);
  const abgelehnt = await senden(konto, transport, { model: "gpt-6.2-sol", effort: "none" });
  assert.equal(abgelehnt.code, "effort-ungueltig");
  assert.equal(abgelehnt.gesendet, false);
});

test("Tokenzahlen kommen nur aus der Antwort und die Frage bleibt aus der Datei", async () => {
  const laden = speicher();
  const konto = { plan: true, access_token: "zugriff-geheim" };
  const transport = async (anfrage) => {
    if (anfrage.url.endsWith("/models")) return { status: 200, body: { models: [{ id: "gpt-6.2-sol" }] } };
    return {
      status: 200,
      body: "data: {\"type\":\"response.output_text.delta\",\"delta\":\"Ein Subnetz teilt ein Netz.\"}\n\ndata: {\"type\":\"response.completed\",\"response\":{\"model\":\"gpt-6.2-sol\",\"usage\":{\"input_tokens\":11,\"output_tokens\":7,\"total_tokens\":18,\"output_tokens_details\":{\"reasoning_tokens\":3}}}}\n\n"
    };
  };
  const antwort = await senden(konto, transport, { model: "gpt-6.2-sol", effort: "medium" });
  assert.equal(antwort.nutzung.input_tokens, 11);
  assert.equal(antwort.nutzung.plan, false);
  assert.equal(antwort.abweichung, false);
  laden.nutzungMerken(Object.assign({}, antwort, { text: "geheim", input: "Lernfrage" }));
  const datei = fs.readFileSync(path.join(laden.wurzel, "nutzung.json"), "utf8");
  assert.equal(datei.includes("Lernfrage"), false);
  assert.equal(datei.includes("geheim"), false);
  assert.equal(datei.includes("11"), true);
  fs.rmSync(laden.wurzel, { recursive: true, force: true });
});

test("Der Hinweis trennt lokale Zählung vom Plankontingent", () => {
  const text = hinweis();
  assert.match(text.text, /kein[e]? Anzeige des ChatGPT-Plankontingents|keine Anzeige des ChatGPT-Plankontingents/);
  assert.match(text.text, /Business-Workspace/);
  assert.match(text.text, /nicht für andere/);
});

test("Sol nimmt die belegten Stufen und lehnt max ab", async () => {
  const konto = { plan: true, access_token: "zugriff-geheim" };
  let body = null;
  const transport = async (anfrage) => {
    if (anfrage.url.endsWith("/models")) return { status: 200, body: { models: [{ id: "gpt-6.2-sol" }] } };
    body = JSON.parse(anfrage.body);
    return { status: 200, body: "data: {\"type\":\"response.output_text.delta\",\"delta\":\"Kurz.\"}\n\ndata: {\"type\":\"response.completed\",\"response\":{\"model\":\"gpt-6.2-sol\"}}\n\n" };
  };
  const niedrig = await senden(konto, transport, { model: "gpt-6.2-sol", effort: "low" });
  assert.equal(niedrig.ok, true);
  assert.equal(body.reasoning.effort, "low");
  const zuhoch = await senden(konto, transport, { model: "gpt-6.2-sol", effort: "max" });
  assert.equal(zuhoch.code, "effort-ungueltig");
  assert.equal(zuhoch.gesendet, false);
});
