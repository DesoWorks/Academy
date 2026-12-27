"use strict";

const MAX = 12;

function neueSitzung() {
  let verlauf = [];
  let kontext = null;
  let offen = true;

  function kopie() {
    return verlauf.map((eintrag) => ({ rolle: eintrag.rolle, text: eintrag.text }));
  }

  return {
    offen() {
      return offen;
    },
    kontextSetzen(wert) {
      kontext = wert;
    },
    kontext() {
      return kontext;
    },
    anhaengen(rolle, text) {
      if (!offen) return { ok: false, code: "sitzung-ende" };
      verlauf.push({ rolle, text: String(text || "").slice(0, 400) });
      if (verlauf.length > MAX) verlauf = verlauf.slice(verlauf.length - MAX);
      return { ok: true };
    },
    fuerAnbieter() {
      return kopie();
    },
    lesen(gesperrt) {
      if (!offen) return { ok: false, code: "sitzung-ende" };
      if (gesperrt) return { ok: false, code: "gesperrt", erhalten: true };
      return { ok: true, verlauf: kopie() };
    },
    neuerChat() {
      if (!offen) return { ok: false, code: "sitzung-ende" };
      verlauf = [];
      return { ok: true };
    },
    ende() {
      verlauf = [];
      kontext = null;
      offen = false;
      return { ok: true };
    }
  };
}

module.exports = { neueSitzung };
