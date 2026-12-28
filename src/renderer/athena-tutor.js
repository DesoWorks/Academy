"use strict";
(function () {

/* Schwebende Tutorfläche des Academy Core.
   Die Produktfläche bleibt ohne echte Verknüpfung unsichtbar.
   Die Testfläche ist ausdrücklich gekennzeichnet und kein ChatGPT-Dienst.
   Sie schreibt keine Maße in das Modulfenster. */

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

function oeffneTutor(document, optionen) {
  const modus = optionen && optionen.modus;
  if (modus !== "test" && modus !== "echt") return { offen: false, sichtbar: false };
  const alt = document.getElementById("academy-tutor");
  if (alt && alt.remove) alt.remove();
  const ruf = document.getElementById("academy-tutor-ruf");
  if (ruf && ruf.remove) ruf.remove();

  const fenster = document.defaultView || { innerWidth: 1280, innerHeight: 800 };
  const texte = Array.isArray(optionen.texte) ? optionen.texte : [];
  const flaeche = document.createElement("section");
  flaeche.id = "academy-tutor";
  flaeche.className = "academy-tutor";
  sicherClass(flaeche);
  flaeche.setAttribute("role", "dialog");
  flaeche.setAttribute("aria-label", modus === "test" ? "Lernassistent, Testadapter" : "Lernassistent");
  flaeche.setAttribute("aria-expanded", "true");
  flaeche.style.position = "fixed";
  flaeche.style.left = "24px";
  flaeche.style.top = "24px";
  flaeche.style.width = "360px";
  flaeche.style.height = "480px";

  const kopf = document.createElement("header");
  kopf.className = "academy-tutor-kopf";
  const titel = document.createElement("h2");
  titel.textContent = "Lernassistent";
  kopf.appendChild(titel);
  if (modus === "test") {
    const hinweis = document.createElement("p");
    hinweis.className = "academy-tutor-hinweis";
    hinweis.textContent = "Testadapter. Kein ChatGPT.";
    kopf.appendChild(hinweis);
  }

  function knopf(label, aktion) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "academy-tutor-knopf";
    button.textContent = label;
    button.onclick = aktion;
    return button;
  }

  const koerper = document.createElement("div");
  koerper.className = "academy-tutor-koerper";
  const log = document.createElement("div");
  log.className = "academy-tutor-log";
  log.setAttribute("role", "log");
  const eingabe = document.createElement("textarea");
  eingabe.className = "academy-tutor-eingabe";
  eingabe.setAttribute("aria-label", "Frage an den Lernassistenten");
  const zustand = erstelleTutorZustand();
  let chatwechsel = false;
  const ladeAnzeige = document.createElement("p");
  ladeAnzeige.className = "academy-tutor-laden";
  ladeAnzeige.setAttribute("role", "status");
  ladeAnzeige.hidden = true;
  const fehlerAnzeige = document.createElement("p");
  fehlerAnzeige.className = "academy-tutor-fehler";
  fehlerAnzeige.setAttribute("role", "alert");
  fehlerAnzeige.hidden = true;
  const senden = knopf("Fragen", function () {
    api.fragen(eingabe.value);
    eingabe.value = "";
  });
  const abbrechen = knopf("Abbrechen", function () { api.abbrechen(); });
  abbrechen.disabled = true;
  koerper.appendChild(log);
  koerper.appendChild(ladeAnzeige);
  koerper.appendChild(fehlerAnzeige);
  koerper.appendChild(eingabe);
  koerper.appendChild(senden);
  koerper.appendChild(abbrechen);

  function zeichneZustand() {
    const stand = zustand.lesen();
    ladeAnzeige.hidden = !stand.laedt;
    ladeAnzeige.textContent = stand.laedt ? "Antwort wird geladen." : "";
    fehlerAnzeige.hidden = !stand.fehler;
    fehlerAnzeige.textContent = stand.fehler ? fehlerText(stand.fehler) : "";
    senden.disabled = stand.laedt || chatwechsel;
    abbrechen.disabled = !stand.laedt;
    flaeche.setAttribute("aria-busy", stand.laedt ? "true" : "false");
  }

  const api = {
    offen: true,
    sichtbar: true,
    modus: modus,
    element: flaeche,
    bewegen(x, y) {
      const breite = zahl(flaeche.style.width, 360);
      const hoehe = zahl(flaeche.style.height, 480);
      const maxX = Math.max(0, (fenster.innerWidth || 1280) - breite);
      const maxY = Math.max(0, (fenster.innerHeight || 800) - hoehe);
      flaeche.style.left = klemme(x, 0, maxX) + "px";
      flaeche.style.top = klemme(y, 0, maxY) + "px";
      return { left: flaeche.style.left, top: flaeche.style.top };
    },
    groesse(breite, hoehe) {
      const maxB = Math.max(280, (fenster.innerWidth || 1280) - 16);
      const maxH = Math.max(240, (fenster.innerHeight || 800) - 16);
      flaeche.style.width = klemme(breite, 280, maxB) + "px";
      flaeche.style.height = klemme(hoehe, 240, maxH) + "px";
      return { width: flaeche.style.width, height: flaeche.style.height };
    },
    minimieren() {
      flaeche.classList.add("ist-min");
      koerper.hidden = true;
      flaeche.setAttribute("aria-expanded", "false");
      return { minimiert: true };
    },
    wiederherstellen() {
      flaeche.classList.remove("ist-min");
      koerper.hidden = false;
      flaeche.setAttribute("aria-expanded", "true");
      return { minimiert: false };
    },
    schliessen() {
      api.abbrechen();
      if (flaeche.remove) flaeche.remove();
      api.offen = false;
      const wieder = document.createElement("button");
      wieder.id = "academy-tutor-ruf";
      wieder.type = "button";
      wieder.className = "academy-tutor-ruf";
      wieder.textContent = modus === "test" ? "Lernassistent, Testadapter" : "Lernassistent";
      wieder.onclick = function () {
        oeffneTutor(document, optionen);
      };
      document.body.appendChild(wieder);
      return { offen: false, texte: texte.slice() };
    },
    zustand() {
      return zustand.lesen();
    },
    abbrechen() {
      const ergebnis = zustand.abbrechen();
      if (ergebnis.ok && optionen.abbrechen) Promise.resolve(optionen.abbrechen()).catch(() => {});
      zeichneZustand();
      return ergebnis;
    },
    async neuerChat() {
      if (chatwechsel) return { ok: false, code: "laeuft" };
      chatwechsel = true;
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

  kopf.appendChild(knopf("Neuer Chat", function () { api.neuerChat(); }));
  kopf.appendChild(knopf("Minimieren", function () {
    if (flaeche.getAttribute("aria-expanded") === "false") api.wiederherstellen();
    else api.minimieren();
  }));
  kopf.appendChild(knopf("Schließen", function () { api.schliessen(); }));
  flaeche.appendChild(kopf);
  flaeche.appendChild(koerper);

  const griff = document.createElement("button");
  griff.type = "button";
  griff.className = "academy-tutor-griff";
  griff.setAttribute("aria-label", "Größe ändern");
  griff.textContent = "Größe";
  flaeche.appendChild(griff);
  document.body.appendChild(flaeche);
  flaeche.athenaAbbrechen = () => api.abbrechen();
  zeichneLog();
  zeichneZustand();

  if (kopf.addEventListener && document.addEventListener) {
    kopf.addEventListener("pointerdown", function (event) {
      const ziel = event.target;
      if (ziel && ziel.closest && ziel.closest("button")) return;
      const startX = event.clientX;
      const startY = event.clientY;
      const left = zahl(flaeche.style.left, 24);
      const top = zahl(flaeche.style.top, 24);
      function move(ev) { api.bewegen(left + ev.clientX - startX, top + ev.clientY - startY); }
      function up() {
        document.removeEventListener("pointermove", move);
        document.removeEventListener("pointerup", up);
      }
      document.addEventListener("pointermove", move);
      document.addEventListener("pointerup", up);
    });
    griff.addEventListener("pointerdown", function (event) {
      const startX = event.clientX;
      const startY = event.clientY;
      const breite = zahl(flaeche.style.width, 360);
      const hoehe = zahl(flaeche.style.height, 480);
      function move(ev) { api.groesse(breite + ev.clientX - startX, hoehe + ev.clientY - startY); }
      function up() {
        document.removeEventListener("pointermove", move);
        document.removeEventListener("pointerup", up);
      }
      document.addEventListener("pointermove", move);
      document.addEventListener("pointerup", up);
      if (event.preventDefault) event.preventDefault();
    });
  }

  function zeichneLog() {
    if (log.replaceChildren) log.replaceChildren();
    else log.textContent = "";
    for (const eintrag of texte) {
      const zeile = document.createElement("p");
      zeile.textContent = (eintrag.rolle === "lernende" ? "Du: " : "Tutor: ") + eintrag.text;
      log.appendChild(zeile);
    }
  }

  return api;
}

const api = { zeichneTutor, oeffneTutor, erstelleTutorZustand, uebernimmVerlauf };
if (typeof module !== "undefined" && module.exports) module.exports = api;
if (typeof window !== "undefined") window.AcademyTutor = api;
})();
