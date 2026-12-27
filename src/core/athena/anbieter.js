"use strict";

const { mustersatz } = require("./fragen");

function erstelleTestadapter(verhalten) {
  const wunsch = verhalten || {};
  let aufrufe = 0;
  let letzter = null;
  return {
    id: "test",
    test: true,
    echt: false,
    aufrufe() {
      return aufrufe;
    },
    letzter() {
      return letzter;
    },
    antworten(payload) {
      aufrufe += 1;
      letzter = payload;
      if (wunsch.haengen) return wunsch.haengen(payload);
      return Promise.resolve({
        ok: true,
        test: true,
        text: "Testantwort. Kein echter Dienst."
      });
    },
    kontrollsatz(payload) {
      aufrufe += 1;
      letzter = payload;
      if (wunsch.satz) return Promise.resolve(wunsch.satz);
      return Promise.resolve(mustersatz());
    }
  };
}

function istZulaessig(anbieter) {
  return Boolean(anbieter && anbieter.test === true && anbieter.echt !== true && anbieter.id === "test");
}

module.exports = { erstelleTestadapter, istZulaessig };
