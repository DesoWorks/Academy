(function () {
  "use strict";

  /* Schlanke Komposition der Lernplattform. Fachdaten, Bewertung, Katalog und Speicher kommen aus eigenen Dateien.
     Eingabeflächen der Wissensfragen kommen ausschließlich aus AcademyLearnRender. */
  var learn = globalThis.AcademyLearn;
  var render = globalThis.AcademyLearnRender;
  var runde = globalThis.AcademyLearnRound;
  var daten = globalThis.LF01Daten;
  var bewertung = globalThis.LF01Bewertung;
  var KAT = globalThis.ClassroomKatalog;
  var SP = globalThis.ClassroomSpeicher;
  var Abschluss = globalThis.AcademyAbschluss;

  var M = daten.MODUL_ID;
  var katalog = KAT.baue(daten);
  var index = KAT.indexiere(katalog);
  var speicher = null;
  var dok = null;
  var ansicht = { tab: "overview", yearId: null, fieldId: null, lessonId: null, sectionId: null };
  var scroll = document.getElementById("scroll");
  var inhalt = document.getElementById("inhalt");

  function el(tag, klasse, textInhalt) {
    var n = document.createElement(tag);
    if (klasse) n.className = klasse;
    if (textInhalt != null) n.textContent = textInhalt;
    return n;
  }
  function knopf(text, onClick) {
    var b = el("button", null, text);
    b.type = "button";
    if (onClick) b.addEventListener("click", onClick);
    return b;
  }
  function eid(art, slug) { return M + ":" + art + ":" + slug; }
  function nach(id) { return index[id] ? index[id].e : null; }
  function liste(name, filter) { return katalog[name].filter(filter || function () { return true; }).sort(function (a, b) { return a.order - b.order; }); }
  function verfuegbar(e) { return e.availability === "available"; }
  function leistenStatus(t) {
    var ziel = document.getElementById("leistenstatus");
    if (!ziel) return;
    ziel.textContent = t || "";
    var leiste = ziel.closest("footer");
    if (leiste) leiste.hidden = !t;
  }
  function datum(iso) { try { return new Date(iso).toLocaleString("de-DE"); } catch (e) { return iso; } }
  function dokument(id) { return daten.DOKUMENTE.filter(function (x) { return x.id === id; })[0]; }

  /* ---------- Navigation ---------- */
  /* Jede geöffnete Lektion und jeder Abschnitt speichert die Position mit den stabilen Katalog-IDs. */
  function gehe(neu) {
    ansicht = Object.assign({ tab: ansicht.tab, yearId: null, fieldId: null, lessonId: null, sectionId: null, abschluss: false }, neu);
    if (ansicht.lessonId) {
      var lektion = nach(ansicht.lessonId);
      if (!lektion) {
        ansicht.lessonId = null;
        ansicht.sectionId = null;
      } else {
        var abschnitte = liste("sections", function (s) { return s.lessonId === lektion.id; });
        if ((!ansicht.sectionId || !nach(ansicht.sectionId)) && abschnitte.length) ansicht.sectionId = abschnitte[0].id;
        var feld = nach(lektion.fieldId);
        ansicht.fieldId = feld.id;
        ansicht.yearId = feld.yearId;
        if (ansicht.sectionId) {
          var pos = { yearId: ansicht.yearId, fieldId: ansicht.fieldId, lessonId: ansicht.lessonId, sectionId: ansicht.sectionId };
          speicher.setzePosition(pos).then(function (ok) {
            if (!ok) leistenStatus("Die Lernposition konnte nicht gespeichert werden." + (speicher.grund ? " " + speicher.grund : ""));
          });
          speicher.markiereGesehen(ansicht.sectionId);
        }
      }
    }
    zeige();
    scroll.scrollTop = 0;
    scroll.focus({ preventScroll: true });
  }

  /* Eine nicht verfügbare Einheit wird nie geöffnet. Der Grund bleibt sichtbar. */
  function oeffne(id, ziel) {
    var o = KAT.oeffenbar(katalog, id);
    if (!o.ok) { leistenStatus(o.reason); return false; }
    gehe(ziel);
    return true;
  }

  /* Nicht verfügbar heißt disabled: weder Maus noch Tastatur lösen aus. Der Grund steht als Text neben der Schaltfläche. */
  function navKnopf(text, offen, grund, onClick, aktiv) {
    var b = el("button", null, text);
    b.type = "button";
    if (aktiv) b.setAttribute("aria-current", "true");
    if (!offen) {
      b.disabled = true;
      var grundText = grund || KAT.GRUND;
      b.title = "Nicht verfügbar. " + grundText;
      b.appendChild(el("span", "cr-sr", " Nicht verfügbar. " + grundText));
    } else {
      b.addEventListener("click", onClick);
    }
    return b;
  }

  function zeigeModulnav() {
    var nav = document.getElementById("modulnav");
    nav.replaceChildren();
    nav.appendChild(navKnopf("Übersicht", true, "", function () { gehe({ tab: "overview" }); }, ansicht.tab === "overview"));
    liste("years").forEach(function (j) {
      nav.appendChild(navKnopf(j.title, verfuegbar(j), j.availabilityReason, function () { gehe({ tab: "year", yearId: j.id }); }, ansicht.tab === "year" && ansicht.yearId === j.id));
    });
    nav.appendChild(navKnopf("Tools", true, "", function () { gehe({ tab: "tools" }); }, ansicht.tab === "tools"));
    nav.appendChild(navKnopf("Nachschlagen", true, "", function () { gehe({ tab: "lookup" }); }, ansicht.tab === "lookup"));
  }

  function zeigeSeitennav() {
    var nav = document.getElementById("seitennav");
    nav.replaceChildren();
    var ul = el("ul");
    var gesperrtGrund = "";
    function punkt(text, offen, grund, onClick, aktiv) {
      var li = el("li");
      li.appendChild(navKnopf(text, offen, grund, onClick, aktiv));
      if (!offen && !gesperrtGrund) gesperrtGrund = grund || KAT.GRUND;
      ul.appendChild(li);
    }
    if (ansicht.tab === "overview") {
      nav.appendChild(el("h2", null, "Lehrjahre"));
      liste("years").forEach(function (j) { punkt(j.title, verfuegbar(j), j.availabilityReason, function () { gehe({ tab: "year", yearId: j.id }); }, false); });
    } else if (ansicht.tab === "year" && ansicht.yearId && !ansicht.fieldId) {
      nav.appendChild(el("h2", null, nach(ansicht.yearId).title));
      liste("fields", function (f) { return f.yearId === ansicht.yearId; }).forEach(function (f) {
        punkt(f.label + " " + f.title, verfuegbar(f), f.availabilityReason, function () { gehe({ tab: "year", yearId: f.yearId, fieldId: f.id }); }, false);
      });
    } else if (ansicht.tab === "year" && ansicht.fieldId) {
      var feld = nach(ansicht.fieldId);
      nav.appendChild(knopf("Zurück zum " + nach(feld.yearId).title, function () { gehe({ tab: "year", yearId: feld.yearId }); }));
      nav.appendChild(el("h2", null, feld.label));
      var lektionen = liste("lessons", function (l) { return l.fieldId === feld.id; });
      if (!lektionen.length) nav.appendChild(el("p", "cr-leise", "Noch keine Lektionen in der Lernplattform."));
      lektionen.forEach(function (l) {
        punkt(l.label + ": " + l.title, verfuegbar(l), l.availabilityReason, function () { oeffne(l.id, { tab: "year", lessonId: l.id }); }, ansicht.lessonId === l.id);
      });
    } else {
      nav.appendChild(el("p", "cr-leise", "Hier gibt es keine Unterpunkte."));
    }
    nav.appendChild(ul);
    if (gesperrtGrund) nav.appendChild(el("p", "cr-grund", "Nicht verfügbar: " + gesperrtGrund));
  }

  /* ---------- Fortschritt und Lernerfolg (nur aus echten Versuchen) ---------- */
  /* Letzter Versuch je Aufgabe. Wiederholungen ändern die Zählung nicht. */
  function versuchsKarte() {
    var k = {};
    dok.attempts.forEach(function (a) { k[a.taskId] = a; });
    return k;
  }
  function regelZu(lektion) {
    return katalog.completionRules.filter(function (r) { return r.id === lektion.completionRuleId; })[0] || null;
  }
  /* Nenner: nur verfügbare Pflichtaufgaben. Zähler: davon mit mindestens einem Versuch. */
  function lektionsFortschritt(lektion) {
    var regel = regelZu(lektion);
    if (!regel) return null;
    var ids = regel.requiredTaskIds.filter(function (t) { return KAT.oeffenbar(katalog, t).ok; });
    var karte = versuchsKarte();
    return { bearbeitet: ids.filter(function (t) { return !!karte[t]; }).length, gesamt: ids.length, ids: ids };
  }
  function summiere(lektionen) {
    var s = { bearbeitet: 0, gesamt: 0, ids: [] };
    lektionen.forEach(function (l) {
      if (!KAT.oeffenbar(katalog, l.id).ok) return;
      var f = lektionsFortschritt(l);
      if (f) { s.bearbeitet += f.bearbeitet; s.gesamt += f.gesamt; s.ids = s.ids.concat(f.ids); }
    });
    return s.gesamt ? { bearbeitet: s.bearbeitet, gesamt: s.gesamt, ids: s.ids, aggregiert: true } : null;
  }
  function jahresFortschritt(jahr) {
    var felder = katalog.fields.filter(function (f) { return f.yearId === jahr.id; }).map(function (f) { return f.id; });
    return summiere(katalog.lessons.filter(function (l) { return felder.indexOf(l.fieldId) !== -1; }));
  }
  function feldFortschritt(feld) {
    return summiere(katalog.lessons.filter(function (l) { return l.fieldId === feld.id; }));
  }
  function gesamtFortschritt() { return summiere(katalog.lessons); }

  function fortschrittText(f) {
    if (!f || !f.gesamt) return f && f.aggregiert ? "Noch kein Versuch. Gezählt werden nur die verfügbaren Lerninhalte" : "Noch kein Versuch";
    var text = !f.bearbeitet
      ? "Noch kein Versuch (0 von " + f.gesamt + " Pflichtaufgaben)"
      : f.bearbeitet + " von " + f.gesamt + " Pflichtaufgaben mit mindestens einem Versuch";
    if (f.aggregiert) text += ". Gezählt werden nur die verfügbaren Lerninhalte";
    return text;
  }
  function fortschrittKnoten(f) {
    var box = el("div", "cr-fortschrittbox");
    box.appendChild(el("p", null, "Lernfortschritt: " + fortschrittText(f)));
    if (f && f.gesamt > 0) {
      var meter = el("div", "cr-balken");
      meter.setAttribute("role", "meter");
      meter.setAttribute("aria-valuemin", "0");
      meter.setAttribute("aria-valuemax", String(f.gesamt));
      meter.setAttribute("aria-valuenow", String(f.bearbeitet));
      meter.setAttribute("aria-label", "Lernfortschritt. " + fortschrittText(f) + ". Das ist kein Lernerfolg.");
      var fill = el("span", "cr-balken-fuellung");
      fill.style.width = Math.round((100 * f.bearbeitet) / f.gesamt) + "%";
      meter.appendChild(fill);
      box.appendChild(meter);
    }
    return box;
  }

  /* Lernerfolg: letztes Urteil je Verständnisfrage. Die formale Belegprüfung des Handlungsprodukts zählt nicht. */
  function urteilKlasse(v) {
    if (v === "richtig" || v === "belegt") return "richtig";
    if (v === "teilweise" || v === "teilweise belegt") return "teilweise";
    if (v === "falsch" || v === "noch nicht belegt") return "falsch";
    return null;
  }
  function erfolg(ids) {
    var karte = versuchsKarte();
    var z = { richtig: 0, teilweise: 0, falsch: 0, bewertet: 0 };
    (ids || []).forEach(function (t) {
      var task = nach(t);
      var a = karte[t];
      if (!task || task.taskType === "composite" || !a || a.contentVersion !== katalog.contentVersion) return;
      var u = urteilKlasse(a.verdict);
      if (u) { z[u] += 1; z.bewertet += 1; }
    });
    return z;
  }
  function erfolgText(z) {
    if (!z.bewertet) return "Noch keine bewertete Verständnisfrage.";
    return z.richtig + " richtig · " + z.teilweise + " teilweise · " + z.falsch + " falsch";
  }
  function taskTitel(id) { var t = nach(id); return t ? t.title : id; }

  function schutzHinweis() {
    if (!speicher || !speicher.schreibgeschuetzt) return null;
    var p = el("p", "cr-fehler", speicher.grund);
    p.setAttribute("role", "alert");
    return p;
  }

  function statistikKasten() {
    var box = el("section", "cr-panel cr-historie");
    box.appendChild(el("h2", null, "Historische Ergebnisse"));
    if (!dok.attempts.length) {
      box.appendChild(el("p", "cr-leer", "Noch kein Versuch. Sobald du eine Aufgabe prüfen lässt, erscheint hier jeder Versuch mit Datum und Ergebnis."));
      return box;
    }
    box.appendChild(el("p", "cr-lese", dok.attempts.length + " Versuche gespeichert. Frühere Versuche bleiben erhalten, auch wenn du eine Aufgabe erneut bearbeitest."));
    var ul = el("ul", "cr-liste cr-versuche");
    dok.attempts.slice(-10).reverse().forEach(function (a) {
      var li = el("li");
      li.appendChild(el("span", "cr-versuch-titel", taskTitel(a.taskId)));
      li.appendChild(el("span", "cr-versuch-urteil", Abschluss.sichtbaresUrteil(a.verdict)));
      li.appendChild(el("span", "cr-leise", datum(a.checkedAt)));
      ul.appendChild(li);
    });
    box.appendChild(el("h3", null, "Letzte Versuche"));
    box.appendChild(ul);
    /* Versionsangaben sind für Rückfragen wichtig, gehören aber nicht in die Hauptansicht. */
    var det = el("details", "cr-details");
    det.appendChild(el("summary", null, "Angaben zu Inhalts- und Bewertungsversion"));
    det.appendChild(el("p", "cr-hinweis-klein", "Versuche werden nur mit gleicher Inhalts- und Bewertungsversion zusammengefasst."));
    SP.gruppiere(dok.attempts).forEach(function (g) {
      det.appendChild(el("p", "cr-hinweis-klein", taskTitel(g.taskId) + " · Inhalt " + g.contentVersion + " · Bewertung " + g.gradingVersion + " · " + g.versuche.length + " Versuch(e)"));
    });
    box.appendChild(det);
    return box;
  }

  /* ---------- Bausteine: Orientierungspfad und Karten ---------- */
  function pfad(eintraege) {
    var nav = el("nav");
    nav.setAttribute("aria-label", "Orientierung");
    var ol = el("ol", "cr-pfad");
    eintraege.forEach(function (e, i) {
      var li = el("li");
      var letzter = i === eintraege.length - 1;
      if (e.ziel && !letzter) li.appendChild(knopf(e.text, e.ziel));
      else {
        var s = el("span", null, e.text);
        if (letzter) s.setAttribute("aria-current", "page");
        li.appendChild(s);
      }
      ol.appendChild(li);
    });
    nav.appendChild(ol);
    return nav;
  }

  /* Eine ausführliche Karte je Zeile: Marke, volle Bezeichnung, Ziele, Verfügbarkeit, Fortschritt aus echten Daten, Öffnen.
     Nicht verfügbare Einheiten bleiben sichtbar, tragen ihren Grund als Text und lassen sich nicht öffnen. */
  function karte(marke, titel, offen, statusText, fortschritt, onOeffnen, grund, ziele, zusatz) {
    var li = el("li", "cr-karte" + (offen ? "" : " nicht-verfuegbar"));
    li.appendChild(el("span", "cr-marke", marke));
    var text = el("div", "cr-karte-text");
    text.appendChild(el("h3", null, titel));
    var status = el("p", "cr-status");
    status.appendChild(el("span", "cr-status-punkt", offen ? "●" : "○"));
    status.appendChild(el("span", null, " " + statusText));
    text.appendChild(status);
    if (ziele && ziele.length) {
      var z = el("div", "cr-karte-ziele");
      z.appendChild(el("p", "cr-karte-kopf", ziele.length > 1 ? "Ziele" : "Ziel"));
      var ul = el("ul", "cr-zielliste");
      ziele.forEach(function (t) { ul.appendChild(el("li", null, t)); });
      z.appendChild(ul);
      text.appendChild(z);
    } else if (ziele) {
      text.appendChild(el("p", "cr-leise cr-karte-ziele", "Ziele: noch nicht veröffentlicht."));
    }
    if (fortschritt) text.appendChild(fortschrittKnoten(fortschritt));
    if (zusatz) text.appendChild(zusatz);
    li.appendChild(text);
    li.appendChild(navKnopf("Öffnen", offen, grund, onOeffnen, false));
    return li;
  }
  function zielePerFeld(feld) {
    var z = [];
    katalog.lessons.forEach(function (l) {
      if (l.fieldId === feld.id && verfuegbar(l)) l.objectives.forEach(function (t) { z.push(l.label + ": " + t); });
    });
    return z;
  }
  /* Kleine Symbole als Zeichen. Sie sind aria-hidden, der Text daneben trägt die Aussage. */
  function symbol(zeichen) {
    var s = el("span", "cr-sym", zeichen);
    s.setAttribute("aria-hidden", "true");
    return s;
  }

  /* ---------- Seiten ---------- */
  function panel(titel) {
    var p = el("section", "cr-panel");
    p.appendChild(el("h2", null, titel));
    return p;
  }

  function seiteUebersicht() {
    var f = document.createDocumentFragment();
    f.appendChild(el("h1", null, "Ausbildungsübersicht"));
    var schutz = schutzHinweis();
    if (schutz) f.appendChild(schutz);

    var weiter = el("section", "cr-panel cr-weiter");
    var pos = dok.progress.position;
    var lektion = pos && nach(pos.lessonId);
    var abschnitt = pos && pos.sectionId ? nach(pos.sectionId) : null;
    var wText = el("div", "cr-weiter-text");
    wText.appendChild(el("p", "cr-ueberschrift-klein", "Weiterlernen"));
    if (lektion && KAT.oeffenbar(katalog, lektion.id).ok) {
      wText.appendChild(el("h2", null, lektion.label + ": " + lektion.title));
      wText.appendChild(el("p", "cr-lese", "Letzte Lernposition" + (abschnitt ? ": Abschnitt „" + abschnitt.title + "“" : "") + "."));
      weiter.appendChild(wText);
      var wk = knopf("Weiterlernen", function () {
        oeffne(lektion.id, { tab: "year", lessonId: lektion.id, sectionId: abschnitt ? abschnitt.id : null });
      });
      wk.className = "cr-haupt";
      weiter.appendChild(wk);
    } else {
      wText.appendChild(el("h2", null, "Bereit für den Start"));
      wText.appendChild(el("p", "cr-lese", "Noch keine Lernposition. Beginne mit der Referenzlektion."));
      weiter.appendChild(wText);
      var sk = knopf("Etappe 1 beginnen", function () { oeffne(eid("lesson", "e1"), { tab: "year", lessonId: eid("lesson", "e1") }); });
      sk.className = "cr-haupt";
      weiter.appendChild(sk);
    }
    if (dok.legacy && dok.legacy.adopted && dok.legacy.adopted.length) {
      wText.appendChild(el("p", "cr-hinweis-klein", "Aus dem früheren Lernstand wurden " + dok.legacy.adopted.length + " Entwürfe übernommen. Versuche wurden nicht übernommen."));
    }
    f.appendChild(weiter);

    var raster = el("div", "cr-raster");

    var gesamt = gesamtFortschritt();
    var fort = panel("Lernfortschritt");
    fort.appendChild(fortschrittKnoten(gesamt));
    fort.appendChild(el("p", "cr-hinweis-klein", "Gezählt werden verfügbare Pflichtaufgaben mit mindestens einem Versuch. Wiederholungen erhöhen die Zahl nicht. Bearbeitet heißt nicht bestanden."));
    raster.appendChild(fort);

    var erf = panel("Lernerfolg");
    erf.appendChild(el("p", "cr-zahlen", erfolgText(erfolg(gesamt ? gesamt.ids : []))));
    erf.appendChild(el("p", "cr-hinweis-klein", "Letztes Urteil je Verständnisfrage. Die formale Belegprüfung des Handlungsprodukts zählt hier nicht."));
    raster.appendChild(erf);

    var aus = panel("Auszeichnungen");
    aus.appendChild(el("p", "cr-leer", "Noch keine Auszeichnungen vergeben."));
    raster.appendChild(aus);

    var prof = panel("Lernprofil");
    prof.appendChild(el("p", "cr-lese", "Eine kurze lokale Notiz zu deinem Lernen, nur in diesem Modul gespeichert."));
    prof.appendChild(knopf("Lernprofil öffnen", function () { gehe({ tab: "profile" }); }));
    raster.appendChild(prof);
    f.appendChild(raster);

    f.appendChild(el("h2", null, "Lehrjahre"));
    var karten = el("ul", "cr-karten");
    liste("years").forEach(function (j) {
      var offen = verfuegbar(j);
      karten.appendChild(karte(String(j.order), j.title, offen, offen ? "Verfügbar" : "Nicht verfügbar: " + (j.availabilityReason || KAT.GRUND),
        offen ? jahresFortschritt(j) : null, function () { gehe({ tab: "year", yearId: j.id }); }, j.availabilityReason));
    });
    f.appendChild(karten);
    f.appendChild(statistikKasten());
    return f;
  }

  function seiteProfil() {
    var f = document.createDocumentFragment();
    f.appendChild(pfad([{ text: "Übersicht", ziel: function () { gehe({ tab: "overview" }); } }, { text: "Lernprofil" }]));
    f.appendChild(el("h1", null, "Lernprofil"));
    var schutz = schutzHinweis();
    if (schutz) f.appendChild(schutz);
    f.appendChild(el("p", "cr-lese", "Das Lernprofil ist eine lokale Notiz in diesem Modul. Es ist nicht an einen Hilfslehrer angebunden und wird nicht gesendet. Du kannst es ansehen, ändern, abschalten und löschen."));
    var stand = el("p", "cr-hinweis-klein");
    function standText() {
      var m = dok.memory;
      stand.textContent = !m ? "Nichts gemerkt." : (m.enabled ? "Gemerkt am " + datum(m.updatedAt) + "." : "Abgeschaltet seit " + datum(m.updatedAt) + ".");
    }
    standText();
    f.appendChild(stand);
    var label = el("label", null, "Lokale Notiz");
    label.setAttribute("for", "profilnotiz");
    f.appendChild(label);
    var notiz = el("textarea", "cr-eingabe");
    notiz.id = "profilnotiz";
    notiz.rows = 3;
    notiz.value = (dok.memory && dok.memory.note) || "";
    f.appendChild(notiz);
    var zeile = el("div", "cr-zeile");
    zeile.appendChild(knopf("Lokal merken", function () {
      dok.memory = { enabled: true, note: notiz.value, updatedAt: new Date().toISOString() };
      standText();
      speicher.sichere().then(function (ok) { leistenStatus(ok ? "Notiz nur lokal gemerkt." : "Notiz konnte nicht gespeichert werden." + (speicher.grund ? " " + speicher.grund : "")); });
    }));
    zeile.appendChild(knopf("Abschalten", function () {
      dok.memory = { enabled: false, note: "", updatedAt: new Date().toISOString() };
      notiz.value = "";
      standText();
      speicher.sichere();
      leistenStatus("Das Lernprofil ist abgeschaltet. Es wird nichts gesendet.");
    }));
    zeile.appendChild(knopf("Löschen", function () {
      delete dok.memory;
      notiz.value = "";
      standText();
      speicher.sichere();
      leistenStatus("Lokale Notiz gelöscht.");
    }));
    f.appendChild(zeile);
    var meldungen = panel("Lokal gespeicherte Fehlermeldungen");
    var listeM = Array.isArray(dok.reports) ? dok.reports : [];
    if (!listeM.length) meldungen.appendChild(el("p", "cr-leise", "Noch keine lokale Meldung."));
    else {
      var ul = el("ul", "cr-liste");
      listeM.slice().reverse().forEach(function (m) {
        ul.appendChild(el("li", null, datum(m.at) + " · " + (m.category || "ohne Kategorie") + (m.sent ? "" : " · nicht gesendet")));
      });
      meldungen.appendChild(ul);
      meldungen.appendChild(el("p", "cr-hinweis-klein", "Die Meldungen bleiben in diesem Lernstand. Sie werden nicht gesendet."));
    }
    f.appendChild(meldungen);
    return f;
  }

  function seiteJahr() {
    var f = document.createDocumentFragment();
    var jahr = nach(ansicht.yearId);
    if (!ansicht.fieldId) {
      f.appendChild(pfad([{ text: "Übersicht", ziel: function () { gehe({ tab: "overview" }); } }, { text: jahr.title }]));
      f.appendChild(el("h1", null, jahr.title));
      var jf = jahresFortschritt(jahr);
      f.appendChild(el("p", "cr-untertitel", verfuegbar(jahr) ? "Alle Lernfelder dieses Lehrjahres untereinander. " + fortschrittText(jf) + "." : "Nicht verfügbar: " + (jahr.availabilityReason || KAT.GRUND)));
      f.appendChild(el("h2", null, "Lernfelder"));
      var karten = el("ul", "cr-karten");
      liste("fields", function (x) { return x.yearId === jahr.id; }).forEach(function (fd) {
        var offen = verfuegbar(fd);
        karten.appendChild(karte(fd.label, fd.title, offen, offen ? "Verfügbar" : "Nicht verfügbar: " + (fd.availabilityReason || KAT.GRUND),
          offen ? feldFortschritt(fd) : null, function () { gehe({ tab: "year", yearId: jahr.id, fieldId: fd.id }); }, fd.availabilityReason,
          offen ? zielePerFeld(fd) : []));
      });
      f.appendChild(karten);
      f.appendChild(testListe(function (a) { return a.scopeId === jahr.id; }, "Lehrjahrestest"));
      return f;
    }
    var feld = nach(ansicht.fieldId);
    f.appendChild(pfad([
      { text: "Übersicht", ziel: function () { gehe({ tab: "overview" }); } },
      { text: jahr.title, ziel: function () { gehe({ tab: "year", yearId: jahr.id }); } },
      { text: feld.label + ": " + feld.title }
    ]));
    f.appendChild(el("h1", null, feld.label + ": " + feld.title));
    var lek = liste("lessons", function (l) { return l.fieldId === feld.id; });
    var ziele = zielePerFeld(feld);
    var einfuehrung = el("section", "cr-panel cr-einfuehrung");
    einfuehrung.appendChild(el("h2", null, "Einführung und Ziele"));
    if (ziele.length) {
      einfuehrung.appendChild(el("p", "cr-lese", "In diesem Lernfeld arbeitest du dich Lektion für Lektion voran. Die Ziele der verfügbaren Lektionen:"));
      var zul = el("ul", "cr-zielliste");
      ziele.forEach(function (t) { zul.appendChild(el("li", null, t)); });
      einfuehrung.appendChild(zul);
    } else {
      einfuehrung.appendChild(el("p", "cr-leer", "Für dieses Lernfeld sind noch keine Ziele veröffentlicht."));
    }
    var ff = feldFortschritt(feld);
    if (ff) einfuehrung.appendChild(fortschrittKnoten(ff));
    var pos = dok.progress.position;
    var wl = pos && nach(pos.lessonId);
    if (wl && wl.fieldId === feld.id && KAT.oeffenbar(katalog, wl.id).ok) {
      var ws = pos.sectionId ? nach(pos.sectionId) : null;
      einfuehrung.appendChild(el("p", "cr-hinweis-klein", "Wiedereinstieg: Du warst zuletzt in " + wl.label + (ws ? ", Abschnitt „" + ws.title + "“" : "") + "."));
      var wk = knopf("Dort weiterlernen", function () { oeffne(wl.id, { tab: "year", lessonId: wl.id, sectionId: ws ? ws.id : null }); });
      wk.className = "cr-haupt";
      einfuehrung.appendChild(wk);
    } else if (lek.some(verfuegbar)) {
      var ersteL = lek.filter(verfuegbar)[0];
      var ek = knopf("Einstieg: " + ersteL.label, function () { oeffne(ersteL.id, { tab: "year", lessonId: ersteL.id }); });
      ek.className = "cr-haupt";
      einfuehrung.appendChild(ek);
    }
    f.appendChild(einfuehrung);
    f.appendChild(el("h2", null, "Lektionen"));
    if (!lek.length) f.appendChild(el("p", "cr-lese", "In der Lernplattform sind für dieses Lernfeld noch keine Lektionen vorhanden."));
    var lk = el("ul", "cr-karten");
    lek.forEach(function (l) {
      var offen = verfuegbar(l);
      lk.appendChild(karte(l.label, l.title, offen, offen ? "Verfügbar" : "Nicht verfügbar: " + (l.availabilityReason || KAT.GRUND),
        offen ? lektionsFortschritt(l) : null, function () { oeffne(l.id, { tab: "year", lessonId: l.id }); }, l.availabilityReason,
        l.objectives));
    });
    f.appendChild(lk);
    f.appendChild(testListe(function (a) { return a.scopeId === feld.id; }, "Lernfeldtest"));
    return f;
  }

  function testListe(filter, name) {
    var box = el("section", "cr-tests");
    var tests = liste("assessments", filter);
    if (!tests.length) return box;
    box.appendChild(el("h2", null, name));
    tests.forEach(function (a) {
      var p = el("div", "cr-panel cr-test nicht-verfuegbar");
      p.appendChild(el("h3", null, a.title));
      p.appendChild(el("p", "cr-status", "○ Nicht verfügbar. " + a.availabilityReason + ". Es gibt noch keine Aufgaben."));
      box.appendChild(p);
    });
    return box;
  }

  function seiteTools() {
    var f = document.createDocumentFragment();
    f.appendChild(el("h1", null, "Tools"));
    f.appendChild(el("p", "cr-erklaerung cr-lese", "Noch nicht in der Lernplattform. Es sind keine Werkzeuge veröffentlicht."));
    return f;
  }

  function seiteNachschlagen() {
    var f = document.createDocumentFragment();
    f.appendChild(el("h1", null, "Nachschlagen"));
    var e = daten.ETAPPEN[0];
    f.appendChild(el("h2", null, "Fachbegriffe aus Etappe 1"));
    f.appendChild(begriffe(e.begriffe));
    f.appendChild(el("h2", null, "Fallmappe Nordlicht"));
    e.dokumente.forEach(function (id) {
      var d = dokument(id);
      var det = el("details", "cr-details");
      det.appendChild(el("summary", null, d.id + " – " + d.titel));
      d.zeilen.forEach(function (z) { det.appendChild(el("p", "cr-lese", z[1])); });
      f.appendChild(det);
    });
    return f;
  }

  function begriffe(paare) {
    var dl = el("dl", "cr-begriffe");
    paare.forEach(function (b) {
      var gruppe = el("div", "cr-begriff");
      gruppe.appendChild(el("dt", null, b[0]));
      gruppe.appendChild(el("dd", null, b[1]));
      dl.appendChild(gruppe);
    });
    return dl;
  }

  /* ---------- Lektion ---------- */
  function auszugKnoten(ref) {
    var teile = String(ref).split(":");
    var d = dokument(teile[0]);
    var box = el("div", "cr-erklaerung cr-lese");
    if (!d) { box.appendChild(el("p", null, "Auszug nicht gefunden: " + ref)); return box; }
    var ids = teile[1] ? teile[1].split(",") : null;
    box.appendChild(el("h4", null, "Auszug aus " + d.id + " – " + d.titel));
    d.zeilen.forEach(function (z) { if (!ids || ids.indexOf(z[0]) !== -1) box.appendChild(el("p", null, z[1])); });
    return box;
  }

  /* Organigramm als SVG. Knoten, Verbindungslinien und Textalternative kommen aus denselben Daten (daten.ORGANIGRAMME).
     Die Komponente kennt keinen Firmennamen: sie zeichnet jede Baumstruktur aus id, eltern, titel und personen. */
  var SVGNS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs, textInhalt) {
    var n = document.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
    if (textInhalt != null) n.textContent = textInhalt;
    return n;
  }
  function organigrammSvg(knoten, beschriftung) {
    var NW = 320, NH = 108, GX = 28, GY = 52, PAD = 20;
    var byId = {};
    var alle = knoten.map(function (x) {
      var k = { id: x.id, eltern: x.eltern, titel: x.titel, personen: x.personen || [], kinder: [], tiefe: 0, mitte: 0 };
      byId[k.id] = k;
      return k;
    });
    var wurzel = null;
    alle.forEach(function (k) { if (k.eltern && byId[k.eltern]) byId[k.eltern].kinder.push(k); else if (!k.eltern) wurzel = k; });
    var slot = 0, maxTiefe = 0;
    function platziere(n, tiefe) {
      n.tiefe = tiefe;
      maxTiefe = Math.max(maxTiefe, tiefe);
      if (!n.kinder.length) { n.mitte = slot * (NW + GX) + NW / 2; slot++; return; }
      n.kinder.forEach(function (c) { platziere(c, tiefe + 1); });
      n.mitte = (n.kinder[0].mitte + n.kinder[n.kinder.length - 1].mitte) / 2;
    }
    if (wurzel) platziere(wurzel, 0);
    var breite = Math.max(1, slot) * (NW + GX) - GX + 2 * PAD;
    var hoehe = (maxTiefe + 1) * NH + maxTiefe * GY + 2 * PAD;
    var svg = svgEl("svg", { "class": "cr-svg", viewBox: "0 0 " + breite + " " + hoehe, role: "img", "aria-label": beschriftung, focusable: "false" });
    function xOben(k) { return PAD + k.mitte; }
    function yOben(k) { return PAD + k.tiefe * (NH + GY); }
    alle.forEach(function (k) {
      k.kinder.forEach(function (c) {
        var y1 = yOben(k) + NH, y2 = yOben(c), ym = y1 + GY / 2;
        svg.appendChild(svgEl("path", { "class": "cr-svg-kante", d: "M" + xOben(k) + " " + y1 + " V" + ym + " H" + xOben(c) + " V" + y2 }));
      });
    });
    alle.forEach(function (k) {
      var g = svgEl("g", { "class": "cr-svg-knoten" + (k === wurzel ? " wurzel" : "") });
      var x = xOben(k) - NW / 2, y = yOben(k);
      g.appendChild(svgEl("rect", { "class": "cr-svg-box", x: x, y: y, width: NW, height: NH, rx: 8 }));
      g.appendChild(svgEl("text", { "class": "cr-svg-titel", x: x + NW / 2, y: y + 34, "text-anchor": "middle" }, k.titel));
      k.personen.slice(0, 2).forEach(function (p, i) {
        g.appendChild(svgEl("text", { "class": "cr-svg-person", x: x + NW / 2, y: y + 58 + i * 22, "text-anchor": "middle" }, p));
      });
      svg.appendChild(g);
    });
    return { svg: svg, wurzel: wurzel };
  }
  function organigrammText(wurzel) {
    var ul = el("ul", "cr-liste");
    (function schreibe(k, ebene) {
      var t = k.titel + (k.personen.length ? " (" + k.personen.join(", ") + ")" : "");
      if (k.eltern) t += ", zugeordnet zu " + byIdTitel(k.eltern);
      ul.appendChild(el("li", null, t));
      k.kinder.forEach(function (c) { schreibe(c, ebene + 1); });
    })(wurzel, 0);
    return ul;
  }
  var organigrammTitel = {};
  function byIdTitel(id) { return organigrammTitel[id] || id; }

  /* D2 (Organigramm Betrieb Hamburg): SVG, darunter der Hinweis aus D2 und die Textfassung auf Abruf. */
  function diagramm() {
    var def = daten.ORGANIGRAMME.D2;
    var d2 = dokument(def.dokument);
    var hinweis = d2.zeilen.filter(function (z) { return z[0] === def.hinweisZeile; })[0][1];
    var fig = el("figure", "cr-diagramm");
    fig.setAttribute("aria-labelledby", "d2-titel");
    var kopf = el("figcaption", null, d2.titel + " (Dokument " + d2.id + ")");
    kopf.id = "d2-titel";
    fig.appendChild(kopf);
    def.knoten.forEach(function (k) { organigrammTitel[k.id] = k.titel; });
    var zeichnung = organigrammSvg(def.knoten, d2.titel + ". Die Textfassung steht darunter.");
    fig.appendChild(zeichnung.svg);
    fig.appendChild(el("p", "cr-hinweis-klein cr-svg-hinweis", hinweis));
    var alt = el("details", "cr-details");
    alt.appendChild(el("summary", null, "Textalternative zum Organigramm"));
    if (zeichnung.wurzel) alt.appendChild(organigrammText(zeichnung.wurzel));
    fig.appendChild(alt);
    return fig;
  }

  function wissenInhalt(sectionId) {
    var s = nach(sectionId);
    var aus = KAT.loeseInhalt(daten, s.contentRef);
    var box = document.createDocumentFragment();
    if (aus.ziel || aus.praxis) {
      var duo = el("div", "cr-duo");
      if (aus.ziel) {
        var z = el("section", "cr-kasten cr-kasten-ziel");
        z.appendChild(el("h3", null, "Lernziel"));
        z.appendChild(el("p", null, aus.ziel));
        duo.appendChild(z);
      }
      if (aus.praxis) {
        var p = el("section", "cr-kasten cr-kasten-praxis");
        p.appendChild(el("h3", null, "Praxisbeispiel"));
        p.appendChild(el("p", null, aus.praxis));
        duo.appendChild(p);
      }
      box.appendChild(duo);
    }
    aus.absaetze.forEach(function (t) { box.appendChild(el("p", "cr-lese", t)); });
    if (aus.diagramm === "d2") box.appendChild(diagramm());
    if (aus.begriffe.length) {
      var det = el("details", "cr-details");
      det.appendChild(el("summary", null, "Fachwissen: Begriffe zu diesem Abschnitt"));
      det.appendChild(begriffe(aus.begriffe));
      box.appendChild(det);
    }
    return box;
  }

  /* Gestufte Hilfe. Gesperrte Stufen sind disabled und lösen nicht aus. */
  function hilfeBox(schluessel, stufen) {
    var wrap = el("div", "cr-erklaerung");
    var leiste = el("div", "cr-zeile");
    var anzeige = el("div", "cr-lese");
    var namen = ["Denkhinweis", "Vertiefung", "Musterlösung"];
    var tasten = namen.map(function (name, i) {
      var b = knopf(name, function () {
        dok.progress.hintsView = dok.progress.hintsView || {};
        delete dok.progress.hintsView[schluessel];
        var stand = dok.progress.hints[schluessel] || 0;
        if (stand === i) dok.progress.hints[schluessel] = i + 1;
        speicher.sichere();
        male();
      });
      leiste.appendChild(b);
      return b;
    });
    function male() {
      var stand = dok.progress.hints[schluessel] || 0;
      var zu = dok.progress.hintsView && dok.progress.hintsView[schluessel] === "zu";
      anzeige.replaceChildren();
      if (!zu) {
        for (var i = 0; i < Math.min(stand, stufen.length); i++) anzeige.appendChild(el("p", null, namen[i] + ": " + stufen[i]));
      }
      tasten.forEach(function (b, i) {
        b.disabled = i > stand;
        b.title = i > stand ? "Zuerst die vorherige Hilfe öffnen." : "";
      });
    }
    male();
    wrap.appendChild(el("h4", null, "Gestufte Hilfe"));
    wrap.appendChild(leiste);
    wrap.appendChild(anzeige);
    return wrap;
  }

  function aktualisiereLektionsStand() {
    var box = document.getElementById("lektionsstand");
    if (box && ansicht.lessonId && nach(ansicht.lessonId)) fuelleLektionsStand(box, nach(ansicht.lessonId));
  }
  function fuelleLektionsStand(box, lektion) {
    box.replaceChildren();
    var f = lektionsFortschritt(lektion);
    box.appendChild(fortschrittKnoten(f));
    box.appendChild(el("p", "cr-hinweis-klein", "Lernerfolg: " + erfolgText(erfolg(f ? f.ids : []))));
  }

  function versuch(taskId, taskTyp, regelId, verdict, antwort) {
    return speicher.haengeVersuchAn({
      taskId: eid("task", taskId), taskType: taskTyp, contentVersion: katalog.contentVersion,
      gradingRuleId: eid("rule", regelId), gradingVersion: "lf01-1", verdict: verdict, answer: antwort
    }).then(function (v) {
      leistenStatus(v ? "Versuch gespeichert." : "Versuch konnte nicht gespeichert werden." + (speicher.grund ? " " + speicher.grund : ""));
      aktualisiereLektionsStand();
    });
  }

  function wissenLinks(taskStabil) {
    var t = nach(taskStabil);
    var zeile = el("div", "cr-zeile");
    zeile.appendChild(el("span", "cr-leise", "Zugehöriges Wissen:"));
    (t.knowledgeRefs || []).forEach(function (r) {
      var s = nach(r.sectionId);
      zeile.appendChild(knopf(s.title, function () { gehe({ tab: "year", lessonId: s.lessonId, sectionId: s.id }); }));
    });
    return zeile;
  }

  /* Mehrfachauswahl: nur gewählte Aussagen bekommen ein Urteil. Nicht gewählte bleiben ohne Einzelhinweis. */
  var OPTIONSMARKE = {
    "richtig-gewaehlt": "✓ Richtig gewählt",
    "falsch-gewaehlt": "✕ Falsch gewählt"
  };
  function formaleBezeichnung(status) {
    if (status === "belegt") return "Angaben im Text erkannt";
    if (status === "teilweise") return "Nur ein Teil der Angaben erkannt";
    if (status === "nicht") return "Angaben im Text noch nicht erkannt";
    return "Noch nicht geprüft";
  }
  function gleicheMenge(a, b) {
    return a.length === b.length && a.every(function (x) { return b.indexOf(x) !== -1; });
  }
  function markiereOptionen(host, frage, bewertet, geprueft) {
    Array.prototype.forEach.call(host.querySelectorAll(".dw-option"), function (z) {
      Object.keys(OPTIONSMARKE).forEach(function (l) { z.classList.remove("cr-opt-" + l); });
      var alt = z.querySelector(".cr-opt-marke");
      if (alt) z.removeChild(alt);
    });
    if (!bewertet || !Array.isArray(geprueft)) return;
    var aktuell = Array.prototype.map.call(host.querySelectorAll("input:checked"), function (b) { return b.value; });
    if (!gleicheMenge(aktuell, geprueft)) return;
    bewertung.optionenUrteil(frage, geprueft).forEach(function (u) {
      if (!OPTIONSMARKE[u.lage]) return;
      var box = host.querySelector('input[value="' + u.id + '"]');
      var zeile = box && box.parentNode;
      if (!zeile) return;
      zeile.classList.add("cr-opt-" + u.lage);
      zeile.appendChild(el("span", "cr-opt-marke", OPTIONSMARKE[u.lage]));
    });
  }

  function frageBlock(frage, nr) {
    var block = el("section", "cr-frage");
    block.setAttribute("aria-label", "Verständnisfrage " + nr);
    block.appendChild(el("h3", null, "Verständnisfrage " + nr));
    var hinweis = "Lies die Aussagen und wähle, was zutrifft. Die vollständige Lösung steht in der Musterlösung. Das ist noch keine Besprechung mit der Lehrkraft.";
    if (frage.typ === "multi") hinweis = "Lies die Aussagen und wähle, was zutrifft. Die Prüfung markiert nur ausgewählte Aussagen. Nicht gewählte bleiben ohne Einzelhinweis. Die vollständige Lösung steht in der Musterlösung. Das ist noch keine Besprechung mit der Lehrkraft.";
    block.appendChild(el("p", "cr-hinweis-klein", hinweis));
    frage.auszug.forEach(function (ref) { block.appendChild(auszugKnoten(ref)); });
    if (frage.zusatz) frage.zusatz.forEach(function (t) { block.appendChild(el("p", "cr-erklaerung cr-lese", t)); });
    var host = el("div");
    block.appendChild(host);
    var rueck = el("div", "cr-erklaerung cr-lese");
    rueck.setAttribute("role", "status");
    rueck.hidden = true;
    block.appendChild(rueck);

    var spec = { id: frage.id, type: frage.typ, prompt: frage.frage };
    var opt = function (paare) { return paare.map(function (p) { return { id: p[0], label: p[1] }; }); };
    if (frage.typ === "match") { spec.rows = opt(frage.zeilen); spec.choices = opt(frage.wahl); } else spec.options = opt(frage.optionen);
    spec.rule = function (task) { return { verdict: bewertung.urteilFuerMaschine(bewertung.bewerteFrage(frage, task.value)) }; };
    dok.progress.orders = dok.progress.orders || {};
    var store = { tasks: dok.progress.tasks, orders: dok.progress.orders, save: function () { speicher.sichere(); } };
    spec.orderFixed = !!frage.reihenfolgeFest;
    var handle = render.mount(host, spec, store);

    function aktualisiere() {
      var stand = learn.stateOf(handle.task);
      var bewertet = stand === "richtig" || stand === "falsch" || stand === "teilweise";
      if (frage.typ === "multi") markiereOptionen(host, frage, bewertet, handle.task.checkedValue);
      rueck.replaceChildren();
      if (!bewertet) { rueck.hidden = true; return; }
      var e = bewertung.bewerteFrage(frage, handle.task.checkedValue);
      var t = stand === "richtig" ? (e.begruendung || "") : (e.rueckmeldung || "");
      if (t) rueck.appendChild(el("p", null, t));
      rueck.hidden = !t;
    }
    host.addEventListener("click", function (ev) {
      var b = ev.target;
      if (!b || b.tagName !== "BUTTON") return;
      if (b.textContent === "Antworten prüfen") {
        var stand = learn.stateOf(handle.task);
        if (stand === "richtig" || stand === "falsch" || stand === "teilweise") {
          versuch(frage.id, frage.typ, "lf01-frage", stand, handle.task.checkedValue);
        }
      }
      aktualisiere();
    });
    host.addEventListener("input", aktualisiere);
    host.addEventListener("change", aktualisiere);
    aktualisiere();
    block.appendChild(wissenLinks(eid("task", frage.id)));
    block.appendChild(hilfeBox(frage.id, frage.hilfe));
    return block;
  }

  /* Eine Teilaufgabe des Handlungsprodukts. Die Fundstellen liegen in der Fallmappe, nicht vor jedem Feld. */
  function produktFeld(feld, nr, anzahl, zeigeDok) {
    var wrap = el("div", "cr-teil");
    var id = "feld-" + feld.id;
    wrap.appendChild(el("h3", null, "Teilaufgabe " + nr + " von " + anzahl));
    var kopf = el("label", "cr-lese", feld.label);
    kopf.setAttribute("for", id);
    wrap.appendChild(kopf);
    var unterlagen = (feld.quellen || []).map(function (q) {
      var d = dokument(q);
      return d ? d.id + " – " + d.titel : q;
    });
    if (unterlagen.length) wrap.appendChild(el("p", "cr-hinweis-klein", "Benötigte Unterlage: " + unterlagen.join(", ") + "."));
    var fund = el("div", "cr-zeile");
    fund.appendChild(el("span", "cr-leise", "Fallmappe öffnen:"));
    feld.quellen.forEach(function (q) {
      var b = knopf(q, function () { zeigeDok(q, b); });
      b.setAttribute("aria-haspopup", "dialog");
      fund.appendChild(b);
    });
    wrap.appendChild(fund);
    var eingabe = el("textarea", "cr-eingabe");
    eingabe.id = id;
    eingabe.rows = 5;
    eingabe.value = dok.progress.drafts[feld.id] || "";
    wrap.appendChild(eingabe);
    var pruefen = knopf("Antwort prüfen");
    pruefen.title = "Kontrolliert wichtige Angaben im Text. Noch keine vollständige fachliche Bewertung und kein Lernerfolg.";
    wrap.appendChild(pruefen);
    var ergebnis = el("div", "cr-erklaerung cr-lese");
    ergebnis.setAttribute("role", "status");
    wrap.appendChild(ergebnis);
    dok.progress.geprueft = dok.progress.geprueft || {};
    function male() {
      ergebnis.replaceChildren();
      var g = dok.progress.geprueft[feld.id];
      if (g === undefined || g !== eingabe.value) { ergebnis.hidden = true; return; }
      var e = bewertung.bewerteFeld(feld, eingabe.value, { arbeitsform: dok.progress.ui.arbeitsform || "allein" });
      ergebnis.hidden = false;
      ergebnis.appendChild(el("p", null, "Antwort prüfen: " + e.symbol + " " + formaleBezeichnung(e.status)));
      ergebnis.appendChild(el("p", null, "Das ist eine formale Prüfung: Sie sucht wichtige Angaben im Text. Das ist noch keine fachliche Bewertung und kein Lernerfolg."));
      if (e.hinweis) ergebnis.appendChild(el("p", null, e.hinweis));
      if (!eingabe.value.trim() && !e.nichtAnwendbar) ergebnis.appendChild(el("p", null, "Noch keine Antwort. Das ist offen und nicht falsch."));
      var ul = el("ul", "cr-liste");
      e.elemente.forEach(function (x) {
        var zeile = x.belegt
          ? "Im Text erkannt: " + x.label + " (automatisch gefundenes Textstück: „" + x.fundstelle + "“)"
          : "Im Text noch nicht erkannt: " + x.label;
        ul.appendChild(el("li", null, zeile));
      });
      ergebnis.appendChild(ul);
      ergebnis.appendChild(el("p", "cr-hinweis-klein", "Erkannte Schlüsselwörter sind kein Lernerfolg. Das ist keine fachliche Bewertung."));
    }
    eingabe.addEventListener("input", function () { speicher.setzeEntwurf(feld.id, eingabe.value); male(); });
    pruefen.addEventListener("click", function () {
      dok.progress.drafts[feld.id] = eingabe.value;
      dok.progress.geprueft[feld.id] = eingabe.value;
      speicher.sichere();
      male();
    });
    male();
    wrap.appendChild(hilfeBox(feld.id, feld.hilfe));
    return wrap;
  }

  /* Aufgabe in voller Breite. Die Fallmappe öffnet nur auf Abruf als Dialog (Fundstelle oder Dokumentliste).
     Öffnen und Schließen ändern nur den Dialoginhalt: Eingaben, Teilaufgabe und Scrollstand bleiben unberührt.
     Escape und „Zurück zur Aufgabe“ schließen und geben den Fokus an den Auslöser zurück. */
  function produktAnsicht(produkt, dokIds) {
    var wurzel = el("div", "cr-produkt");
    var raster = el("div", "cr-arbeit");

    var dlg = el("dialog", "cr-dialog cr-dokdialog");
    dlg.setAttribute("aria-labelledby", "dokdialogtitel");
    var dlgKopf = el("h2", null, "Fallmappe");
    dlgKopf.id = "dokdialogtitel";
    var dlgInhalt = el("div", "cr-dokument");
    var dlgZu = knopf("Zurück zur Aufgabe");
    dlgZu.classList.add("cr-haupt");
    dlg.appendChild(dlgKopf);
    dlg.appendChild(dlgInhalt);
    dlg.appendChild(dlgZu);
    var ausloeser = null;
    function schliesseDok() {
      if (typeof dlg.close === "function" && dlg.open) dlg.close();
      else { dlg.removeAttribute("open"); zurueckZumAusloeser(); }
    }
    function zurueckZumAusloeser() {
      if (ausloeser && ausloeser.isConnected) ausloeser.focus();
      ausloeser = null;
    }
    dlgZu.addEventListener("click", schliesseDok);
    dlg.addEventListener("close", zurueckZumAusloeser);
    function zeigeDok(id, von) {
      var d = dokument(id);
      if (!d) return;
      ausloeser = von || document.activeElement;
      dlgKopf.textContent = "Fallmappe Nordlicht · " + d.id;
      dlgInhalt.replaceChildren();
      dlgInhalt.appendChild(el("h3", null, d.id + " – " + d.titel));
      d.zeilen.forEach(function (z) { dlgInhalt.appendChild(el("p", "cr-lese", z[1])); });
      if (!dlg.open) {
        if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
      }
      dlgZu.focus();
    }
    var mappenZeile = el("div", "cr-zeile");
    mappenZeile.appendChild(el("span", "cr-leise", "Fallmappe auf Abruf:"));
    dokIds.forEach(function (id) {
      var d = dokument(id);
      var b = knopf(d.id + " – " + d.titel, function () { zeigeDok(id, b); });
      b.setAttribute("aria-haspopup", "dialog");
      mappenZeile.appendChild(b);
    });
    wurzel.appendChild(mappenZeile);
    wurzel.appendChild(dlg);

    var links = el("section", "cr-arbeit-aufgabe");
    var istProfil = produkt.id === "p1";
    links.appendChild(el("h2", null, istProfil ? "Lerne deinen Ausbildungsbetrieb kennen" : produkt.titel));
    links.appendChild(el("p", "cr-lese", istProfil ? "Du sollst ein kurzes Betriebsprofil der Nordlicht Service GmbH erstellen. Nutze dafür die Informationen aus der Fallmappe." : produkt.auftrag));
    links.appendChild(el("p", "cr-lese", "Jede geforderte Angabe braucht eine passende Fundstelle aus der Fallmappe. Schreibe die Fundstelle mit in das Antwortfeld, zum Beispiel „Fundstelle: D1“."));
    var auftrag = el("div", "cr-auftrag");
    auftrag.appendChild(el("h3", null, "Deine Aufgabe"));
    auftrag.appendChild(el("p", "cr-lese", istProfil ? "Beschreibe die folgenden Punkte in eigenen Worten. Jede Teilaufgabe hat einen eigenen Antwortbereich." : "Bearbeite die Teilaufgaben in eigenen Worten."));
    var punkte = el("ul", "cr-liste");
    produkt.felder.forEach(function (fd) { punkte.appendChild(el("li", null, fd.label)); });
    auftrag.appendChild(punkte);
    links.appendChild(auftrag);
    links.appendChild(el("p", "cr-hinweis-klein", "Antwort prüfen kontrolliert wichtige Angaben. Das ist noch keine vollständige fachliche Bewertung und zählt nicht als Lernerfolg."));
    if (produkt.arbeitsform) {
      var form = el("div", "cr-zeile");
      [["allein", "Alleinarbeit"], ["team", "Teamarbeit"]].forEach(function (p) {
        var b = knopf(p[1], function () {
          dok.progress.ui.arbeitsform = p[0];
          speicher.sichere();
          Array.prototype.forEach.call(form.children, function (c) { c.setAttribute("aria-pressed", String(c === b)); });
        });
        b.setAttribute("aria-pressed", String((dok.progress.ui.arbeitsform || "allein") === p[0]));
        form.appendChild(b);
      });
      links.appendChild(form);
    }

    var teilNav = el("ol", "cr-teilnav");
    teilNav.setAttribute("aria-label", "Teilaufgaben");
    var teile = [];
    var teilKnoepfe = [];
    function waehleTeil(i) {
      teile.forEach(function (t, j) { t.hidden = j !== i; });
      teilKnoepfe.forEach(function (b, j) { if (j === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    }
    produkt.felder.forEach(function (fd, i) {
      var b = knopf("Teilaufgabe " + (i + 1), function () { waehleTeil(i); });
      teilKnoepfe.push(b);
      var li = el("li");
      li.appendChild(b);
      teilNav.appendChild(li);
      teile.push(produktFeld(fd, i + 1, produkt.felder.length, zeigeDok));
    });
    links.appendChild(teilNav);
    teile.forEach(function (t) { links.appendChild(t); });

    var gesamtKnopf = knopf("Alle Antworten prüfen");
    gesamtKnopf.title = "Kontrolliert die Teilaufgaben zusammen. Keine fachliche Bewertung und kein Lernerfolg.";
    var gesamt = el("div", "cr-erklaerung cr-lese");
    gesamt.setAttribute("role", "status");
    gesamt.hidden = true;
    gesamtKnopf.addEventListener("click", function () {
      var e = bewertung.bewerteProdukt(produkt, dok.progress.drafts, { arbeitsform: dok.progress.ui.arbeitsform || "allein" });
      gesamt.replaceChildren();
      gesamt.appendChild(el("p", null, "Alle Antworten prüfen: " + formaleBezeichnung(e.gesamt)));
      gesamt.appendChild(el("p", null, "Die formale Prüfung sucht Angaben im Text. Sie ersetzt keine fachliche Bewertung und zählt nicht als Lernerfolg."));
      var teilnamen = {};
      produkt.felder.forEach(function (fd, i) { teilnamen[fd.id] = (i + 1) + ". " + fd.label; });
      e.felder.forEach(function (f) {
        gesamt.appendChild(el("p", null, f.ergebnis.symbol + " " + formaleBezeichnung(f.ergebnis.status) + ": " + (teilnamen[f.id] || "Teilaufgabe")));
      });
      gesamt.appendChild(el("p", "cr-hinweis-klein", "Erkannte Schlüsselwörter sind kein Lernerfolg."));
      gesamt.hidden = false;
      versuch(produkt.id, "composite", "lf01-beleg", e.titel, JSON.parse(JSON.stringify(dok.progress.drafts)));
    });
    links.appendChild(gesamtKnopf);
    links.appendChild(gesamt);
    links.appendChild(wissenLinks(eid("task", produkt.id)));

    raster.appendChild(links);
    wurzel.appendChild(raster);
    if (produkt.felder.length) waehleTeil(0);
    return wurzel;
  }

  function aufgabeFuerRunde(frage) {
    return {
      id: frage.id,
      type: frage.typ,
      fixed: !!frage.reihenfolgeFest,
      optionIds: (frage.optionen || []).map(function (p) { return p[0]; })
    };
  }

  function starteGemeinsameRunde(fragen) {
    dok.progress.orders = dok.progress.orders || {};
    dok.progress.hints = dok.progress.hints || {};
    dok.progress.hintsView = dok.progress.hintsView || {};
    var ergebnis = runde.starteRunde({
      tasks: dok.progress.tasks,
      orders: dok.progress.orders,
      hints: dok.progress.hints,
      hintsView: dok.progress.hintsView
    }, fragen.map(aufgabeFuerRunde));
    dok.progress.tasks = ergebnis.tasks;
    dok.progress.orders = ergebnis.orders;
    dok.progress.hints = ergebnis.hints;
    dok.progress.hintsView = ergebnis.hintsView;
    speicher.sichere().then(function () { zeige(); });
  }

  /* Eine Runde für den ganzen Wissenscheck. Nicht an jeder Frage.
     Bestätigung im Seiteninhalt: der Modul-iframe erlaubt kein window.confirm. */
  function wissenscheckKopf(fragen) {
    var kopf = el("div", "cr-wissenscheck-kopf");
    kopf.appendChild(el("p", "cr-hinweis-klein", "Eine Aufgabenrunde gilt für alle Fragen dieses Wissenschecks. Bisherige Versuche bleiben gespeichert."));
    var frage = el("div", "cr-runde-frage");
    frage.hidden = true;
    frage.setAttribute("role", "group");
    frage.setAttribute("aria-label", "Neue Aufgabenrunde bestätigen");
    frage.appendChild(el("p", "cr-hinweis-klein", "Aktuelle Eingaben und Auswertungen dieses Wissenschecks werden zurückgesetzt. Die Antworten werden neu gemischt. Hilfen werden geschlossen. Bisherige Versuche bleiben gespeichert. Andere Lernschritte bleiben unverändert."));
    var ja = knopf("Aufgabenrunde starten", function () {
      frage.hidden = true;
      starteGemeinsameRunde(fragen);
    });
    var nein = knopf("Abbrechen", function () { frage.hidden = true; start.focus(); });
    nein.className = "cr-knopf-leise";
    var zeile = el("div", "cr-zeile");
    zeile.appendChild(ja);
    zeile.appendChild(nein);
    frage.appendChild(zeile);
    frage.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") { frage.hidden = true; start.focus(); }
    });
    var start = knopf("Neue Aufgabenrunde", function () {
      var hat = fragen.some(function (f) { return runde.hatEingabe(dok.progress.tasks && dok.progress.tasks[f.id]); });
      if (hat) {
        frage.hidden = false;
        ja.focus();
        return;
      }
      if (!runde.darfStarten(hat, true)) return;
      starteGemeinsameRunde(fragen);
    });
    start.title = "Startet alle Fragen dieses Wissenschecks neu. Andere Lernschritte bleiben unverändert.";
    kopf.appendChild(start);
    kopf.appendChild(frage);
    return kopf;
  }

  function abschnittInhalt(abschnitt) {
    var f = document.createDocumentFragment();
    f.appendChild(el("h2", null, abschnitt.title));
    var aus = KAT.loeseInhalt(daten, abschnitt.contentRef);
    if (abschnitt.kind === "knowledge" || (abschnitt.kind === "mixed" && !aus.produkt)) f.appendChild(wissenInhalt(abschnitt.id));
    if (aus.fragen) {
      var fragen = daten.FRAGEN.filter(function (q) { return q.etappe === aus.etappe.id; });
      f.appendChild(wissenscheckKopf(fragen));
      fragen.forEach(function (q, i) { f.appendChild(frageBlock(q, i + 1)); });
    }
    if (aus.produkt) {
      var p = daten.PRODUKTE.filter(function (x) { return x.id === aus.produkt; })[0];
      f.appendChild(produktAnsicht(p, aus.etappe.dokumente));
    }
    return f;
  }


  /* Besucht, bearbeitet und bestanden bleiben getrennte Zustände. Die Navigation zeigt keinen Etappenabschluss. */
  function schrittStand(abschnitt) {
    var gesehen = !!(dok.progress.sectionsSeen && dok.progress.sectionsSeen[abschnitt.id]);
    var aufgaben = katalog.tasks.filter(function (t) { return t.sectionId === abschnitt.id; });
    var karte = versuchsKarte();
    var bearbeitet = aufgaben.some(function (t) {
      return !!(karte[t.id]) || !!(dok.progress.tasks && dok.progress.tasks[t.id]) || !!(dok.progress.drafts && dok.progress.drafts[t.id]);
    });
    if (!bearbeitet && abschnitt.contentRef && abschnitt.contentRef.indexOf("produkt:") !== -1) {
      var produktId = abschnitt.contentRef.split("produkt:")[1].split(";")[0];
      var produktStand = (daten.PRODUKTE || []).filter(function (p) { return p.id === produktId; })[0];
      bearbeitet = !!(produktStand && produktStand.felder.some(function (f) { return !!(dok.progress.drafts && dok.progress.drafts[f.id]); }));
    }
    var bestanden = aufgaben.some(function (t) {
      if (t.taskType === "composite") return false;
      var a = karte[t.id];
      return !!(a && a.contentVersion === katalog.contentVersion && urteilKlasse(a.verdict) === "richtig");
    });
    if (bestanden) return { key: "bestanden", text: "Aufgabe bestanden" };
    if (bearbeitet) return { key: "bearbeitet", text: "bearbeitet" };
    if (gesehen) return { key: "gesehen", text: "gesehen" };
    return { key: "offen", text: "" };
  }

  function seiteLektion() {
    var f = document.createDocumentFragment();
    var lektion = nach(ansicht.lessonId);
    var feld = nach(lektion.fieldId);
    var jahr = nach(feld.yearId);
    var abschnitte = liste("sections", function (s) { return s.lessonId === lektion.id; });
    var idx = Math.max(0, abschnitte.map(function (s) { return s.id; }).indexOf(ansicht.sectionId));
    f.appendChild(pfad([
      { text: jahr.title, ziel: function () { gehe({ tab: "year", yearId: jahr.id }); } },
      { text: feld.label + ": " + feld.title, ziel: function () { gehe({ tab: "year", yearId: jahr.id, fieldId: feld.id }); } },
      { text: lektion.label + ": " + lektion.title },
      { text: abschnitte[idx].title }
    ]));
    f.appendChild(el("h1", null, lektion.label + ": " + lektion.title));
    var stand = el("div", "cr-lektionsstand");
    stand.id = "lektionsstand";
    fuelleLektionsStand(stand, lektion);
    f.appendChild(stand);
    var schutz = schutzHinweis();
    if (schutz) f.appendChild(schutz);

    var raster = el("div", "cr-lektion");
    var weg = el("nav", "cr-weg cr-lernschritte");
    weg.setAttribute("aria-label", "Lernschritte");
    weg.appendChild(el("p", "cr-schrittzeile", "Lernschritt " + (idx + 1) + " von " + abschnitte.length));
    var ol = el("ol", "cr-schrittliste");
    abschnitte.forEach(function (s, i) {
      var li = el("li");
      var b = el("button", "cr-schritt");
      b.type = "button";
      var kreis = el("span", "cr-schritt-kreis", String(i + 1));
      kreis.setAttribute("aria-hidden", "true");
      var name = el("span", "cr-schritt-name", s.shortTitle || s.title);
      b.appendChild(kreis);
      b.appendChild(name);
      b.setAttribute("aria-label", "Lernschritt " + (i + 1) + ": " + s.title);
      var stand = schrittStand(s);
      if (stand.text) {
        var status = el("span", "cr-schritt-status", stand.text);
        b.appendChild(status);
        b.setAttribute("data-stand", stand.key);
      }
      if (i === idx) b.setAttribute("aria-current", "step");
      else b.addEventListener("click", function () { gehe({ tab: "year", lessonId: lektion.id, sectionId: s.id }); });
      if (i === idx) b.addEventListener("click", function () { scroll.focus(); });
      li.appendChild(b);
      ol.appendChild(li);
    });
    weg.appendChild(ol);
    var wahl = el("select", "cr-schritt-kompakt");
    wahl.setAttribute("aria-label", "Lernschritt wählen");
    abschnitte.forEach(function (s, i) {
      var o = el("option", null, (i + 1) + ". " + (s.shortTitle || s.title));
      o.value = s.id;
      if (i === idx) o.selected = true;
      wahl.appendChild(o);
    });
    wahl.addEventListener("change", function () { gehe({ tab: "year", lessonId: lektion.id, sectionId: wahl.value }); });
    weg.appendChild(wahl);
    raster.appendChild(weg);

    var haupt = el("div", "cr-lektion-haupt");
    if (ansicht.abschluss && idx === abschnitte.length - 1) haupt.appendChild(zeichneAbschluss(lektion));
    else haupt.appendChild(abschnittInhalt(abschnitte[idx]));
    var schritt = el("div", "cr-zeile cr-schritte");
    var zurueckZiel = abschnitte[idx - 1];
    var zurueck = knopf("Zurück", zurueckZiel ? function () { gehe({ tab: "year", lessonId: lektion.id, sectionId: zurueckZiel.id }); } : null);
    if (!zurueckZiel) { zurueck.disabled = true; zurueck.title = "Das ist der erste Abschnitt."; }
    schritt.appendChild(zurueck);
    if (idx === abschnitte.length - 1 && !ansicht.abschluss) {
      var fertig = knopf("Etappe abschließen", function () {
        ansicht.abschluss = true;
        zeige();
        var titel = document.getElementById("abschlusstitel");
        if (titel) { titel.tabIndex = -1; titel.focus(); }
      });
      fertig.className = "cr-haupt";
      schritt.appendChild(fertig);
    } else if (idx !== abschnitte.length - 1) {
      var weiterZiel = abschnitte[idx + 1];
      schritt.appendChild(knopf("Weiter", function () { gehe({ tab: "year", lessonId: lektion.id, sectionId: weiterZiel.id }); }));
    }
    haupt.appendChild(schritt);
    raster.appendChild(haupt);
    f.appendChild(raster);
    return f;
  }

  /* Kompakte Abschlussansicht. Die Zahlen kommen aus der bestehenden Zählung. Kein Bestehen, keine Punkte. */
  function zeichneAbschluss(lektion) {
    var f = lektionsFortschritt(lektion);
    var aufgaben = (f ? f.ids : []).map(nach).filter(Boolean);
    var modell = Abschluss.baue({
      lesson: lektion,
      field: nach(lektion.fieldId),
      lessons: katalog.lessons,
      tasks: aufgaben,
      attempts: dok.attempts,
      contentVersion: katalog.contentVersion,
      fortschritt: f,
      wissen: erfolg(f ? f.ids : []),
      oeffenbar: function (id) { return KAT.oeffenbar(katalog, id); }
    });
    var box = el("section", "cr-panel cr-abschluss");
    box.setAttribute("aria-labelledby", "abschlusstitel");
    var h = el("h2", null, "Abschluss: " + modell.titel);
    h.id = "abschlusstitel";
    box.appendChild(h);
    box.appendChild(el("p", "cr-hinweis-klein", modell.hinweis));
    if (f) {
      box.appendChild(fortschrittKnoten(f));
      box.appendChild(el("p", "cr-hinweis-klein", "Dieser Stand bezieht sich auf die verfügbaren Lerninhalte dieser Etappe."));
    } else {
      box.appendChild(el("p", null, "Lernfortschritt: Für diese Etappe ist noch kein Fortschritt hinterlegt. Es wird nichts dazugerechnet."));
    }
    box.appendChild(el("p", null, "Lernerfolg der Verständnisfragen: " + erfolgText(modell.wissen)));
    box.appendChild(el("p", "cr-hinweis-klein", "Die formale Prüfung der Praxisaufgabe zählt hier nicht als Lernerfolg."));
    var praxis = el("div", "cr-erklaerung cr-lese");
    praxis.appendChild(el("h3", null, "Formale Praxisaufgabenprüfung"));
    if (!modell.praxis.length) {
      praxis.appendChild(el("p", null, "Für diese Etappe ist keine formale Praxisaufgabenprüfung hinterlegt."));
    } else {
      modell.praxis.forEach(function (p) {
        praxis.appendChild(el("p", null, (p.geprueft ? p.anzeige : "Noch nicht geprüft") + ": " + p.titel));
        if (p.andereVersion) praxis.appendChild(el("p", "cr-hinweis-klein", "Dieser Versuch gehört zu einer älteren Inhaltsversion."));
      });
      praxis.appendChild(el("p", "cr-hinweis-klein", "Das sucht Angaben im Text. Das ist noch keine fachliche Bewertung und kein Lernerfolg."));
    }
    box.appendChild(praxis);
    var offen = el("div");
    offen.appendChild(el("h3", null, "Offene Aufgaben"));
    if (!modell.offen.length) {
      offen.appendChild(el("p", null, "Für jede verfügbare Pflichtaufgabe liegt mindestens ein Versuch vor. Das ist kein fachliches Bestehen."));
    } else {
      offen.appendChild(el("p", null, "Diese verfügbaren Pflichtaufgaben haben noch keinen Versuch:"));
      var ul = el("ul", "cr-liste");
      modell.offen.forEach(function (o) { ul.appendChild(el("li", null, o.art + ": " + o.titel)); });
      offen.appendChild(ul);
    }
    box.appendChild(offen);
    var vor = el("div", "cr-abschluss-vorschau");
    vor.appendChild(el("h3", null, "Nächste Etappe"));
    if (!modell.naechste.vorhanden) vor.appendChild(el("p", null, modell.naechste.grund));
    else {
      vor.appendChild(el("p", null, modell.naechste.label + ": " + modell.naechste.title));
      if (!modell.naechste.verfuegbar) vor.appendChild(el("p", "cr-hinweis-klein", "Nicht verfügbar: " + modell.naechste.grund));
    }
    box.appendChild(vor);
    var zeile = el("div", "cr-zeile");
    var feldKnopf = knopf("Zurück zum Lernfeld", function () {
      gehe({ tab: "year", yearId: modell.yearId, fieldId: modell.fieldId });
    });
    feldKnopf.className = "cr-haupt";
    zeile.appendChild(feldKnopf);
    var weiter = knopf("Nächste Etappe", modell.naechste.verfuegbar ? function () {
      oeffne(modell.naechste.id, { tab: "year", lessonId: modell.naechste.id, abschluss: false });
    } : null);
    if (!modell.naechste.verfuegbar) {
      weiter.disabled = true;
      weiter.title = modell.naechste.grund;
      weiter.appendChild(el("span", "cr-sr", " " + modell.naechste.grund));
    }
    zeile.appendChild(weiter);
    box.appendChild(zeile);
    return box;
  }

  function zeige() {
    zeigeModulnav();
    zeigeSeitennav();
    inhalt.replaceChildren();
    if (ansicht.lessonId) inhalt.appendChild(seiteLektion());
    else if (ansicht.tab === "overview") inhalt.appendChild(seiteUebersicht());
    else if (ansicht.tab === "profile") inhalt.appendChild(seiteProfil());
    else if (ansicht.tab === "year") inhalt.appendChild(seiteJahr());
    else if (ansicht.tab === "tools") inhalt.appendChild(seiteTools());
    else inhalt.appendChild(seiteNachschlagen());
  }

  /* ---------- Hilfen, Fehlerdialog, Seitenleiste ---------- */
  function fallbackKopie(text, ziel) {
    try {
      var t = document.createElement("textarea");
      t.value = text;
      t.setAttribute("readonly", "");
      t.style.position = "fixed";
      t.style.opacity = "0";
      (ziel || document.body).appendChild(t);
      t.select();
      var ok = document.execCommand("copy");
      t.parentNode.removeChild(t);
      return !!ok;
    } catch (e) { return false; }
  }
  function kopiere(text, ziel) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallbackKopie(text, ziel); });
    }
    return Promise.resolve(fallbackKopie(text, ziel));
  }

  function leiste() {
    document.getElementById("nachoben").addEventListener("click", function () {
      if (typeof scroll.scrollTo === "function") scroll.scrollTo({ top: 0 }); else scroll.scrollTop = 0;
      scroll.focus({ preventScroll: true });
      leistenStatus("Zum Seitenanfang gesprungen.");
    });
    /* Fortschrittsring wie auf der DesoWorks-Website: Scrollstand als Anteil. Attribute statt Inline-Stil. */
    var ring = document.getElementById("nachobenring");
    var UMFANG = 138.23;
    function ringAktualisieren() {
      var max = scroll.scrollHeight - scroll.clientHeight;
      var anteil = max > 0 ? Math.min(1, Math.max(0, scroll.scrollTop / max)) : 0;
      if (ring) ring.setAttribute("stroke-dashoffset", String(UMFANG * (1 - anteil)));
    }
    scroll.addEventListener("scroll", ringAktualisieren);
    window.addEventListener("resize", ringAktualisieren);
    if (typeof MutationObserver === "function") new MutationObserver(ringAktualisieren).observe(inhalt, { childList: true });
    ringAktualisieren();

    var dlg = document.getElementById("meldung");
    var fehlerKnopf = document.getElementById("fehler");
    var meldungStatus = document.getElementById("meldungstatus");
    var eingefroren = null;
    function dialogStatus(t) { meldungStatus.textContent = t || ""; }

    /* Der Ort wird beim Öffnen festgehalten. Navigation danach ändert diesen Text nicht. */
    function kontextEinfrieren() {
      var j = ansicht.yearId ? nach(ansicht.yearId) : null;
      var fd = ansicht.fieldId ? nach(ansicht.fieldId) : null;
      var l = ansicht.lessonId ? nach(ansicht.lessonId) : null;
      var s = ansicht.sectionId ? nach(ansicht.sectionId) : null;
      var z = [
        "Modul: " + M + " " + katalog.moduleVersion,
        "Inhaltsversion: " + katalog.contentVersion,
        "Bewertungsversion: lf01-1",
        "Ansicht: " + (ansicht.tab || "overview"),
        "Lehrjahr: " + (j ? j.title : "–"),
        "Lernfeld: " + (fd ? fd.label + " " + fd.title : "–"),
        "Lektion: " + (l ? l.label + ": " + l.title : "–"),
        "Abschnitt: " + (s ? s.title : "–"),
        "Darstellung: " + (document.documentElement.getAttribute("data-academy-theme") || "nicht gesetzt"),
        "Akzent: " + (document.documentElement.getAttribute("data-academy-accent") || "nicht gesetzt"),
        "Schrift: " + (document.documentElement.getAttribute("data-academy-scale") || "–") + " / " + (document.documentElement.getAttribute("data-academy-font") || "–")
      ];
      if (speicher) z.push("Speicherart: " + speicher.backendArt);
      if (speicher && speicher.grund) z.push("Speicher-Fehlermeldung: " + speicher.grund);
      return z;
    }
    function diagnosePaket() {
      return [
        "Kategorie: " + document.getElementById("meldungskategorie").value,
        "Beschreibung: " + (document.getElementById("meldungstext").value.trim() || "(keine)"),
        ""
      ].concat(eingefroren || [], ["", "Hinweis: keine Lernantworten, keine Versuche, keine Zugangsdaten. Kein Screenshot."]).join("\n");
    }
    function zeigePaket() {
      var text = diagnosePaket();
      var ziel = document.getElementById("meldungspaket");
      ziel.hidden = false;
      ziel.textContent = text;
      return text;
    }
    function oeffneDialog() {
      if (dlg.open) return;
      eingefroren = kontextEinfrieren();
      document.getElementById("meldungskontext").textContent = eingefroren.join("\n");
      document.getElementById("meldungspaket").hidden = true;
      dialogStatus("");
      if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
      fehlerKnopf.setAttribute("aria-expanded", "true");
      document.getElementById("meldungskategorie").focus();
    }
    function schliesseDialog() {
      if (typeof dlg.close === "function" && dlg.open) dlg.close();
      else { dlg.removeAttribute("open"); nachSchliessen(); }
    }
    function nachSchliessen() {
      fehlerKnopf.setAttribute("aria-expanded", "false");
      fehlerKnopf.focus();
    }
    dlg.addEventListener("close", nachSchliessen);
    fehlerKnopf.addEventListener("click", oeffneDialog);
    document.getElementById("meldungschliessen").addEventListener("click", schliesseDialog);
    document.getElementById("meldungvorschau").addEventListener("click", function () { zeigePaket(); dialogStatus("Vorschau des Diagnosepakets. Es enthält keine Lernantworten."); });
    document.getElementById("meldungkopie").addEventListener("click", function () {
      kopiere(zeigePaket(), dlg).then(function (ok) {
        dialogStatus(ok ? "Text kopiert. Nichts wurde gesendet." : "Kopieren nicht möglich. Der Text steht in der Vorschau.");
      });
    });
    /* Bis zu einer Core-Freigabe öffnet die Lernansicht kein Mailprogramm. Die Schaltfläche kopiert nur den Entwurf. */
    document.getElementById("meldungmail").addEventListener("click", function () {
      var text = zeigePaket();
      var entwurf = "An: bug@desoworks.dev\nBetreff: Academy CLASSROOM – " + document.getElementById("meldungskategorie").value + "\n\n" + text;
      kopiere(entwurf, dlg).then(function (ok) {
        dialogStatus((ok ? "Mail-Entwurf kopiert. " : "Kopieren nicht möglich. ") + "Das Mailprogramm wird aus der Lernansicht nicht geöffnet. Nichts wurde gesendet.");
      });
    });
    /* Lokal gespeicherte Meldungen liegen in dok.reports, getrennt von Versuchen und Lernantworten. */
    document.getElementById("meldungsenden").addEventListener("click", function () {
      var text = zeigePaket();
      if (!dok) { dialogStatus("Der Lernstand ist noch nicht geladen. Nichts wurde gespeichert."); return; }
      dok.reports = (dok.reports || []).concat([{ at: new Date().toISOString(), category: document.getElementById("meldungskategorie").value, text: text, sent: false }]).slice(-50);
      speicher.sichere().then(function (ok) {
        dialogStatus(ok ? "Meldung nur lokal gespeichert. Sie wurde nicht gesendet."
          : "Meldung konnte nicht gespeichert werden. " + (speicher.grund || "Der Speicher hat den Schreibvorgang abgelehnt.") + " Nichts wurde gesendet.");
      });
    });

    var umschalter = document.getElementById("seitenumschalter");
    var seite = document.getElementById("seitenleiste");
    function einklappen(zu) {
      seite.classList.toggle("eingeklappt", zu);
      umschalter.setAttribute("aria-expanded", String(!zu));
      umschalter.replaceChildren();
      umschalter.appendChild(symbol(zu ? "»" : "«"));
      umschalter.appendChild(el("span", "cr-umschalter-text", zu ? "Lernnavigation ausklappen" : "Lernnavigation einklappen"));
      umschalter.setAttribute("aria-label", zu ? "Lernnavigation ausklappen" : "Lernnavigation einklappen");
      umschalter.title = zu ? "Lernnavigation ausklappen" : "Lernnavigation einklappen";
      if (dok) speicher.setzeUi("navCollapsed", zu);
    }
    umschalter.addEventListener("click", function () { einklappen(!seite.classList.contains("eingeklappt")); });
    return einklappen;
  }

  /* ---------- Start ---------- */
  var einklappen = leiste();
  var pruefung = KAT.pruefe(katalog, { moduleId: M });
  if (!pruefung.ok) {
    inhalt.appendChild(el("p", "cr-fehler", "Der Lernkatalog ist ungültig und wird nicht angezeigt: " + pruefung.errors.slice(0, 3).join("; ")));
    return;
  }
  var legacy = null;
  try { legacy = window.localStorage; } catch (e) { legacy = null; }
  SP.waehleBackend(window, M).then(function (backend) {
    speicher = SP.erzeuge({ moduleId: M, backend: backend, legacyStorage: legacy, daten: daten, qualification: null });
    return speicher.lade();
  }).then(function (d) {
    dok = d;
    var pos = dok.progress.position;
    if (pos && pos.legacy) {
      pos = { yearId: eid("year", "1"), fieldId: eid("field", "lf01"), lessonId: eid("lesson", "e1"), sectionId: eid("section", "e1-orientierung") };
      speicher.setzePosition(pos);
    }
    einklappen(!!dok.progress.ui.navCollapsed);
    var lernstart = "";
    try { lernstart = new URLSearchParams(window.location.search).get("lernstart") || ""; } catch (e) { lernstart = ""; }
    if (lernstart === "e1-verstaendnis") {
      ansicht = { tab: "year", yearId: eid("year", "1"), fieldId: eid("field", "lf01"), lessonId: eid("lesson", "e1"), sectionId: eid("section", "e1-verstaendnis") };
    } else if (lernstart === "e1-abschluss") {
      ansicht = { tab: "year", yearId: eid("year", "1"), fieldId: eid("field", "lf01"), lessonId: eid("lesson", "e1"), sectionId: eid("section", "e1-handlung"), abschluss: true };
    } else if (lernstart === "e1") {
      var startAbschnitt = eid("section", "e1-orientierung");
      if (pos && pos.lessonId === eid("lesson", "e1") && pos.sectionId && nach(pos.sectionId)) startAbschnitt = pos.sectionId;
      ansicht = { tab: "year", yearId: eid("year", "1"), fieldId: eid("field", "lf01"), lessonId: eid("lesson", "e1"), sectionId: startAbschnitt };
    }
    zeige();
    if (ansicht.abschluss) {
      var titel = document.getElementById("abschlusstitel");
      if (titel) { titel.tabIndex = -1; titel.focus(); }
    }
  }).catch(function (fehler) {
    inhalt.appendChild(el("p", "cr-fehler", "Der Lernstand konnte nicht geladen werden: " + (fehler && fehler.message)));
  });
})();
