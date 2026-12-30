"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { compare } = require("../updates/semver");
const { ModuleError } = require("./errors");
const { resolveBundledPackage } = require("./catalog");
const { openRegistry } = require("./registry");
const { verifyPackage } = require("./signature");
const { validateManifest, satisfies, assertRelativeFile, assertPayloadPath, PAYLOAD_LIMITS, THEME_CONTRACT_SUPPORTED } = require("./spec");

const EXPORT_FORMAT = "desoworks.academy.module-data";
const EXPORT_FORMAT_VERSION = 1;
// Reservierte Kennung der früheren IT-Plattform. Sie ist kein installiertes Modul
// und kann nicht als Paket eingeschleust werden.
const RESERVED_PLATFORM_ID = "dev.desoworks.it-ausbildung";

function fail(code, message, details) {
  throw new ModuleError(code, message, details);
}

function hasPermission(manifest, name) {
  return !!(manifest && Array.isArray(manifest.permissions) && manifest.permissions.includes(name));
}

function isVerifiedUpdateRoot(root) {
  return path.resolve(String(root || "")).replace(/[\\/]+$/, "").endsWith(path.join("updates", "modules", "verified"));
}

function isInsideRoot(root, candidate) {
  if (!root || !fs.existsSync(root)) return false;
  const realRoot = fs.realpathSync(root);
  const relative = path.relative(realRoot, candidate);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === "object") {
    return Object.keys(value).sort().reduce((acc, key) => {
      acc[key] = stable(value[key]);
      return acc;
    }, {});
  }
  return value;
}

function checksumOf(body) {
  return crypto.createHash("sha256").update(JSON.stringify(stable(body))).digest("hex");
}

// Prefix, an dem list() eine fehlgeschlagene Aktualisierung unter den Hinweisen erkennt.
const UPDATE_FAILED_PREFIX = "Aktualisierung fehlgeschlagen: ";

// Vergleichsform des Manifests ohne die beim Installieren abgeleiteten Felder.
function manifestIdentity(manifest) {
  const copy = Object.assign({}, manifest);
  delete copy.fileHashes;
  delete copy.payloadHashes;
  delete copy.payloadBytes;
  return checksumOf(copy);
}

// Gleiche Schlüssel mit gleichen Prüfsummen. Fehlt eine Seite, gilt das als verschieden.
function sameHashes(a, b) {
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  const left = Object.keys(a).sort();
  const right = Object.keys(b).sort();
  if (left.length !== right.length) return false;
  return left.every((key, index) => key === right[index] && a[key] === b[key]);
}

function hashFile(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function readPackage(sourceDir) {
  const root = fs.realpathSync(path.resolve(sourceDir));
  const manifestPath = path.join(root, "academy-module.json");
  if (!fs.existsSync(manifestPath) || !fs.lstatSync(manifestPath).isFile()) {
    fail("invalid-package", "Das Paket enthält kein academy-module.json.");
  }
  if (fs.statSync(manifestPath).size > 65536) fail("too-large", "Das Manifest ist zu groß.");
  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  } catch (error) {
    fail("invalid-manifest", "Das Modulmanifest ist kein gültiges JSON.");
  }
  validateManifest(manifest);
  const files = {};
  let size = 0;
  for (const relative of manifest.files) {
    assertRelativeFile(relative);
    const full = path.resolve(root, relative);
    const inside = path.relative(root, full);
    if (inside.startsWith("..") || path.isAbsolute(inside)) fail("bad-file", "Ein Modulpfad verlässt das Paket.", { file: relative });
    let stat;
    try {
      stat = fs.lstatSync(full);
    } catch (error) {
      fail("invalid-package", "Eine deklarierte Datei fehlt.", { file: relative });
    }
    if (stat.isSymbolicLink() || !stat.isFile()) fail("bad-file", "Symlinks und Verzeichnisse werden nicht installiert.", { file: relative });
    const realFile = fs.realpathSync(full);
    const insideReal = path.relative(root, realFile);
    if (insideReal.startsWith("..") || path.isAbsolute(insideReal)) {
      fail("bad-file", "Eine Datei verlässt das Paket über einen Link.", { file: relative });
    }
    if (stat.size > 524288) fail("too-large", "Eine Moduldatei ist zu groß.", { file: relative });
    size += stat.size;
    files[relative] = { full, sha256: hashFile(full), size: stat.size };
  }
  if (size > 2097152 || manifest.sizeBytes !== size) {
    fail("integrity", "Die Installationsgröße stimmt nicht oder das Paket ist zu groß. Es wurde nicht installiert.", { declared: manifest.sizeBytes, measured: size });
  }
  const payload = readPayload(root, manifest);
  return { root, manifest, files, size, payload };
}

