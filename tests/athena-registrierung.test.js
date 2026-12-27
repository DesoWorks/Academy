"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const reg = require("../src/core/athena/registrierung");

function schluessel() {
  return crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
}

function jwt(claims, privat) {
  const kopf = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify(claims)).toString("base64url");
  const signatur = crypto.createSign("RSA-SHA256").update(kopf + "." + body).sign(privat).toString("base64url");
  return kopf + "." + body + "." + signatur;
}

test("Die vorbereitete Registrierung ruft kein Netz und öffnet keinen Browser", async () => {
  const text = fs.readFileSync(path.join(__dirname, "..", "src", "core", "athena", "registrierung.js"), "utf8");
  assert.equal(text.includes("fetch("), false);
  assert.equal(text.includes("http.request"), false);
  assert.equal(text.includes("openExternal"), false);
  assert.equal(text.includes("codex/device"), false);
  const live = reg.liveStarten({ transport() { throw new Error("Netz"); } });
  assert.equal(live.ok, false);
  assert.equal(live.netz, false);
  const ohne = await reg.tauschen({ clientId: "oaiapp_sim", code: "c" }, undefined);
  assert.equal(ohne.code, "live-gesperrt");
});

test("Simulierte Erstanmeldung speichert die ausgegebene Client-ID, nicht den Einstieg", async () => {
  const host = reg.neueHostId(() => "11111111-1111-4111-8111-111111111111");
  const redirect = reg.redirectUri(1455);
  const paar = reg.pkce(Buffer.from("0123456789abcdef0123456789abcdef"));
  const state = "state-1";
  const nonce = "nonce-1";
  const start = reg.authorizeUrl({
    hostId: host.hostId,
    redirectUri: redirect.uri,
    state,
    nonce,
    challenge: paar.challenge
  });
  const url = new URL(start.url);
  assert.equal(start.oeffnen, false);
  assert.equal(url.origin + url.pathname, reg.AUTHORIZE);
  assert.equal(url.searchParams.get("client_id"), reg.EINSTIEG);
  assert.equal(url.searchParams.get("agent_name_hint"), "DesoWorks Academy");
  assert.equal(url.searchParams.get("ext_agent_host_id"), host.hostId);
  assert.equal(url.searchParams.get("redirect_uri"), "http://127.0.0.1:1455/auth/callback");
  assert.equal(url.searchParams.get("code_challenge_method"), "S256");
  assert.equal(url.searchParams.get("resource"), reg.RESOURCE);
  assert.equal(url.searchParams.get("scope").includes(reg.PLAN), true);
  assert.equal(reg.redirectUri(1455).uri.includes("localhost"), false);

  const rueck = reg.callbackPruefen({
    code: "auth-code",
    state,
    client_id: "oaiapp_sim"
  }, { neu: true, state });
  assert.equal(rueck.clientId, "oaiapp_sim");
  assert.notEqual(rueck.clientId, reg.EINSTIEG);

  let aufgerufen = null;
  const keys = schluessel();
  const idToken = jwt({
    iss: reg.ISSUER,
    aud: "oaiapp_sim",
    nonce,
    sub: "sub-sim",
    exp: 4_000_000_000
  }, keys.privateKey);
  const tausch = await reg.tauschen({
    clientId: rueck.clientId,
    code: rueck.code,
    verifier: paar.verifier,
    redirectUri: redirect.uri,
    erwarteterRedirect: redirect.uri
  }, async (anfrage) => {
    aufgerufen = anfrage;
    return {
      status: 200,
      body: {
        access_token: "access-sim",
        refresh_token: "refresh-sim",
        id_token: idToken,
        token_type: "Bearer",
        expires_in: 3600,
        scope: reg.SCOPES.join(" ")
      }
    };
  });
  assert.equal(aufgerufen.url, reg.TOKEN);
  assert.equal(aufgerufen.body.includes("client_secret"), false);
  assert.equal(aufgerufen.body.includes("client_id=oaiapp_sim"), true);
  const geprueft = reg.idTokenPruefen(tausch.token.id_token, {
    clientId: "oaiapp_sim",
    nonce,
    jetzt: 1_700_000_000_000
  }, keys.publicKey);
  assert.equal(geprueft.ok, true);
  const satz = reg.datensatz(tausch.token, {
    email: "sim@example.com",
    subject: geprueft.claims.sub,
    clientId: rueck.clientId,
    hostId: host.hostId
  });
  assert.equal(satz.plan, true);
  assert.equal(satz.sichtbar.client_id, "oaiapp_sim");
  assert.equal(JSON.stringify(satz.sichtbar).includes("access-sim"), false);
});

test("Abweichender State, localhost und der Einstieg als gespeicherte ID werden abgelehnt", async () => {
  assert.equal(reg.callbackPruefen({ state: "anders", code: "x", client_id: "oaiapp_sim" }, {
    neu: true,
    state: "erwartet"
  }).code, "state-ungueltig");
  assert.equal(reg.callbackPruefen({ state: "s", code: "x" }, { neu: true, state: "s" }).code, "registrierung-unvollstaendig");
  assert.equal(reg.authorizeUrl({
    hostId: "urn:uuid:11111111-1111-4111-8111-111111111111",
    redirectUri: "http://localhost:1455/auth/callback",
    state: "s",
    nonce: "n",
    challenge: "c"
  }).code, "redirect-ungueltig");
  assert.equal(await reg.tauschen({ clientId: reg.EINSTIEG }, async () => ({ status: 200, body: {} })).then((r) => r.code), "einstieg-nicht-tauschen");
  assert.equal(reg.authorizeUrl({
    hostId: "urn:uuid:11111111-1111-4111-8111-111111111111",
    redirectUri: "http://127.0.0.1:1455/auth/callback",
    state: "s",
    nonce: "n",
    challenge: "c",
    issuedClientId: reg.EINSTIEG
  }).code, "einstieg-nicht-speichern");
});

test("Eine Wiederanmeldung verwendet die ausgegebene ID und lässt den Namenshinweis weg", () => {
  const start = reg.authorizeUrl({
    hostId: "urn:uuid:11111111-1111-4111-8111-111111111111",
    redirectUri: "http://127.0.0.1:54321/auth/callback",
    state: "s2",
    nonce: "n2",
    challenge: "challenge",
    issuedClientId: "oaiapp_sim",
    loginHint: "sim@example.com"
  });
  const url = new URL(start.url);
  assert.equal(url.searchParams.get("client_id"), "oaiapp_sim");
  assert.equal(url.searchParams.has("agent_name_hint"), false);
  assert.equal(url.searchParams.get("login_hint"), "sim@example.com");
});

test("Ohne Plan-Scope bleibt die Identität, die Plan-Nutzung ist aus", () => {
  const satz = reg.datensatz({
    scope: "openid profile email",
    token_type: "Bearer",
    expires_in: 3600
  }, {
    subject: "sub-sim",
    clientId: "oaiapp_sim",
    hostId: "urn:uuid:11111111-1111-4111-8111-111111111111"
  });
  assert.equal(satz.ok, true);
  assert.equal(satz.plan, false);
});
