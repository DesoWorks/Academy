"use strict";
(function () {

/* Kontobereich der KI-Seite. Die Shell lädt ihn nur mit liveDev. */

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
        aufnehmen(satz.client_id, satz.subject, satz.email, satz.plan === true,
          typeof satz.angemeldet === "boolean" ? (satz.angemeldet ? "ja" : "nein") : "");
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
    entfernen() {
      const eintrag = finde(aktiv);
      if (eintrag) konten.splice(konten.indexOf(eintrag), 1);
      aktiv = "";
    },
    ziel(wert = aktiv) {
      const eintrag = finde(wert);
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
  const host = document?.getElementById("academy-konto");
  if (!host || !desktop || document.getElementById("academy-live")) return { sichtbar: false };
  const flaeche = document.createElement("section");
  flaeche.id = "academy-live";
  flaeche.className = "karte bereich";
  flaeche.setAttribute("aria-labelledby", "academy-konto-titel");

  const titel = document.createElement("h2");
  titel.id = "academy-konto-titel";
  titel.textContent = "ChatGPT-Konto (Entwicklung)";
  const text = document.createElement("div");
  const zustimmung = document.createElement("label");
  const kasten = document.createElement("input");
  kasten.type = "checkbox";
  zustimmung.appendChild(kasten);
  zustimmung.appendChild(document.createTextNode(" Ich stimme der beschriebenen Datenübermittlung zu."));
  const knopf = document.createElement("button");
  knopf.type = "button";
  knopf.textContent = "Continue with ChatGPT";
  knopf.setAttribute("data-oai-siwc-button", "");
  knopf.disabled = true;
  const erneut = document.createElement("button");
  erneut.type = "button";
  erneut.textContent = "Aktives Konto erneut anmelden";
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
  senden.textContent = "Verbindung testen";
  const stoppen = document.createElement("button");
  stoppen.type = "button";
  stoppen.textContent = "Abbrechen";
  const entfernen = document.createElement("button");
  entfernen.type = "button";
  entfernen.textContent = "Zuordnung entfernen";
  flaeche.appendChild(titel);
  flaeche.appendChild(zustand);
  flaeche.appendChild(anmeldungZeile);
  flaeche.appendChild(kontoZeile);
  flaeche.appendChild(text);
  flaeche.appendChild(zustimmung);
  function zeile(...elemente) {
    const gruppe = document.createElement("div");
    gruppe.className = "zeile";
    elemente.forEach(element => gruppe.appendChild(element));
    flaeche.appendChild(gruppe);
  }
  zeile(knopf, erneut);
  zeile(kontoWahl, abmelden, entfernen);
  zeile(modellWahl, stufeWahl);
  zeile(senden, stoppen);
  flaeche.appendChild(log);

  let version = "";
  let bestaetigung = Promise.resolve(false);
  let katalog = [];
  let gesendet = false;
  let lauf = 0;
  let wechsel = false;
  const konten = erstelleKontoZustand();

  function tutorAktualisieren() {
    const fenster = document.defaultView;
    if (fenster?.dispatchEvent) fenster.dispatchEvent(new fenster.Event("academy-tutor-aktualisieren"));
  }

  function option(select, wert, label) {
    const eintrag = document.createElement("option");
    eintrag.value = wert;
    eintrag.textContent = label;
    select.appendChild(eintrag);
  }

  function kontenZeichnen() {
    const ansicht = konten.ansicht();
    anmeldungZeile.textContent = ansicht.anmeldung;
    kontoZeile.textContent = !ansicht.aktiv && ansicht.konten.length
      ? "Wähle dein gespeichertes Konto aus. Für eine gültige Sitzung brauchst du keine neue Anmeldung."
      : ansicht.konto;
    kontoListe.replaceChildren();
    option(kontoListe, "", ansicht.konten.length ? "Konto wählen" : "Keine Konten gespeichert");
    ansicht.konten.forEach(function (eintrag) { option(kontoListe, eintrag.wert, eintrag.label); });
    kontoListe.value = ansicht.aktiv;
    kontoListe.disabled = wechsel || ansicht.konten.length === 0;
    knopf.disabled = wechsel || !version || !kasten.checked;
    erneut.hidden = !ansicht.aktiv;
    erneut.disabled = knopf.disabled;
    abmelden.hidden = !ansicht.aktiv;
    abmelden.disabled = wechsel || !ansicht.abmeldenMoeglich;
    entfernen.hidden = !ansicht.aktiv || ansicht.abmeldenMoeglich;
    entfernen.disabled = wechsel;

    stoppen.hidden = !gesendet;
    senden.hidden = !ansicht.tutorMoeglich;
    senden.disabled = knopf.disabled || !ansicht.tutorMoeglich || gesendet || !modell.value;
  }

  function kontenLaden() {
    if (!desktop.kiLiveKonten) return Promise.resolve();
    return desktop.kiLiveKonten().then(function (liste) {
      if (!liste || liste.ok !== true) return;
      konten.kontenUebernehmen(liste.konten);
      if (liste.aktiv) konten.aktivSetzen(kontoSchluessel(liste.aktiv.clientId, liste.aktiv.subject));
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
    kontenZeichnen();
    if (!desktop.kiLiveEinstellung) return;
    desktop.kiLiveEinstellung(wahl()).then(antwort => {
      if (!antwort?.ok) meldung("Auswahl nicht gespeichert.");
      else tutorAktualisieren();
    }).catch(() => meldung("Auswahl nicht gespeichert."));
  }

  function wahl() { return { model: modell.value, effort: stufe.disabled ? "" : stufe.value }; }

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
    if (Array.isArray(hinweis.abschnitte) && hinweis.abschnitte.length) {
      for (const abschnitt of hinweis.abschnitte) {
        const block = document.createElement("section");
        block.className = "athena-hinweis-block";
        const kopf = document.createElement("h3");
        kopf.textContent = abschnitt.titel;
        const absatz = document.createElement("p");
        absatz.textContent = abschnitt.text;
        block.appendChild(kopf);
        block.appendChild(absatz);
        text.appendChild(block);
      }
    } else text.textContent = hinweis.text;
    kasten.checked = hinweis.angenommen === true;
    bestaetigung = Promise.resolve(kasten.checked);
    zustand.textContent = kasten.checked ? "Aktueller Datenschutzhinweis bestätigt." : "Bitte bestätige den aktuellen Datenschutzhinweis vor der Nutzung.";
    kontenZeichnen();
    return kontenLaden().then(() => host.appendChild(flaeche));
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
      kontenZeichnen();
    }).catch(function () { /* Katalog bleibt leer, Senden lehnt dann ab. */ });
  }
  modell.addEventListener("change", function () {
    stufenZeichnen(katalog.find(e => e.id === modell.value));
    auswahlSichern();
  });
  stufe.addEventListener("change", auswahlSichern);

  function abbrechen() {
    if (!gesendet) return;
    ++lauf;
    gesendet = false;
    if (desktop.kiAbbrechen) desktop.kiAbbrechen().catch(() => {});
    meldung("Anfrage abgebrochen.");
    kontenZeichnen();
  }
  flaeche.athenaAbbrechen = abbrechen;
  stoppen.addEventListener("click", abbrechen);

  function wechseln(aktiv) {
    wechsel = aktiv;
    if (aktiv) {
      abbrechen();
      meldung("");
    }
    kontenZeichnen();
  }

  kontoListe.addEventListener("change", async function () {
    const wert = kontoListe.value;
    const ziel = konten.ziel(wert);
    if (!ziel || wechsel) return kontenZeichnen();
    wechseln(true);
    try {
      const antwort = await desktop.kiLiveWechseln(ziel);
      if (!antwort?.ok || antwort.clientId !== ziel.clientId || antwort.subject !== ziel.subject) {
        meldung("Kontowechsel abgelehnt.");
        return;
      }
      konten.kontenUebernehmen([{ ...antwort, client_id: ziel.clientId }]);
      konten.aktivSetzen(wert);
      tutorAktualisieren();
      zustand.textContent = "Konto gewechselt. Es wurde nichts gesendet.";
    } catch { meldung("Kontowechsel fehlgeschlagen."); }
    finally { wechseln(false); }
  });

  kasten.addEventListener("change", function () {
    const zustimmung = kasten.checked;
    if (!zustimmung) abbrechen();
    if (version) {
      bestaetigung = desktop.kiLiveAnnehmen(zustimmung ? version : "").then(function (antwort) {
        if (!antwort?.ok) throw new Error();
        zustand.textContent = zustimmung ? "Aktueller Datenschutzhinweis bestätigt." : "Zustimmung widerrufen.";
        tutorAktualisieren();
        return zustimmung;
      }).catch(function () {
        kasten.checked = !zustimmung;
        meldung("Die Änderung der Zustimmung konnte nicht gespeichert werden.");
        kontenZeichnen();
        return !zustimmung;
      });
    }
    kontenZeichnen();
  });

  abmelden.addEventListener("click", function () {
    const ziel = konten.ziel();
    if (!ziel) return;
    wechseln(true);
    desktop.kiLiveAbmelden(ziel).then(function (ende) {
      const stand = konten.abgemeldet(ende);
      if (stand.ok) tutorAktualisieren();
      zustand.textContent = stand.ok ? "Abgemeldet, Zuordnung bleibt" : "Abmeldung nicht abgeschlossen";
      meldung(stand.ok ? (ende.widerruf === "bestaetigt" ? "Widerruf bestätigt." : "Lokale Abmeldung. Widerruf nicht bestätigt.") : "Abmeldung nicht abgeschlossen: " + stand.code);
      kontenZeichnen();
    }).catch(function () {
      zustand.textContent = "Abmeldung nicht abgeschlossen";
    }).finally(() => wechseln(false));
  });

  entfernen.addEventListener("click", async function () {
    const ziel = konten.ziel();
    if (!ziel || wechsel || !document.defaultView.confirm("Abgemeldetes Konto aus der Academy entfernen?")) return;
    wechseln(true);
    try {
      const ende = await desktop.kiLiveEntfernen(ziel);
      if (ende?.ok) { konten.entfernen(); tutorAktualisieren(); }
      zustand.textContent = ende?.ok ? "Zuordnung entfernt." : "Entfernen abgelehnt.";
    } catch { meldung("Entfernen fehlgeschlagen."); }
    finally { wechseln(false); }
  });

  senden.addEventListener("click", function () {
    const ziel = konten.ziel();
    if (!ziel || senden.disabled || !kasten.checked || gesendet || wechsel || !modell.value) return;
    const nummer = ++lauf;
    gesendet = true;
    kontenZeichnen();
    meldung("Antwort wird geladen.");
    const auftrag = { ...ziel, wahl: wahl(), verbindungstest: true };
    bestaetigung.then(function (angenommen) {
      if (nummer !== lauf || !kasten.checked || !angenommen) return { ok: false, code: "Hinweis nicht bestätigt." };
      return desktop.kiLiveTutor(auftrag);
    }).then(function (antwort) {
      if (nummer !== lauf) return;
      if (!antwort || antwort.ok !== true) {
        meldung(antwort?.message || antwort?.code || "Keine Antwort.");
        if (antwort?.code === "anmelden-erneut") {
          tutorAktualisieren();
          return kontenLaden();
        }
        return;
      }
      const zahlen = antwort.nutzung ? " Token (kein Plankontingent): Eingabe " + (antwort.nutzung.input_tokens ?? "–") +
        ", Ausgabe " + (antwort.nutzung.output_tokens ?? "–") + ", gesamt " + (antwort.nutzung.total_tokens ?? "–") + "." : "";
      const modelltext = antwort.tatsaechlich
        ? " Angefordert " + antwort.angefordert + ", verwendet " + antwort.tatsaechlich + "."
        : " Angefordert " + antwort.angefordert + ". Das verwendete Modell steht nicht in der Antwort.";
      meldung(antwort.text + modelltext + zahlen + (antwort.lokal === false ? " Messwerte nicht gespeichert." : ""));
    }).catch(() => {
      if (nummer === lauf) meldung("Anfrage fehlgeschlagen.");
    }).finally(() => {
      if (nummer !== lauf) return;
      gesendet = false;
      kontenZeichnen();
    });
  });

  knopf.addEventListener("click", () => anmelden(null));
  erneut.addEventListener("click", () => { if (konten.ziel()) anmelden(konten.ziel()); });
  function anmelden(ziel) {
    if (wechsel || !kasten.checked) return;
    wechseln(true);
    bestaetigung.then(function (angenommen) {
      if (!kasten.checked || !angenommen) {
        meldung("Der Hinweis ist nicht bestätigt.");
        knopf.disabled = false;
        return null;
      }
      meldung("Browser öffnet die offizielle Anmeldung. Die Crew meldet sich nicht an.");
      return desktop.kiLiveStart(ziel);
    }).then(function (ergebnis) {
      if (!ergebnis) return;
      if (ergebnis.ok !== true) {
        meldung(ergebnis.code || "Anmeldung nicht abgeschlossen.");
        knopf.disabled = false;
        return;
      }
      if (ergebnis.aktiv === false) {
        meldung("Weiteres Konto angemeldet. Zum Wechsel bitte das Konto auswählen.");
        return kontenLaden();
      }
      konten.anmeldungErfolgt(ergebnis);
      tutorAktualisieren();
      zustand.textContent = ergebnis.plan ? "Verbunden, Plan-Nutzung erlaubt" : "Verbunden, Plan-Nutzung fehlt";
      meldung(ergebnis.plan ? "Angemeldet. Du kannst jetzt die Verbindung testen." : "Angemeldet, Plan-Nutzung fehlt.");
      kontenZeichnen();
      knopf.disabled = kasten.checked !== true;
      return kontenLaden();
    }).catch(function () {
      meldung("Anmeldung nicht abgeschlossen.");
    }).finally(() => wechseln(false));
  }

  return { sichtbar: true, element: flaeche };
}

const api = { zeichne, erstelleKontoZustand, kontoSchluessel };
if (typeof module !== "undefined" && module.exports) module.exports = api;
if (typeof window !== "undefined") window.AcademyLive = api;
})();
