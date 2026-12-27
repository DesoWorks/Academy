"use strict";

/* Nur die kontrollierte Entwicklungsumgebung. Die Produktfläche bleibt ohne liveDev unsichtbar. */

function zeichne(document, desktop) {
  if (!document || !desktop || document.getElementById("academy-live")) return { sichtbar: false };
  const flaeche = document.createElement("section");
  flaeche.id = "academy-live";
  flaeche.setAttribute("role", "dialog");
  flaeche.setAttribute("aria-label", "ChatGPT-Anmeldung, Entwicklung");
  flaeche.style.position = "fixed";
  flaeche.style.right = "24px";
  flaeche.style.bottom = "24px";
  flaeche.style.width = "360px";
  flaeche.style.maxHeight = "70vh";
  flaeche.style.overflow = "auto";
  flaeche.style.padding = "16px";
  flaeche.style.background = "#111111";
  flaeche.style.color = "#eeeeee";
  flaeche.style.border = "1px solid #bbbbbb";
  flaeche.style.zIndex = "40";

  const titel = document.createElement("h2");
  titel.textContent = "ChatGPT, nur Entwicklung";
  const text = document.createElement("p");
  const zustimmung = document.createElement("label");
  const kasten = document.createElement("input");
  kasten.type = "checkbox";
  zustimmung.appendChild(kasten);
  zustimmung.appendChild(document.createTextNode(" Hinweis gelesen"));
  const knopf = document.createElement("button");
  knopf.type = "button";
  knopf.textContent = "Continue with ChatGPT";
  knopf.setAttribute("data-oai-siwc-button", "");
  knopf.disabled = true;
  const log = document.createElement("p");
  log.setAttribute("role", "status");
  flaeche.appendChild(titel);
  flaeche.appendChild(text);
  flaeche.appendChild(zustimmung);
  flaeche.appendChild(knopf);
  flaeche.appendChild(log);
  document.body.appendChild(flaeche);

  let version = "";
  let konto = null;

  function meldung(wert) {
    log.textContent = wert;
  }

  desktop.kiLiveHinweis().then(function (hinweis) {
    if (!hinweis || hinweis.ok !== true) {
      flaeche.remove();
      return;
    }
    version = hinweis.version;
    text.textContent = hinweis.text;
  }).catch(function () {
    flaeche.remove();
  });

  kasten.addEventListener("change", function () {
    knopf.disabled = kasten.checked !== true;
  });

  knopf.addEventListener("click", function () {
    knopf.disabled = true;
    desktop.kiLiveAnnehmen(version).then(function (annahme) {
      if (!annahme || annahme.ok !== true) {
        meldung("Der Hinweis ist nicht bestätigt.");
        knopf.disabled = false;
        return null;
      }
      meldung("Browser öffnet die offizielle Anmeldung. Die Crew meldet sich nicht an.");
      return desktop.kiLiveStart();
    }).then(function (ergebnis) {
      if (!ergebnis) return;
      if (ergebnis.ok !== true) {
        meldung(ergebnis.code || "Anmeldung nicht abgeschlossen.");
        knopf.disabled = false;
        return;
      }
      konto = { clientId: ergebnis.clientId, subject: ergebnis.subject };
      meldung(ergebnis.plan ? "Angemeldet. Tutor-Anfrage ist vorbereitet, noch nicht gesendet." : "Angemeldet, Plan-Nutzung fehlt.");
      if (!ergebnis.plan) return;
      const senden = document.createElement("button");
      senden.type = "button";
      senden.textContent = "Minimale Tutor-Anfrage senden";
      senden.addEventListener("click", function () {
        senden.disabled = true;
        desktop.kiLiveTutor(konto).then(function (antwort) {
          meldung(antwort && antwort.ok ? antwort.text : (antwort && antwort.code) || "Keine Antwort.");
        });
      });
      flaeche.appendChild(senden);
    }).catch(function () {
      meldung("Anmeldung nicht abgeschlossen.");
      knopf.disabled = false;
    });
  });

  return { sichtbar: true, element: flaeche };
}

const api = { zeichne };
if (typeof module !== "undefined" && module.exports) module.exports = api;
if (typeof window !== "undefined") window.AcademyLive = api;
