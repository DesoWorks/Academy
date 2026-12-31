"use strict";
(function () {

/* Schwebende Tutorfläche des Academy Core, als normales Chatfenster.
   Die Produktfläche bleibt ohne echte Verknüpfung unsichtbar.
   Die Testfläche ist ausdrücklich gekennzeichnet und kein ChatGPT-Dienst.
   Sie schreibt keine Maße in das Modulfenster.

   Fensterzustand über Seitenwechsel: Jede Shell-Ansicht ist ein eigenes Dokument unter demselben
   Ursprung. Position, Größe und Zustand (offen, minimiert, geschlossen) liegen deshalb in
   window.name mit eigenem Präfix. Das übersteht die Navigation im selben Fenster, liegt nur im
   Speicher des Renderers und enthält ausschließlich Geometrie und Zustand, nie Chattext.

   DEV.21: Kopfzeile mit Inline-SVG-Icons, Kopieren für Antworten und Codeblöcke, Darstellungshaken
   rendereTutorMarkdown, Pause während einer Lernzielkontrolle. Die Pause ist nur die Oberfläche.
   Die technische Prüfungssperre liegt unverändert im Kern und greift dort vor jedem Senden.
   Diese Datei erzeugt kein HTML aus Text und führt keine Inhalte aus. */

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

/* Normale Anwendungszustände. Sie erscheinen als ruhiger Hinweis ohne Fehlercode und ohne
   Alarmrolle. "gesperrt" ist kein Hinweis, sondern schaltet die Pause der Oberfläche ein. */
const HINWEISTEXTE = {
  "kein-anbieter": "Der Lernassistent ist gerade nicht verbunden.",
  "konto-inaktiv": "Wähle in den Einstellungen ein angemeldetes Konto aus, um Fragen zu stellen.",
  "datenschutz-offen": "Bestätige in den Einstellungen zuerst den Datenschutzhinweis.",
  "nicht-erreichbar": "Keine Verbindung zum Dienst. Prüfe die Internetverbindung und sende die Frage erneut.",
  "offline": "Keine Verbindung zum Dienst. Prüfe die Internetverbindung und sende die Frage erneut.",
  "voruebergehend": "Der Dienst ist gerade nicht erreichbar. Versuche es in einigen Minuten erneut.",
  "sitzung-ende": "Diese Sitzung ist beendet. Starte einen neuen Chat.",
  "live-gesperrt": "Der Lernassistent ist in dieser Ausgabe nicht freigeschaltet."
};

function hinweisText(code) {
  return Object.prototype.hasOwnProperty.call(HINWEISTEXTE, code) ? HINWEISTEXTE[code] : "";
}

/* DEV.22: Anzeigewerte ohne Platzhalter. Nur echte, nicht leere Zeichenketten werden gezeigt;
   undefined, null, Objekte und deren Textformen fallen weg, statt als Text zu erscheinen. */
const PLATZHALTER = /^(undefined|null|nan|\[object [a-z]+\])$/i;
function anzeigeText(wert, laenge) {
  if (typeof wert !== "string") return "";
  const text = wert.trim();
  if (!text || PLATZHALTER.test(text)) return "";
  return typeof laenge === "number" ? text.slice(0, laenge) : text;
}

/* Fehlerzeile: fehlende Teile werden weggelassen, nie als leeres "Code: " gezeigt. */
function fehlerZeile(code, detail) {
  const kennung = anzeigeText(code, 80);
  const zusatz = anzeigeText(detail, 200);
  let zeile = "Fehler: " + (kennung ? fehlerText(kennung) : "Anfrage nicht abgeschlossen.");
  if (kennung) zeile += " Code: " + kennung;
  if (zusatz) zeile += ". " + zusatz;
  return zeile;
}

const PAUSENTEXT = "Der Lernassistent pausiert während der Lernzielkontrolle. " +
  "Dein bisheriger Chat bleibt erhalten und ist nach der Kontrolle wieder da.";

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

/* Icons als Inline-SVG über createElementNS. Keine externen Dateien, kein HTML aus Zeichenketten.
   Ohne SVG-Unterstützung (Testdokument) bleibt der Knopf über aria-label und title benannt. */
const SVG_NS = "http://www.w3.org/2000/svg";
const ICONS = {
  neu: ["M4 5.5h16v10.5H10l-4.5 3.5V16H4z", "M12 8.25v5", "M9.5 10.75h5"],
  minimieren: ["M6 12h12"],
  wiederherstellen: ["M6.5 6.5h11v11h-11z"],
  schliessen: ["M7 7l10 10", "M17 7L7 17"],
  kopieren: ["M9 9h10v10H9z", "M5 15V5h10"]
};

function svgElement(document, name) {
  if (typeof document.createElementNS !== "function") return null;
  try {
    return document.createElementNS(SVG_NS, name);
  } catch (_fehler) {
    return null;
  }
}

function icon(document, name) {
  const svg = svgElement(document, "svg");
  if (!svg) return null;
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "academy-tutor-icon");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  for (const d of ICONS[name] || []) {
    const pfad = svgElement(document, "path");
    if (!pfad) continue;
    pfad.setAttribute("d", d);
    svg.appendChild(pfad);
  }
  return svg;
}

/* Vorläufige ATHENA-Eule. Platzhalter bis zur endgültigen Fassung von Leonardo.
   Silhouette in currentColor, Augen und Schnabel in der Fensterfläche, lesbar ab 16 px. */
function eule(document, id) {
  const svg = svgElement(document, "svg");
  if (!svg) return null;
  if (id) svg.setAttribute("id", id);
  svg.setAttribute("viewBox", "0 0 32 32");
  svg.setAttribute("class", "athena-eule");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const teile = [
    ["path", { class: "eule-koerper", d: "M7.5 9.5 L9.5 4 L13 7.6 Q16 6.8 19 7.6 L22.5 4 L24.5 9.5 Q26.6 13.6 25.8 19.4 Q24.6 27.6 16 28 Q7.4 27.6 6.2 19.4 Q5.4 13.6 7.5 9.5 Z" }],
    ["circle", { class: "eule-auge", cx: "12", cy: "14.5", r: "3.6" }],
    ["circle", { class: "eule-auge", cx: "20", cy: "14.5", r: "3.6" }],
    ["circle", { class: "eule-pupille", cx: "12", cy: "14.8", r: "1.5" }],
    ["circle", { class: "eule-pupille", cx: "20", cy: "14.8", r: "1.5" }],
    ["path", { class: "eule-auge", d: "M14.6 18.6 L16 21 L17.4 18.6 Z" }],
    ["path", { class: "eule-feder", d: "M12 23.2 Q16 25.4 20 23.2" }]
  ];
  for (const [art, werte] of teile) {
    const teil = svgElement(document, art);
    if (!teil) continue;
    for (const schluessel of Object.keys(werte)) teil.setAttribute(schluessel, werte[schluessel]);
    svg.appendChild(teil);
  }
  return svg;
}

function leeren(el) {
  if (typeof el.replaceChildren === "function") el.replaceChildren();
  else el.textContent = "";
}

let groesseBeobachter = null;

function oeffneTutor(document, optionen) {
  const modus = optionen && optionen.modus;
  if (modus !== "test" && modus !== "echt") return { offen: false, sichtbar: false };
  const alt = document.getElementById("academy-tutor");
  // Ein Neuaufbau im selben Dokument (zum Beispiel neuer Lernkontext) behält den Entwurf und die Pause.
  const entwurf = alt && typeof alt.athenaEntwurf === "function" ? String(alt.athenaEntwurf() || "") : "";
  const altePause = alt && typeof alt.athenaPausiert === "function" ? alt.athenaPausiert() === true : false;
  if (alt && alt.remove) alt.remove();
  const ruf = document.getElementById("academy-tutor-ruf");
  const rufPause = ruf && typeof ruf.athenaPausiert === "function" ? ruf.athenaPausiert() === true : false;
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

  /* Pause der Oberfläche während einer Lernzielkontrolle. Quelle: Aufrufer (Kernstatus gesperrt),
     ein früherer Aufbau im selben Dokument oder eine Sperrantwort des Kerns. */
  // Ein ausdrücklich gelieferter Wert (Kernstatus) hat Vorrang vor der geerbten Pause.
  let pausiert = typeof optionen.pausiert === "boolean" ? optionen.pausiert : (altePause || rufPause);
  let zustandVorPause = pausiert ? fensterZustand : null;

  function merken() {
    schreibeFensterstand(fenster, { x: geom.x, y: geom.y, b: geom.b, h: geom.h, zustand: fensterZustand });
  }

  function spaeter(fn, ms) {
    const planer = typeof fenster.setTimeout === "function" ? fenster.setTimeout.bind(fenster)
      : (typeof setTimeout === "function" ? setTimeout : null);
    if (planer) planer(fn, ms);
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

  /* Kompakter Fensterknopf: nur Icon, Name über aria-label und title. */
  function iconKnopf(name, iconName, aktion) {
    const button = knopf("", aktion, "academy-tutor-knopf academy-tutor-fensterknopf", name);
    const bild = icon(document, iconName);
    if (bild) button.appendChild(bild);
    return button;
  }

  function setzeIcon(button, iconName) {
    leeren(button);
    const bild = icon(document, iconName);
    if (bild) button.appendChild(bild);
  }

  /* Zwischenablage: zuerst die Clipboard-API, sonst die klassische Auswahlkopie. */
  function kopiereAlt(text) {
    try {
      if (typeof document.execCommand !== "function" || !document.body) return false;
      const feld = document.createElement("textarea");
      feld.value = text;
      feld.setAttribute("readonly", "");
      feld.setAttribute("aria-hidden", "true");
      feld.style.position = "fixed";
      feld.style.left = "-9999px";
      feld.style.opacity = "0";
      document.body.appendChild(feld);
      if (typeof feld.select === "function") feld.select();
      const ok = document.execCommand("copy") === true;
      if (feld.remove) feld.remove();
      return ok;
    } catch (_fehler) {
      return false;
    }
  }

  function kopiere(text) {
    const nav = fenster && fenster.navigator;
    if (nav && nav.clipboard && typeof nav.clipboard.writeText === "function") {
      try {
        return Promise.resolve(nav.clipboard.writeText(text)).then(() => true, () => kopiereAlt(text));
      } catch (_fehler) {
        return Promise.resolve(kopiereAlt(text));
      }
    }
    return Promise.resolve(kopiereAlt(text));
  }

  function kopierKnopf(quelle, name) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "academy-tutor-kopieren";
    button.setAttribute("aria-label", name);
    button.setAttribute("title", name);
    const bild = icon(document, "kopieren");
    if (bild) button.appendChild(bild);
    const beschriftung = document.createElement("span");
    beschriftung.className = "academy-tutor-kopieren-text";
    beschriftung.textContent = "Kopieren";
    button.appendChild(beschriftung);
    button.onclick = function () {
      return kopiere(String(quelle() || "")).then(function (ok) {
        beschriftung.textContent = ok ? "Kopiert" : "Nicht kopiert";
        spaeter(function () { beschriftung.textContent = "Kopieren"; }, 1600);
        return ok;
      });
    };
    return button;
  }

  /* Kopf: Eule, Titel, kompakte Statuszeile, drei Fensterknöpfe. Ziehfläche zum Verschieben. */
  const kopf = document.createElement("header");
  kopf.className = "academy-tutor-kopf";
  kopf.setAttribute("title", "Zum Verschieben ziehen");
  const kopfEule = eule(document, "");
  if (kopfEule) {
    kopfEule.setAttribute("class", "athena-eule academy-tutor-kopf-eule");
    kopf.appendChild(kopfEule);
  }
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

  let anzeigeModell = anzeigeText(optionen.modell, 60);
  let anzeigeVerbindung = anzeigeText(optionen.verbindung, 60);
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
  log.setAttribute("aria-label", "Chatverlauf");
  log.setAttribute("tabindex", "0");
  const leer = document.createElement("p");
  leer.className = "academy-tutor-leer";
  leer.textContent = "Stelle eine Frage zum aktuellen Lernstoff.";

  const pauseAnzeige = document.createElement("div");
  pauseAnzeige.className = "academy-tutor-pause";
  pauseAnzeige.setAttribute("role", "status");
  pauseAnzeige.hidden = true;
  const pauseTitel = document.createElement("p");
  pauseTitel.className = "academy-tutor-pause-titel";
  pauseTitel.textContent = "Pause während der Lernzielkontrolle";
  const pauseText = document.createElement("p");
  pauseText.className = "academy-tutor-pause-text";
  pauseText.textContent = PAUSENTEXT;
  pauseAnzeige.appendChild(pauseTitel);
  pauseAnzeige.appendChild(pauseText);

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
    if (eingabe.disabled) return;
    if (typeof eingabe.focus === "function") {
      try { eingabe.focus({ preventScroll: true }); } catch (_fehler) { /* kein Fokus möglich */ }
    }
  }

  function sendeEingabe() {
    if (pausiert || chatwechsel || zustand.lesen().laedt) return;
    const text = String(eingabe.value || "");
    if (!text.trim()) {
      fokusEingabe();
      return;
    }
    eingabe.value = "";
    api.fragen(text);
    fokusEingabe();
  }

  /* Tastatur der Eingabe. Als eigene Funktion, damit sie ohne Browser prüfbar ist. */
  function eingabeTaste(event) {
    if (!tasteSendet(event)) return false;
    if (event.preventDefault) event.preventDefault();
    sendeEingabe();
    return true;
  }

  const senden = knopf("Senden", sendeEingabe, "academy-tutor-knopf academy-tutor-senden");
  const abbrechen = knopf("Abbrechen", function () { api.abbrechen(); fokusEingabe(); },
    "academy-tutor-knopf academy-tutor-abbrechen", "Antwort abbrechen");
  abbrechen.disabled = true;
  abbrechen.hidden = true;
  ladezeile.appendChild(ladeAnzeige);
  ladezeile.appendChild(abbrechen);

  const eingabezeile = document.createElement("div");
  eingabezeile.className = "academy-tutor-eingabezeile";
  eingabezeile.appendChild(eingabe);
  eingabezeile.appendChild(senden);

  koerper.appendChild(log);
  koerper.appendChild(pauseAnzeige);
  koerper.appendChild(ladezeile);
  koerper.appendChild(hinweisAnzeige);
  koerper.appendChild(fehlerAnzeige);
  koerper.appendChild(eingabezeile);

  let neuKnopf = null;

  function zeichneZustand() {
    const stand = zustand.lesen();
    const hinweisCode = stand.fehler ? hinweisText(stand.fehler) : "";
    const echterFehler = stand.fehler && !hinweisCode && stand.fehler !== "gesperrt";
    ladeAnzeige.hidden = !stand.laedt;
    ladeAnzeige.textContent = stand.laedt ? "Antwort wird geladen." : "";
    abbrechen.hidden = !stand.laedt;
    abbrechen.disabled = !stand.laedt;
    const hinweis = pausiert ? "" : (abgebrochen ? "Antwort abgebrochen. Du kannst die Frage erneut senden." : hinweisCode);
    hinweisAnzeige.hidden = !hinweis;
    hinweisAnzeige.textContent = hinweis;
    fehlerAnzeige.hidden = pausiert || !echterFehler;
    fehlerAnzeige.textContent = echterFehler ? fehlerZeile(stand.fehler, fehlerDetail) : "";
    senden.disabled = stand.laedt || chatwechsel || pausiert;
    if (neuKnopf) neuKnopf.disabled = chatwechsel || pausiert;
    flaeche.setAttribute("aria-busy", stand.laedt ? "true" : "false");
  }

  /* Während der Pause bleibt der Verlauf im Zustand (texte), wird aber nicht angezeigt. */
  function zeichnePause() {
    log.hidden = pausiert;
    log.setAttribute("aria-hidden", pausiert ? "true" : "false");
    log.setAttribute("tabindex", pausiert ? "-1" : "0");
    pauseAnzeige.hidden = !pausiert;
    eingabe.disabled = pausiert;
    eingabe.setAttribute("aria-disabled", pausiert ? "true" : "false");
    flaeche.setAttribute("data-pausiert", pausiert ? "true" : "false");
  }

  function zeigeRuf() {
    const wieder = document.createElement("button");
    wieder.id = "academy-tutor-ruf";
    wieder.type = "button";
    wieder.className = "academy-tutor-ruf athena-ruf";
    const name = modus === "test" ? "Lernassistent öffnen, Testadapter" : "Lernassistent öffnen";
    wieder.setAttribute("aria-label", name);
    wieder.setAttribute("title", name);
    const bild = eule(document, "athena-eule");
    if (bild) wieder.appendChild(bild);
    const beschriftung = document.createElement("span");
    beschriftung.className = "academy-tutor-unsichtbar";
    beschriftung.textContent = modus === "test" ? "Lernassistent, Testadapter" : "Lernassistent";
    wieder.appendChild(beschriftung);
    // Auch geschlossen nimmt der Ruf die Pause entgegen, damit ein Wiederöffnen sie kennt.
    wieder.athenaPausiert = () => pausiert;
    wieder.athenaPause = function (an) {
      pausiert = an === true;
      return { pausiert };
    };
    wieder.onclick = function () {
      const neu = oeffneTutor(document, Object.assign({}, optionen, { oeffnen: true, pausiert: pausiert }));
      if (neu && typeof neu.fokus === "function") neu.fokus();
    };
    document.body.appendChild(wieder);
    return wieder;
  }

  const minKnopf = iconKnopf("Minimieren", "minimieren", function () {
    if (flaeche.getAttribute("aria-expanded") === "false") {
      api.wiederherstellen();
      fokusEingabe();
    } else {
      api.minimieren();
    }
  });

  function setzeMinKnopf(minimiert) {
    const name = minimiert ? "Wiederherstellen" : "Minimieren";
    setzeIcon(minKnopf, minimiert ? "wiederherstellen" : "minimieren");
    minKnopf.setAttribute("aria-label", name);
    minKnopf.setAttribute("title", name);
  }

  function verlaufNachholen() {
    if (texte.length || typeof optionen.verlaufHolen !== "function") return;
    let anfrage;
    try {
      anfrage = Promise.resolve(optionen.verlaufHolen());
    } catch (_fehler) {
      return;
    }
    anfrage.then(function (antwort) {
      if (pausiert || texte.length) return;
      if (uebernimmVerlauf(texte, antwort).ok) zeichneLog();
    }).catch(function () { /* Verlauf bleibt leer, kein Hinweis nötig */ });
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
      if (angaben && typeof angaben.modell === "string") anzeigeModell = anzeigeText(angaben.modell, 60);
      if (angaben && typeof angaben.verbindung === "string") anzeigeVerbindung = anzeigeText(angaben.verbindung, 60);
      zeichneStatus();
      return { modell: anzeigeModell, verbindung: anzeigeVerbindung };
    },
    zustand() {
      return zustand.lesen();
    },
    taste(event) {
      return eingabeTaste(event);
    },
    pausiert() {
      return pausiert;
    },
    /* Lernzielkontrolle beginnt: Eingabe und Senden sofort aus, laufende Anfrage verworfen,
       Verlauf bleibt im Speicher, wird aber nicht gezeigt. Der Fensterzustand wird gemerkt. */
    pausieren() {
      if (pausiert) return { pausiert: true };
      pausiert = true;
      zustandVorPause = api.offen ? fensterZustand : null;
      if (zustand.lesen().laedt) {
        api.abbrechen();
        abgebrochen = false;
      }
      zeichnePause();
      zeichneZustand();
      return { pausiert: true };
    },
    /* Kontrolle beendet: vorheriger Fensterzustand und Chat kommen zurück. Ob wirklich wieder
       gefragt werden darf, entscheidet weiterhin der Kern bei jeder Anfrage. */
    fortsetzen() {
      if (!pausiert) return { pausiert: false };
      pausiert = false;
      if (api.offen && zustandVorPause === "minimiert") api.minimieren();
      else if (api.offen && zustandVorPause === "offen" && fensterZustand === "minimiert") api.wiederherstellen();
      zustandVorPause = null;
      zeichnePause();
      zeichneLog();
      zeichneZustand();
      verlaufNachholen();
      return { pausiert: false };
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
      if (pausiert) return { ok: false, code: "gesperrt" };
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
      // Oberflächenseitige Pause: während der Kontrolle verlässt keine Frage den Renderer.
      // Die Sperre des Kerns bleibt davon unabhängig die maßgebliche Prüfung.
      if (pausiert) return { ok: false, code: "gesperrt" };
      if (chatwechsel) return { ok: false, code: "laeuft" };
      const sauber = String(text || "").trim();
      if (!sauber) return { ok: false, code: "leer" };
      const start = zustand.starten();
      if (!start.ok) return start;
      const lauf = start.lauf;
      abgebrochen = false;
      fehlerDetail = "";
      const frageEintrag = { rolle: "lernende", text: sauber };
      texte.push(frageEintrag);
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
        // Normale Zustände zeigen nur den eigenen Hinweis, nie die technische Meldung.
        fehlerDetail = !hinweisText(code) && antwort && typeof antwort.meldung === "string" ? antwort.meldung.slice(0, 200) : "";
        zustand.fehlschlag(lauf, code);
        if (code === "gesperrt") {
          // Der Kern hat abgelehnt: die unbeantwortete Frage nicht im Chat stehen lassen.
          const stelle = texte.lastIndexOf(frageEintrag);
          if (stelle >= 0) texte.splice(stelle, 1);
          eingabe.value = eingabe.value || sauber;
          zeichneLog();
          api.pausieren();
        }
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

  neuKnopf = iconKnopf("Neuer Chat", "neu", function () {
    api.neuerChat().then(function () { fokusEingabe(); });
  });
  aktionen.appendChild(neuKnopf);
  aktionen.appendChild(minKnopf);
  aktionen.appendChild(iconKnopf("Schließen", "schliessen", function () { api.schliessen(); }));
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
  flaeche.athenaPausiert = () => pausiert;
  flaeche.athenaPause = function (an) {
    return an === true ? api.pausieren() : api.fortsetzen();
  };

  /* Darstellung einer Tutorantwort. Gibt es eine globale Funktion rendereTutorMarkdown
     (TERMINUS, athena-markdown.js), wird ihr DOM-Knoten eingesetzt. Ein String wird nie als
     HTML eingesetzt, sondern als Text. Ohne Funktion bleibt es Text mit Zeilenumbrüchen. */
  function markdownKnoten(text) {
    const global = typeof globalThis !== "undefined" ? globalThis : null;
    const fn = (global && global.rendereTutorMarkdown) || (fenster && fenster.rendereTutorMarkdown);
    if (typeof fn !== "function") return null;
    try {
      const ergebnis = fn(text, document);
      if (ergebnis && typeof ergebnis === "object" && typeof ergebnis.nodeType === "number") return ergebnis;
    } catch (_fehler) { /* Rückfall auf Text */ }
    return null;
  }

  /* Codeblöcke im gerenderten Inhalt bekommen einen eigenen Kopierknopf. */
  function codeKnoepfe(behaelter) {
    if (typeof behaelter.querySelectorAll !== "function") return;
    let bloecke;
    try {
      bloecke = Array.from(behaelter.querySelectorAll("pre"));
    } catch (_fehler) {
      return;
    }
    for (const pre of bloecke) {
      const eltern = pre.parentNode;
      if (!eltern || typeof eltern.insertBefore !== "function") continue;
      const huelle = document.createElement("div");
      huelle.className = "academy-tutor-code";
      eltern.insertBefore(huelle, pre);
      huelle.appendChild(pre);
      const code = (typeof pre.querySelector === "function" && pre.querySelector("code")) || pre;
      huelle.appendChild(kopierKnopf(() => code.textContent || "", "Code kopieren"));
    }
  }

  function zeichneLog() {
    leeren(log);
    if (!texte.length) log.appendChild(leer);
    for (const eintrag of texte) {
      const lernende = eintrag.rolle === "lernende";
      const zeile = document.createElement("div");
      zeile.className = "academy-tutor-nachricht " + (lernende ? "ist-lernende" : "ist-tutor");
      const absender = document.createElement("span");
      absender.className = "academy-tutor-absender";
      absender.textContent = lernende ? "Du" : (modus === "test" ? "Testadapter" : "Lernassistent");
      zeile.appendChild(absender);
      const inhalt = document.createElement("div");
      const knoten = lernende ? null : markdownKnoten(eintrag.text);
      if (knoten) {
        inhalt.className = "academy-tutor-text ist-markdown";
        inhalt.appendChild(knoten);
        codeKnoepfe(inhalt);
      } else {
        inhalt.className = lernende ? "academy-tutor-text" : "academy-tutor-text ist-klartext";
        inhalt.textContent = eintrag.text;
      }
      zeile.appendChild(inhalt);
      if (!lernende) {
        const werkzeuge = document.createElement("div");
        werkzeuge.className = "academy-tutor-werkzeuge";
        const text = eintrag.text;
        werkzeuge.appendChild(kopierKnopf(() => text, "Antwort kopieren"));
        zeile.appendChild(werkzeuge);
      }
      log.appendChild(zeile);
    }
    if (typeof log.scrollHeight === "number") log.scrollTop = log.scrollHeight;
  }

  zeichneStatus();
  zeichneLog();
  zeichnePause();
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
    eingabe.addEventListener("keydown", eingabeTaste);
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
