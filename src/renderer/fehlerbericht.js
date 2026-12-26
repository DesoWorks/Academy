"use strict";

/* Ein Core-Skript für jeden Modulrahmen. Baut nur die freigegebenen Felder.
   Keine Lernantworten, keine Zugangsdaten, kein Versand. */
(function (root) {
  function baueBericht(teile) {
    var quelle = teile || {};
    var erlaubt = { academy: 1, modul: 1, modulVersion: 1, seite: 1, beschreibung: 1 };
    Object.keys(quelle).forEach(function (key) {
      if (!erlaubt[key]) throw new Error("Unerwartetes Feld");
    });
    function zeile(name, wert) {
      var text = String(wert == null ? "" : wert).replace(/[\r\n]+/g, " ").trim();
      if (!text) text = "nicht erkannt";
      if (text.length > 180) text = text.slice(0, 180);
      return name + ": " + text;
    }
    var beschreibung = String(quelle.beschreibung == null ? "" : quelle.beschreibung).replace(/\r/g, "").trim();
    if (beschreibung.length > 2000) beschreibung = beschreibung.slice(0, 2000);
    if (!beschreibung) beschreibung = "(keine Beschreibung)";
    return [
      "Academy-Fehlerbericht",
      zeile("Academy-Version", quelle.academy),
      zeile("Modul", quelle.modul),
      zeile("Modulversion", quelle.modulVersion),
      zeile("Seite", quelle.seite),
      "Beschreibung:",
      beschreibung,
      "",
      "Hinweis: keine Zugangsdaten, keine Lernantworten, keine personenbezogenen Daten. Nichts wurde automatisch gesendet."
    ].join("\n");
  }

  root.ACADEMY_FEHLERBERICHT = { baueBericht: baueBericht };
  if (typeof module !== "undefined" && module.exports) module.exports = { baueBericht: baueBericht };

  if (!root.document || !root.location || root.location.hostname === "app") return;

  var doc = root.document;
  var kopf = { academy: "nicht im Desktop", modul: root.location.hostname || "nicht erkannt", modulVersion: root.APP_VERSION || "nicht erkannt" };
  var seite = root.location.pathname + (root.location.hash || "");

  function text() {
    return baueBericht({
      academy: kopf.academy,
      modul: kopf.modul,
      modulVersion: kopf.modulVersion,
      seite: seite,
      beschreibung: doc.getElementById("academy-meldung-text").value
    });
  }

  function status(msg) {
    doc.getElementById("academy-meldung-status").textContent = msg || "";
  }

  function vorschau() {
    var ziel = doc.getElementById("academy-meldung-vorschau");
    ziel.hidden = false;
    ziel.textContent = text();
  }

  function frageKopf() {
    if (!root.parent || root.parent === root) return;
    root.parent.postMessage({ type: "academy-meldung-kopf", page: seite }, "academy://app");
  }

  root.addEventListener("message", function (event) {
    if (event.origin !== "academy://app" || !event.data || event.source !== root.parent) return;
    if (event.data.type === "academy-meldung-kopf-antwort") {
      if (event.data.academy) kopf.academy = String(event.data.academy);
      if (event.data.modul) kopf.modul = String(event.data.modul);
      if (event.data.modulVersion) kopf.modulVersion = String(event.data.modulVersion);
      vorschau();
    }
    if (event.data.type === "academy-meldung-ergebnis") {
      if (event.data.text) doc.getElementById("academy-meldung-vorschau").textContent = String(event.data.text);
      status(event.data.message || (event.data.ok ? "Lokal gespeichert. Nichts wurde gesendet." : "Speichern fehlgeschlagen. Nichts wurde gesendet."));
    }
  });

  function speichernLokal() {
    var inhalt = text();
    if (root.parent && root.parent !== root) {
      root.parent.postMessage({ type: "academy-meldung-speichern", page: seite, note: doc.getElementById("academy-meldung-text").value }, "academy://app");
      status("Speicherdialog wird geöffnet. Es wird nichts gesendet.");
      return;
    }
    try {
      var blob = new Blob([inhalt], { type: "text/plain;charset=utf-8" });
      var link = doc.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "academy-fehlerbericht.txt";
      link.click();
      status("Datei wurde zum Speichern angeboten. Nichts wurde gesendet.");
    } catch (error) {
      status("Lokales Speichern ist hier nicht möglich. Der Text steht in der Vorschau. Nichts wurde gesendet.");
    }
  }

  function kopieren() {
    var inhalt = text();
    vorschau();
    var fertig = function (ok) {
      status(ok ? "Text kopiert. Nichts wurde gesendet." : "Kopieren nicht möglich. Der Text steht in der Vorschau. Nichts wurde gesendet.");
    };
    if (root.navigator.clipboard && root.navigator.clipboard.writeText) {
      root.navigator.clipboard.writeText(inhalt).then(function () { fertig(true); }, function () { fertig(false); });
    } else fertig(false);
  }

  function mount() {
    if (doc.getElementById("academy-meldung")) return;
    var knopf = doc.createElement("button");
    knopf.type = "button";
    knopf.id = "academy-meldung";
    knopf.textContent = "Fehler melden";
    knopf.style.cssText = "position:fixed;left:max(0.9rem,env(safe-area-inset-left));bottom:max(0.9rem,env(safe-area-inset-bottom));z-index:39;min-height:2.75rem;padding:0.4rem 0.8rem;border:2px solid var(--farbe-akzent,#1d5fb4);border-radius:6px;background:var(--farbe-flaeche,#fff);color:var(--farbe-text,#1b2430);cursor:pointer";
    var dlg = doc.createElement("dialog");
    dlg.id = "academy-meldung-dialog";
    dlg.style.cssText = "max-width:36rem;border:2px solid var(--farbe-rahmen,#c9d4e4);border-radius:8px;background:var(--farbe-flaeche,#fff);color:var(--farbe-text,#1b2430)";
    dlg.innerHTML = '<h2 id="academy-meldung-titel">Fehler melden</h2><p>Der Bericht bleibt bei dir. Er wird nicht automatisch verschickt.</p><label for="academy-meldung-text">Was ist passiert?</label><textarea id="academy-meldung-text" rows="5" style="width:100%"></textarea><h3>Vorschau</h3><pre id="academy-meldung-vorschau" style="white-space:pre-wrap"></pre><p id="academy-meldung-status" role="status"></p><div><button type="button" id="academy-meldung-kopie">Kopieren</button> <button type="button" id="academy-meldung-datei">Als Datei speichern</button> <button type="button" id="academy-meldung-zu">Schließen</button></div>';
    doc.body.appendChild(knopf);
    doc.body.appendChild(dlg);
    knopf.addEventListener("click", function () {
      frageKopf();
      vorschau();
      status("");
      if (typeof dlg.showModal === "function") dlg.showModal();
      else dlg.setAttribute("open", "");
      doc.getElementById("academy-meldung-text").focus();
    });
    doc.getElementById("academy-meldung-text").addEventListener("input", vorschau);
    doc.getElementById("academy-meldung-kopie").addEventListener("click", kopieren);
    doc.getElementById("academy-meldung-datei").addEventListener("click", speichernLokal);
    doc.getElementById("academy-meldung-zu").addEventListener("click", function () {
      if (typeof dlg.close === "function") dlg.close();
      else dlg.removeAttribute("open");
      knopf.focus();
    });
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", mount);
  else mount();
})(typeof window !== "undefined" ? window : globalThis);
