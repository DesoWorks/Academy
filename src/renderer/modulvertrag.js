"use strict";

/* Annahme eines Modulvertrags v2 aus dem geladenen Modulframe.
   Die Modulkennung kommt aus der beobachteten Installation, nicht aus einer DesoWorks-Liste.
   Kein SDK, keine Rechtevergabe, keine Antwort mit Fachinhalt. */

var TYP = "academy-modulvertrag";
var ID = /^[a-z0-9][a-z0-9.-]{0,79}$/;

function herkunft(modulId) {
  return "academy://" + modulId;
}

function nimmAngebot(ereignis, rahmen) {
  if (!ereignis || ereignis.ports && ereignis.ports.length) return { ok: false, code: "fremd", still: true };
  var data = ereignis.data;
  if (!data || typeof data !== "object" || Array.isArray(data) || data.typ !== TYP) {
    return { ok: false, code: "fremd", still: true };
  }
  if (!rahmen || !rahmen.modulId || !ID.test(rahmen.modulId) || !rahmen.contentWindow) {
    return { ok: false, code: "bindung" };
  }
  if (ereignis.origin !== herkunft(rahmen.modulId) || ereignis.source !== rahmen.contentWindow) {
    return { ok: false, code: "herkunft" };
  }
  var vertrag = data.vertrag;
  if (!vertrag || typeof vertrag !== "object" || Array.isArray(vertrag)) return { ok: false, code: "form" };
  if (vertrag.version !== "v2") return { ok: false, code: "version" };
  if (vertrag.modul !== rahmen.modulId) return { ok: false, code: "modul" };
  if (Object.prototype.hasOwnProperty.call(data, "rechte") || Object.prototype.hasOwnProperty.call(vertrag, "rechte")) {
    return { ok: false, code: "recht" };
  }
  if (Object.prototype.hasOwnProperty.call(data, "aktionen") || (Array.isArray(vertrag.aktionen) && vertrag.aktionen.length !== 0)) {
    return { ok: false, code: "aktion" };
  }
  return {
    ok: true,
    code: "angenommen",
    anfrage: {
      kontext: vertrag,
      beobachtet: {
        modulId: rahmen.modulId,
        seitenId: vertrag.seitenId,
        modus: vertrag.modus
      }
    }
  };
}

function beobachte(root, rahmenLesen, annehmen) {
  root.addEventListener("message", function (event) {
    if (event.ports && event.ports.length) return;
    var entscheidung = nimmAngebot(event, rahmenLesen());
    if (!entscheidung.ok || entscheidung.still) return;
    annehmen(entscheidung.anfrage);
  });
}

var api = { TYP: TYP, herkunft: herkunft, nimmAngebot: nimmAngebot, beobachte: beobachte };
if (typeof module !== "undefined" && module.exports) module.exports = api;
if (typeof window !== "undefined") window.AcademyModulvertrag = api;
