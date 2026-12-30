"use strict";
(function () {

/* Schwebende Tutorfläche des Academy Core, als normales Chatfenster.
   Die Produktfläche bleibt ohne echte Verknüpfung unsichtbar.
   Die Testfläche ist ausdrücklich gekennzeichnet und kein ChatGPT-Dienst.
   Sie schreibt keine Maße in das Modulfenster.

   Fensterzustand über Seitenwechsel: Jede Shell-Ansicht ist ein eigenes Dokument unter demselben
   Ursprung. Position, Größe und Zustand (offen, minimiert, geschlossen) liegen deshalb in
   window.name mit eigenem Präfix. Das übersteht die Navigation im selben Fenster, liegt nur im
   Speicher des Renderers und enthält ausschließlich Geometrie und Zustand, nie Chattext. */

function zeichneTutor(document, status) {
  const alt = document.getElementById("academy-tutor");
  if (!status || status.sichtbar !== true || status.echt !== true || status.test === true) {
    if (alt && alt.remove) alt.remove();
    return { sichtbar: false };
  }
  if (alt) return { sichtbar: true };
  return oeffneTutor(document, { modus: "echt" });
}

function zahl(wert, fallback) {
  const n = parseFloat(wert);
  return Number.isFinite(n) ? n : fallback;
}

function klemme(wert, min, max) {
  return Math.min(max, Math.max(min, wert));
}

/* Reine Zustandslogik der Anfrage, ohne DOM und ohne Electron prüfbar.
   Laden und Fehler sind getrennte Felder: ein neuer Lauf löscht den alten Fehler,
   ein Fehler beendet das Laden. Abbrechen und Neuer Chat verwerfen späte Antworten. */
function erstelleTutorZustand() {
  let laufNummer = 0;
  let aktiv = 0;
  let fehler = null;

  function lesen() {
    return { laedt: aktiv !== 0, fehler: fehler, lauf: aktiv };
  }

  return {
    lesen,
    starten() {
      if (aktiv !== 0) return { ok: false, code: "laeuft" };
      laufNummer += 1;
      aktiv = laufNummer;
      fehler = null;
      return { ok: true, lauf: aktiv };
    },
    gueltig(lauf) {
      return lauf !== 0 && lauf === aktiv;
    },
    erfolg(lauf) {
      if (lauf === 0 || lauf !== aktiv) return { ok: false, code: "verworfen" };
      aktiv = 0;
      return { ok: true };
    },
    fehlschlag(lauf, code) {
      if (lauf === 0 || lauf !== aktiv) return { ok: false, code: "verworfen" };
      aktiv = 0;
      fehler = String(code || "anbieter");
      return { ok: true };
    },
    abbrechen() {
      if (aktiv === 0) return { ok: false, code: "nichts-offen" };
      aktiv = 0;
      return { ok: true };
    },
    zuruecksetzen() {
      aktiv = 0;
      fehler = null;
      return lesen();
    }
  };
}

const FEHLERTEXTE = {
  "kein-anbieter": "Kein Dienst verbunden.",
  "nicht-zulaessig": "Die Anfrage ist in diesem Zustand nicht zulässig.",
  "gesperrt": "Während der Lernzielkontrolle ist der Lernassistent gesperrt.",
  "unbrauchbar": "Die Antwort war nicht verwendbar.",
  "anbieter": "Keine Antwort vom Dienst."
};

function fehlerText(code) {
  return FEHLERTEXTE[code] || "Anfrage nicht abgeschlossen (" + code + ").";
}

/* Enter sendet, Shift+Enter bricht die Zeile um. Während einer Eingabemethoden-Komposition
   und mit Strg, Alt oder Meta sendet Enter nicht. */
function tasteSendet(event) {
  if (!event || event.key !== "Enter") return false;
  if (event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return false;
  if (event.isComposing || event.keyCode === 229) return false;
  return true;
}

/* Ansichtswechsel: jede Shell-Ansicht ist ein eigenes Dokument, das Renderer-Array geht beim
   Wechsel verloren. Der Verlauf lebt nur im Speicher des Hauptprozesses und wird beim Aufbau
   der neuen Ansicht zurückgeholt. Diese Funktion übernimmt ihn rein, ohne DOM und ohne Platte.
   Ungültige oder gesperrte Antworten lassen das Ziel unverändert. */
const MAX_VERLAUF = 12;

function uebernimmVerlauf(ziel, antwort) {
  if (!Array.isArray(ziel)) return { ok: false, code: "ziel" };
  if (!antwort || antwort.ok !== true || !Array.isArray(antwort.verlauf)) {
    return { ok: false, code: (antwort && antwort.code) || "kein-verlauf", anzahl: ziel.length };
  }
  const sauber = [];
  for (const eintrag of antwort.verlauf) {
    if (!eintrag || (eintrag.rolle !== "lernende" && eintrag.rolle !== "tutor")) continue;
    if (typeof eintrag.text !== "string") continue;
    sauber.push({ rolle: eintrag.rolle, text: eintrag.text.slice(0, 400) });
  }
  const behalten = sauber.slice(Math.max(0, sauber.length - MAX_VERLAUF));
  ziel.splice(0, ziel.length, ...behalten);
  return { ok: true, anzahl: ziel.length };
}

/* Fensterzustand in window.name. Fremde Inhalte in window.name werden nie überschrieben. */
const STAND_PRAEFIX = "academy-tutor:v1:";
const ZUSTAENDE = ["offen", "minimiert", "geschlossen"];

function liesFensterstand(fenster) {
  try {
    const name = fenster && typeof fenster.name === "string" ? fenster.name : "";
    if (name.indexOf(STAND_PRAEFIX) !== 0) return null;
    const roh = JSON.parse(name.slice(STAND_PRAEFIX.length));
    if (!roh || typeof roh !== "object") return null;
    const stand = { zustand: ZUSTAENDE.includes(roh.zustand) ? roh.zustand : "offen" };
    for (const feld of ["x", "y", "b", "h"]) {
      if (typeof roh[feld] === "number" && Number.isFinite(roh[feld])) stand[feld] = roh[feld];
    }
    return stand;
  } catch (_fehler) {
    return null;
  }
}

function schreibeFensterstand(fenster, stand) {
  try {
    if (!fenster) return false;
    const name = typeof fenster.name === "string" ? fenster.name : "";
    if (name && name.indexOf(STAND_PRAEFIX) !== 0) return false;
    const sauber = { zustand: ZUSTAENDE.includes(stand.zustand) ? stand.zustand : "offen" };
    for (const feld of ["x", "y", "b", "h"]) {
      if (typeof stand[feld] === "number" && Number.isFinite(stand[feld])) sauber[feld] = Math.round(stand[feld]);
    }
    fenster.name = STAND_PRAEFIX + JSON.stringify(sauber);
    return true;
  } catch (_fehler) {
    return false;
  }
}

/* Schriftgröße der Wurzel, damit Standardmaße mit der Skalierung wachsen. */
function remPx(document) {
  try {
    const view = document.defaultView;
    const wurzel = document.documentElement;
    if (!view || typeof view.getComputedStyle !== "function" || !wurzel) return 16;
    const n = parseFloat(view.getComputedStyle(wurzel).fontSize);
    return Number.isFinite(n) && n > 0 ? n : 16;
  } catch (_fehler) {
    return 16;
  }
}

/* Rechte Kante der Hauptnavigation, damit das Fenster sie beim Start nicht verdeckt. */
function navigationRechts(document) {
  try {
    const nav = typeof document.querySelector === "function" ? document.querySelector(".kopf") : null;
    if (!nav || typeof nav.getBoundingClientRect !== "function") return 0;
    const r = nav.getBoundingClientRect().right;
    return Number.isFinite(r) ? r : 0;
  } catch (_fehler) {
    return 0;
  }
}

function sicherClass(el) {
  if (el.classList && typeof el.classList.add === "function") return;
  const klassen = new Set(String(el.className || "").split(/\s+/).filter(Boolean));
  el.classList = {
    add(name) {
      klassen.add(name);
      el.className = Array.from(klassen).join(" ");
    },
    remove(name) {
      klassen.delete(name);
      el.className = Array.from(klassen).join(" ");
    },
    contains(name) {
      return klassen.has(name);
    }
  };
}

function wurzelKlasse(document, name, an) {
  const wurzel = document.documentElement;
  if (!wurzel || !wurzel.classList || typeof wurzel.classList.add !== "function") return;
  if (an) wurzel.classList.add(name);
  else wurzel.classList.remove(name);
}

let groesseBeobachter = null;

function oeffneTutor(document, optionen) {
  const modus = optionen && optionen.modus;
  if (modus !== "test" && modus !== "echt") return { offen: false, sichtbar: false };
  const alt = document.getElementById("academy-tutor");
  // Ein Neuaufbau im selben Dokument (zum Beispiel neuer Lernkontext) behält den Entwurf.
  const entwurf = alt && typeof alt.athenaEntwurf === "function" ? String(alt.athenaEntwurf() || "") : "";
  if (alt && alt.remove) alt.remove();
  const ruf = document.getElementById("academy-tutor-ruf");
  if (ruf && ruf.remove) ruf.remove();

  const fenster = document.defaultView || { innerWidth: 1280, innerHeight: 800 };
  const texte = Array.isArray(optionen.texte) ? optionen.texte : [];
  const rem = remPx(document);
  const RAND = 8;
  // Freizone rechts unten für Back-to-top (2,9 rem Knopf, 0,9 rem Abstand) mit Luft.
  const RESERVE = Math.round(5 * rem);
  const MIN_B = 280;
  const MIN_H = 240;

  function breiteFenster() { return fenster.innerWidth || 1280; }
  function hoeheFenster() { return fenster.innerHeight || 800; }

  /* Hält das Rechteck im Viewport und rechts unten frei von Back-to-top. */
  function einpassen(x, y, b, h) {
    const W = breiteFenster();
    const H = hoeheFenster();
    b = klemme(b, MIN_B, Math.max(MIN_B, W - 16));
    h = klemme(h, MIN_H, Math.max(MIN_H, H - 16));
    x = klemme(x, 0, Math.max(0, W - b));
    const ueberReserve = x + b > W - RESERVE;
    if (ueberReserve && H - h - RESERVE < 0) h = Math.max(MIN_H, H - RESERVE);
    const maxY = Math.max(0, H - h - (ueberReserve ? RESERVE : 0));
    y = klemme(y, 0, maxY);
    return { x, y, b, h };
  }

  function startRechteck() {
    const W = breiteFenster();
    const H = hoeheFenster();
    let b = Math.round(22.5 * rem);
    const h = Math.min(Math.round(30 * rem), Math.max(MIN_H, H - RESERVE - 16));
    const navRechts = navigationRechts(document);
    const frei = W - navRechts - 32;
    if (frei >= MIN_B) b = Math.min(b, frei);
    return einpassen(W - b - 16, H - h - RESERVE, b, h);
  }

  const gespeichert = liesFensterstand(fenster);
  let geom = startRechteck();
  if (gespeichert && ["x", "y", "b", "h"].every((k) => typeof gespeichert[k] === "number")) {
    geom = einpassen(gespeichert.x, gespeichert.y, gespeichert.b, gespeichert.h);
  }
  let fensterZustand = gespeichert ? gespeichert.zustand : "offen";
  if (optionen.oeffnen === true) fensterZustand = "offen";

  function merken() {
    schreibeFensterstand(fenster, { x: geom.x, y: geom.y, b: geom.b, h: geom.h, zustand: fensterZustand });
  }

  const flaeche = document.createElement("section");
  flaeche.id = "academy-tutor";
  flaeche.className = "academy-tutor";
  sicherClass(flaeche);
  if (modus === "test") flaeche.classList.add("ist-test");
  flaeche.setAttribute("role", "dialog");
  flaeche.setAttribute("aria-label", modus === "test" ? "Lernassistent, Testadapter" : "Lernassistent");
  flaeche.setAttribute("aria-expanded", "true");
  flaeche.style.position = "fixed";

  function anwenden() {
    flaeche.style.left = geom.x + "px";
    flaeche.style.top = geom.y + "px";
    flaeche.style.width = geom.b + "px";
    flaeche.style.height = geom.h + "px";
  }
  anwenden();

  function knopf(label, aktion, klasse, name) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = klasse || "academy-tutor-knopf";
    button.textContent = label;
    if (name) {
      button.setAttribute("aria-label", name);
      button.setAttribute("title", name);
    }
    button.onclick = aktion;
    return button;
  }

  /* Kopf: Titel, kompakte Statuszeile, drei kompakte Fensterknöpfe. Ziehfläche zum Verschieben. */
  const kopf = document.createElement("header");
  kopf.className = "academy-tutor-kopf";
  kopf.setAttribute("title", "Zum Verschieben ziehen");
  const titelblock = document.createElement("div");
  titelblock.className = "academy-tutor-titelblock";
  const titel = document.createElement("h2");
  titel.textContent = "Lernassistent";
  titelblock.appendChild(titel);
  if (modus === "test") {
    const hinweis = document.createElement("p");
    hinweis.className = "academy-tutor-hinweis";
    hinweis.textContent = "Testadapter. Kein ChatGPT.";
    titelblock.appendChild(hinweis);
  }
  // Modell und Verbindung nur, wenn der Aufrufer sie liefert. Nichts wird erfunden.
  const statuszeile = document.createElement("p");
  statuszeile.className = "academy-tutor-status";
  statuszeile.hidden = true;
  titelblock.appendChild(statuszeile);
  kopf.appendChild(titelblock);
  const aktionen = document.createElement("div");
  aktionen.className = "academy-tutor-aktionen";
  kopf.appendChild(aktionen);

  let anzeigeModell = typeof optionen.modell === "string" ? optionen.modell.slice(0, 60) : "";
  let anzeigeVerbindung = typeof optionen.verbindung === "string" ? optionen.verbindung.slice(0, 60) : "";
  function zeichneStatus() {
    const teile = [anzeigeModell, anzeigeVerbindung].filter(Boolean);
    statuszeile.hidden = teile.length === 0;
    statuszeile.textContent = teile.join(" · ");
  }

  const koerper = document.createElement("div");
  koerper.className = "academy-tutor-koerper";
  const log = document.createElement("div");
  log.className = "academy-tutor-log";
  log.setAttribute("role", "log");
  log.setAttribute("aria-live", "polite");
  log.setAttribute("tabindex", "0");
  const leer = document.createElement("p");
  leer.className = "academy-tutor-leer";
  leer.textContent = "Stelle eine Frage zum aktuellen Lernstoff.";

  const eingabe = document.createElement("textarea");
  eingabe.className = "academy-tutor-eingabe";
  eingabe.setAttribute("aria-label", "Frage an den Lernassistenten");
  eingabe.setAttribute("placeholder", "Frage eingeben. Enter sendet, Shift+Enter neue Zeile.");
  eingabe.setAttribute("rows", "2");
  eingabe.value = entwurf;
  const zustand = erstelleTutorZustand();
  let chatwechsel = false;
  let abgebrochen = false;
  let fehlerDetail = "";

  const ladezeile = document.createElement("div");
  ladezeile.className = "academy-tutor-ladezeile";
  const ladeAnzeige = document.createElement("p");
  ladeAnzeige.className = "academy-tutor-laden";
  ladeAnzeige.setAttribute("role", "status");
  ladeAnzeige.hidden = true;
  const hinweisAnzeige = document.createElement("p");
  hinweisAnzeige.className = "academy-tutor-meldung";
  hinweisAnzeige.setAttribute("role", "status");
  hinweisAnzeige.hidden = true;
  const fehlerAnzeige = document.createElement("p");
  fehlerAnzeige.className = "academy-tutor-fehler";
  fehlerAnzeige.setAttribute("role", "alert");
  fehlerAnzeige.hidden = true;

  function fokusEingabe() {
    if (typeof eingabe.focus === "function") {
      try { eingabe.focus({ preventScroll: true }); } catch (_fehler) { /* kein Fokus möglich */ }
    }
  }

  function sendeEingabe() {
    if (chatwechsel || zustand.lesen().laedt) return;
    const text = String(eingabe.value || "");
    if (!text.trim()) {
      fokusEingabe();
      return;
    }
    eingabe.value = "";
    api.fragen(text);
    fokusEingabe();
  }

  const senden = knopf("Senden", sendeEingabe, "academy-tutor-knopf academy-tutor-senden");
  const abbrechen = knopf("Abbrechen", function () { api.abbrechen(); fokusEingabe(); });
  abbrechen.disabled = true;
  abbrechen.hidden = true;
  ladezeile.appendChild(ladeAnzeige);
  ladezeile.appendChild(abbrechen);

  const eingabezeile = document.createElement("div");
  eingabezeile.className = "academy-tutor-eingabezeile";
  eingabezeile.appendChild(eingabe);
  eingabezeile.appendChild(senden);

  koerper.appendChild(log);
  koerper.appendChild(ladezeile);
  koerper.appendChild(hinweisAnzeige);
  koerper.appendChild(fehlerAnzeige);
  koerper.appendChild(eingabezeile);

  function zeichneZustand() {
    const stand = zustand.lesen();
    ladeAnzeige.hidden = !stand.laedt;
    ladeAnzeige.textContent = stand.laedt ? "Antwort wird geladen." : "";
    abbrechen.hidden = !stand.laedt;
    abbrechen.disabled = !stand.laedt;
    hinweisAnzeige.hidden = !abgebrochen;
    hinweisAnzeige.textContent = abgebrochen ? "Anfrage abgebrochen. Es wurde keine Antwort übernommen." : "";
    fehlerAnzeige.hidden = !stand.fehler;
    fehlerAnzeige.textContent = stand.fehler
      ? "Fehler: " + fehlerText(stand.fehler) + " Code: " + stand.fehler + (fehlerDetail ? ". " + fehlerDetail : "")
      : "";
    senden.disabled = stand.laedt || chatwechsel;
    flaeche.setAttribute("aria-busy", stand.laedt ? "true" : "false");
  }

  function zeigeRuf() {
    const wieder = document.createElement("button");
    wieder.id = "academy-tutor-ruf";
    wieder.type = "button";
    wieder.className = "academy-tutor-ruf";
    wieder.textContent = modus === "test" ? "Lernassistent, Testadapter" : "Lernassistent";
    wieder.onclick = function () {
      const neu = oeffneTutor(document, Object.assign({}, optionen, { oeffnen: true }));
      if (neu && typeof neu.fokus === "function") neu.fokus();
    };
    document.body.appendChild(wieder);
    return wieder;
  }

  const minKnopf = knopf("–", function () {
    if (flaeche.getAttribute("aria-expanded") === "false") {
      api.wiederherstellen();
      fokusEingabe();
    } else {
      api.minimieren();
    }
  }, "academy-tutor-knopf academy-tutor-fensterknopf", "Minimieren");

  function setzeMinKnopf(minimiert) {
    const name = minimiert ? "Wiederherstellen" : "Minimieren";
    minKnopf.textContent = minimiert ? "▢" : "–";
    minKnopf.setAttribute("aria-label", name);
    minKnopf.setAttribute("title", name);
  }

  const api = {
    offen: true,
    sichtbar: true,
    modus: modus,
    element: flaeche,
    bewegen(x, y) {
      geom = einpassen(x, y, geom.b, geom.h);
      anwenden();
      merken();
      return { left: flaeche.style.left, top: flaeche.style.top };
    },
    groesse(breite, hoehe) {
      geom = einpassen(geom.x, geom.y, breite, hoehe);
      anwenden();
      merken();
      return { width: flaeche.style.width, height: flaeche.style.height };
    },
    minimieren() {
      flaeche.classList.add("ist-min");
      koerper.hidden = true;
      flaeche.setAttribute("aria-expanded", "false");
      setzeMinKnopf(true);
      if (api.offen) fensterZustand = "minimiert";
      merken();
      return { minimiert: true };
    },
    wiederherstellen() {
      flaeche.classList.remove("ist-min");
      koerper.hidden = false;
      flaeche.setAttribute("aria-expanded", "true");
      setzeMinKnopf(false);
      if (api.offen) fensterZustand = "offen";
      merken();
      return { minimiert: false };
    },
    schliessen() {
      api.abbrechen();
      if (flaeche.remove) flaeche.remove();
      api.offen = false;
      api.sichtbar = false;
      fensterZustand = "geschlossen";
      merken();
      zeigeRuf();
      return { offen: false, texte: texte.slice() };
    },
    fokus() {
      fokusEingabe();
    },
    fensterstand() {
      return { left: geom.x, top: geom.y, width: geom.b, height: geom.h, zustand: fensterZustand };
    },
    setzeStatus(angaben) {
      if (angaben && typeof angaben.modell === "string") anzeigeModell = angaben.modell.slice(0, 60);
      if (angaben && typeof angaben.verbindung === "string") anzeigeVerbindung = angaben.verbindung.slice(0, 60);
      zeichneStatus();
      return { modell: anzeigeModell, verbindung: anzeigeVerbindung };
    },
    zustand() {
      return zustand.lesen();
    },
    abbrechen() {
      const ergebnis = zustand.abbrechen();
      if (ergebnis.ok) {
        abgebrochen = true;
        if (optionen.abbrechen) Promise.resolve(optionen.abbrechen()).catch(() => {});
      }
      zeichneZustand();
      return ergebnis;
    },
    async neuerChat() {
      if (chatwechsel) return { ok: false, code: "laeuft" };
      chatwechsel = true;
      abgebrochen = false;
      fehlerDetail = "";
      zustand.zuruecksetzen();
      zeichneZustand();
      try {
        if (typeof optionen.neuerChat === "function") {
          const ergebnis = await optionen.neuerChat();
          if (!ergebnis?.ok) return ergebnis || { ok: false, code: "anbieter" };
        }
        texte.splice(0, texte.length);
        eingabe.value = "";
        zeichneLog();
        return { ok: true, texte: texte.slice() };
      } catch {
        return { ok: false, code: "anbieter" };
      } finally {
        chatwechsel = false;
        zeichneZustand();
      }
    },
    async fragen(text) {
      if (chatwechsel) return { ok: false, code: "laeuft" };
      const sauber = String(text || "").trim();
      if (!sauber) return { ok: false, code: "leer" };
      const start = zustand.starten();
      if (!start.ok) return start;
      const lauf = start.lauf;
      abgebrochen = false;
      fehlerDetail = "";
      texte.push({ rolle: "lernende", text: sauber });
      zeichneLog();
      zeichneZustand();
      if (typeof optionen.fragen !== "function") {
        zustand.fehlschlag(lauf, "kein-anbieter");
        zeichneZustand();
        return { ok: false, code: "kein-anbieter" };
      }
      let antwort;
      try {
        antwort = await optionen.fragen(sauber);
      } catch (_fehler) {
        antwort = null;
      }
      if (!zustand.gueltig(lauf)) return { ok: false, code: "verworfen" };
      const brauchbar = antwort && antwort.ok === true && typeof antwort.text === "string" &&
        (modus === "test" ? antwort.test === true : antwort.test !== true);
      if (!brauchbar) {
        const code = antwort && antwort.ok !== true && antwort.code ? antwort.code
          : (antwort && antwort.ok === true ? "unbrauchbar" : "anbieter");
        // Eine vom Dienst gelieferte Klartextmeldung wird gekürzt mit angezeigt, sonst nur der Code.
        fehlerDetail = antwort && typeof antwort.meldung === "string" ? antwort.meldung.slice(0, 200) : "";
        zustand.fehlschlag(lauf, code);
        zeichneZustand();
        return { ok: false, code: code };
      }
      zustand.erfolg(lauf);
      texte.push({ rolle: "tutor", text: antwort.text });
      zeichneLog();
      zeichneZustand();
      return antwort;
    }
  };

  aktionen.appendChild(knopf("Neu", function () {
    api.neuerChat().then(function () { fokusEingabe(); });
  }, "academy-tutor-knopf academy-tutor-fensterknopf", "Neuer Chat"));
  aktionen.appendChild(minKnopf);
  aktionen.appendChild(knopf("×", function () { api.schliessen(); },
    "academy-tutor-knopf academy-tutor-fensterknopf", "Schließen"));
  flaeche.appendChild(kopf);
  flaeche.appendChild(koerper);

  /* Größenänderung an allen vier Rändern und Ecken. Die Ecke rechts unten ist zusätzlich
     per Tastatur bedienbar: Pfeiltasten ändern die Größe, Shift+Pfeiltasten verschieben. */
  const RICHTUNGEN = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];
  const raender = {};
  for (const richtung of RICHTUNGEN) {
    const rand = document.createElement("div");
    rand.className = "academy-tutor-rand rand-" + richtung;
    rand.setAttribute("aria-hidden", "true");
    raender[richtung] = rand;
    flaeche.appendChild(rand);
  }
  const griff = document.createElement("button");
  griff.type = "button";
  griff.className = "academy-tutor-griff";
  griff.setAttribute("aria-label", "Größe ändern. Pfeiltasten ändern die Größe, Shift und Pfeiltasten verschieben das Fenster.");
  griff.setAttribute("title", "Größe ändern");
  flaeche.appendChild(griff);

  flaeche.athenaAbbrechen = () => api.abbrechen();
  flaeche.athenaEntwurf = () => eingabe.value;
  zeichneStatus();
  zeichneLog();
  zeichneZustand();

  /* Ziehen: Pointer-Capture hält die Bewegung auch über dem Modul-iframe fest. Zusätzlich
     schaltet die Wurzelklasse die Zeigerereignisse der iframes ab, solange gezogen wird. */
  function ziehen(event, art, ziel) {
    if (event.button !== undefined && event.button !== 0) return;
    const startX = event.clientX;
    const startY = event.clientY;
    const start = { x: geom.x, y: geom.y, b: geom.b, h: geom.h };
    if (ziel && typeof ziel.setPointerCapture === "function" && event.pointerId !== undefined) {
      try { ziel.setPointerCapture(event.pointerId); } catch (_fehler) { /* ohne Capture weiter */ }
    }
    wurzelKlasse(document, "academy-tutor-zieht", true);
    function move(ev) {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (art === "bewegen") {
        geom = einpassen(start.x + dx, start.y + dy, start.b, start.h);
      } else {
        let x = start.x;
        let y = start.y;
        let b = start.b;
        let h = start.h;
        const maxB = Math.max(MIN_B, breiteFenster() - 16);
        const maxH = Math.max(MIN_H, hoeheFenster() - 16);
        if (art.includes("e")) b = start.b + dx;
        if (art.includes("s")) h = start.h + dy;
        if (art.includes("w")) {
          b = klemme(start.b - dx, MIN_B, Math.min(maxB, start.x + start.b));
          x = start.x + start.b - b;
        }
        if (art.includes("n")) {
          h = klemme(start.h - dy, MIN_H, Math.min(maxH, start.y + start.h));
          y = start.y + start.h - h;
        }
        geom = einpassen(x, y, b, h);
      }
      anwenden();
    }
    function up() {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", up);
      wurzelKlasse(document, "academy-tutor-zieht", false);
      merken();
    }
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", up);
    document.addEventListener("pointercancel", up);
    if (event.preventDefault) event.preventDefault();
  }

  if (kopf.addEventListener && document.addEventListener) {
    kopf.addEventListener("pointerdown", function (event) {
      const ziel = event.target;
      if (ziel && ziel.closest && ziel.closest("button")) return;
      ziehen(event, "bewegen", kopf);
    });
    for (const richtung of RICHTUNGEN) {
      raender[richtung].addEventListener("pointerdown", function (event) {
        if (flaeche.classList.contains("ist-min") && richtung !== "e" && richtung !== "w") return;
        ziehen(event, richtung, raender[richtung]);
      });
    }
    griff.addEventListener("pointerdown", function (event) { ziehen(event, "se", griff); });
    griff.addEventListener("keydown", function (event) {
      const schritt = Math.round(rem);
      const tasten = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const t = tasten[event.key];
      if (!t) return;
      if (event.preventDefault) event.preventDefault();
      if (event.shiftKey) api.bewegen(geom.x + t[0] * schritt, geom.y + t[1] * schritt);
      else api.groesse(geom.b + t[0] * schritt, geom.h + t[1] * schritt);
    });
    eingabe.addEventListener("keydown", function (event) {
      if (!tasteSendet(event)) return;
      if (event.preventDefault) event.preventDefault();
      sendeEingabe();
    });
  }

  // Fensterwechsel der Größe oder der Skalierung: Rechteck bleibt im Viewport.
  if (typeof fenster.addEventListener === "function") {
    if (groesseBeobachter && typeof fenster.removeEventListener === "function") {
      fenster.removeEventListener("resize", groesseBeobachter);
    }
    groesseBeobachter = function () {
      geom = einpassen(geom.x, geom.y, geom.b, geom.h);
      anwenden();
    };
    fenster.addEventListener("resize", groesseBeobachter);
  }

  function zeichneLog() {
    if (log.replaceChildren) log.replaceChildren();
    else log.textContent = "";
    if (!texte.length) log.appendChild(leer);
    for (const eintrag of texte) {
      const lernende = eintrag.rolle === "lernende";
      const zeile = document.createElement("div");
      zeile.className = "academy-tutor-nachricht " + (lernende ? "ist-lernende" : "ist-tutor");
      const absender = document.createElement("span");
      absender.className = "academy-tutor-absender";
      absender.textContent = lernende ? "Du: " : (modus === "test" ? "Testadapter: " : "Tutor: ");
      const inhalt = document.createElement("span");
      inhalt.className = "academy-tutor-text";
      inhalt.textContent = eintrag.text;
      zeile.appendChild(absender);
      zeile.appendChild(inhalt);
      log.appendChild(zeile);
    }
    if (typeof log.scrollHeight === "number") log.scrollTop = log.scrollHeight;
  }

  // Gespeicherter Zustand gilt auch nach dem Seitenwechsel. Navigation öffnet nichts neu.
  if (fensterZustand === "geschlossen") {
    api.offen = false;
    api.sichtbar = false;
    zeigeRuf();
    return api;
  }
  document.body.appendChild(flaeche);
  if (fensterZustand === "minimiert") api.minimieren();
  else merken();
  return api;
}

const api = { zeichneTutor, oeffneTutor, erstelleTutorZustand, uebernimmVerlauf, tasteSendet, liesFensterstand };
if (typeof module !== "undefined" && module.exports) module.exports = api;
if (typeof window !== "undefined") window.AcademyTutor = api;
})();
