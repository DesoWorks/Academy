"use strict";

/* Ausschließlich die Shell erfasst die Beschreibung und löst Aktionen aus.
   Es gibt keinen Rückkanal zum Modul und keine Eingaben aus dem Lerninhalt. */
(function () {
  var api = window.academyDesktop;
  var bericht = window.ACADEMY_FEHLERBERICHT;
  if (!bericht || window !== window.top || window.location.origin !== "academy://app") return;

  async function kontext() {
    var ansicht = document.getElementById("ansicht");
    var inhalt = document.getElementById("inhalt");
    var aktiv = ansicht && !ansicht.hidden && inhalt;
    var frame = aktiv && inhalt.querySelector("iframe.modul-frame");
    var id = aktiv ? (frame ? new URL(frame.src).hostname : inhalt.dataset.modulId) : "";
    var seite = window.location.pathname || "/home.html";
    if (seite === "/verwaltung.html" && window.location.hash === "#sicherung") seite += "#sicherung";
    var status = await api.status().catch(function () { return null; });
    var kopf = {
      academy: status && status.versions && status.versions.desktop || "nicht erkannt",
      modul: id || "Academy",
      modulVersion: "entfällt",
      seite: seite
    };
    if (frame && status && status.reportPage && status.reportPage.modul === id) {
      kopf.seite = status.reportPage.seite;
    }
    if (id === "werkstatt") kopf.modul = "Komponentenwerkstatt";
    else if (id) {
      var liste = await api.modules().catch(function () { return null; });
      var modul = liste && (liste.installed || []).find(function (eintrag) { return eintrag.id === id; });
      kopf.modulVersion = modul && modul.version || "nicht erkannt";
    }
    return kopf;
  }

  function mount() {
    var knopf = document.getElementById("academy-meldung");
    if (!knopf || document.getElementById("academy-meldung-dialog")) return;
    var dialog = document.createElement("dialog");
    dialog.id = "academy-meldung-dialog";
    dialog.setAttribute("aria-labelledby", "academy-meldung-titel");
    dialog.innerHTML = `
      <h2 id="academy-meldung-titel">Fehler melden</h2>
      <label for="academy-meldung-text">Was ist passiert? Was hast du erwartet? Pflichtfeld.</label>
      <p class="meta" id="academy-meldung-schutz">Bitte keine Lernantworten, Zugangsdaten oder persönlichen Daten eingeben.</p>
      <textarea id="academy-meldung-text" aria-describedby="academy-meldung-schutz" aria-required="true" required rows="3" maxlength="2000" autocomplete="off" spellcheck="false" autofocus></textarea>
      <h3 id="academy-meldung-pruefen">Vorschau</h3>
      <p id="academy-meldung-adresse"></p>
      <pre id="academy-meldung-vorschau" tabindex="0" aria-labelledby="academy-meldung-pruefen"></pre>
      <p class="meta">Du sendest die Nachricht selbst im Mailprogramm. Einen Screenshot kannst du bei Bedarf mit Windows + Umschalt + S aufnehmen, prüfen und dort selbst einfügen. Academy nimmt nichts auf.</p>
      <label class="meldung-freigabe"><input type="checkbox" id="academy-meldung-geprueft"> Vorschau geprüft, keine vertraulichen Angaben enthalten.</label>
      <p id="academy-meldung-status" role="status"></p>
      <div class="zeile">
        <button type="button" class="knopf" id="academy-meldung-mail">Mailprogramm öffnen</button>
        <button type="button" id="academy-meldung-kopie">Kopieren</button>
        <button type="button" id="academy-meldung-datei">Als Datei speichern</button>
        <button type="button" id="academy-meldung-zu">Schließen</button>
      </div>`;
    document.body.appendChild(dialog);
    function feld(name) { return document.getElementById("academy-meldung-" + name); }
    var eingabe = feld("text");
    var vorschau = feld("vorschau");
    var geprueft = feld("geprueft");
    var status = feld("status");
    var kopf = null;
    var lauf = 0;
    var beschaeftigt = false;
    feld("adresse").textContent = "An: " + bericht.empfaenger + " · Betreff: " + bericht.betreff;

    function daten() {
      return Object.assign({}, kopf, { beschreibung: eingabe.value });
    }

    function aktualisieren() {
      var bereit = !!kopf && !beschaeftigt;
      var text = kopf ? bericht.baueBericht(daten()) : "";
      if (text !== vorschau.textContent) vorschau.textContent = text;
      var beschreibung = eingabe.value.trim();
      geprueft.disabled = !bereit;
      var fehlt = "";
      if (!beschreibung) fehlt = "Die Beschreibung ist ein Pflichtfeld.";
      else if (!geprueft.checked) fehlt = "Bitte prüfe die Vorschau und bestätige sie.";
      feld("mail").disabled = !bereit || !beschreibung || !geprueft.checked;
      feld("mail").setAttribute("aria-describedby", "academy-meldung-status");
      feld("kopie").disabled = feld("datei").disabled = !bereit;
      eingabe.readOnly = beschaeftigt;
      if (kopf && !beschaeftigt && fehlt) status.textContent = fehlt;
    }

    knopf.addEventListener("click", async function () {
      if (dialog.open) return;
      var jetzt = ++lauf;
      kopf = null;
      beschaeftigt = false;
      geprueft.checked = false;
      eingabe.value = "";
      status.textContent = "Versionsangaben und Seite werden gelesen …";
      aktualisieren();
      dialog.showModal();
      dialog.scrollTop = 0;
      eingabe.focus();
      try {
        var kontextdaten = await kontext();
        if (lauf !== jetzt || !dialog.open) return;
        kopf = kontextdaten;
        status.textContent = "";
        aktualisieren();
      } catch {
        if (lauf === jetzt) status.textContent = "Der Seitenkontext ist nicht verfügbar. Bitte öffne den Dialog erneut.";
      }
    });
    eingabe.addEventListener("input", function () {
      geprueft.checked = false;
      status.textContent = "";
      aktualisieren();
    });
    geprueft.addEventListener("change", aktualisieren);
    feld("zu").addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("close", function () {
      lauf++;
      eingabe.value = vorschau.textContent = "";
      kopf = null;
      knopf.focus();
    });

    function aktion(name, ausfuehren, fehler) {
      var button = feld(name);
      button.addEventListener("click", async function () {
        if (!dialog.open || button.disabled || !kopf || beschaeftigt) return;
        var jetzt = lauf;
        beschaeftigt = true;
        aktualisieren();
        var meldung;
        try { meldung = await ausfuehren(); } catch { meldung = fehler; }
        if (lauf !== jetzt || !dialog.open) return;
        beschaeftigt = false;
        status.textContent = meldung || fehler;
        aktualisieren();
        button.focus();
      });
    }
    aktion("kopie", async function () {
      try {
        await navigator.clipboard.writeText(vorschau.textContent);
      } catch {
        // Keine zusätzliche Berechtigung: nur die sichtbare Vorschau im aktuellen Dialog auswählen.
        var auswahl = window.getSelection();
        auswahl.selectAllChildren(vorschau);
        if (!document.execCommand("copy")) return;
        auswahl.removeAllRanges();
      }
      return "Bericht kopiert. Nichts wurde gesendet.";
    }, "Kopieren nicht möglich. Markiere den Bericht in der Vorschau und drücke Strg + C.");
    aktion("datei", async function () {
      var result = await api.saveReport(vorschau.textContent);
      if (result.ok) return "Lokal gespeichert. Nichts wurde gesendet.";
      if (result.code === "cancelled") return "Speichern abgebrochen.";
    }, "Speichern fehlgeschlagen. Du kannst den Bericht kopieren.");
    aktion("mail", async function () {
      var result = await api.openReportMail(daten());
      if (result.ok) return "Mailprogramm angefordert. Falls kein Entwurf erscheint, kopiere den Bericht in eine neue Nachricht.";
      if (result.code === "too-long") return "Der Bericht ist für die direkte Übergabe zu lang. Kürze ihn oder kopiere ihn vollständig in eine neue Nachricht.";
    }, "Das Mailprogramm konnte nicht geöffnet werden. Kopiere den Bericht oder speichere ihn als Datei.");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
