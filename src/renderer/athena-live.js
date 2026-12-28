"use strict";

/* Nur die kontrollierte Entwicklungsumgebung. Die Produktfläche bleibt ohne liveDev unsichtbar. */

/*
 * Kontozustand ohne DOM und ohne Electron. Hält nur sichtbare Felder
 * (clientId, subject, email, plan) und den Anmeldestand je Konto.
 * Zugangsdaten werden nie übernommen, selbst wenn eine Liste sie enthielte.
 */
function kontoSchluessel(clientId, subject) {
  return String(clientId || "") + "\u0000" + String(subject || "");
}

function erstelleKontoZustand() {
  const konten = [];
  let aktiv = "";

  function finde(schluessel) {
    return konten.filter(function (eintrag) { return eintrag.schluessel === schluessel; })[0] || null;
  }

  function aufnehmen(clientId, subject, email, plan, anmeldung) {
    if (typeof clientId !== "string" || !clientId || typeof subject !== "string" || !subject) return null;
    const schluessel = kontoSchluessel(clientId, subject);
    let eintrag = finde(schluessel);
    if (!eintrag) {
      eintrag = { schluessel, clientId, subject, email: "", plan: false, anmeldung: "unbekannt" };
      konten.push(eintrag);
    }
    if (typeof email === "string" && email) eintrag.email = email;
    if (typeof plan === "boolean") eintrag.plan = plan;
    if (anmeldung) eintrag.anmeldung = anmeldung;
    return eintrag;
  }

  function beschriftung(eintrag) {
    if (eintrag.email) return eintrag.email;
    return "Konto " + (konten.indexOf(eintrag) + 1) + " ohne E-Mail";
  }

  return {
    kontenUebernehmen(liste) {
      (Array.isArray(liste) ? liste : []).forEach(function (satz) {
        if (!satz) return;
        aufnehmen(satz.client_id, satz.subject, satz.email, satz.plan === true, "");
      });
      return konten.length;
    },
    anmeldungErfolgt(ergebnis) {
      const eintrag = aufnehmen(ergebnis && ergebnis.clientId, ergebnis && ergebnis.subject, ergebnis && ergebnis.email, ergebnis && ergebnis.plan === true, "ja");
      if (!eintrag) return { ok: false, code: "konto-unbekannt" };
      aktiv = eintrag.schluessel;
      return { ok: true };
    },
    aktivSetzen(schluessel) {
      const eintrag = finde(schluessel);
      if (!eintrag) return { ok: false, code: "konto-unbekannt" };
      aktiv = eintrag.schluessel;
      return { ok: true };
    },
    abgemeldet(ende) {
      const eintrag = finde(aktiv);
      if (!eintrag) return { ok: false, code: "kein-konto" };
      if (!ende || ende.ok !== true) return { ok: false, code: (ende && ende.code) || "abmeldung-offen" };
      eintrag.anmeldung = "nein";
      return { ok: true };
    },
    ziel() {
      const eintrag = finde(aktiv);
      return eintrag ? { clientId: eintrag.clientId, subject: eintrag.subject } : null;
    },
    ansicht() {
      const eintrag = finde(aktiv);
      const anmeldung = !eintrag
        ? "Anmeldung: kein Konto aktiv"
        : eintrag.anmeldung === "ja"
          ? "Anmeldung: liegt vor"
          : eintrag.anmeldung === "nein"
            ? "Anmeldung: liegt nicht vor, abgemeldet"
            : "Anmeldung: in dieser Sitzung nicht geprüft";
      return {
        anmeldung,
        konto: eintrag ? "Aktives Konto: " + beschriftung(eintrag) + (eintrag.plan ? ", Plan-Nutzung erlaubt" : ", Plan-Nutzung fehlt") : "Aktives Konto: keins",
        aktiv: eintrag ? eintrag.schluessel : "",
        konten: konten.map(function (k) { return { wert: k.schluessel, label: beschriftung(k) }; }),
        abmeldenMoeglich: !!eintrag && eintrag.anmeldung !== "nein",
        tutorMoeglich: !!eintrag && eintrag.plan === true && eintrag.anmeldung !== "nein"
      };
    }
  };
}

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
  const anmeldungZeile = document.createElement("p");
  anmeldungZeile.setAttribute("data-live", "anmeldung");
  const kontoZeile = document.createElement("p");
  kontoZeile.setAttribute("data-live", "konto");
  const kontoWahl = document.createElement("label");
  kontoWahl.textContent = "Konto ";
  const kontoListe = document.createElement("select");
  kontoListe.setAttribute("aria-label", "Aktives Konto");
  kontoWahl.appendChild(kontoListe);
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
  const abmelden = document.createElement("button");
  abmelden.type = "button";
  abmelden.textContent = "Abmelden";
  const senden = document.createElement("button");
  senden.type = "button";
  senden.textContent = "Minimale Tutor-Anfrage senden";
  flaeche.appendChild(titel);
  flaeche.appendChild(zustand);
  flaeche.appendChild(anmeldungZeile);
  flaeche.appendChild(kontoZeile);
  flaeche.appendChild(text);
  flaeche.appendChild(zustimmung);
  flaeche.appendChild(kontoWahl);
  flaeche.appendChild(modellWahl);
  flaeche.appendChild(stufeWahl);
  flaeche.appendChild(knopf);
  flaeche.appendChild(abmelden);
  flaeche.appendChild(senden);
  flaeche.appendChild(log);
  document.body.appendChild(flaeche);

  let version = "";
  let katalog = [];
  let gesendet = false;
  const konten = erstelleKontoZustand();

  function option(select, wert, label) {
    const eintrag = document.createElement("option");
    eintrag.value = wert;
    eintrag.textContent = label;
    select.appendChild(eintrag);
  }

  function kontenZeichnen() {
    const ansicht = konten.ansicht();
    anmeldungZeile.textContent = ansicht.anmeldung;
    kontoZeile.textContent = ansicht.konto;
    kontoListe.replaceChildren();
    option(kontoListe, "", ansicht.konten.length ? "Konto wählen" : "Keine Konten gespeichert");
    ansicht.konten.forEach(function (eintrag) { option(kontoListe, eintrag.wert, eintrag.label); });
    kontoListe.value = ansicht.aktiv;
    kontoListe.disabled = ansicht.konten.length === 0;
    abmelden.hidden = !ansicht.aktiv;
    abmelden.disabled = !ansicht.abmeldenMoeglich;
    senden.hidden = !ansicht.tutorMoeglich;
    senden.disabled = !ansicht.tutorMoeglich || gesendet;
  }

  function kontenLaden() {
    if (!desktop.kiLiveKonten) return Promise.resolve();
    return desktop.kiLiveKonten().then(function (liste) {
      if (!liste || liste.ok !== true) return;
      konten.kontenUebernehmen(liste.konten);
      kontenZeichnen();
    }).catch(function () { /* Liste bleibt, wie sie ist. */ });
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

  kontenZeichnen();

  desktop.kiLiveHinweis().then(function (hinweis) {
    if (!hinweis || hinweis.ok !== true) {
      flaeche.remove();
      return;
    }
    version = hinweis.version;
    text.textContent = hinweis.text;
    zustand.textContent = "Hinweis offen";
    return kontenLaden();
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

  kontoListe.addEventListener("change", function () {
    if (!kontoListe.value) {
      kontenZeichnen();
      return;
    }
    const wechsel = konten.aktivSetzen(kontoListe.value);
    meldung(wechsel.ok ? "Aktives Konto gewechselt. Es wurde nichts gesendet." : "Konto nicht gefunden.");
    kontenZeichnen();
  });

  kasten.addEventListener("change", function () {
    knopf.disabled = kasten.checked !== true;
  });

  abmelden.addEventListener("click", function () {
    const ziel = konten.ziel();
    if (!ziel) return;
    abmelden.disabled = true;
    desktop.kiLiveAbmelden(ziel).then(function (ende) {
      const stand = konten.abgemeldet(ende);
      zustand.textContent = stand.ok ? "Abgemeldet, Zuordnung bleibt" : "Abmeldung nicht abgeschlossen";
      meldung(stand.ok ? "Abgemeldet. Das Konto bleibt zugeordnet." : "Abmeldung nicht abgeschlossen: " + stand.code);
      kontenZeichnen();
    }).catch(function () {
      zustand.textContent = "Abmeldung nicht abgeschlossen";
      kontenZeichnen();
    });
  });

  senden.addEventListener("click", function () {
    const ziel = konten.ziel();
    if (!ziel) return;
    gesendet = true;
    senden.disabled = true;
    desktop.kiLiveTutor(ziel).then(function (antwort) {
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
      konten.anmeldungErfolgt(ergebnis);
      zustand.textContent = ergebnis.plan ? "Verbunden, Plan-Nutzung erlaubt" : "Verbunden, Plan-Nutzung fehlt";
      meldung(ergebnis.plan ? "Angemeldet. Tutor-Anfrage ist vorbereitet, noch nicht gesendet." : "Angemeldet, Plan-Nutzung fehlt.");
      kontenZeichnen();
      knopf.disabled = kasten.checked !== true;
      return kontenLaden();
    }).catch(function () {
      meldung("Anmeldung nicht abgeschlossen.");
      knopf.disabled = false;
    });
  });

  return { sichtbar: true, element: flaeche };
}

const api = { zeichne, erstelleKontoZustand, kontoSchluessel };
if (typeof module !== "undefined" && module.exports) module.exports = api;
if (typeof window !== "undefined") window.AcademyLive = api;
