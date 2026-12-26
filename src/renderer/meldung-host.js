"use strict";

/* Shell-Seite. Nimmt nur Seite und Freitext aus dem Modulrahmen und baut den Bericht selbst. */
(function () {
  var api = window.academyDesktop;
  var bauer = window.ACADEMY_FEHLERBERICHT && window.ACADEMY_FEHLERBERICHT.baueBericht;
  if (!api || !bauer) return;

  function frame() {
    return document.querySelector("#inhalt > iframe.modul-frame");
  }

  function seiteErlaubt(wert) {
    return typeof wert === "string" && /^\/[A-Za-z0-9._/#-]{1,180}$/.test(wert);
  }

  function versions(modulId) {
    return Promise.all([
      api.status ? api.status() : Promise.resolve(null),
      api.modules ? api.modules() : Promise.resolve(null)
    ]).then(function (paar) {
      var status = paar[0] || {};
      var liste = paar[1] && paar[1].installed ? paar[1].installed : [];
      var treffer = liste.find(function (item) { return item && item.id === modulId; });
      return {
        academy: status.versions && status.versions.desktop ? String(status.versions.desktop) : "nicht erkannt",
        modul: modulId || "nicht erkannt",
        modulVersion: treffer && treffer.version ? String(treffer.version) : "nicht erkannt"
      };
    }).catch(function () {
      return { academy: "nicht erkannt", modul: modulId || "nicht erkannt", modulVersion: "nicht erkannt" };
    });
  }

  window.addEventListener("message", function (event) {
    var ziel = frame();
    if (!ziel || event.source !== ziel.contentWindow) return;
    if (!event.origin || event.origin.indexOf("academy://") !== 0 || event.origin === "academy://app") return;
    var data = event.data || {};
    var modulId = "";
    try { modulId = new URL(ziel.src).hostname; } catch (error) { modulId = ""; }
    if (data.type === "academy-meldung-kopf") {
      versions(modulId).then(function (kopf) {
        ziel.contentWindow.postMessage({
          type: "academy-meldung-kopf-antwort",
          academy: kopf.academy,
          modul: kopf.modul,
          modulVersion: kopf.modulVersion
        }, event.origin);
      });
      return;
    }
    if (data.type !== "academy-meldung-speichern") return;
    var note = typeof data.note === "string" ? data.note : "";
    var page = seiteErlaubt(data.page) ? data.page : "nicht erkannt";
    versions(modulId).then(function (kopf) {
      var text;
      try {
        text = bauer({ academy: kopf.academy, modul: kopf.modul, modulVersion: kopf.modulVersion, seite: page, beschreibung: note });
      } catch (error) {
        ziel.contentWindow.postMessage({ type: "academy-meldung-ergebnis", ok: false, message: "Der Bericht wurde nicht erzeugt. Nichts wurde geschrieben." }, event.origin);
        return;
      }
      if (!api.saveReport) {
        ziel.contentWindow.postMessage({ type: "academy-meldung-ergebnis", ok: false, message: "Der Speicherdialog ist nicht verfügbar. Nichts wurde geschrieben.", text: text }, event.origin);
        return;
      }
      api.saveReport(text).then(function (result) {
        ziel.contentWindow.postMessage({
          type: "academy-meldung-ergebnis",
          ok: !!(result && result.ok),
          message: result && result.ok ? "Lokal gespeichert. Nichts wurde gesendet." : ((result && result.message) || "Speichern fehlgeschlagen. Nichts wurde gesendet."),
          text: text
        }, event.origin);
      }).catch(function () {
        ziel.contentWindow.postMessage({ type: "academy-meldung-ergebnis", ok: false, message: "Speichern fehlgeschlagen. Nichts wurde gesendet.", text: text }, event.origin);
      });
    });
  });
})();
