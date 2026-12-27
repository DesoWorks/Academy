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
  const zustand = document.createElement("p");
  zustand.textContent = "Nicht verbunden";
  const modellWahl = document.createElement("label");
  modellWahl.textContent = "Modell ";
  const modell = document.createElement("select");
  modell.setAttribute("aria-label", "Modell");
  const stufeWahl = document.createElement("label");
  stufeWahl.textContent = "Reasoning ";
  const stufe = document.createElement("select");
  stufe.setAttribute("aria-label", "Reasoning-Stufe");
  modellWahl.appendChild(modell);
  stufeWahl.appendChild(stufe);
  flaeche.appendChild(titel);
  flaeche.appendChild(zustand);
  flaeche.appendChild(text);
  flaeche.appendChild(zustimmung);
  flaeche.appendChild(modellWahl);
  flaeche.appendChild(stufeWahl);
  flaeche.appendChild(knopf);
  flaeche.appendChild(log);
  document.body.appendChild(flaeche);

  let version = "";
  let konto = null;
  let katalog = [];

  function option(select, wert, label) {
    const eintrag = document.createElement("option");
    eintrag.value = wert;
    eintrag.textContent = label;
    select.appendChild(eintrag);
  }

  function stufenZeichnen(eintrag) {
    stufe.replaceChildren();
    const werte = eintrag && eintrag.reasoning || [];
    if (!werte.length) {
      option(stufe, "", "keins, Instant");
      stufe.disabled = true;
      return;
    }
    stufe.disabled = false;
    werte.forEach(function (wert) { option(stufe, wert, wert); });
    stufe.value = eintrag.standardEffort && werte.indexOf(eintrag.standardEffort) >= 0 ? eintrag.standardEffort : werte[0];
  }

  function auswahlSichern() {
    const gewaehlt = katalog.filter(function (eintrag) { return eintrag.id === modell.value; })[0];
    stufenZeichnen(gewaehlt);
    if (!desktop.kiLiveEinstellung) return;
    desktop.kiLiveEinstellung({ model: modell.value, effort: stufe.disabled ? "" : stufe.value });
  }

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
    zustand.textContent = "Hinweis offen";
  }).catch(function () {
    flaeche.remove();
  });

  if (desktop.kiLiveModelle) {
    desktop.kiLiveModelle().then(function (liste) {
      if (!liste || liste.ok !== true) return;
      katalog = liste.modelle || [];
      katalog.forEach(function (eintrag) { option(modell, eintrag.id, eintrag.name); });
      const standard = katalog.filter(function (eintrag) { return eintrag.rolle === "standard"; })[0] || katalog[0];
      if (liste.gewaehlt && liste.gewaehlt.model) modell.value = liste.gewaehlt.model;
      else if (standard) modell.value = standard.id;
      const gewaehlt = katalog.filter(function (eintrag) { return eintrag.id === modell.value; })[0];
      stufenZeichnen(gewaehlt);
      if (liste.gewaehlt && liste.gewaehlt.effort && !stufe.disabled) stufe.value = liste.gewaehlt.effort;
    }).catch(function () { /* Katalog bleibt leer, Senden lehnt dann ab. */ });
  }
  modell.addEventListener("change", auswahlSichern);
  stufe.addEventListener("change", auswahlSichern);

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
      zustand.textContent = ergebnis.plan ? "Verbunden, Plan-Nutzung erlaubt" : "Verbunden, Plan-Nutzung fehlt";
      meldung(ergebnis.plan ? "Angemeldet. Tutor-Anfrage ist vorbereitet, noch nicht gesendet." : "Angemeldet, Plan-Nutzung fehlt.");
      const abmelden = document.createElement("button");
      abmelden.type = "button";
      abmelden.textContent = "Abmelden";
      abmelden.addEventListener("click", function () {
        desktop.kiLiveAbmelden(konto).then(function (ende) {
          zustand.textContent = ende && ende.ok ? "Abgemeldet, Zuordnung bleibt" : "Abmeldung nicht abgeschlossen";
        });
      });
      flaeche.appendChild(abmelden);
      if (!ergebnis.plan) return;
      const senden = document.createElement("button");
      senden.type = "button";
      senden.textContent = "Minimale Tutor-Anfrage senden";
      senden.addEventListener("click", function () {
        senden.disabled = true;
        desktop.kiLiveTutor(konto).then(function (antwort) {
          if (!antwort || antwort.ok !== true) {
            meldung((antwort && antwort.code) || "Keine Antwort.");
            return;
          }
          const zahlen = antwort.nutzung ? " Lokal gezählt, kein Plankontingent." : "";
          const modelltext = antwort.tatsaechlich
            ? " Angefordert " + antwort.angefordert + ", verwendet " + antwort.tatsaechlich + "."
            : " Angefordert " + antwort.angefordert + ". Das verwendete Modell steht nicht in der Antwort.";
          meldung(antwort.text + modelltext + zahlen);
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
