/* Zahlensystemrechner: Binär, Dezimal, Hexadezimal. Läuft offline, ohne Bibliotheken. */
(function (global) {
  "use strict";
  var MAX = 4294967295; /* 32 Bit ohne Vorzeichen */
  var NAMES = { 2: "Binär", 8: "Oktal", 10: "Dezimal", 16: "Hexadezimal" };
  var PATTERN = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-f]+$/ };
  var PREFIX = { 2: "0b", 8: "0o", 10: "", 16: "0x" };
  var MAXLEN = { 2: 32, 8: 11, 10: 10, 16: 8 };

  /* Prüft eine Eingabe und liefert { ok, value } oder { ok:false, error }. */
  function parse(text, base) {
    if (!NAMES[base]) return { ok: false, error: "Unbekanntes Zahlensystem." };
    var s = String(text == null ? "" : text).trim().toLowerCase().replace(/[\s_]/g, "");
    if (!s) return { ok: false, error: "Bitte gib eine Zahl ein." };
    if (PREFIX[base] && s.indexOf(PREFIX[base]) === 0) s = s.slice(2);
    if (!s) return { ok: false, error: "Nach der Vorsilbe fehlen die Ziffern." };
    if (s.charAt(0) === "-" || s.charAt(0) === "+") return { ok: false, error: "Es sind nur ganze Zahlen ohne Vorzeichen möglich (0 bis 4.294.967.295)." };
    if (!PATTERN[base].test(s)) {
      var allowed = base === 2 ? "0 und 1" : base === 8 ? "0 bis 7" : base === 10 ? "0 bis 9" : "0 bis 9 und A bis F";
      return { ok: false, error: NAMES[base] + " erlaubt nur die Ziffern " + allowed + "." };
    }
    var sig = s.replace(/^0+/, "") || "0";
    if (sig.length > MAXLEN[base]) return { ok: false, error: "Die Zahl ist zu groß. Der Rechner unterstützt 32 Bit (0 bis 4.294.967.295)." };
    var value = fromDigits(sig, base);
    if (value === null || value > MAX) return { ok: false, error: "Die Zahl ist zu groß. Der Rechner unterstützt 32 Bit (0 bis 4.294.967.295)." };
    return { ok: true, value: value, digits: sig, base: base };
  }

  /* Wert aus den echten Ziffern. Jede Stelle zählt mit ihrer Basispotenz, nicht mit einer aufgefüllten Anzeige. */
  function fromDigits(digits, base) {
    var value = 0, i, d;
    for (i = 0; i < digits.length; i++) {
      d = parseInt(digits.charAt(i), base);
      if (d !== d) return null;
      value = value * base + d;
    }
    return value;
  }

  function width(value) { var w = 8; while (value >= Math.pow(2, w)) w += 8; return w; }
  function binary(value, w) { var b = value.toString(2); while (b.length < (w || width(value))) b = "0" + b; return b; }
  function groupBinary(value) { return binary(value).replace(/(.{4})(?=.)/g, "$1 "); }
  function hexDigits(value) {
    var digits = value.toString(16).toUpperCase();
    var nibbles = Math.ceil(width(value) / 4);
    while (digits.length < nibbles) digits = "0" + digits;
    return digits;
  }
  function hex(value) { return hexDigits(value); }
  function octalDigits(value) {
    var digits = value.toString(8);
    var groups = Math.ceil(width(value) / 3);
    while (digits.length < groups) digits = "0" + digits;
    return digits;
  }
  function groupOctal(value) { return octalDigits(value).replace(/(.{3})(?=.)/g, "$1 "); }
  function all(value) { return { dec: String(value), bin: groupBinary(value), oct: octalDigits(value), hex: hexDigits(value), width: width(value) }; }

  /* Stellenwerttabelle: pro Bit Exponent, Wert und Bit, höchstes Bit zuerst. */
  function placeTable(value) {
    var w = width(value), b = binary(value, w), rows = [];
    for (var i = 0; i < w; i++) { var exp = w - 1 - i; rows.push({ exp: exp, weight: Math.pow(2, exp), bit: b.charAt(i) }); }
    return rows;
  }

  var HEX_WORT = { "0": "null", "1": "eins", "2": "zwei", "3": "drei", "4": "vier", "5": "fünf", "6": "sechs", "7": "sieben", "8": "acht", "9": "neun", A: "zehn", B: "elf", C: "zwölf", D: "dreizehn", E: "vierzehn", F: "fünfzehn" };

  /* Eine Vierergruppe: welche der Stellen 8, 4, 2, 1 gesetzt sind, und welcher Buchstabe daraus wird. */
  function nibbleExplain(group) {
    var weights = [8, 4, 2, 1];
    var bits = group.split("");
    var set = [];
    for (var i = 0; i < 4; i++) if (bits[i] === "1") set.push(weights[i]);
    var sum = set.reduce(function (a, b) { return a + b; }, 0);
    var letter = sum.toString(16).toUpperCase();
    var summe = set.length ? set.join(" + ") + " = " + sum : "keine Stelle gesetzt, Summe 0";
    var name = HEX_WORT[letter];
    var buchstabe = sum < 10
      ? "Die Summe " + sum + " bleibt die Ziffer " + letter + "."
      : "Die Summe " + sum + " ist größer als 9. Dafür gibt es keine Ziffer, deshalb steht der Buchstabe " + letter + " für " + name + ".";
    return {
      group: group,
      letter: letter,
      text: group + ": Stellen 8, 4, 2 und 1. Gesetzte Stellen: " + summe + ". " + buchstabe
    };
  }

  /* Rechenweg als Textzeilen. Quelle bestimmt den Weg. */
  function steps(value, base, digits) {
    var lines = [], i, total;
    if (base === 2) {
      var b = String(digits || binary(value)).replace(/^0+/, "") || "0", parts = [];
      for (i = 0; i < b.length; i++) if (b.charAt(i) === "1") { var e = b.length - 1 - i; lines.push("Stelle 2^" + e + ": 1 × " + Math.pow(2, e) + " = " + Math.pow(2, e)); parts.push(Math.pow(2, e)); }
      lines.push(parts.length ? "Summe: " + parts.join(" + ") + " = " + value : "Alle Bits sind 0, die Summe ist 0.");
    } else if (base === 8 || base === 16) {
      var h = String(digits || (base === 8 ? value.toString(8) : hex(value))).toUpperCase();
      h = h.replace(/^0+/, "") || "0";
      total = [];
      for (i = 0; i < h.length; i++) {
        var d = parseInt(h.charAt(i), base), p = h.length - 1 - i, weight = Math.pow(base, p);
        var label = base === 16 ? h.charAt(i) + " (= " + d + ")" : String(d);
        lines.push("Stelle " + base + "^" + p + ": " + label + " × " + weight + " = " + d * weight); total.push(d * weight);
      }
      lines.push("Summe: " + total.join(" + ") + " = " + value);
    } else {
      if (value === 0) lines.push("0 : 2 = 0 Rest 0");
      var n = value, rest = [];
      while (n > 0) { var q = Math.floor(n / 2), r = n % 2; lines.push(n + " : 2 = " + q + " Rest " + r); rest.push(r); n = q; }
      lines.push("Reste von unten nach oben gelesen: " + (rest.slice().reverse().join("") || "0"));
    }
    var bin = binary(value);
    var padded = bin.padStart(Math.ceil(bin.length / 4) * 4, "0");
    var groups = padded.match(/.{4}/g) || ["0000"];
    var hexGroups = groups.map(function (group) { return parseInt(group, 2).toString(16).toUpperCase(); });
    lines.push("Von vier Binärziffern zu einer Hexziffer: Jede Vierergruppe hat die Stellen 8, 4, 2 und 1. Die gesetzten Stellen werden addiert. 0 bis 9 bleiben Ziffern. Ab 10 gibt es keine Ziffer mehr, deshalb stehen A bis F für zehn bis fünfzehn.");
    groups.forEach(function (group) {
      lines.push(nibbleExplain(group).text);
    });
    lines.push("Die Hexziffern von links nach rechts aneinander: " + hexDigits(value) + ".");
    return lines;
  }

  function bitSum(value) {
    var set = placeTable(value).filter(function (row) { return row.bit === "1"; }).map(function (row) { return row.weight; });
    return set.length ? set.join(" + ") + " = " + value : "Kein Bit gesetzt; Summe: 0";
  }

  function convert(text, base) {
    var p = parse(text, base);
    if (!p.ok) return p;
    return { ok: true, value: p.value, results: all(p.value), table: placeTable(p.value), bitSum: bitSum(p.value), steps: steps(p.value, base, p.digits), base: base };
  }

  /* Bit-Labor: Oktettlogik (8 Bit, 0 bis 255). Ohne DOM, damit Node sie prüfen kann.
     Sie ergänzt den 32-Bit-Rechner und verengt parse/convert nicht. */
  var OKTETT_MAX = 255;
  var OKTETT_GEWICHTE = [128, 64, 32, 16, 8, 4, 2, 1];

  function oktettFehler(msg) { return { ok: false, error: msg }; }

  /* Dezimaleingabe 0 bis 255. Ungültiges wird abgelehnt, nie stillschweigend geändert. */
  function oktettParse(text) {
    var s = String(text == null ? "" : text).trim();
    if (!s) return oktettFehler("Bitte gib eine ganze Zahl von 0 bis 255 ein.");
    if (!/^[0-9]+$/.test(s)) return oktettFehler("Erlaubt sind nur die Ziffern 0 bis 9: ganze Zahlen ohne Vorzeichen, Komma, Punkt oder Buchstaben. Ein Oktett reicht von 0 bis 255.");
    var sig = s.replace(/^0+/, "") || "0";
    if (sig.length > 3 || Number(sig) > OKTETT_MAX) return oktettFehler("Ein Oktett hat nur 8 Bit und reicht von 0 bis 255. " + sig + " passt nicht hinein, dafür wäre ein weiteres Bit nötig.");
    return { ok: true, value: Number(sig) };
  }

  function oktettGueltig(value) { return typeof value === "number" && value === Math.floor(value) && value >= 0 && value <= OKTETT_MAX; }

  /* Bits als Liste, Index 0 hat den Stellenwert 128, Index 7 den Stellenwert 1. */
  function oktettBits(value) {
    if (!oktettGueltig(value)) throw new RangeError("Oktettwert außerhalb 0 bis 255.");
    return OKTETT_GEWICHTE.map(function (w) { return (value & w) ? 1 : 0; });
  }

  /* Wert aus den Schaltern: Summe der aktiven Stellenwerte. */
  function oktettAusBits(bits) {
    if (!Array.isArray(bits) || bits.length !== 8) throw new RangeError("Ein Oktett hat genau 8 Bits.");
    return bits.reduce(function (sum, b, i) { return sum + (b ? OKTETT_GEWICHTE[i] : 0); }, 0);
  }

  /* Schaltet das Bit mit dem Index 0 (128) bis 7 (1) um und liefert den neuen Wert. */
  function oktettUmschalten(value, index) {
    if (!oktettGueltig(value) || index !== Math.floor(index) || index < 0 || index > 7) throw new RangeError("Ungültiges Bit.");
    return value ^ OKTETT_GEWICHTE[index];
  }

  /* Kurzer Lernhinweis, abhängig vom Wert. */
  function oktettHinweis(value) {
    if (value === 0) return "Alle acht Bits sind aus: das ist der kleinste Wert, 0.";
    if (value === OKTETT_MAX) return "Alle acht Bits sind an: 255 ist der größte Wert. 256 bräuchte ein neuntes Bit mit dem Stellenwert 256.";
    return "Die Summe der aktiven Stellenwerte ergibt den Dezimalwert.";
  }

  /* Alle Anzeigewerte für ein Oktett. */
  function oktettAnsicht(value) {
    var bits = oktettBits(value);
    var aktiv = OKTETT_GEWICHTE.filter(function (w, i) { return bits[i] === 1; });
    var hexText = value.toString(16);
    if (hexText.length < 2) hexText = "0" + hexText;
    return {
      value: value,
      bits: bits,
      weights: OKTETT_GEWICHTE.slice(),
      active: aktiv,
      binary: groupBinary(value),
      decimal: String(value),
      hex: "0x" + hexText,
      sum: bitSum(value),
      hint: oktettHinweis(value)
    };
  }

  var oktett = {
    max: OKTETT_MAX, weights: OKTETT_GEWICHTE, example: 20, reset: 0,
    parse: oktettParse, bits: oktettBits, fromBits: oktettAusBits, toggle: oktettUmschalten, view: oktettAnsicht, hint: oktettHinweis
  };

  /* Dieselbe Zahl 192 in jedem System. Der Knopf übernimmt das gewählte System und schaltet es nicht auf Dezimal zurück. */
  var BEISPIELE = { 2: "11000000", 8: "300", 10: "192", 16: "C0" };
  function beispielFuer(basis) {
    var n = Number(basis);
    return Object.prototype.hasOwnProperty.call(BEISPIELE, n) ? BEISPIELE[n] : BEISPIELE[10];
  }
  var api = { parse: parse, convert: convert, placeTable: placeTable, bitSum: bitSum, steps: steps, groupBinary: groupBinary, hex: hex, width: width, max: MAX, names: NAMES, oktett: oktett, beispielFuer: beispielFuer, beispiele: BEISPIELE };
  global.ZAHLENSYSTEME = api;

  if (typeof global.document === "undefined") { if (typeof module !== "undefined" && module.exports) module.exports = api; return; }

  var doc = global.document;
  function el(id) { return doc.getElementById(id); }
  function make(tag, cls, text) { var n = doc.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  function clearResult() {
    var out = el("zs-ergebnis"); out.textContent = ""; out.hidden = true;
    var err = el("zs-fehler"); err.textContent = ""; err.hidden = true;
    el("zs-eingabe").removeAttribute("aria-invalid");
  }

  function renderTable(rows) {
    var host = make("div", "zs-bytes");
    for (var s = 0; s < rows.length; s += 8) {
      var chunk = rows.slice(s, s + 8), wrap = make("div", "zs-tabelle-wrap");
      wrap.tabIndex = 0; wrap.setAttribute("role", "region"); wrap.setAttribute("aria-label", "Stellenwerte Byte " + (s / 8 + 1));
      var t = make("table", "zs-tabelle"); t.appendChild(make("caption", "", "Byte " + (s / 8 + 1) + ": Stellenwerte der Bits"));
      var head = make("tr"), potenz = make("tr"), bits = make("tr");
      head.appendChild(make("th", "", "Wert")); potenz.appendChild(make("th", "", "Potenz")); bits.appendChild(make("th", "", "Bit"));
      [head, potenz, bits].forEach(function (r) { r.firstChild.scope = "row"; });
      chunk.forEach(function (r) {
        head.appendChild(make("td", "", String(r.weight))); potenz.appendChild(make("td", "", "2^" + r.exp));
        bits.appendChild(make("td", r.bit === "1" ? "zs-bit-an" : "zs-bit-aus", r.bit));
      });
      var body = make("tbody"); body.append(head, potenz, bits); t.appendChild(body); wrap.appendChild(t); host.appendChild(wrap);
    }
    return host;
  }

  function show(res) {
    clearResult();
    var out = el("zs-ergebnis"); out.appendChild(make("h3", "", "Ergebnis"));
    var dl = make("dl", "zs-werte");
    [["Dezimal", res.results.dec], ["Binär", res.results.bin], ["Oktal", res.results.oct], ["Hexadezimal", res.results.hex]].forEach(function (x) { dl.appendChild(make("dt", "", x[0])); dl.appendChild(make("dd", "", x[1])); });
    out.appendChild(dl);
    out.appendChild(make("h3", "", "Stellenwerte (Binär, " + res.results.width + " Bit)"));
    out.appendChild(renderTable(res.table));
    out.appendChild(make("p", "zs-bit-summe", "Summe der gesetzten Bits: " + res.bitSum));
    out.appendChild(make("p", "klein", "Vier Binärziffern werden eine Hexziffer: die Stellen 8, 4, 2 und 1 addieren. Ab 10 steht ein Buchstabe, zum Beispiel 1011 = 8 + 2 + 1 = 11, und 11 heißt B. 0o kennzeichnet eine Oktalzahl."));
    out.appendChild(make("h3", "", "Rechenweg (von " + NAMES[res.base] + ")"));
    var ol = make("ol", "zs-weg"); res.steps.forEach(function (l) { ol.appendChild(make("li", "", l)); }); out.appendChild(ol);
    out.hidden = false;
  }

  function submit(event) {
    if (event) event.preventDefault();
    clearResult();
    var res = convert(el("zs-eingabe").value, Number(el("zs-system").value));
    if (!res.ok) { var err = el("zs-fehler"); err.textContent = res.error; err.hidden = false; el("zs-eingabe").setAttribute("aria-invalid", "true"); return; }
    show(res);
  }

  function example() {
    el("zs-eingabe").value = beispielFuer(el("zs-system").value);
    var knopf = el("zs-beispiel");
    if (knopf) knopf.textContent = "Beispiel: " + el("zs-eingabe").value;
    submit();
  }

  /* Bit-Labor: acht Schalter, Dezimalfeld und Ergebnis halten immer denselben Zustand. */
  var lab = { value: 0, tiles: [] };

  function labRender() {
    var v = oktett.view(lab.value);
    lab.tiles.forEach(function (t, i) {
      var on = v.bits[i] === 1;
      t.btn.setAttribute("aria-pressed", on ? "true" : "false");
      t.btn.className = "bl-bit " + (on ? "bl-an" : "bl-aus");
      t.ziffer.textContent = String(v.bits[i]);
      t.status.textContent = on ? "✓ Aktiv (+" + v.weights[i] + ")" : "Aus";
    });
    el("bl-binaer").textContent = v.binary;
    el("bl-dezimal-wert").textContent = v.decimal;
    el("bl-hex").textContent = v.hex;
    el("bl-weg").textContent = v.sum;
    el("bl-hinweis").textContent = v.hint;
  }

  function labFehler(msg) {
    var err = el("bl-fehler"), inp = el("bl-eingabe");
    if (msg) { err.textContent = msg + " Die Schalter bleiben bei " + lab.value + "."; err.hidden = false; inp.setAttribute("aria-invalid", "true"); }
    else { err.textContent = ""; err.hidden = true; inp.removeAttribute("aria-invalid"); }
  }

  /* Setzt einen gültigen Wert: Schalter, Dezimalfeld und Ergebnis folgen sofort. */
  function labSetzen(value, focusEl) {
    lab.value = value;
    el("bl-eingabe").value = String(value);
    labFehler(null);
    labRender();
    if (focusEl) focusEl.focus();
  }

  function initBitLabor() {
    var host = el("bl-bits");
    if (!host) return;
    oktett.weights.forEach(function (w, i) {
      var btn = make("button"), wert = make("span", "bl-wert", String(w)), ziffer = make("span", "bl-ziffer", "0"), status = make("span", "bl-status", "Aus");
      btn.type = "button";
      btn.setAttribute("aria-label", "Stellenwert " + w);
      btn.setAttribute("aria-pressed", "false");
      btn.append(wert, ziffer, status);
      btn.addEventListener("click", function () { labSetzen(oktett.toggle(lab.value, i)); });
      host.appendChild(btn);
      lab.tiles.push({ btn: btn, ziffer: ziffer, status: status });
    });
    el("bl-eingabe").addEventListener("input", function () {
      var p = oktett.parse(el("bl-eingabe").value);
      if (!p.ok) { labFehler(p.error); return; }
      lab.value = p.value; labFehler(null); labRender();
    });
    el("bl-eingabe").addEventListener("blur", function () { if (!el("bl-fehler").hidden) return; el("bl-eingabe").value = String(lab.value); });
    el("bl-form").addEventListener("submit", function (e) { e.preventDefault(); });
    el("bl-beispiel").addEventListener("click", function () { labSetzen(oktett.example, el("bl-beispiel")); });
    el("bl-null").addEventListener("click", function () { labSetzen(oktett.reset, el("bl-null")); });
    labSetzen(0);
  }

  function init() {
    initBitLabor();
    el("zs-form").addEventListener("submit", submit);
    el("zs-eingabe").addEventListener("input", clearResult);
    el("zs-system").addEventListener("change", clearResult);
    el("zs-system").addEventListener("change", function () {
      var knopf = el("zs-beispiel");
      if (knopf) knopf.textContent = "Beispiel: " + beispielFuer(el("zs-system").value);
    });
    el("zs-beispiel").addEventListener("click", example);
    el("zs-leeren").addEventListener("click", function () { el("zs-eingabe").value = ""; clearResult(); el("zs-eingabe").focus(); });
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init); else init();
})(typeof window !== "undefined" ? window : globalThis);
