"use strict";

const { erstelleKern } = require("./kern");
const { erstelleTestadapter } = require("./anbieter");

function registerAthenaIpc(ipcMain, fromApp, kern) {
  const vorschauGewuenscht = process.env.ACADEMY_ATHENA_VORSCHAU === "1";
  const dienst = kern || erstelleKern(vorschauGewuenscht
    ? { anbieter: erstelleTestadapter(), vorschau: true }
    : undefined);

  function guard(event) {
    if (fromApp(event)) return null;
    return { ok: false, code: "forbidden", message: "Diese Anfrage kommt nicht aus der Anwendung." };
  }

  ipcMain.handle("academy:ki-status", (event) => guard(event) || dienst.status());
  ipcMain.handle("academy:ki-verbinden", (event) => guard(event) || dienst.verbinden());
  ipcMain.handle("academy:ki-tutor", (event, anfrage) => {
    const abgewiesen = guard(event);
    return abgewiesen || dienst.tutor(anfrage);
  });
  ipcMain.handle("academy:ki-neuer-chat", (event) => guard(event) || dienst.neuerChat());
  ipcMain.handle("academy:ki-angebot", (event, anfrage) => guard(event) || dienst.angebot(anfrage));
  ipcMain.handle("academy:ki-angebot-vergessen", (event) => guard(event) || dienst.angebotVergessen());
  ipcMain.handle("academy:ki-frage", (event, text) => {
    const abgewiesen = guard(event);
    if (abgewiesen) return abgewiesen;
    if (dienst.status().vorschau !== true) return { ok: false, code: "nicht-zulaessig" };
    const frage = String(text || "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 400);
    if (!frage) return { ok: false, code: "leer" };
    return dienst.tutor({
      kontext: {
        version: "v2",
        modul: "academy.shell",
        seitenId: "tutor-vorschau",
        modus: "lernen",
        lernziel: "Testadapter"
      },
      beobachtet: { modulId: "academy.shell", seitenId: "tutor-vorschau", modus: "lernen" },
      rechte: { tutorContext: true },
      frage: { text: frage }
    });
  });
  return dienst;
}

module.exports = { registerAthenaIpc };
