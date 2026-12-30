/* Interne DEV-Abnahme. Hängt sich an den bestehenden Katalog, ändert ihn nicht.
   lektionOffen, Feldstatus und Abdeckung bleiben die Produktgrenze. */
(function (global) {
  "use strict";
  var status = global.UEBERSICHT_STATUS;
  if (!status || status.lektionAbnahme) return;
  var KEY = "it-ausbildung.interne-abnahme.v1";
  function abnahmeAktiv() {
    try { return !!(global.localStorage && global.localStorage.getItem(KEY) === "1"); }
    catch (e) { return false; }
  }
  function abnahmeSetzen(an) {
    try {
      if (!global.localStorage) return false;
      if (an) global.localStorage.setItem(KEY, "1");
      else global.localStorage.removeItem(KEY);
      return abnahmeAktiv() === !!an;
    } catch (e) { return false; }
  }
  function lektionAbnahme(lesson, field) {
    if (status.lektionOffen(lesson, field)) return true;
    if (!abnahmeAktiv()) return false;
    return !!(field && lesson && lesson.status === "verfuegbar" && lesson.datei);
  }
  status.abnahmeKey = KEY;
  status.abnahmeAktiv = abnahmeAktiv;
  status.abnahmeSetzen = abnahmeSetzen;
  status.lektionAbnahme = lektionAbnahme;
})(typeof window !== "undefined" ? window : globalThis);
