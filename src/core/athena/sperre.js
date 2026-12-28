"use strict";

function neueSperre() {
  let zustand = "frei";
  let generation = 1;
  let versuchId = "";
  let satz = null;
  let ergebnis = null;

  function snapshot() {
    return { zustand, generation, versuchId };
  }

  return {
    snapshot,
    aktiv() {
      return zustand === "vorbereitung" || zustand === "kontrolle";
    },
    vorbereitung() {
      if (zustand === "kontrolle" || zustand === "vorbereitung") return { ok: false, code: "gesperrt" };
      generation += 1;
      versuchId = "";
      satz = null;
      ergebnis = null;
      zustand = "vorbereitung";
      return { ok: true, generation };
    },
    kontrolle(naechsterSatz, id) {
      if (zustand !== "vorbereitung") return { ok: false, code: "zustand" };
      generation += 1;
      satz = naechsterSatz;
      versuchId = id;
      ergebnis = null;
      zustand = "kontrolle";
      return { ok: true, generation, versuchId };
    },
    abbruch() {
      generation += 1;
      satz = null;
      versuchId = "";
      ergebnis = null;
      zustand = "frei";
      return { ok: true, generation };
    },
    abschliessen(wert) {
      if (zustand !== "kontrolle") return { ok: false, code: "zustand" };
      generation += 1;
      ergebnis = wert;
      satz = null;
      zustand = "abgeschlossen";
      return { ok: true, generation, ergebnis };
    },
    satz() {
      return satz;
    },
    ergebnis() {
      return zustand === "abgeschlossen" ? ergebnis : null;
    }
  };
}

module.exports = { neueSperre };