function readPayload(root, manifest) {
  if (!manifest.runtime) return { files: {}, size: 0 };
  const indexPath = path.resolve(root, manifest.runtime.index);
  const indexStat = fs.statSync(indexPath);
  if (indexStat.size > PAYLOAD_LIMITS.maxIndexBytes) fail("too-large", "Der Nutzlastindex ist zu groß.");
  let index;
  try {
    index = JSON.parse(fs.readFileSync(indexPath, "utf8"));
  } catch (error) {
    fail("invalid-package", "Der Nutzlastindex ist kein gültiges JSON.");
  }
  if (!index || index.format !== "desoworks.academy.payload-index" || Number(index.formatVersion) !== 1 || !Array.isArray(index.files)) {
    fail("invalid-package", "Der Nutzlastindex hat das falsche Format.");
  }
  if (index.files.length > PAYLOAD_LIMITS.maxFiles) fail("too-large", "Die Lernumgebung enthält zu viele Dateien.");
  const files = {};
  let size = 0;
  for (const entry of index.files) {
    if (!entry || typeof entry.path !== "string" || typeof entry.sha256 !== "string" || !Number.isInteger(entry.size)) {
      fail("invalid-package", "Ein Nutzlasteintrag ist unvollständig.");
    }
    const relative = assertPayloadPath(entry.path);
    if (files[relative]) fail("invalid-package", "Der Nutzlastindex enthält Doppelungen.", { file: relative });
    if (!/^[a-f0-9]{64}$/.test(entry.sha256)) fail("invalid-package", "Eine Nutzlastprüfsumme ist ungültig.", { file: relative });
    const full = path.resolve(root, relative);
    const inside = path.relative(root, full);
    if (inside.startsWith("..") || path.isAbsolute(inside)) fail("bad-file", "Ein Nutzlastpfad verlässt das Paket.", { file: relative });
    let stat;
    try {
      stat = fs.lstatSync(full);
    } catch (error) {
      fail("invalid-package", "Eine Nutzlastdatei fehlt.", { file: relative });
    }
    if (stat.isSymbolicLink() || !stat.isFile()) fail("bad-file", "Symlinks und Verzeichnisse werden nicht installiert.", { file: relative });
    const realFile = fs.realpathSync(full);
    const insideReal = path.relative(root, realFile);
    if (insideReal.startsWith("..") || path.isAbsolute(insideReal)) {
      fail("bad-file", "Eine Nutzlastdatei verlässt das Paket über einen Link.", { file: relative });
    }
    if (stat.size !== entry.size || stat.size > PAYLOAD_LIMITS.maxFileBytes) {
      fail("integrity", "Eine Nutzlastdatei hat die falsche Größe.", { file: relative });
    }
    const sha256 = hashFile(full);
    if (sha256 !== entry.sha256) fail("integrity", "Eine Nutzlastdatei stimmt nicht mit dem Index überein.", { file: relative });
    size += stat.size;
    files[relative] = { full, sha256, size: stat.size };
  }
  if (size > PAYLOAD_LIMITS.maxBytes) fail("too-large", "Die Lernumgebung ist zu groß. Sie wurde nicht installiert.", { measured: size });
  const entryFile = "web/" + String(manifest.runtime.entry).replace(/^\/+/, "");
  if (!files[entryFile]) fail("invalid-package", "Der Einstieg der Lernumgebung fehlt im Index.", { file: entryFile });
  return { files, size };
}

function stripAnswers(value) {
  if (Array.isArray(value)) return value.map(stripAnswers);
  if (!value || typeof value !== "object") return value;
  const next = {};
  for (const key of Object.keys(value)) {
    if (key === "answer" || key === "answers" || key.startsWith("$")) continue;
    next[key] = stripAnswers(value[key]);
  }
  return next;
}

function asText(value, max) {
  const text = String(value == null ? "" : value).replace(/<[^>]*>/g, "").slice(0, max);
  return text;
}

