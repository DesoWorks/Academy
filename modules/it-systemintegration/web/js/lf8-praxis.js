/* Isolierte Datenwerkstatt: keine echten Daten, keine Netzverbindung.
 * Die Praxisblöcke Zugriff und Zwischenstand haben eine eigene Fassung.
 * Sie sprechen keinen echten Dienst an und belegen keine alten Fragenabschlüsse. */
(function (g) {
  "use strict";
  var KEY = "it-ausbildung.lf8-praxis.v1";
  var CSV = "datum,umsatz,waehrung\n2026-10-12,1234.5,EUR\n2026-10-13,0,EUR\n2026-10-14,,EUR\n2026-10-15,987.25,EUR";
  var SHIFTS = [
    { tag: "2026-10-12", schicht: "Früh", personen: 2 },
    { tag: "2026-10-12", schicht: "Spät", personen: 1 },
    { tag: "2026-10-13", schicht: "Früh", personen: 1 },
    { tag: "2026-10-14", schicht: "Früh", personen: 2 },
    { tag: "2026-10-14", schicht: "Spät", personen: 2 },
    { tag: "2026-10-15", schicht: "Spät", personen: 1 }
  ];
  function dateOK(value) {
    return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
  }
  function transform(csv, json, mapping) {
    if (typeof csv !== "string" || typeof json !== "string" || csv.length > 50000 || json.length > 50000) throw Error("Nutze höchstens 50.000 Zeichen je fiktiver Quelle.");
    var lines = csv.trim().split(/\r?\n/), header = lines.shift().split(",");
    if (header.join(",") !== "datum,umsatz,waehrung") throw Error("CSV-Kopf erwartet: datum,umsatz,waehrung (Komma als Trennzeichen, Punkt als Dezimalzeichen).");
    if (!lines.length || lines.length > 100) throw Error("Die Kassenquelle braucht 1 bis 100 Datenzeilen.");
    var cash = new Map();
    lines.forEach(function (line, index) {
      var fields = line.split(",");
      if (fields.length !== 3 || !dateOK(fields[0])) throw Error("Kassenzeile " + (index + 2) + ": drei Felder und ein gültiges ISO-Datum benötigt.");
      if (cash.has(fields[0])) throw Error("Kassenquelle: Datum " + fields[0] + " ist doppelt. Erst fachlich klären, nicht still summieren.");
      if (fields[2] !== "EUR") throw Error("Kassenzeile " + (index + 2) + ": nur belegte EUR-Werte; fehlende oder andere Einheit klären.");
      if (fields[1] !== "" && (!/^\d+(\.\d{1,2})?$/.test(fields[1]) || !Number.isSafeInteger(Math.round(Number(fields[1]) * 100)))) throw Error("Umsatz: nichtnegative Zahl mit höchstens zwei Nachkommastellen; keine automatische Rundung.");
      cash.set(fields[0], fields[1] === "" ? null : Number(fields[1]));
    });
    var shifts;
    try { shifts = JSON.parse(json); } catch (_) { throw Error("Schichtquelle: ungültiges JSON. Prüfe Anführungszeichen, Kommas und eckige Klammern."); }
    if (!Array.isArray(shifts) || !shifts.length || shifts.length > 100) throw Error("Schichtquelle: Liste mit 1 bis 100 Zeilen benötigt.");
    if (mapping !== "tag") throw Error("Feldmapping prüfen: Das Datum heißt in der Schichtquelle tag, nicht schicht oder personen.");
    var grouped = new Map(), seen = new Set();
    shifts.forEach(function (row, index) {
      if (!row || !dateOK(row.tag) || typeof row.schicht !== "string" || !/^[\p{L}][\p{L} -]{0,39}$/u.test(row.schicht) || !Number.isInteger(row.personen) || row.personen < 0 || row.personen > 100) throw Error("Schichtzeile " + (index + 1) + ": gültiges tag-Datum, Schichtname und ganze Personenzahl 0–100 benötigt.");
      var identity = row.tag + "/" + row.schicht;
      if (seen.has(identity)) throw Error("Doppelte Schicht " + identity + ": vor Bereitstellung klären.");
      seen.add(identity);
      if (!grouped.has(row.tag)) grouped.set(row.tag, []);
      grouped.get(row.tag).push({ schicht: row.schicht, personen: row.personen });
    });
    return Array.from(new Set(Array.from(cash.keys()).concat(Array.from(grouped.keys())))).sort().map(function (date) {
      return { datum: date, umsatz: cash.has(date) ? cash.get(date) : null, waehrung: "EUR", status: !cash.has(date) || cash.get(date) === null ? "fehlend" : "belegt", schichten: grouped.get(date) || [], schichtstatus: grouped.has(date) ? "belegt" : "fehlend" };
    });
  }
  function csvOutput(rows) {
    function quote(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }
    return "datum,umsatz,waehrung,status,schichten,schichtstatus\r\n" + rows.map(function (r) {
      return [r.datum, r.umsatz === null ? "" : r.umsatz.toFixed(2), r.waehrung, r.status, r.schichten.map(function (s) { return s.schicht + ": " + s.personen; }).join(" | "), r.schichtstatus].map(quote).join(",");
    }).join("\r\n");
  }

  var ZUGRIFF_FASSUNG = 1;
  var ZUGRIFF_KEY = "it-ausbildung.lf8-zugriff.v1";
  var ZUGRIFF_SOLL = {
    tagesexport: { weg: "export-lesen", rechte: "nur-vorgesehen", entscheidung: "nutzen" },
    schichtordner: { weg: "ordner-jeder", rechte: "zu-weit", entscheidung: "aussetzen" }
  };
  function istFragenstand(eingabe) {
    if (!eingabe || typeof eingabe !== "object") return false;
    var alt = eingabe.q1 || eingabe.q2 || eingabe.q3 || eingabe.q4 || (eingabe.answers && typeof eingabe.answers === "object");
    return !!alt && !eingabe.tagesexport && !eingabe.schichtordner && !eingabe.version && !eingabe.aenderung;
  }
  function beurteileZugriff(eingabe) {
    if (!eingabe || typeof eingabe !== "object" || istFragenstand(eingabe)) {
      return { fassung: ZUGRIFF_FASSUNG, bestanden: false, grund: "Ein Stand der bisherigen Fragen belegt diesen Block nicht.", ergebnisse: [] };
    }
    var ergebnisse = [];
    var bestanden = true;
    Object.keys(ZUGRIFF_SOLL).forEach(function (id) {
      var wahl = eingabe[id] || {};
      var soll = ZUGRIFF_SOLL[id];
      var wegOk = wahl.weg === soll.weg;
      var rechteOk = wahl.rechte === soll.rechte;
      var entscheidungOk = wahl.entscheidung === soll.entscheidung;
      if ((wahl.rechte === "zu-weit" || wahl.rechte === "schreiben" || soll.rechte === "zu-weit") && wahl.entscheidung !== "aussetzen") entscheidungOk = false;
      var ok = wegOk && rechteOk && entscheidungOk;
      if (!ok) bestanden = false;
      var grund = ok ? "Weg, wirksame Leserechte und Entscheidung passen."
        : !wegOk ? "Der technische Weg ist nicht der beobachtete."
        : !rechteOk ? "Die wirksamen Leserechte sind anders begrenzt als angegeben."
        : "Bei zu weit gefassten Rechten wird die Nutzung ausgesetzt.";
      ergebnisse.push({ id: id, ok: ok, wegOk: wegOk, rechteOk: rechteOk, entscheidungOk: entscheidungOk, grund: grund });
    });
    return {
      fassung: ZUGRIFF_FASSUNG,
      bestanden: bestanden,
      grund: bestanden ? "Beide Quellen sind beurteilt." : "Die Beurteilung ist noch nicht tragfähig.",
      ergebnisse: ergebnisse
    };
  }

  var ZWISCHEN_FASSUNG = 1;
  var ZWISCHEN_KEY = "it-ausbildung.lf8-zwischenstand.v1";
  var ZWISCHEN_TAG = "2026-10-14";
  var ZWISCHEN_VERSION = "ZW-" + ZWISCHEN_TAG + "-1";
  var ZWISCHEN_SOLL = ZWISCHEN_TAG + ": Umsatz fehlend, Früh 2, Spät 2";
  var ZWISCHEN_AENDERUNG = "format-schichten";
  function bauePaket(eingabe) {
    eingabe = eingabe || {};
    if (istFragenstand(eingabe)) return { ok: false, fehler: "Ein Stand der bisherigen Fragen ist kein Zwischenstand." };
    if (eingabe.version !== ZWISCHEN_VERSION) return { ok: false, fehler: "Die Versionskennung muss den Zwischenstand eindeutig bezeichnen." };
    if (eingabe.aenderung === "null-einsetzen") return { ok: false, fehler: "Ein fehlender Umsatz wird nicht als Null erfunden." };
    if (eingabe.aenderung === "lokal-verweis" || eingabe.speicher === "lokal") return { ok: false, fehler: "Ein Verweis auf lokalen Speicher ist keine Übergabe." };
    if (eingabe.aenderung !== ZWISCHEN_AENDERUNG) return { ok: false, fehler: "Die Änderung ist nicht bezeichnet." };
    if (eingabe.sollwert !== ZWISCHEN_SOLL) return { ok: false, fehler: "Der Sollwert muss zur Änderung passen und vor der Übergabe feststehen." };
    return {
      ok: true,
      paket: {
        fassung: ZWISCHEN_FASSUNG,
        art: "zwischenstand",
        version: eingabe.version,
        tag: ZWISCHEN_TAG,
        umsatz: null,
        schichten: SHIFTS.filter(function (s) { return s.tag === ZWISCHEN_TAG; }).map(function (s) {
          return { tag: s.tag, schicht: s.schicht, personen: s.personen };
        }),
        aenderung: eingabe.aenderung,
        sollwert: eingabe.sollwert,
        speicher: "paket"
      }
    };
  }
  function pruefeTageszeile(paket, zeile) {
    var schichten = paket.schichten;
    if (!Array.isArray(schichten) || schichten.length !== 2 || !schichten.every(function (s) {
      return s && s.tag === paket.tag && Number.isInteger(s.personen);
    })) return "Prüfe beide Schichtzeilen und ihren Arbeitstag im Paket.";
    var frueh = schichten.find(function (s) { return s.schicht === "Früh"; });
    var spaet = schichten.find(function (s) { return s.schicht === "Spät"; });
    if (!frueh || !spaet || paket.umsatz !== null) return "Das Paket muss Früh- und Spätschicht und ein leeres Umsatzfeld enthalten. Lass A das Paket neu erzeugen.";
    if (!zeile || zeile.tag !== paket.tag) return "Erstelle eine Tageszeile für den Arbeitstag im Paket.";
    if (zeile.umsatz !== paket.umsatz) return "Kennzeichne den fehlenden Umsatz. Null Euro wären ein belegter Umsatz.";
    if (zeile.frueh !== frueh.personen || zeile.spaet !== spaet.personen) return "Übertrage die Personenzahl für jede Schicht einzeln aus dem Paket.";
    var ist = zeile.tag + ": Umsatz fehlend, Früh " + zeile.frueh + ", Spät " + zeile.spaet;
    return ist === paket.sollwert ? "" : "Die Schichtdaten passen nicht zum Sollwert. Kläre die Abweichung mit A.";
  }
  function pruefeRueckmeldung(text, urteil) {
    var paket = null;
    if (typeof text === "string" && text) {
      try { paket = JSON.parse(text); } catch (e) { paket = null; }
    }
    if (!paket || paket.art !== "zwischenstand" || paket.speicher !== "paket" || paket.fassung !== ZWISCHEN_FASSUNG) {
      return { fassung: ZWISCHEN_FASSUNG, bestanden: false, grund: "Stand B hat kein selbständiges Übergabepaket." };
    }
    if (paket.tag !== ZWISCHEN_TAG) {
      return { fassung: ZWISCHEN_FASSUNG, bestanden: false, grund: "Der Arbeitstag fehlt im Paket oder passt nicht zur Version. Fordere das richtige Paket an." };
    }
    if (paket.version !== ZWISCHEN_VERSION || paket.aenderung !== ZWISCHEN_AENDERUNG || paket.sollwert !== ZWISCHEN_SOLL) {
      return { fassung: ZWISCHEN_FASSUNG, bestanden: false, grund: "Das Paket bezeichnet Version, Sollwert oder Änderung nicht tragfähig." };
    }
    if (!urteil || typeof urteil !== "object" || istFragenstand(urteil)) {
      return { fassung: ZWISCHEN_FASSUNG, bestanden: false, grund: "Ein Stand der bisherigen Fragen belegt diesen Block nicht." };
    }
    var versionOk = urteil.version === paket.version;
    var fehler = pruefeTageszeile(paket, urteil.ergebnis);
    var vergleichOk = !fehler && urteil.vergleich === "erreicht";
    var aenderungOk = urteil.aenderung === paket.aenderung;
    var rueckgabeOk = urteil.rueckgabe === "zur-pruefung";
    var bestanden = versionOk && vergleichOk && aenderungOk && rueckgabeOk;
    var pruefung = {
      fassung: ZWISCHEN_FASSUNG,
      bestanden: bestanden,
      grund: bestanden ? "Tageszeile für " + paket.version + " entspricht dem Sollwert und wurde zur Prüfung zurückgegeben."
        : !versionOk ? "Die Rückmeldung nennt nicht die Versionskennung des Pakets."
        : fehler ? fehler
        : !vergleichOk ? "Der Sollwert wurde nicht mit dem Ergebnis verglichen."
        : !aenderungOk ? "Die Änderung ist in der Rückmeldung nicht bezeichnet."
        : "Ohne Rückmeldung zur Prüfung ist die Übergabe nicht abgeschlossen.",
      versionOk: versionOk,
      vergleichOk: vergleichOk,
      aenderungOk: aenderungOk,
      rueckgabeOk: rueckgabeOk
    };
    if (bestanden) {
      var zeile = urteil.ergebnis;
      pruefung.rueckmeldung = {
        version: urteil.version, aenderung: urteil.aenderung, sollwert: paket.sollwert,
        ergebnis: { tag: zeile.tag, umsatz: zeile.umsatz, frueh: zeile.frueh, spaet: zeile.spaet }
      };
    }
    return pruefung;
  }

  function bindeZugriff(root) {
    var d = root.document;
    if (!d || !d.getElementById("lf8-zugriff")) return;
    var $ = function (id) { return d.getElementById(id); };
    var felder = ["weg", "rechte", "entscheidung"];
    var ids = { tagesexport: "zugriff-export-", schichtordner: "zugriff-schicht-" };
    function lesen() {
      var stand = { fassung: ZUGRIFF_FASSUNG };
      Object.keys(ids).forEach(function (quelle) {
        stand[quelle] = {};
        felder.forEach(function (feld) { stand[quelle][feld] = $(ids[quelle] + feld).value; });
      });
      return stand;
    }
    function schreiben(stand) {
      Object.keys(ids).forEach(function (quelle) {
        var wahl = stand[quelle] || {};
        felder.forEach(function (feld) {
          if (typeof wahl[feld] === "string") $(ids[quelle] + feld).value = wahl[feld];
        });
      });
    }
    function speichern() {
      try {
        root.localStorage.setItem(ZUGRIFF_KEY, JSON.stringify(lesen()));
        $("zugriff-speicher").textContent = "Beurteilung dieser Fassung lokal gespeichert. Sie ersetzt keinen Abschluss der vier Fragen.";
      } catch (e) {
        $("zugriff-speicher").textContent = "Speicherung nicht möglich. Die Prüfung bleibt in diesem Besuch nutzbar.";
      }
    }
    function anzeigen(ergebnis) {
      var box = $("zugriff-status");
      box.textContent = "";
      var kopf = d.createElement("p");
      kopf.textContent = "Fassung " + ergebnis.fassung + ": " + ergebnis.grund;
      box.appendChild(kopf);
      ergebnis.ergebnisse.forEach(function (zeile) {
        var item = d.createElement("p");
        item.textContent = (zeile.id === "tagesexport" ? "Tagesexport: " : "Schichtordner: ") + zeile.grund;
        box.appendChild(item);
      });
    }
    try {
      var raw = JSON.parse(root.localStorage.getItem(ZUGRIFF_KEY) || "null");
      if (raw && raw.fassung === ZUGRIFF_FASSUNG) schreiben(raw);
    } catch (e) { $("zugriff-speicher").textContent = "Gespeicherte Beurteilung nicht lesbar."; }
    $("zugriff-pruefen").addEventListener("click", function () {
      var stand = lesen();
      speichern();
      anzeigen(beurteileZugriff(stand));
    });
    Object.keys(ids).forEach(function (quelle) {
      felder.forEach(function (feld) { $(ids[quelle] + feld).addEventListener("change", speichern); });
    });
  }

  function bindeZwischenstand(root) {
    var d = root.document;
    if (!d || !d.getElementById("lf8-zwischenstand")) return;
    var $ = function (id) { return d.getElementById(id); };
    function standA() {
      return { version: $("zw-version").value, aenderung: $("zw-aenderung").value, sollwert: $("zw-sollwert").value };
    }
    function speichern() {
      try {
        root.localStorage.setItem(ZWISCHEN_KEY, JSON.stringify({
          fassung: ZWISCHEN_FASSUNG,
          standA: standA(),
          paketA: $("zw-paket-a").value,
          empfangenB: $("zw-paket-b").value
        }));
        $("zw-speicher").textContent = "Pakete lokal gemerkt. Kopiere die Rückgabe vor dem Verlassen.";
      } catch (e) {
        $("zw-speicher").textContent = "Speicherung nicht möglich. Übergabe und Prüfung bleiben in diesem Besuch nutzbar.";
      }
    }
    try {
      var raw = JSON.parse(root.localStorage.getItem(ZWISCHEN_KEY) || "null");
      if (raw && raw.fassung === ZWISCHEN_FASSUNG && raw.standA) {
        $("zw-version").value = raw.standA.version || "";
        $("zw-aenderung").value = raw.standA.aenderung || "";
        $("zw-sollwert").value = raw.standA.sollwert || "";
        $("zw-paket-a").value = typeof raw.paketA === "string" ? raw.paketA : "";
        $("zw-paket-b").value = typeof raw.empfangenB === "string" ? raw.empfangenB : "";
      }
    } catch (e) { $("zw-speicher").textContent = "Gespeicherte Arbeitsstände nicht lesbar."; }
    $("zw-bauen").addEventListener("click", function () {
      var gebaut = bauePaket(standA());
      if (!gebaut.ok) {
        $("zw-paket-a").value = "";
        $("zw-status").textContent = gebaut.fehler;
        speichern();
        return;
      }
      $("zw-paket-a").value = JSON.stringify(gebaut.paket);
      $("zw-status").textContent = "Paket erzeugt. Übergib es an Stand B. Der lokale Speicher ersetzt diese Übergabe nicht.";
      speichern();
    });
    function verwerfen() {
      $("zw-ausgabe").value = "";
      $("zw-status").textContent = "Prüfe die Tageszeile vor der Rückgabe erneut.";
      speichern();
    }
    $("zw-uebergeben").addEventListener("click", function () {
      if (!$("zw-paket-a").value) {
        $("zw-status").textContent = "Stand A hat noch kein Paket. Erzeuge es zuerst.";
        return;
      }
      $("zw-paket-b").value = $("zw-paket-a").value;
      verwerfen();
      $("zw-status").textContent = "Paket an den getrennten Arbeitsstand B übergeben. Nur dieses Paket gilt dort.";
    });
    function personen(id) {
      var wert = $(id).value;
      return /^\d+$/.test(wert) ? Number(wert) : undefined;
    }
    $("zw-pruefen").addEventListener("click", function () {
      var umsatz = $("zw-umsatz").value;
      var ergebnis = pruefeRueckmeldung($("zw-paket-b").value, {
        version: $("zw-rueck-version").value,
        ergebnis: {
          tag: $("zw-tag").value,
          umsatz: umsatz === "fehlend" ? null : umsatz === "0" ? 0 : undefined,
          frueh: personen("zw-frueh"), spaet: personen("zw-spaet")
        },
        vergleich: $("zw-rueck-vergleich").value,
        aenderung: $("zw-rueck-aenderung").value,
        rueckgabe: $("zw-rueck-rueckgabe").value
      });
      $("zw-ausgabe").value = ergebnis.bestanden ? JSON.stringify(ergebnis.rueckmeldung, null, 2) : "";
      $("zw-status").textContent = "Fassung " + ergebnis.fassung + ": " + ergebnis.grund;
      speichern();
    });
    ["zw-version", "zw-aenderung", "zw-sollwert"].forEach(function (id) {
      $(id).addEventListener("change", speichern);
    });
    ["zw-paket-b", "zw-tag", "zw-umsatz", "zw-frueh", "zw-spaet", "zw-rueck-version", "zw-rueck-vergleich", "zw-rueck-aenderung", "zw-rueck-rueckgabe"].forEach(function (id) {
      $(id).addEventListener("change", verwerfen);
      $(id).addEventListener("input", verwerfen);
    });
  }

  var api = {
    KEY: KEY, CSV: CSV, SHIFTS: SHIFTS, transform: transform, csvOutput: csvOutput,
    ZUGRIFF: { FASSUNG: ZUGRIFF_FASSUNG, KEY: ZUGRIFF_KEY, SOLL: ZUGRIFF_SOLL, beurteile: beurteileZugriff, istFragenstand: istFragenstand },
    ZWISCHENSTAND: { FASSUNG: ZWISCHEN_FASSUNG, KEY: ZWISCHEN_KEY, VERSION: ZWISCHEN_VERSION, SOLLWERT: ZWISCHEN_SOLL, AENDERUNG: ZWISCHEN_AENDERUNG, bauePaket: bauePaket, pruefe: pruefeRueckmeldung }
  };
  g.LF8_PRAXIS = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document) return;
  if (g.document.getElementById("lf8-praxis")) {
  var d = g.document, $ = function (id) { return d.getElementById(id); }, rows = null, downloadURL = null;
  var csv = $("praxis-kasse"), json = $("praxis-schichten"), mapping = $("praxis-mapping"), note = $("praxis-notiz"), status = $("praxis-status");
  csv.value = CSV; json.value = JSON.stringify(SHIFTS, null, 2);
  function save() {
    try { g.localStorage.setItem(KEY, JSON.stringify({ csv: csv.value, json: json.value, mapping: mapping.value, note: note.value })); $("praxis-speicher").textContent = "Eingaben lokal gespeichert. Ergebnisse nach Neuladen neu erzeugen."; }
    catch (_) { $("praxis-speicher").textContent = "Speicherung nicht möglich. Kopiere Eingaben und Ergebnis vor dem Verlassen."; }
  }
  function invalidate() {
    rows = null; $("praxis-ergebnis").hidden = true; $("praxis-ausgabe").value = "";
    $("praxis-download").hidden = true;
    if (downloadURL) { g.URL.revokeObjectURL(downloadURL); downloadURL = null; }
    status.textContent = "Eingaben geändert. Ergebnis neu erzeugen; das vorige Ergebnis gilt nicht mehr.";
    save();
  }
  try {
    var raw = JSON.parse(g.localStorage.getItem(KEY) || "null");
    if (raw && typeof raw.csv === "string" && typeof raw.json === "string" && raw.csv.length <= 50000 && raw.json.length <= 50000) {
      csv.value = raw.csv; json.value = raw.json;
      mapping.value = ["tag", "schicht", "personen"].indexOf(raw.mapping) >= 0 ? raw.mapping : "tag";
      note.value = typeof raw.note === "string" ? raw.note.slice(0, 5000) : "";
      status.textContent = "Gespeicherte Eingaben wiederhergestellt. Bitte Ergebnis neu erzeugen.";
    }
  } catch (_) { $("praxis-speicher").textContent = "Gespeicherte Eingaben nicht lesbar. Die Beispieldaten bleiben nutzbar."; }
  [csv, json, mapping].forEach(function (el) { el.addEventListener("input", invalidate); el.addEventListener("change", invalidate); });
  note.addEventListener("input", save);
  $("praxis-beispiel").addEventListener("click", function () { csv.value = CSV; json.value = JSON.stringify(SHIFTS, null, 2); mapping.value = "tag"; invalidate(); });
  $("praxis-erzeugen").addEventListener("click", function () {
    invalidate();
    try {
      rows = transform(csv.value, json.value, mapping.value);
      var tbody = $("praxis-zeilen"); tbody.textContent = "";
      rows.forEach(function (r) {
        var tr = d.createElement("tr");
        [r.datum, r.umsatz === null ? "fehlend" : r.umsatz.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " EUR", r.schichten.map(function (s) { return s.schicht + ": " + s.personen + " Personen"; }).join("; ") || "Schichtangaben fehlen"].forEach(function (value, index) {
          var td = d.createElement("td"); td.dataset.label = ["Datum", "Tagesumsatz", "Schichten"][index]; td.textContent = value; tr.appendChild(td);
        }); tbody.appendChild(tr);
      });
      var output = csvOutput(rows); $("praxis-ausgabe").value = output; $("praxis-ergebnis").hidden = false;
      downloadURL = g.URL.createObjectURL(new Blob([output], { type: "text/csv;charset=utf-8" }));
      $("praxis-download").href = downloadURL; $("praxis-download").hidden = false;
      status.textContent = rows.length + " Tage bereitgestellt. Prüfe Null/fehlend, sämtliche Schichten und die Übergabe. Das ist kein automatischer Kompetenznachweis.";
    } catch (error) { status.textContent = "Nicht bereitgestellt: " + error.message; }
  });
  $("praxis-kopieren").addEventListener("click", function () {
    if (!rows) return;
    $("praxis-ausgabe").focus(); $("praxis-ausgabe").select();
    status.textContent = "CSV markiert. Mit Strg+C bzw. der Kopierfunktion deines Geräts übernehmen.";
  });
  }
  bindeZugriff(g);
  bindeZwischenstand(g);
})(typeof window !== "undefined" ? window : globalThis);
