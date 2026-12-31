"use strict";

/* Lokale Zugangsdaten. Token verlassen dieses Modul nur entschlüsselt für den direkten Aufruf.
   Abmeldung behält die Zuordnung. Entfernen löscht den Datensatz. */

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { fassung, angenommen, DATENFLUSS_ID } = require("./datenschutz");
const { bekannt, waehlen, liste: katalogListe } = require("./modelle");

const GEHEIM = ["access_token", "refresh_token", "id_token"];

function dateiName(clientId, subject) {
  return crypto.createHash("sha256").update(String(clientId) + "\n" + String(subject)).digest("hex") + ".json";
}

function powershell(script, eingabe) {
  return new Promise((resolve, reject) => {
    const kind = spawn("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], {
      windowsHide: true,
      stdio: ["pipe", "pipe", "pipe"]
    });
    let aus = "";
    let fehler = "";
    kind.stdout.on("data", (stueck) => { aus += stueck; });
    kind.stderr.on("data", (stueck) => { fehler += stueck; });
    kind.on("error", reject);
    kind.on("close", (code) => {
      if (code !== 0) reject(new Error("schutz-fehlgeschlagen"));
      else resolve(aus.trim());
    });
    kind.stdin.end(eingabe || "");
    if (fehler) fehler = "";
  });
}

const SCHUETZEN = [
  "$ErrorActionPreference = 'Stop'",
  "Add-Type -AssemblyName System.Security",
  "$raw = [Console]::In.ReadToEnd()",
  "$bytes = [Text.Encoding]::UTF8.GetBytes($raw)",
  "$prot = [Security.Cryptography.ProtectedData]::Protect($bytes, $null, 'CurrentUser')",
  "[Convert]::ToBase64String($prot)"
].join("; ");

const ENTSPERREN = [
  "$ErrorActionPreference = 'Stop'",
  "Add-Type -AssemblyName System.Security",
  "$raw = [Console]::In.ReadToEnd()",
  "$bytes = [Convert]::FromBase64String($raw)",
  "$klar = [Security.Cryptography.ProtectedData]::Unprotect($bytes, $null, 'CurrentUser')",
  "[Text.Encoding]::UTF8.GetString($klar)"
].join("; ");

function dpapi() {
  return {
    schuetzen: (text) => powershell(SCHUETZEN, text),
    entsperren: (text) => powershell(ENTSPERREN, text)
  };
}

function rechteSetzen(datei) {
  return new Promise((resolve) => {
    const konto = (process.env.USERDOMAIN ? process.env.USERDOMAIN + "\\" : "") + process.env.USERNAME;
    const kind = spawn("icacls", [datei, "/inheritance:r", "/grant:r", konto + ":(R,W)"], { windowsHide: true });
    kind.on("error", () => resolve(false));
    kind.on("close", (code) => resolve(code === 0));
  });
}

async function atomar(datei, inhalt, rechte) {
  const temp = datei + "." + crypto.randomUUID() + ".tmp";
  fs.mkdirSync(path.dirname(datei), { recursive: true });
  fs.writeFileSync(temp, "", { flag: "wx", mode: 0o600 });
  try {
    if (rechte && !await rechteSetzen(temp)) return false;
    fs.writeFileSync(temp, inhalt, "utf8");
    fs.renameSync(temp, datei);
    return true;
  } finally {
    if (fs.existsSync(temp)) fs.rmSync(temp, { force: true });
  }
}

function messung(eintrag) {
  const modell = bekannt(eintrag?.angefordert);
  if (!modell || (modell.reasoning.length ? !modell.reasoning.includes(eintrag.effort) : eintrag.effort)) return null;
  const sauber = {
    am: typeof eintrag.am === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(eintrag.am) ? eintrag.am : new Date().toISOString(),
    angefordert: modell.id, tatsaechlich: bekannt(eintrag.tatsaechlich)?.id || "",
    abweichung: eintrag.abweichung === true, effort: eintrag.effort || ""
  };
  for (const feld of ["input_tokens", "output_tokens", "total_tokens", "reasoning_tokens"]) {
    if (Number.isSafeInteger(eintrag[feld]) && eintrag[feld] >= 0) sauber[feld] = eintrag[feld];
  }
  return sauber;
}

function ohneGeheimnis(satz) {
  if (!satz) return null;
  return {
    email: satz.email || "",
    issuer: satz.issuer,
    subject: satz.subject,
    client_id: satz.client_id,
    ext_agent_host_id: satz.ext_agent_host_id,
    scopes: satz.scopes || [],
    plan: satz.plan === true,
    angemeldet: Boolean(satz.access_token),
    expires_at: satz.expires_at || "",
    saved_at: satz.saved_at || ""
  };
}