function sanitizeCourse(raw) {
  if (!raw || typeof raw !== "object") fail("bad-content", "Der Lerninhalt ist kein Objekt.");
  return stripAnswers({
    offer: { id: asText(raw.offer && raw.offer.id, 80), kind: asText(raw.offer && raw.offer.kind, 40), title: asText(raw.offer && raw.offer.title, 160) },
    path: { id: asText(raw.path && raw.path.id, 80), title: asText(raw.path && raw.path.title, 160) },
    area: { id: asText(raw.area && raw.area.id, 80), title: asText(raw.area && raw.area.title, 160) },
    responsibility: asText(raw.responsibility, 400),
    tutorPolicy: {
      revealSolutions: false,
      hintBeforeSolution: true,
      level: asText(raw.tutorPolicy && raw.tutorPolicy.level, 40) || "ausbildung"
    },
    sections: Array.isArray(raw.sections) ? raw.sections.slice(0, 40).map((section) => ({
      id: asText(section.id, 80),
      title: asText(section.title, 160),
      lessons: Array.isArray(section.lessons) ? section.lessons.slice(0, 40).map((lesson) => ({
        id: asText(lesson.id, 80),
        title: asText(lesson.title, 160),
        ...(["inhaltlich", "im-aufbau", "in-vorbereitung", "offen", "verfuegbar", "geplant"].includes(lesson.coverage) ? {
          coverage: lesson.coverage,
          assessmentStatus: lesson.assessmentStatus === "vorhanden" ? "vorhanden" : "offen"
        } : {}),
        objectives: Array.isArray(lesson.objectives) ? lesson.objectives.slice(0, 12).map((item) => asText(item, 240)) : [],
        prerequisites: Array.isArray(lesson.prerequisites) ? lesson.prerequisites.slice(0, 12).map((item) => asText(item, 240)) : [],
        blocks: Array.isArray(lesson.blocks) ? lesson.blocks.slice(0, 40).map((block) => ({
          type: asText(block.type, 20),
          id: asText(block.id, 80),
          text: asText(block.text, 4000),
          ...(typeof block.page === "string" && block.page.length <= 180 && /^(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.html$/.test(block.page) ? {
            page: block.page, available: block.available === true,
            objective: asText(block.objective, 160)
          } : {}),
          prompt: asText(block.prompt, 800),
          hint: asText(block.hint, 400)
        })) : []
      })) : []
    })) : [],
    assessment: raw.assessment ? {
      id: asText(raw.assessment.id, 80),
      title: asText(raw.assessment.title, 160),
      criteria: Array.isArray(raw.assessment.criteria) ? raw.assessment.criteria.slice(0, 12).map((item) => asText(item, 240)) : [],
      questions: Array.isArray(raw.assessment.questions) ? raw.assessment.questions.slice(0, 40).map((question) => ({
        id: asText(question.id, 80),
        prompt: asText(question.prompt, 800),
        choices: Array.isArray(question.choices) ? question.choices.slice(0, 8).map((item) => asText(item, 240)) : []
      })) : []
    } : null,
    sources: Array.isArray(raw.sources) ? raw.sources.slice(0, 20).map((source) => ({
      title: asText(source.title, 200),
      note: asText(source.note, 400)
    })) : []
  });
}

function createModuleManager(options) {
  const dataDir = path.resolve(options.dataDir);
  const coreVersion = options.coreVersion;
  const trustedKeys = options.trustedKeys || { official: [], reviewed: [] };
  const registry = openRegistry({ dataDir, now: options.now });
  const packageRoot = path.join(dataDir, "module-packages");
  const hostedWebRoots = options.hostedWebRoots || [];
  fs.mkdirSync(packageRoot, { recursive: true });

  function notice(moduleId, level, message) {
    if (!registry.available) return;
    registry.db.prepare("INSERT INTO module_notice (module_id, level, message, created_at) VALUES (?, ?, ?, ?)").run(
      moduleId || null,
      level,
      message,
      (options.now || (() => new Date()))().toISOString()
    );
  }

  function requireRegistry() {
    if (!registry.available) {
      fail(registry.code || "registry-unavailable", registry.message || "Die Modulverwaltung ist nicht verfügbar. Der Core bleibt nutzbar.");
    }
  }

  function row(id) {
    requireRegistry();
    return registry.db.prepare("SELECT * FROM module_install WHERE id = ?").get(id) || null;
  }

  function compatibilityOf(manifest) {
    const hosted = !!(manifest.runtime && manifest.runtime.kind === "hosted-web");
    const themeContract = hosted && Number.isInteger(manifest.runtime.themeContract) ? manifest.runtime.themeContract : null;
    if (!satisfies(coreVersion, manifest.core)) {
      return { compatible: false, compatibilityReason: "Das Modul passt nicht zur Core-Version " + coreVersion + " (benötigt " + manifest.core + ").", themeContract };
    }
    if (hosted && themeContract == null) {
      return { compatible: false, compatibilityReason: "Das Modul deklariert keinen Theme-Vertrag und übernimmt den Darstellungsmodus der Academy nicht.", themeContract };
    }
    if (hosted && themeContract !== THEME_CONTRACT_SUPPORTED) {
      return { compatible: false, compatibilityReason: "Theme-Vertrag " + themeContract + " wird von diesem Core nicht unterstützt.", themeContract };
    }
    return { compatible: true, compatibilityReason: null, themeContract };
  }

  function publicRow(entry) {
    const manifest = JSON.parse(entry.manifest_json);
    const compat = compatibilityOf(manifest);
    return {
      id: entry.id,
      name: manifest.name,
      description: manifest.description,
      version: entry.version,
      trust: entry.trust,
      state: entry.state,
      publisher: manifest.publisher.name,
      permissions: manifest.permissions,
      sizeBytes: entry.size_bytes + (manifest.payloadBytes || 0),
      payloadBytes: manifest.payloadBytes || 0,
      runtime: manifest.runtime ? manifest.runtime.kind : null,
      subject: manifest.subject,
      audience: manifest.audience,
      license: manifest.license,
      language: manifest.language,
      core: manifest.core,
      compatible: compat.compatible,
      compatibilityReason: compat.compatibilityReason,
      themeContract: compat.themeContract,
      availableVersion: null,
      updateAvailable: null,
      canUpdate: false,
      lastUpdateError: null,
      uninstallable: entry.state !== "bundled",
      faultReason: entry.fault_reason || null,
      signature: manifest.signature ? "present" : "absent"
    };
  }

  // Letzte Aktualisierungsmeldung dieses Moduls. Der Installationszustand bleibt davon unberührt.
  // Nur Meldungen mit dem festen Präfix zählen: eine normale Warnung wie "ohne Signatur installiert"
  // ist kein Update-Fehler. Eine spätere erfolgreiche Installation überschreibt die Meldung.
  function latestUpdateError(id) {
    if (!registry.available) return null;
    const last = registry.db.prepare("SELECT level, message FROM module_notice WHERE module_id = ? ORDER BY id DESC LIMIT 1").get(id);
    if (!last || last.level !== "warn" || !String(last.message).startsWith(UPDATE_FAILED_PREFIX)) return null;
    return String(last.message).slice(UPDATE_FAILED_PREFIX.length);
  }

  // Liefert die Version des lokal mitgelieferten Katalogpakets, wenn sie neuer und kompatibel ist.
  // Liest nur das Manifest, installiert nichts und nutzt ausschließlich den vorhandenen Katalogweg.
  function availableUpdate(item) {
    const stored = row(item.id);
    if (!stored || stored.state === "uninstalled") return null;
    let resolved;
    try {
      resolved = resolveBundledPackage(options.catalogFile, item.id);
    } catch (error) {
      return null;
    }
    let manifest;
    try {
      const file = path.join(resolved.dir, "academy-module.json");
      if (fs.statSync(file).size > 65536) return null;
      manifest = JSON.parse(fs.readFileSync(file, "utf8"));
      validateManifest(manifest);
    } catch (error) {
      return null;
    }
    const previous = JSON.parse(stored.manifest_json);
    if (manifest.id !== item.id) return null;
    if (!previous.publisher || previous.publisher.id !== manifest.publisher.id || previous.trust !== manifest.trust) return null;
    if (compare(manifest.version, stored.version) <= 0) return null;
    if (!compatibilityOf(manifest).compatible) return null;
    return manifest.version;
  }

  // Ergänzt eine öffentliche Zeile um Update-Angaben. Ohne catalogFile bleiben availableVersion
  // und updateAvailable null (nicht geprüft). Mit catalogFile gilt true oder false.
  function annotate(item) {
    item.lastUpdateError = latestUpdateError(item.id);
    if (!options.catalogFile) return item;
    const version = availableUpdate(item);
    item.availableVersion = version;
    item.updateAvailable = version !== null;
    item.canUpdate = version !== null;
    return item;
  }

  // Hält einen fehlgeschlagenen Installationsversuch als Hinweis fest. Es werden weder
  // Installationszeile noch Lernstand oder Dateien angefasst.
  function recordUpdateFailure(sourceDir, error) {
    if (!registry.available) return;
    try {
      const manifest = JSON.parse(fs.readFileSync(path.join(path.resolve(sourceDir), "academy-module.json"), "utf8"));
      const found = manifest && typeof manifest.id === "string" ? row(manifest.id) : null;
      if (!found || found.state === "uninstalled") return;
      const reason = error instanceof ModuleError && error.message ? error.message : "Unerwarteter Fehler beim Installieren.";
      notice(manifest.id, "warn", UPDATE_FAILED_PREFIX + reason);
    } catch (ignored) {
      // Ohne lesbares Manifest gibt es keine Modulzuordnung. Der ursprüngliche Fehler bleibt maßgeblich.
    }
  }

  function verifyTrust(manifest, files) {
    const hashes = {};
    for (const [relative, file] of Object.entries(files)) hashes[relative] = file.sha256;
    if (manifest.trust === "official" || manifest.trust === "reviewed") {
      const keys = manifest.trust === "official" ? trustedKeys.official : trustedKeys.reviewed;
      const key = manifest.signature && manifest.signature.publicKey;
      if (!key || !keys.includes(key) || !verifyPackage(manifest, hashes, key)) {
        fail("signature-rejected", "Die Signatur ist ungültig oder der Schlüssel ist nicht hinterlegt. Das Paket wurde nicht installiert.");
      }
    } else if (manifest.signature && !verifyPackage(manifest, hashes, manifest.signature.publicKey)) {
      fail("signature-rejected", "Die angegebene Signatur stimmt nicht. Das Paket wurde nicht installiert.");
    }
    return hashes;
  }

  function dependencyState(manifest) {
    for (const dependency of manifest.dependencies) {
      const found = row(dependency.id);
      if (!found || found.state !== "active" || !satisfies(found.version, dependency.version)) {
        fail("dependency-missing", "Eine Abhängigkeit fehlt oder ist nicht aktiv.", { id: dependency.id });
      }
    }
  }

  function markFault(id, reason) {
    if (!registry.available) return;
    const current = registry.db.prepare("SELECT id FROM module_install WHERE id = ?").get(id);
    if (!current) return;
    registry.db.prepare("UPDATE module_install SET state = 'faulted', fault_reason = ? WHERE id = ?").run(reason, id);
    notice(id, "fault", reason);
  }

  function readCourse(entry) {
    const manifest = JSON.parse(entry.manifest_json);
    const courseFile = path.resolve(entry.install_path, manifest.entry);
    const relative = path.relative(entry.install_path, courseFile);
    if (relative.startsWith("..") || path.isAbsolute(relative) || !fs.existsSync(courseFile)) {
      markFault(entry.id, "Der Lerninhalt fehlt. Das Modul wurde deaktiviert, andere Module bleiben unberührt.");
      fail("module-faulted", "Der Lerninhalt fehlt. Das Modul wurde deaktiviert, andere Module bleiben unberührt.");
    }
    for (const relativeFile of manifest.files) {
      const full = path.resolve(entry.install_path, relativeFile);
      if (!fs.existsSync(full) || hashFile(full) !== expectedHash(entry, relativeFile)) {
        markFault(entry.id, "Die Integrität des Moduls stimmt nicht. Es wurde nicht gelöscht und nicht ausgeführt.");
        fail("module-faulted", "Die Integrität des Moduls stimmt nicht. Es wurde nicht gelöscht und nicht ausgeführt.");
      }
    }
    if (manifest.runtime) {
      const payloadHashes = manifest.payloadHashes || {};
      const names = Object.keys(payloadHashes);
      if (!names.length) {
        markFault(entry.id, "Die Lernumgebung fehlt. Das Modul wurde deaktiviert, andere Module bleiben unberührt.");
        fail("module-faulted", "Die Lernumgebung fehlt. Das Modul wurde deaktiviert, andere Module bleiben unberührt.");
      }
      for (const relativeFile of names) {
        const hosted = path.resolve(entry.install_path, relativeFile);
        const hostedInside = path.relative(entry.install_path, hosted);
        if (hostedInside.startsWith("..") || path.isAbsolute(hostedInside) || !fs.existsSync(hosted) || hashFile(hosted) !== payloadHashes[relativeFile]) {
          markFault(entry.id, "Die Integrität der Lernumgebung stimmt nicht. Sie wurde nicht gelöscht und nicht ausgeführt.");
          fail("module-faulted", "Die Integrität der Lernumgebung stimmt nicht. Sie wurde nicht gelöscht und nicht ausgeführt.");
        }
      }
    }
    try {
      return { manifest, course: JSON.parse(fs.readFileSync(courseFile, "utf8")) };
    } catch (error) {
      markFault(entry.id, "Der Lerninhalt ist beschädigt. Das Modul wurde deaktiviert.");
      fail("module-faulted", "Der Lerninhalt ist beschädigt. Das Modul wurde deaktiviert.");
    }
  }

  function expectedHash(entry, relativeFile) {
    const manifest = JSON.parse(entry.manifest_json);
    return manifest.fileHashes ? manifest.fileHashes[relativeFile] : null;
  }

  const api = {
    available: registry.available,
    code: registry.code || null,
    message: registry.message || null,
    path: registry.path,
    packageRoot,
    coreVersion,
    close() {
      registry.close();
    },
    // Not exposed through IPC. Pin permissions and installation for the life of the port.
    // Returns null for installed versions older than 0.1.2: those keep their previous path
    // (no D-1 channel, nothing is armed, nothing is deleted). Opening them must not fail here.
    classroomTarget() {
      const { MODULE_ID, createTarget } = require("../classroom/d1-target");
      const entry = row(MODULE_ID);
      if (entry && compare(entry.version, "0.1.2") < 0) return null;
      const manifest = JSON.parse(entry?.manifest_json || "null");
      if (entry?.state !== "active" || manifest?.id !== MODULE_ID || manifest.publisher?.id !== "publisher.desoworks" ||
          !hasPermission(manifest, "content.read") || !hasPermission(manifest, "progress.write") ||
          manifest.runtime?.kind !== "hosted-web" || manifest.runtime.entry !== "index.html" ||
          !compatibilityOf(manifest).compatible) {
        fail("classroom-denied", "Bitte das aktuelle Classroom-Modul mit Schreibrecht aus dem lokalen Katalog installieren.");
      }
      const target = createTarget(registry);
      function allowed() {
        const now = row(MODULE_ID);
        return now?.state === "active" && now.installed_at === entry.installed_at && now.manifest_json === entry.manifest_json;
      }
      return {
        migrate(inputs, live) { return target.migrate(inputs, undefined, undefined, () => live() && allowed()); },
        load() { if (!allowed()) throw new Error("frame-denied"); return target.load(); },
        save(text, previous) { if (!allowed()) throw new Error("frame-denied"); return target.save(text, previous); }
      };
    },
    installPath(id) {
      requireRegistry();
      const current = row(id);
      return current ? current.install_path : "";
    },
    list() {
      const installed = registry.available
        ? registry.db.prepare("SELECT * FROM module_install ORDER BY id").all().map((entry) => annotate(publicRow(entry)))
        : [];
      return { platform: null, installed, available: registry.available, message: registry.message || null };
    },
    notices() {
      if (!registry.available) return [];
      return registry.db.prepare("SELECT id, module_id, level, message, created_at FROM module_notice ORDER BY id DESC LIMIT 20").all();
    },
    preview(sourceDir) {
      requireRegistry();
      const pack = readPackage(sourceDir);
      const existing = row(pack.manifest.id);
      return {
        sourceDir: pack.root,
        id: pack.manifest.id,
        name: pack.manifest.name,
        version: pack.manifest.version,
        publisher: pack.manifest.publisher.name,
        trust: pack.manifest.trust,
        permissions: pack.manifest.permissions.slice(),
        runtime: pack.manifest.runtime ? pack.manifest.runtime.kind : null,
        replaces: existing && existing.state !== "uninstalled" ? existing.version : null
      };
    },
    manualHostedSourceAllowed(sourceDir) {
      requireRegistry();
      const pack = readPackage(sourceDir);
      if (!pack.manifest.runtime || pack.manifest.runtime.kind !== "hosted-web") return true;
      return hostedWebRoots.some((root) => !isVerifiedUpdateRoot(root) && isInsideRoot(root, pack.root));
    },
    installFromDirectory(sourceDir) {
      requireRegistry();
      const pack = readPackage(sourceDir);
      if (pack.manifest.runtime && pack.manifest.runtime.kind === "hosted-web") {
        const inside = hostedWebRoots.some((root) => {
          if (!fs.existsSync(root)) return false;
          const realRoot = fs.realpathSync(root);
          const relative = path.relative(realRoot, pack.root);
          return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
        });
        if (!inside) {
          fail("runtime-denied", "Eine Web-Lernumgebung wird nur aus dem mitgelieferten Modulordner installiert. Ein fremdes Paket wurde nicht übernommen.");
        }
      }
      if (!satisfies(coreVersion, pack.manifest.core)) {
        fail("incompatible-core", "Das Modul passt nicht zu dieser Core-Version. Es wurde nicht installiert.", { core: coreVersion, required: pack.manifest.core });
      }
      if (pack.manifest.runtime && pack.manifest.runtime.kind === "hosted-web") {
        const themeCompat = compatibilityOf(pack.manifest);
        if (!themeCompat.compatible) {
          fail("incompatible-theme", "Die Web-Lernumgebung unterstützt den Theme-Vertrag nicht. Sie wurde nicht installiert. " + themeCompat.compatibilityReason, { themeContract: themeCompat.themeContract });
        }
      }
      verifyTrust(pack.manifest, pack.files);
      dependencyState(pack.manifest);
      const existing = row(pack.manifest.id);
      if (existing) {
        const previous = JSON.parse(existing.manifest_json);
        if (!previous.publisher || previous.publisher.id !== pack.manifest.publisher.id) {
          fail("publisher-mismatch", "Ein anderer Herausgeber darf diese Modul-ID nicht übernehmen. Lernstände bleiben beim bisherigen Herausgeber.");
        }
        if (previous.trust !== pack.manifest.trust) {
          fail("trust-mismatch", "Die Vertrauensstufe eines installierten Moduls wird nicht stillschweigend geändert.");
        }
        if (compare(pack.manifest.version, existing.version) < 0) {
          fail("downgrade-blocked", "Ein älteres Modulpaket ersetzt keine neuere Installation.");
        }
        // Gleiche Version: nur dasselbe Paket darf weiterlaufen. Das geschieht vor jeder Dateioperation,
        // damit ein abweichendes Paket weder Dateien löscht noch Installationszeile oder Lernstand berührt.
        if (existing.state !== "uninstalled" && compare(pack.manifest.version, existing.version) === 0) {
          const incomingFiles = {};
          for (const [relative, file] of Object.entries(pack.files)) incomingFiles[relative] = file.sha256;
          const incomingPayload = {};
          for (const [relative, file] of Object.entries(pack.payload.files)) incomingPayload[relative] = file.sha256;
          const identical = sameHashes(incomingFiles, previous.fileHashes)
            && sameHashes(incomingPayload, previous.payloadHashes || {})
            && manifestIdentity(pack.manifest) === manifestIdentity(previous);
          if (!identical) {
            fail("same-version-different-content", "Ein Paket mit gleicher Versionsnummer, aber anderem Inhalt ersetzt keine Installation. Die Version muss erhöht werden. Es wurde nichts verändert.", { version: existing.version });
          }
          // Identisches Paket, funktionierender Zustand: nichts ersetzen. Bei "faulted" bleibt der
          // bisherige Kopierweg als Reparatur offen, weil die Hashes zum installierten Stand passen.
          if (existing.state === "active" || existing.state === "disabled") return publicRow(existing);
        }
      }
      if (pack.manifest.id === RESERVED_PLATFORM_ID) {
        fail("reserved-id", "Diese Kennung ist für die frühere Plattform reserviert und kann nicht als Paket installiert werden.");
      }
      const dest = path.join(packageRoot, pack.manifest.id, pack.manifest.version);
      const incoming = dest + ".incoming";
      fs.rmSync(incoming, { recursive: true, force: true });
      fs.mkdirSync(incoming, { recursive: true });
      const fileHashes = {};
      for (const [relative, file] of Object.entries(pack.files)) {
        const target = path.resolve(incoming, relative);
        const inside = path.relative(path.resolve(incoming), target);
        if (!inside || inside.startsWith("..") || path.isAbsolute(inside)) fail("bad-file", "Zielpfad verlässt das Modulverzeichnis.");
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.copyFileSync(file.full, target);
        fileHashes[relative] = file.sha256;
      }
      const payloadHashes = {};
      for (const [relative, file] of Object.entries(pack.payload.files)) {
        const target = path.resolve(incoming, relative);
        const inside = path.relative(path.resolve(incoming), target);
        if (!inside || inside.startsWith("..") || path.isAbsolute(inside) || !inside.replace(/\\/g, "/").startsWith("web/")) {
          fail("bad-file", "Zielpfad verlässt die Lernumgebung.");
        }
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.copyFileSync(file.full, target);
        payloadHashes[relative] = file.sha256;
      }
      if (fs.existsSync(dest)) fs.rmSync(dest, { recursive: true, force: true });
      fs.renameSync(incoming, dest);
      const stored = Object.assign({}, pack.manifest, { fileHashes, payloadHashes, payloadBytes: pack.payload.size, sizeBytes: pack.size });
      const at = (options.now || (() => new Date()))().toISOString();
      registry.db.prepare(`
        INSERT INTO module_install (id, version, trust, state, manifest_json, install_path, installed_at, fault_reason, size_bytes)
        VALUES (?, ?, ?, 'active', ?, ?, ?, NULL, ?)
        ON CONFLICT(id) DO UPDATE SET
          version = excluded.version,
          trust = excluded.trust,
          state = 'active',
          manifest_json = excluded.manifest_json,
          install_path = excluded.install_path,
          installed_at = excluded.installed_at,
          fault_reason = NULL,
          size_bytes = excluded.size_bytes
      `).run(pack.manifest.id, pack.manifest.version, pack.manifest.trust, JSON.stringify(stored), dest, at, pack.size);
      notice(pack.manifest.id, pack.manifest.signature ? "info" : "warn", pack.manifest.signature
        ? "Modul installiert."
        : "Modul ohne Signatur installiert. Es gilt als ungeprüft und erhält keine erweiterten Rechte.");
      return publicRow(row(pack.manifest.id));
    },
    setState(id, state) {
      requireRegistry();
      if (state !== "active" && state !== "disabled") fail("bad-state", "Nur aktiv oder deaktiviert ist erlaubt.");
      const current = row(id);
      if (!current || current.state === "uninstalled") fail("missing-module", "Das Modul ist nicht installiert.");
      if (current.state === "faulted" && state === "active") {
        fail("module-faulted", "Ein fehlerhaftes Modul wird nicht automatisch wieder aktiviert.");
      }
      registry.db.prepare("UPDATE module_install SET state = ? WHERE id = ?").run(state, id);
      return publicRow(row(id));
    },
    uninstall(id, choice) {
      requireRegistry();
      if (!choice || choice.confirm !== true) fail("cancelled", "Ohne Bestätigung wird nichts deinstalliert und nichts gelöscht.");
      const current = row(id);
      if (!current || current.state === "uninstalled") fail("missing-module", "Das Modul ist nicht installiert.");
      const expected = path.resolve(packageRoot, current.id, current.version);
      if (path.resolve(current.install_path) !== expected) {
        fail("bad-path", "Der gespeicherte Modulpfad ist nicht der Installationspfad. Es wurde nichts gelöscht.");
      }
      if (fs.existsSync(expected) && fs.lstatSync(expected).isSymbolicLink()) {
        fail("bad-path", "Ein Symlink wird nicht entfernt. Es wurde nichts gelöscht.");
      }
      if (fs.existsSync(expected)) fs.rmSync(expected, { recursive: true, force: true });
      registry.db.prepare("UPDATE module_install SET state = 'uninstalled', fault_reason = NULL WHERE id = ?").run(id);
      const kept = registry.db.prepare("SELECT COUNT(*) AS count FROM module_kv WHERE module_id = ?").get(id).count;
      notice(id, "info", "Moduldateien entfernt. Lernstände bleiben erhalten (" + kept + ").");
      return { id, state: "uninstalled", progressKept: kept };
    },
    open(id) {
      requireRegistry();
      if (id === RESERVED_PLATFORM_ID) fail("missing-module", "Das Modul ist nicht installiert.");
      const current = row(id);
      if (!current || current.state === "uninstalled") fail("missing-module", "Das Modul ist nicht installiert.");
      if (current.state === "disabled") fail("module-disabled", "Das Modul ist deaktiviert. Der Core und andere Module bleiben nutzbar.");
      if (current.state === "faulted") fail("module-faulted", current.fault_reason || "Das Modul ist deaktiviert.");
      {
        const manifestNow = JSON.parse(current.manifest_json);
        if (!hasPermission(manifestNow, "content.read")) {
          fail("permission-denied", "Dieses Modul darf Inhalte nicht öffnen.");
        }
        if (manifestNow.runtime && manifestNow.runtime.kind === "hosted-web") {
          const compat = compatibilityOf(manifestNow);
          if (!compat.compatible) fail("module-incompatible", compat.compatibilityReason);
        }
      }
      const loaded = readCourse(current);
      const progress = api.progress(id);
      return {
        kind: "module",
        module: publicRow(current),
        course: sanitizeCourse(loaded.course),
        runtime: loaded.manifest.runtime ? { kind: loaded.manifest.runtime.kind, entry: loaded.manifest.runtime.entry } : null,
        progress
      };
    },
    resolveHostedFile(id, requestPath) {
      requireRegistry();
      const current = row(id);
      if (!current || current.state !== "active") return null;
      const manifest = JSON.parse(current.manifest_json);
      if (!hasPermission(manifest, "content.read")) return null;
      if (!manifest.runtime || manifest.runtime.kind !== "hosted-web") return null;
      if (!compatibilityOf(manifest).compatible) return null;
      const relativeUrl = String(requestPath || "").replace(/^\/+/, "");
      if (!relativeUrl || relativeUrl.includes("\0") || relativeUrl.includes("\\") || relativeUrl.split("/").includes("..")) return null;
      const relative = "web/" + relativeUrl;
      const expected = manifest.payloadHashes && manifest.payloadHashes[relative];
      if (!expected) return null;
      const full = path.resolve(current.install_path, relative);
      const inside = path.relative(path.resolve(current.install_path), full);
      if (!inside || inside.startsWith("..") || path.isAbsolute(inside) || !fs.existsSync(full) || !fs.statSync(full).isFile()) return null;
      if (hashFile(full) !== expected) {
        markFault(id, "Die Integrität der Lernumgebung stimmt nicht. Sie wurde nicht ausgeliefert.");
        return null;
      }
      return full;
    },
    progress(id, value) {
      requireRegistry();
      const current = row(id);
      if (!current) fail("missing-module", "Das Modul ist nicht installiert.");
      if (arguments.length < 2) {
        const saved = registry.db.prepare("SELECT value FROM module_kv WHERE module_id = ? AND key = 'progress'").get(id);
        return saved ? JSON.parse(saved.value) : { tasks: {}, assessment: {} };
      }
      const manifest = JSON.parse(current.manifest_json);
      if (!manifest.permissions.includes("progress.write")) fail("permission-denied", "Dieses Modul darf keine Lernstände schreiben.");
      const encoded = JSON.stringify(value);
      if (encoded.length > 200000) fail("invalid-value", "Der Lernstand ist zu groß und wurde nicht gespeichert.");
      registry.db.prepare(`
        INSERT INTO module_kv (module_id, key, value, updated_at) VALUES (?, 'progress', ?, ?)
        ON CONFLICT(module_id, key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
      `).run(id, encoded, (options.now || (() => new Date()))().toISOString());
      return JSON.parse(encoded);
    },
    check(id, taskId, response) {
      requireRegistry();
      const current = row(id);
      if (!current || current.state !== "active") fail("module-disabled", "Die Aufgabe kann nur in einem aktiven Modul geprüft werden.");
      const gate = JSON.parse(current.manifest_json);
      if (!hasPermission(gate, "content.read")) fail("permission-denied", "Dieses Modul darf Aufgaben nicht prüfen.");
      const loaded = readCourse(current);
      const found = findTask(loaded.course, taskId);
      if (!found) fail("missing-task", "Diese Aufgabe gibt es in dem Modul nicht.");
      const correct = grade(found, response);
      const progress = api.progress(id);
      if (found.kind === "assessment") progress.assessment[taskId] = { correct, at: (options.now || (() => new Date()))().toISOString() };
      else progress.tasks[taskId] = { correct, at: (options.now || (() => new Date()))().toISOString() };
      api.progress(id, progress);
      return { correct, hint: correct ? "" : asText(found.hint, 400), solution: null };
    },
    exportModule(id) {
      requireRegistry();
      const current = row(id);
      if (!current) fail("missing-module", "Das Modul ist nicht installiert.");
      const items = {};
      for (const entry of registry.db.prepare("SELECT key, value FROM module_kv WHERE module_id = ? ORDER BY key").all(id)) {
        items[entry.key] = entry.value;
      }
      const body = {
        format: EXPORT_FORMAT,
        formatVersion: EXPORT_FORMAT_VERSION,
        moduleId: id,
        moduleVersion: current.version,
        items
      };
      return JSON.stringify(Object.assign({ checksum: checksumOf(body) }, body));
    },
    importModule(id, raw, choice) {
      requireRegistry();
      if (!choice || choice.confirm !== true) fail("cancelled", "Ohne Bestätigung wird nichts importiert.");
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch (error) {
        fail("invalid-import", "Die Importdatei ist kein JSON. Es wurde nichts geändert.");
      }
      if (parsed.format !== EXPORT_FORMAT || parsed.moduleId !== id) {
        fail("invalid-import", "Die Datei gehört nicht zu diesem Modul. Es wurde nichts geändert.");
      }
      const body = Object.assign({}, parsed);
      delete body.checksum;
      if (parsed.checksum !== checksumOf(body)) fail("invalid-import", "Die Prüfsumme stimmt nicht. Es wurde nichts geändert.");
      if (choice.mode !== "replace" && choice.mode !== "merge") fail("invalid-import", "Der Importmodus fehlt. Es wurde nichts geändert.");
      const before = registry.db.prepare("SELECT key, value FROM module_kv WHERE module_id = ?").all(id);
      try {
        if (choice.mode === "replace") registry.db.prepare("DELETE FROM module_kv WHERE module_id = ?").run(id);
        const at = (options.now || (() => new Date()))().toISOString();
        for (const [key, value] of Object.entries(parsed.items || {})) {
          if (choice.mode === "merge") {
            const exists = registry.db.prepare("SELECT key FROM module_kv WHERE module_id = ? AND key = ?").get(id, key);
            if (exists) continue;
          }
          registry.db.prepare("INSERT INTO module_kv (module_id, key, value, updated_at) VALUES (?, ?, ?, ?)").run(id, key, String(value), at);
        }
      } catch (error) {
        registry.db.prepare("DELETE FROM module_kv WHERE module_id = ?").run(id);
        for (const entry of before) {
          registry.db.prepare("INSERT INTO module_kv (module_id, key, value, updated_at) VALUES (?, ?, ?, ?)").run(id, entry.key, entry.value, (options.now || (() => new Date()))().toISOString());
        }
        fail("import-failed", "Der Import wurde abgebrochen und der vorherige Stand wiederhergestellt.");
      }
      return { id, mode: choice.mode };
    }
  };

  // Jeder fehlgeschlagene Installationsversuch eines bereits installierten Moduls wird als Hinweis
  // festgehalten, damit die Academy "Aktualisierung fehlgeschlagen" zeigen kann. Der Fehler wird
  // unverändert weitergegeben, und der Installationszustand bleibt, wie er war.
  const installPackage = api.installFromDirectory;
  api.installFromDirectory = function installFromDirectory(sourceDir) {
    try {
      return installPackage(sourceDir);
    } catch (error) {
      recordUpdateFailure(sourceDir, error);
      throw error;
    }
  };

  return api;
}

function findTask(course, taskId) {
  const sections = Array.isArray(course.sections) ? course.sections : [];
  for (const section of sections) {
    for (const lesson of section.lessons || []) {
      for (const block of lesson.blocks || []) {
        if (block.id === taskId) return Object.assign({ kind: "task" }, block);
      }
    }
  }
  const questions = course.assessment && course.assessment.questions;
  if (Array.isArray(questions)) {
    for (const question of questions) {
      if (question.id === taskId) return Object.assign({ kind: "assessment" }, question);
    }
  }
  return null;
}

function grade(task, response) {
  if (Array.isArray(task.choices)) return Number(response) === Number(task.answer);
  return asText(response, 200).trim().toLowerCase() === asText(task.answer, 200).trim().toLowerCase();
}

module.exports = {
  EXPORT_FORMAT,
  RESERVED_PLATFORM_ID,
  createModuleManager,
  readPackage,
  sanitizeCourse
};
