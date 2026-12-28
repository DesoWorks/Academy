"use strict";
(function () {

/* Lernzielkontrolle der Academy-Shell (Vorschau).
   Zeigt den vom Kern geprüften Satz: zehn Fragen, je drei Antworten, ohne Lösungsschlüssel.
   Liefert der Dienst keinen geprüften Satz, kommt der statische Mustersatz und wird so benannt.
   Während der Kontrolle sperrt der Kern den Lernassistenten. Diese Fläche speichert nichts. */

const FRAGEN = 10;
const OPTIONEN = 3;

const KENNUNG = {
  lernziele: "Lokale Zuordnungsübung mit dem Testadapter. Kein ChatGPT. Das Ergebnis zählt nicht für die Modulprüfung.",
  test: "Testadapter. Kein ChatGPT. Satz vom Kern geprüft.",
  statisch: "Statischer Mustersatz. Keine generierte Prüfung."
};

const FEHLERTEXTE = {
  "bindung": "Für diese Seite ist keine Übung freigegeben. Die reguläre Modulprüfung bleibt unverändert.",
  "nicht-zulaessig": "Die Lernzielkontrolle ist in diesem Zustand nicht zulässig.",
  "gesperrt": "Eine Kontrolle läuft bereits.",
  "zustand": "Diese Kontrolle ist nicht mehr offen.",
  "forbidden": "Diese Anfrage kommt nicht aus der Anwendung.",
  "anbieter": "Die Kontrolle konnte nicht vorbereitet werden."
};

function fehlerText(code) {
  return FEHLERTEXTE[code] || "Kontrolle nicht verfügbar (" + code + ").";
}

/* Rein und ohne DOM: übernimmt nur Anzeigefelder. Ein Satz mit falscher Form wird nicht gezeigt. */
function ansicht(antwort) {
  if (!antwort || antwort.ok !== true || !Array.isArray(antwort.fragen)) {
    return { ok: false, code: (antwort && antwort.code) || "anbieter" };
  }
  if (antwort.fragen.length !== FRAGEN) return { ok: false, code: "anzahl" };
  const fragen = [];
  for (const frage of antwort.fragen) {
    if (!frage || typeof frage.id !== "string" || typeof frage.text !== "string") return { ok: false, code: "frage" };
    if (!Array.isArray(frage.optionen) || frage.optionen.length !== OPTIONEN) return { ok: false, code: "optionen" };
    const optionen = [];
    for (const option of frage.optionen) {
      if (!option || typeof option.id !== "string" || typeof option.text !== "string") return { ok: false, code: "optionen" };
      optionen.push({ id: option.id, text: option.text });
    }
    fragen.push({ id: frage.id, text: frage.text, optionen });
  }
  const statisch = antwort.statisch === true;
  return {
    ok: true,
    versuchId: String(antwort.versuchId || ""),
    statisch,
    generiert: statisch ? false : antwort.generiert === true,
    kennung: statisch ? KENNUNG.statisch : antwort.lernziele === true ? KENNUNG.lernziele : KENNUNG.test,
    fragen
  };
}

function oeffneKontrolle(document, optionen) {
  const eingabe = optionen || {};
  const alt = document.getElementById("academy-kontrolle");
  if (alt && alt.remove) alt.remove();

  const flaeche = document.createElement("section");
  flaeche.id = "academy-kontrolle";
  flaeche.className = "academy-kontrolle";
  flaeche.setAttribute("role", "dialog");
  flaeche.setAttribute("aria-label", "Lernzielkontrolle");

  const kopf = document.createElement("header");
  kopf.className = "academy-kontrolle-kopf";
  const titel = document.createElement("h2");
  titel.textContent = "Lernzielkontrolle";
  kopf.appendChild(titel);
  const kennung = document.createElement("p");
  kennung.className = "academy-kontrolle-kennung";
  kopf.appendChild(kennung);
  flaeche.appendChild(kopf);

  const liste = document.createElement("ol");
  liste.className = "academy-kontrolle-liste";
  flaeche.appendChild(liste);

  const meldung = document.createElement("p");
  meldung.className = "academy-kontrolle-meldung";
  meldung.setAttribute("role", "status");
  flaeche.appendChild(meldung);

  const abgeben = document.createElement("button");
  abgeben.type = "button";
  abgeben.className = "academy-kontrolle-knopf";
  abgeben.textContent = "Abgeben";
  abgeben.disabled = true;
  flaeche.appendChild(abgeben);

  const schliessen = document.createElement("button");
  schliessen.type = "button";
  schliessen.className = "academy-kontrolle-knopf";
  schliessen.textContent = "Schließen";
  flaeche.appendChild(schliessen);

  document.body.appendChild(flaeche);

  const wahl = {};
  const zeilen = new Map();
  const eingaben = [];
  let wertungLaeuft = false;
  let satz = null;
  let fertig = false;
  let geschlossen = false;
  let vorbereitet = false;

  function zeichneFragen() {
    zeilen.clear();
    eingaben.length = 0;
    if (liste.replaceChildren) liste.replaceChildren();
    else liste.textContent = "";
    if (!satz) return;
    for (const frage of satz.fragen) {
      const punkt = document.createElement("li");
      punkt.className = "academy-kontrolle-frage";
      zeilen.set(frage.id, punkt);
      const fragetext = document.createElement("p");
      fragetext.textContent = frage.text;
      punkt.appendChild(fragetext);
      for (const option of frage.optionen) {
        const zeile = document.createElement("label");
        zeile.className = "academy-kontrolle-option";
        const knopf = document.createElement("input");
        knopf.type = "radio";
        knopf.name = "kontrolle-" + frage.id;
        knopf.value = option.id;
        eingaben.push(knopf);
        const waehlen = function () { if (!fertig) wahl[frage.id] = option.id; };
        if (knopf.addEventListener) knopf.addEventListener("change", waehlen);
        knopf.onchange = waehlen;
        zeile.appendChild(knopf);
        const beschriftung = document.createElement("span");
        beschriftung.textContent = option.text;
        zeile.appendChild(beschriftung);
        punkt.appendChild(zeile);
      }
      liste.appendChild(punkt);
    }
  }

  const api = {
    element: flaeche,
    satz() {
      return satz;
    },
    waehlen(frageId, optionId) {
      if (geschlossen || fertig || wertungLaeuft || !satz) return { ok: false, code: "zustand" };
      const frage = satz.fragen.find((f) => f.id === frageId);
      if (!frage || !frage.optionen.some((o) => o.id === optionId)) return { ok: false, code: "wahl" };
      wahl[frageId] = optionId;
      return { ok: true };
    },
    async starten() {
      if (geschlossen || vorbereitet || wertungLaeuft || (satz && !fertig)) return { ok: false, code: "zustand" };
      vorbereitet = true;
      meldung.textContent = "Kontrolle wird vorbereitet.";
      let antwort = null;
      try {
        antwort = typeof eingabe.starten === "function" ? await eingabe.starten() : null;
      } catch (_fehler) {
        antwort = null;
      }
      vorbereitet = false;
      if (geschlossen) {
        if (antwort?.ok && eingabe.abbrechen) await eingabe.abbrechen(antwort.versuchId);
        return { ok: false, code: "verworfen" };
      }
      const stand = ansicht(antwort);
      if (!stand.ok) {
        satz = null;
        kennung.textContent = "";
        meldung.textContent = fehlerText(stand.code);
        abgeben.disabled = true;
        zeichneFragen();
        return stand;
      }
      satz = stand;
      fertig = false;
      for (const name of Object.keys(wahl)) delete wahl[name];
      kennung.textContent = stand.kennung;
      meldung.textContent = "Der Lernassistent ist während der Kontrolle gesperrt.";
      abgeben.disabled = false;
      zeichneFragen();
      return stand;
    },
    async abgeben() {
      if (!satz || fertig || geschlossen || wertungLaeuft) return { ok: false, code: "zustand" };
      wertungLaeuft = true;
      abgeben.disabled = true;
      for (const knopf of eingaben) knopf.disabled = true;
      let ende = null;
      try {
        ende = typeof eingabe.abschliessen === "function"
          ? await eingabe.abschliessen(satz.versuchId, Object.assign({}, wahl))
          : null;
      } catch (_fehler) {
        ende = null;
      }
      wertungLaeuft = false;
      if (geschlossen) return { ok: false, code: "verworfen" };
      if (!ende || ende.ok !== true || !Number.isInteger(ende.richtig)) {
        abgeben.disabled = false;
        for (const knopf of eingaben) knopf.disabled = false;
        meldung.textContent = fehlerText((ende && ende.code) || "zustand");
        return { ok: false, code: (ende && ende.code) || "zustand" };
      }
      fertig = true;
      for (const detail of Array.isArray(ende.details) ? ende.details : []) {
        const punkt = zeilen.get(detail.id);
        if (!punkt) continue;
        const rueckmeldung = document.createElement("p");
        rueckmeldung.textContent = !wahl[detail.id] ? "Nicht beantwortet." : detail.ok === true ? "Richtig." : "Noch einmal üben.";
        punkt.appendChild(rueckmeldung);
      }
      meldung.textContent = ende.richtig + " von " + ende.von + " richtig." +
        (satz.statisch ? " Statischer Mustersatz." : "");
      return { ok: true, richtig: ende.richtig, von: ende.von };
    },
    schliessen() {
      if (geschlossen) return { offen: false };
      geschlossen = true;
      if (!fertig && (satz || vorbereitet) && eingabe.abbrechen) {
        Promise.resolve(eingabe.abbrechen(satz?.versuchId || "")).catch(() => {});
      }
      if (flaeche.remove) flaeche.remove();
      return { offen: false };
    }
  };

  abgeben.onclick = function () { api.abgeben(); };
  flaeche.athenaSchliessen = () => api.schliessen();
  schliessen.onclick = function () { api.schliessen(); };
  return api;
}

const api = { ansicht, oeffneKontrolle, KENNUNG };
if (typeof module !== "undefined" && module.exports) module.exports = api;
if (typeof window !== "undefined") window.AcademyKontrolle = api;
})();