function erstelleSpeicher(opts) {
  const optionen = opts || {};
  const wurzel = optionen.wurzel;
  const schirm = optionen.schirm || dpapi();
  const rechte = optionen.rechte === true;
  const konten = path.join(wurzel, "konten");
  const hinweisDatei = path.join(wurzel, "datenschutz.json");
  const hostDatei = path.join(wurzel, "host-id.txt");
  const modellDatei = path.join(wurzel, "modell.json");
  const nutzungDatei = path.join(wurzel, "nutzung.json");

  // Bestandsdateien ohne Inhaltszugriff härten, bevor die IPC sie verwendet.
  const bereit = rechte ? Promise.all([modellDatei, nutzungDatei].map(datei =>
    !fs.existsSync(datei) || rechteSetzen(datei))).then(werte => werte.every(Boolean)) : Promise.resolve(true);
  const katalog = katalogListe().map(e => e.id);

  function hinweisLesen() {
    try {
      return JSON.parse(fs.readFileSync(hinweisDatei, "utf8"));
    } catch {
      return null;
    }
  }

  function satzPfad(clientId, subject) {
    return path.join(konten, dateiName(clientId, subject));
  }

  async function satzLesen(datei) {
    const roh = fs.readFileSync(datei, "utf8");
    const klar = await schirm.entsperren(roh);
    const satz = JSON.parse(klar);
    if (!satz || !satz.client_id || !satz.subject) return null;
    return satz;
  }

  async function liste() {
    if (!fs.existsSync(konten)) return [];
    const dateien = fs.readdirSync(konten).filter((name) => name.endsWith(".json"));
    const ergebnis = [];
    for (const name of dateien) {
      const satz = await satzLesen(path.join(konten, name));
      if (satz) ergebnis.push(satz);
    }
    return ergebnis;
  }

  return {
    wurzel,
    bereit,
    hinweisGueltig() {
      return angenommen(hinweisLesen());
    },
    hinweisAnnehmen(version, am) {
      if (version === "") {
        fs.rmSync(hinweisDatei, { force: true });
        return { ok: true, widerrufen: true };
      }
      if (version !== fassung()) return { ok: false, code: "hinweis-veraltet" };
      fs.mkdirSync(wurzel, { recursive: true });
      fs.writeFileSync(hinweisDatei, JSON.stringify({ version, datenfluss: DATENFLUSS_ID, am: am || new Date().toISOString() }));
      return { ok: true, version };
    },
    hostId() {
      try {
        const wert = fs.readFileSync(hostDatei, "utf8").trim();
        if (wert.startsWith("urn:uuid:")) return wert;
      } catch { /* noch keine Kennung */ }
      return "";
    },
    hostIdSetzen(wert) {
      if (!String(wert || "").startsWith("urn:uuid:")) return { ok: false, code: "host-ungueltig" };
      fs.mkdirSync(wurzel, { recursive: true });
      fs.writeFileSync(hostDatei, wert + "\n", { encoding: "utf8" });
      return { ok: true };
    },
    async sichern(satz) {
      if (!satz || satz.client_id === "dynamic_agent_client" || !satz.subject) {
        return { ok: false, code: "satz-ungueltig" };
      }
      for (const feld of GEHEIM) {
        if (satz[feld] != null && typeof satz[feld] !== "string") return { ok: false, code: "satz-ungueltig" };
      }
      const paket = await schirm.schuetzen(JSON.stringify(satz));
      if (typeof paket !== "string" || paket.length < 8) return { ok: false, code: "schutz-fehlgeschlagen" };
      const ok = await atomar(satzPfad(satz.client_id, satz.subject), paket, rechte);
      if (!ok) return { ok: false, code: "rechte-fehlgeschlagen" };
      return { ok: true, sichtbar: ohneGeheimnis(satz) };
    },
    async lesen(clientId, subject) {
      const datei = satzPfad(clientId, subject);
      if (!fs.existsSync(datei)) return null;
      const satz = await satzLesen(datei);
      return satz?.client_id === clientId && satz.subject === subject ? satz : null;
    },
    async konten() {
      return (await liste()).map(ohneGeheimnis);
    },
    async tokenFuer(clientId, subject) {
      return this.lesen(clientId, subject);
    },
    async abmelden(clientId, subject) {
      const satz = await this.lesen(clientId, subject);
      if (!satz) return { ok: false, code: "kein-konto" };
      const geleert = Object.assign({}, satz, {
        access_token: "",
        refresh_token: "",
        id_token: ""
      });
      const gesichert = await this.sichern(geleert);
      return gesichert.ok ? { ok: true, zugeordnet: true, token: false } : gesichert;
    },
    async entfernen(clientId, subject) {
      const datei = satzPfad(clientId, subject);
      if (fs.existsSync(datei)) fs.rmSync(datei, { force: true });
      return { ok: true, entfernt: !fs.existsSync(datei) };
    },
    einstellungLesen() {
      try {
        const roh = JSON.parse(fs.readFileSync(modellDatei, "utf8"));
        const wahl = waehlen(roh, katalog);
        if (!wahl.ok) return { model: "ungueltig", effort: "" };
        return { model: wahl.model, effort: wahl.effort };
      } catch {
        return { model: "", effort: "" };
      }
    },
    async einstellungSetzen(wahl) {
      const pruefung = waehlen(wahl || {}, katalog);
      if (!pruefung.ok) return pruefung;
      const daten = JSON.stringify({ model: pruefung.model, effort: pruefung.effort });
      if (!await atomar(modellDatei, daten, rechte)) return { ok: false, code: "rechte-fehlgeschlagen" };
      return { ok: true, model: pruefung.model, effort: pruefung.effort };
    },
    async nutzungMerken(eintrag) {
      const werte = eintrag?.nutzung?.plan === false ? eintrag.nutzung : {};
      const sauber = messung({ ...werte, angefordert: eintrag?.angefordert, tatsaechlich: eintrag?.tatsaechlich,
        effort: eintrag?.effort, abweichung: eintrag?.abweichung, am: new Date().toISOString() });
      if (!sauber) return { ok: false, code: "messung-ungueltig" };
      const bisher = this.nutzungLesen();
      bisher.push(sauber);
      if (!await atomar(nutzungDatei, JSON.stringify(bisher.slice(-50)), rechte)) return { ok: false, code: "rechte-fehlgeschlagen" };
      return { ok: true, lokal: true, plan: false };
    },
    nutzungLesen() {
      try {
        const roh = JSON.parse(fs.readFileSync(nutzungDatei, "utf8"));
        return Array.isArray(roh) ? roh.slice(-50).map(messung).filter(Boolean) : [];
      } catch {
        return [];
      }
    }
  };
}

module.exports = { erstelleSpeicher, ohneGeheimnis, dpapi };
