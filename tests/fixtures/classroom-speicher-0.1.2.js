"use strict";
/* Speicheradapter der Lernplattform: Fortschritt (classroom.progress.v1) und Versuche (classroom.attempt.v1).
   Versuche sind append-only. Ein Zurücksetzen löscht nur den Fortschritt, nie die Versuche.
   Das Backend wird hineingereicht: IndexedDB der Modulherkunft, Fallback ein versioniertes localStorage-Dokument.
   Im Node-Test dient ein injizierter Storage. Der Nachweis der echten Herkunft im Desktop bleibt offen. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.ClassroomSpeicher = factory();
})(typeof self !== "undefined" ? self : this, function () {
  var STORE_SCHEMA = "classroom.store.v1";
  var PROGRESS_SCHEMA = "classroom.progress.v1";
  var ATTEMPT_SCHEMA = "classroom.attempt.v1";
  var LEGACY_KEY = "academy.desoworks.fachinformatiker-systemintegration.lf01";

  function istObjekt(w) { return !!w && typeof w === "object" && !Array.isArray(w); }
  function rang(schema) {
    var m = /^classroom\.store\.v(\d+)$/.exec(String(schema || ""));
    return m ? Number(m[1]) : 0;
  }
  function kopie(w) { return w == null ? w : JSON.parse(JSON.stringify(w)); }

  function leeresDokument(moduleId) {
    return {
      schema: STORE_SCHEMA, moduleId: moduleId,
      progress: { schema: PROGRESS_SCHEMA, position: null, ui: { navCollapsed: false }, sectionsSeen: {}, drafts: {}, tasks: {}, closed: {}, hints: {} },
      attempts: [],
      reports: [],
      legacy: { imported: false }
    };
  }

  /* Backend 1: ein versioniertes localStorage-Dokument. */
  function localStorageBackend(storage, schluessel) {
    return {
      art: "localStorage",
      lade: function () { return Promise.resolve(storage.getItem(schluessel)); },
      schreibe: function (text) { storage.setItem(schluessel, text); return Promise.resolve(true); }
    };
  }

  /* Backend 2: IndexedDB der Modulherkunft. Der Wert ist derselbe versionierte Text. */
  function indexedDbBackend(idb, dbName) {
    function oeffne() {
      return new Promise(function (ok, nein) {
        var req = idb.open(dbName, 1);
        req.onupgradeneeded = function () { req.result.createObjectStore("doc"); };
        req.onsuccess = function () { ok(req.result); };
        req.onerror = function () { nein(req.error); };
      });
    }
    function mit(modus, fn) {
      return oeffne().then(function (db) {
        return new Promise(function (ok, nein) {
          var tx = db.transaction("doc", modus);
          var r = fn(tx.objectStore("doc"));
          tx.oncomplete = function () {
            db.close();
            /* Ein fehlender Schlüssel hat result === undefined. Das ist kein Dokument.
               Daraus darf kein true werden: true ist kein JSON-Lernstand und hat die
               Schreibsperre „nicht lesbar“ ausgelöst, obwohl nichts gespeichert war. */
            ok(r ? r.result : null);
          };
          tx.onerror = function () { db.close(); nein(tx.error); };
        });
      });
    }
    return {
      art: "indexedDB",
      lade: function () { return mit("readonly", function (s) { return s.get("store"); }).then(function (v) { return v == null ? null : v; }); },
      schreibe: function (text) { return mit("readwrite", function (s) { return s.put(text, "store"); }); }
    };
  }

  function coreBackend(w, moduleId) {
    if (moduleId !== "desoworks.fachinformatiker-systemintegration" || w.origin !== "academy://" + moduleId ||
        w === w.top || w.parent !== w.top) throw new Error("frame-denied");
    var channel = new w.MessageChannel();
    var port = channel.port1;
    var pending = new Map();
    var id = 0;
    var closed = false;
    function close() {
      if (closed) return;
      closed = true;
      port.close();
      pending.forEach(function (item) { clearTimeout(item.timer); item.reject(new Error("Core-Verbindung beendet.")); });
      pending.clear();
    }
    port.onmessage = function (event) {
      var result = event.data;
      var item = pending.get(result.id);
      if (!item) return;
      pending.delete(result.id);
      clearTimeout(item.timer);
      if (result.ok === true) item.resolve(result.text);
      else item.reject(new Error("Der Core hat den Zugriff abgelehnt: " + result.code));
    };
    port.onmessageerror = close;
    port.addEventListener("close", close);
    w.addEventListener("pagehide", close, { once: true });
    w.parent.postMessage("classroom:d1", "academy://app", [channel.port2]);
    function call(message) {
      return new Promise(function (resolve, reject) {
        if (closed) return reject(new Error("Core-Verbindung beendet."));
        message.id = ++id;
        pending.set(id, { resolve: resolve, reject: reject, timer: setTimeout(close, 22000) });
        port.postMessage(message);
      });
    }
    return { art: "Core D-1", lade: function () { return call({ op: "load" }); },
      schreibe: function (text) { return call({ op: "save", text: text }); } };
  }

  /* In Academy nie auf die Migrationsquellen zurückfallen, auch nicht bei Portfehlern. */
  function waehleBackend(umgebung, moduleId) {
    if (umgebung.location && umgebung.location.protocol === "academy:") {
      return Promise.resolve().then(function () { return coreBackend(umgebung, moduleId); });
    }
    var schluessel = "classroom." + moduleId + ".v1";
    var speicher = function () {
      var puffer = {};
      return { art: "memory", lade: function () { return Promise.resolve(puffer.t == null ? null : puffer.t); }, schreibe: function (t) { puffer.t = t; return Promise.resolve(true); } };
    };
    function ls() {
      try {
        var s = umgebung.localStorage;
        s.setItem("__probe__", "1"); s.removeItem("__probe__");
        return localStorageBackend(s, schluessel);
      } catch (e) { return speicher(); }
    }
    if (!umgebung.indexedDB) return Promise.resolve(ls());
    var idb = indexedDbBackend(umgebung.indexedDB, schluessel);
    return idb.lade().then(function () { return idb; }, function () { return ls(); });
  }

  /* options: { moduleId, backend, legacyStorage, daten, clock, qualification, idFactory } */
  function erzeuge(options) {
    var moduleId = options.moduleId;
    var backend = options.backend;
    var jetzt = options.clock || function () { return new Date().toISOString(); };
    var zaehler = 0;
    var dok = null;
    var schreibgeschuetzt = false;
    var grund = "";

    function importiereAlt(d) {
      if (d.legacy.imported) return;
      var daten = options.daten;
      var roh = null;
      try { roh = options.legacyStorage ? options.legacyStorage.getItem(LEGACY_KEY) : null; } catch (e) { roh = null; }
      d.legacy.imported = true;
      d.legacy.importedAt = jetzt();
      if (!roh) { d.legacy.found = false; return; }
      var alt = null;
      try { alt = JSON.parse(roh); } catch (e) { alt = null; }
      d.legacy.found = !!alt;
      if (!istObjekt(alt) || !istObjekt(alt.lf01)) return;
      var e = alt.lf01;
      /* Position e1 wird auf lesson:e1 / section:e1-orientierung abgebildet. Andere Positionen werden nicht geraten. */
      if (e.position === "e1") d.progress.position = { lessonId: "e1", sectionId: "e1-orientierung", legacy: true };
      var felder = {}; var fragen = {};
      daten.PRODUKTE.filter(function (p) { return p.etappe === "e1"; }).forEach(function (p) { p.felder.forEach(function (f) { felder[f.id] = true; }); });
      daten.FRAGEN.filter(function (q) { return q.etappe === "e1"; }).forEach(function (q) { fragen[q.id] = true; });
      var uebernommen = [];
      if (istObjekt(e.texte)) Object.keys(e.texte).forEach(function (id) {
        if (felder[id] && typeof e.texte[id] === "string") { d.progress.drafts[id] = e.texte[id]; uebernommen.push(id); }
      });
      /* Alte Antworten nur als Entwurf: ohne Urteil, ohne Prüfstand, ohne Versuch. */
      if (istObjekt(alt.tasks)) Object.keys(alt.tasks).forEach(function (id) {
        var t = alt.tasks[id];
        if (fragen[id] && istObjekt(t) && t.value != null) {
          d.progress.tasks[id] = { id: id, type: t.type, value: t.value, parts: null, checkedValue: null, verdict: null, partVerdicts: null };
          uebernommen.push(id);
        }
      });
      d.legacy.adopted = uebernommen;
    }

    function lade() {
      return backend.lade().then(function (roh) {
        var d = null;
        if (roh) {
          var geparst = null;
          try { geparst = JSON.parse(roh); } catch (e) { geparst = null; }
          if (istObjekt(geparst) && geparst.schema) {
            if (rang(geparst.schema) > rang(STORE_SCHEMA) || rang(geparst.schema) === 0) {
              schreibgeschuetzt = true;
              grund = "Der gespeicherte Lernstand stammt aus einer neueren oder unbekannten Version. Er wird nicht verändert.";
              dok = leeresDokument(moduleId);
              return dok;
            }
            d = geparst;
          } else if (geparst !== null || roh) {
            /* Unlesbar: nicht überschreiben, die Rohdaten bleiben im Speicher. */
            schreibgeschuetzt = true;
            grund = "Der gespeicherte Lernstand ist nicht lesbar. Er wird nicht überschrieben.";
            dok = leeresDokument(moduleId);
            return dok;
          }
        }
        dok = d || leeresDokument(moduleId);
        if (backend.art === "Core D-1") {
          // Der Core hat alle Quellen geprüft. Auch der alte Leser soll beim Rückweg
          // nicht erneut importieren. Bis zur ersten echten Änderung nur im Speicher.
          if (!d) dok.legacy = { imported: true, importedChecked: true, found: false };
          return dok;
        }
        if (!Array.isArray(dok.attempts)) dok.attempts = [];
        if (!Array.isArray(dok.reports)) dok.reports = [];
        if (!istObjekt(dok.progress)) dok.progress = leeresDokument(moduleId).progress;
        if (!istObjekt(dok.legacy)) dok.legacy = { imported: false };
        var neu = !roh;
        importiereAlt(dok);
        if (neu || !dok.legacy.importedChecked) { dok.legacy.importedChecked = true; return sichere().then(function () { return dok; }); }
        return dok;
      });
    }

    function sichere() {
      if (schreibgeschuetzt) return Promise.resolve(false);
      return backend.schreibe(JSON.stringify(dok)).then(function () { return true; }, function (error) {
        if (backend.art === "Core D-1") {
          schreibgeschuetzt = true;
          grund = error.message;
        }
        return false;
      });
    }

    function setzePosition(pos) { dok.progress.position = pos; return sichere(); }
    function setzeEntwurf(id, wert) { dok.progress.drafts[id] = wert; return sichere(); }
    function setzeTask(id, task) { dok.progress.tasks[id] = task; return sichere(); }
    function markiereGesehen(sectionId) { dok.progress.sectionsSeen[sectionId] = jetzt(); return sichere(); }
    function setzeUi(schluessel, wert) { dok.progress.ui[schluessel] = wert; return sichere(); }

    /* Hängt einen Versuch an. Es gibt keine Funktion, die Versuche ändert oder löscht. */
    function haengeVersuchAn(v) {
      if (schreibgeschuetzt) return Promise.resolve(null);
      zaehler += 1;
      var satz = {
        schema: ATTEMPT_SCHEMA,
        id: "attempt-" + (dok.attempts.length + 1) + "-" + zaehler + "-" + jetzt(),
        moduleId: moduleId,
        taskId: v.taskId, taskType: v.taskType,
        contentVersion: v.contentVersion, gradingRuleId: v.gradingRuleId, gradingVersion: v.gradingVersion,
        scoringMode: v.scoringMode || "categorical", verdict: v.verdict, answer: kopie(v.answer),
        checkedAt: jetzt(),
        runtime: { qualification: options.qualification || "unbekannt" }
      };
      dok.attempts.push(satz);
      return sichere().then(function (ok) {
        if (!ok) { dok.attempts.pop(); return null; }
        return satz;
      });
    }

    /* Setzt Fortschritt zurück. Versuche und Altimport-Vermerk bleiben. */
    function setzeFortschrittZurueck() {
      var frisch = leeresDokument(moduleId).progress;
      frisch.ui = dok.progress.ui;
      dok.progress = frisch;
      return sichere();
    }

    return {
      lade: lade, sichere: sichere, setzePosition: setzePosition, setzeEntwurf: setzeEntwurf, setzeTask: setzeTask,
      markiereGesehen: markiereGesehen, setzeUi: setzeUi, haengeVersuchAn: haengeVersuchAn,
      setzeFortschrittZurueck: setzeFortschrittZurueck,
      get dokument() { return dok; },
      get schreibgeschuetzt() { return schreibgeschuetzt; },
      get grund() { return grund; },
      get backendArt() { return backend.art; }
    };
  }

  /* Versuche dürfen nur innerhalb gleicher Versionen verglichen werden. Alles andere bleibt getrennt und gekennzeichnet. */
  function gruppenSchluessel(a) {
    return [a.taskId, a.contentVersion, a.gradingRuleId, a.gradingVersion].join("|");
  }
  function vergleichbar(a, b) { return gruppenSchluessel(a) === gruppenSchluessel(b); }
  function gruppiere(versuche) {
    var gruppen = {};
    (versuche || []).forEach(function (a) {
      var k = gruppenSchluessel(a);
      gruppen[k] = gruppen[k] || { schluessel: k, taskId: a.taskId, contentVersion: a.contentVersion, gradingVersion: a.gradingVersion, versuche: [] };
      gruppen[k].versuche.push(a);
    });
    return Object.keys(gruppen).map(function (k) { return gruppen[k]; });
  }

  return {
    STORE_SCHEMA: STORE_SCHEMA, PROGRESS_SCHEMA: PROGRESS_SCHEMA, ATTEMPT_SCHEMA: ATTEMPT_SCHEMA, LEGACY_KEY: LEGACY_KEY,
    erzeuge: erzeuge, waehleBackend: waehleBackend, localStorageBackend: localStorageBackend, indexedDbBackend: indexedDbBackend,
    leeresDokument: leeresDokument, vergleichbar: vergleichbar, gruppiere: gruppiere, gruppenSchluessel: gruppenSchluessel
  };
});
