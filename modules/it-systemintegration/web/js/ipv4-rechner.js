/* IPv4-Subnetzrechner: ganzzahlige 32-Bit-Rechnung, offline und ohne Abhängigkeiten. */
(function (root) {
  "use strict";
  var MAX = 0xffffffffn;
  function groupNumber(value) { return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function ipToBinary(value) { return [24n,16n,8n,0n].map(function (shift) { return Number((value >> shift) & 255n).toString(2).padStart(8,"0"); }).join("."); }
  function parseIPv4Detailed(text, rolle) {
    var name = rolle || "IPv4-Adresse";
    var s = String(text == null ? "" : text).trim();
    var parts = s.split(".");
    if (parts.length !== 4) return { ok:false, code:"anzahl", error: name + " ungültig. Erwartet werden vier dezimale Oktette von 0 bis 255, zum Beispiel 192.168.1.20." };
    for (var i = 0; i < 4; i++) {
      var part = parts[i];
      var nr = i + 1;
      if (part === "") return { ok:false, code:"leer", error: name + ": Oktett " + nr + " ist leer." };
      if (!/^\d+$/.test(part)) return { ok:false, code:"zeichen", error: name + ": Oktett " + nr + " („" + part + "“) enthält etwas anderes als Ziffern." };
      if (part.length > 1 && part.charAt(0) === "0") return { ok:false, code:"fuehrende-null", error: name + ": Oktett " + nr + " beginnt mit einer Null („" + part + "“). Die Academy erwartet die eindeutige dezimale Schreibweise ohne führende Null, zum Beispiel 1 statt 001. Die Eingabe wird nicht als Oktalzahl gelesen." };
      if (Number(part) > 255) return { ok:false, code:"grenze", error: name + ": Oktett " + nr + " ist " + part + ". Ein Oktett liegt zwischen 0 und 255." };
    }
    return { ok:true, code:"ok", value: parts.reduce(function (n, p) { return (n << 8n) | BigInt(Number(p)); }, 0n) };
  }
  function parseIPv4(text) {
    var parsed = parseIPv4Detailed(text, "IPv4-Adresse");
    return parsed.ok ? parsed.value : null;
  }
  function formatIP(n) { return [24n, 16n, 8n, 0n].map(function (s) { return Number((n >> s) & 255n); }).join("."); }
  function binaryOctets(n) { return [24n,16n,8n,0n].map(function (s) { return Number((n >> s) & 255n).toString(2).padStart(8,"0"); }).join("."); }
  function parseMask(value) {
    var s = String(value == null ? "" : value).trim();
    if (/^\/?\d{1,2}$/.test(s)) {
      var p = Number(s.replace("/", ""));
      if (p < 0 || p > 32) return { ok:false, error:"Das Präfix muss zwischen /0 und /32 liegen." };
      var mask = p === 0 ? 0n : (MAX << BigInt(32-p)) & MAX;
      return { ok:true, prefix:p, mask:mask };
    }
    var maskParsed = parseIPv4Detailed(s, "Netzmaske");
    if (!maskParsed.ok) return { ok:false, code: maskParsed.code, error: maskParsed.code === "anzahl" || maskParsed.code === "zeichen" ? "Gib ein Präfix von /0 bis /32 oder eine Netzmaske wie 255.255.255.0 ein. " + maskParsed.error : maskParsed.error };
    var maskValue = maskParsed.value;
    var bits = maskValue.toString(2).padStart(32,"0");
    if (!/^1*0*$/.test(bits)) return { ok:false, error:"Die Netzmaske ist nicht zusammenhängend. Nach dem ersten 0-Bit dürfen keine 1-Bits mehr folgen." };
    return { ok:true, prefix:(bits.match(/1/g)||[]).length, mask:maskValue };
  }
  function calculate(address, maskText) {
    var parsedAddress = parseIPv4Detailed(address, "IPv4-Adresse");
    if (!parsedAddress.ok) return parsedAddress;
    var ip = parsedAddress.value;
    var parsed = parseMask(maskText);
    if (!parsed.ok) return parsed;
    var hostBits = 32 - parsed.prefix;
    var count = 1n << BigInt(hostBits);
    var network = ip & parsed.mask;
    var blockEnd = network | (MAX ^ parsed.mask);
    var p = parsed.prefix;
    var firstUsable = p >= 31 ? network : network + 1n;
    var lastUsable = p === 32 ? network : (p === 31 ? blockEnd : blockEnd - 1n);
    var usableNumber = p === 32 ? 1n : (p === 31 ? 2n : count - 2n);
    var usable, usableCount, endSteps, rangeNote, countSteps;
    if (p === 32) {
      usable = "Einzelne Adresse " + formatIP(network) + " (Hostroute; kein gewöhnlicher Hostbereich).";
      usableCount = "1 (einzelne Adresse; Hostroute)";
      endSteps = "Präfix /32 hat keine Subnetz-Broadcastadresse. Die einzige Adresse ist " + formatIP(network) + ". Als Route ist das eine Hostroute.";
      rangeNote = usable;
      countSteps = "Adresszahl = 2^0 = 1. Es gibt keine negative Hostanzahl.";
    } else if (p === 31) {
      usable = formatIP(network) + " und " + formatIP(blockEnd) + " (beide Adressen auf einem Punkt-zu-Punkt-Link gemäß RFC 3021 verwendbar).";
      usableCount = "2 auf Punkt-zu-Punkt-Verbindungen (RFC 3021)";
      endSteps = "Das Blockende " + formatIP(blockEnd) + " ist die zweite Endpunktadresse, keine gerichtete Broadcastadresse. RFC 3021 erlaubt beide Adressen auf einer Punkt-zu-Punkt-Verbindung.";
      rangeNote = usable;
      countSteps = "Adresszahl = 2^1 = 2. Beide Adressen sind verwendbare Endpunkte.";
    } else if (p === 0) {
      usable = formatIP(firstUsable) + " bis " + formatIP(lastUsable);
      usableCount = usableNumber.toString() + " (Lehrrechnung, kein gewöhnliches LAN)";
      endSteps = "Das Blockende " + formatIP(blockEnd) + " ist die Limited-Broadcast-Adresse. Sie ist keine gerichtete Subnetz-Broadcastadresse eines LANs.";
      rangeNote = "Präfix /0 beschreibt den gesamten IPv4-Raum, kein gewöhnliches Teilnetz. 2^32 − 2 ist nur die übliche Lehrrechnung. Sie ist keine Anzahl zuweisbarer Hostadressen.";
      countSteps = "Adresszahl = 2^32 = " + groupNumber(count.toString()) + ".";
    } else {
      usable = formatIP(firstUsable) + " bis " + formatIP(lastUsable);
      usableCount = usableNumber.toString();
      endSteps = "Broadcast = Netzadresse ODER (OR) alle Hostbits auf 1. ODER setzt ein Ergebnisbit auf 1, wenn mindestens ein Eingabebit 1 ist. " + formatIP(network) + " OR " + formatIP(MAX ^ parsed.mask) + " = " + formatIP(blockEnd) + ".";
      rangeNote = "Bei diesem üblichen Präfix bleiben Netz- und Broadcastadresse außerhalb des gewöhnlichen Hostbereichs. Nutzbare Hostadressen = 2^" + hostBits + " − 2 = " + usableNumber.toString() + ".";
      countSteps = "Adresszahl = 2 hoch Hostbits = 2^" + hostBits + " = " + groupNumber(count.toString()) + ".";
    }
    if (p === 32 && network === MAX) {
      usable = "Genau eine Adresse, 255.255.255.255. Das ist die Limited-Broadcast-Adresse, keine zuweisbare Hostadresse und keine Hostroute.";
      usableCount = "nicht zuweisbar (Limited Broadcast)";
      endSteps = "255.255.255.255/32 bezeichnet genau diese eine Adresse. Sie bleibt die Limited-Broadcast-Adresse und wird nicht als Hostroute vergeben.";
      rangeNote = usable;
    } else if (p === 31 && blockEnd === MAX) {
      usable = "255.255.255.254 liegt in diesem /31. 255.255.255.255 bleibt die Limited-Broadcast-Adresse und ist kein verwendbarer Endpunkt nach RFC 3021.";
      usableCount = "nicht zwei Endpunkte: 255.255.255.255 ist Limited Broadcast";
      endSteps = "Das Blockende 255.255.255.255 ist die Limited-Broadcast-Adresse. Sie wird nicht als zweite Endpunktadresse einer Punkt-zu-Punkt-Verbindung vergeben.";
      rangeNote = usable;
      countSteps = "Adresszahl = 2^1 = 2. Eine der beiden Adressen ist die Limited-Broadcast-Adresse und nicht zuweisbar.";
    } else if (p > 0 && p <= 30 && blockEnd === MAX) {
      endSteps = "Das Blockende 255.255.255.255 ist die Limited-Broadcast-Adresse, keine gerichtete Subnetz-Broadcastadresse und keine zuweisbare Hostadresse.";
      rangeNote = rangeNote + " Das Blockende bleibt die Limited-Broadcast-Adresse und wird nicht als gewöhnliche Geräteadresse beschrieben.";
    }
    var broadcastPresent = p > 0 && p <= 30;
    var assignable = !(p === 32 && network === MAX) && !(p === 31 && blockEnd === MAX);
    var networkBin = binaryOctets(network), maskBin = binaryOctets(parsed.mask);
    var binary = ipToBinary(ip).split(".").map(function (octet, i) {
      var keep = Math.max(0, Math.min(8, p - i * 8));
      return '<span class="ip-netzbits" aria-label="Netzanteil">' + (octet.slice(0,keep) || "∅") + '</span><span class="ip-geraetebits" aria-label="Geräteanteil">' + (octet.slice(keep) || "∅") + '</span>';
    }).join(".");
    return { ok:true, input:address.trim(), inputBinary:ipToBinary(ip), prefix:p, mask:parsed.mask, maskText:formatIP(parsed.mask), network:network, networkText:formatIP(network), blockEnd:blockEnd, blockEndText:formatIP(blockEnd), broadcastPresent:broadcastPresent, broadcast: broadcastPresent ? blockEnd : null, broadcastText: broadcastPresent ? formatIP(blockEnd) : null, firstUsableText:formatIP(firstUsable), lastUsableText:formatIP(lastUsable), usableNumber:usableNumber.toString(), assignable:assignable, count:count.toString(), hostBits:hostBits, networkBits:p, usable:usable, usableCount:usableCount, networkBinary:networkBin, maskBinary:maskBin, coloredBinary:binary,
      maskSteps: "In der binären Netzmaske stehen die " + parsed.prefix + " Netzbits auf 1 und die " + hostBits + " Hostbits auf 0. Das beschreibt die Maske, nicht die Bitwerte der eingegebenen Adresse.",
      networkSteps: "Netzadresse = IPv4-Adresse UND (AND) Netzmaske. UND bedeutet: Das Ergebnisbit ist nur 1, wenn beide Bits 1 sind. " + address.trim() + " AND " + formatIP(parsed.mask) + " = " + formatIP(network) + ".",
      endSteps: endSteps,
      countSteps: countSteps,
      rangeNote: rangeNote };
  }
  function tableRows() { var rows=[]; for(var p=0;p<=32;p++){var r=calculate("192.0.2.1",String(p)); rows.push(r);} return rows; }
  /* IPv4-Explorer: reine Funktionen ohne DOM. Zustand = { octets:[a,b,c,d], selected:1..4 }; er wird nie verändert, nur neu geliefert. */
  var WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1];
  function expParseOctet(text) {
    var s = String(text == null ? "" : text).trim();
    if (s === "") return { ok:false, code:"leer", error:"Das Oktett ist leer. Gib eine Zahl von 0 bis 255 ein." };
    if (!/^\d+$/.test(s)) return { ok:false, code:"zeichen", error:"Das Oktett („" + s + "“) enthält etwas anderes als Ziffern. Erlaubt sind die Zahlen 0 bis 255." };
    if (s.length > 1 && s.charAt(0) === "0") return { ok:false, code:"fuehrende-null", error:"Das Oktett beginnt mit einer Null („" + s + "“). Schreibe 5 statt 005." };
    if (Number(s) > 255) return { ok:false, code:"grenze", error:"Das Oktett ist " + s + ". Ein Oktett liegt zwischen 0 und 255." };
    return { ok:true, code:"ok", value:Number(s) };
  }
  function expParseAddress(text) {
    var p = parseIPv4Detailed(text, "IPv4-Adresse");
    if (!p.ok) return { ok:false, code:p.code, error:p.error };
    return { ok:true, code:"ok", octets:[24n, 16n, 8n, 0n].map(function (s) { return Number((p.value >> s) & 255n); }) };
  }
  function expBits(value) { return WEIGHTS.map(function (w) { return (value & w) ? 1 : 0; }); }
  function expBinaryGrouped(value) { var b = Number(value).toString(2).padStart(8, "0"); return b.slice(0, 4) + " " + b.slice(4); }
  function expPath(value) {
    var active = WEIGHTS.filter(function (w) { return (value & w) !== 0; });
    if (!active.length) return "Kein Bit gesetzt. Summe: 0";
    return active.join(" + ") + " = " + value;
  }
  function expToggle(value, index) { return WEIGHTS[index] === undefined ? value : (value ^ WEIGHTS[index]); }
  function expAddressFrom(octets) { return octets.join("."); }
  function expApplyBit(octets, position, index) {
    var copy = octets.slice();
    var i = position - 1;
    if (i >= 0 && i < 4 && WEIGHTS[index] !== undefined) copy[i] = expToggle(copy[i], index);
    return copy;
  }
  function expSetAddress(state, text) {
    var r = expParseAddress(text);
    if (!r.ok) return { ok:false, code:r.code, error:r.error, state:state };
    return { ok:true, state:{ octets:r.octets, selected:state.selected } };
  }
  function expSetOctet(state, text) {
    var r = expParseOctet(text);
    if (!r.ok) return { ok:false, code:r.code, error:r.error, state:state };
    var o = state.octets.slice(); o[state.selected - 1] = r.value;
    return { ok:true, state:{ octets:o, selected:state.selected } };
  }
  var explorer = { weights:WEIGHTS.slice(), example:"192.168.1.20", parseAddress:expParseAddress, parseOctet:expParseOctet, bits:expBits, binaryGrouped:expBinaryGrouped, path:expPath, toggle:expToggle, addressFrom:expAddressFrom, applyBit:expApplyBit, setAddress:expSetAddress, setOctet:expSetOctet };
  /* Netzmasken-Labor: reine Funktionen ohne DOM. Sie rechnen ausschließlich über calculate() und parseMask(); es gibt keine zweite Rechenlogik. */
  function parsePrefix(text) {
    var s = String(text == null ? "" : text).trim();
    if (s === "" || s === "/") return { ok:false, code:"leer", error:"Das Präfix ist leer. Gib eine Zahl von 0 bis 32 ein, zum Beispiel /24." };
    var digits = s.charAt(0) === "/" ? s.slice(1) : s;
    if (!/^\d+$/.test(digits)) return { ok:false, code:"zeichen", error:"Das Präfix („" + s + "“) muss aus Ziffern bestehen, zum Beispiel /24." };
    if (digits.length > 1 && digits.charAt(0) === "0") return { ok:false, code:"fuehrende-null", error:"Das Präfix beginnt mit einer Null („" + s + "“). Schreibe 8 statt 08." };
    if (Number(digits) > 32) return { ok:false, code:"grenze", error:"Das Präfix ist " + digits + ". Es muss zwischen /0 und /32 liegen." };
    return { ok:true, code:"ok", prefix:Number(digits) };
  }
  function stepPrefix(prefix, delta) { return Math.max(0, Math.min(32, Number(prefix) + Number(delta))); }
  function boundary(prefix) {
    var p = Number(prefix);
    var inside = p % 8 !== 0;
    var octet = inside ? Math.floor(p / 8) + 1 : 0;
    var text;
    if (p === 0) text = "Die Netzgrenze liegt ganz links: Es gibt kein Netzbit, alle 32 Bits gehören zum Geräteanteil.";
    else if (p === 32) text = "Die Netzgrenze liegt ganz rechts: Alle 32 Bits sind Netzbits, es gibt keinen Geräteanteil.";
    else if (inside) text = "Die Netzgrenze liegt mitten im " + octet + ". Oktett, nach dem " + (p % 8) + ". Bit.";
    else text = "Die Netzgrenze liegt genau zwischen dem " + (p / 8) + ". und dem " + (p / 8 + 1) + ". Oktett.";
    return { prefix:p, networkBits:p, hostBits:32 - p, inside:inside, octet:octet, bitInOctet:inside ? p % 8 : 0, text:text };
  }
  /* Drei Zeilen für das bitweise UND: Adresse, Netzmaske, Ergebnis = Netzadresse. netBits zählt die Netzbits je Oktett. */
  function und(address, prefix) {
    var a = parseIPv4Detailed(address, "IPv4-Adresse");
    if (!a.ok) return a;
    var m = parseMask(String(prefix));
    if (!m.ok) return m;
    function zeile(label, value) {
      return { label:label, text:formatIP(value), octets:[24n, 16n, 8n, 0n].map(function (shift, i) {
        var n = Number((value >> shift) & 255n);
        return { dec:n, bin:n.toString(2).padStart(8, "0"), netBits:Math.max(0, Math.min(8, m.prefix - i * 8)) };
      }) };
    }
    var net = a.value & m.mask;
    var zeilen = [zeile("IPv4-Adresse", a.value), zeile("Netzmaske", m.mask), zeile("Netzadresse", net)];
    var weg = zeilen[0].octets.map(function (o, i) { return o.dec + " UND " + zeilen[1].octets[i].dec + " = " + zeilen[2].octets[i].dec; });
    return { ok:true, prefix:m.prefix, zeilen:zeilen, weg:weg };
  }
  function laborErgebnis(address, prefix) {
    var r = calculate(address, String(prefix));
    if (!r.ok) return r;
    var p = r.prefix, h = r.hostBits, maxEnd = r.blockEnd === MAX;
    var broadcast, broadcastLabel = "Broadcastadresse", first, last, range, usableText, formula, wegText;
    if (p >= 1 && p <= 30) {
      if (maxEnd) {
        broadcastLabel = "Blockende";
        broadcast = "255.255.255.255 (Limited Broadcast, keine gerichtete Broadcastadresse)";
      } else broadcast = r.blockEndText;
      first = r.firstUsableText; last = r.lastUsableText; range = first + " bis " + last;
      usableText = groupNumber(r.usableNumber);
      formula = "2^" + h + " − 2 = " + usableText;
    } else if (p === 31) {
      if (maxEnd) {
        broadcastLabel = "Blockende";
        broadcast = "255.255.255.255 ist Limited Broadcast und kein Endpunkt nach RFC 3021";
        first = r.networkText;
        last = "keine (255.255.255.255 ist Limited Broadcast)";
        range = r.usable; usableText = r.usableCount;
        formula = "Blockgröße 2. 255.255.255.255 ist Limited Broadcast und nicht zuweisbar. Es bleiben nicht zwei Endpunkte.";
        wegText = "Rechenweg: Blockgröße 2^1 = 2. 255.255.255.255 ist Limited Broadcast und kein Endpunkt. Nutzbar bleiben nicht zwei Endpunkte.";
      } else {
        broadcastLabel = "Gerichtete Broadcastadresse";
        broadcast = "keine (beide Adressen sind Endpunkte, RFC 3021)";
        first = r.networkText;
        last = r.blockEndText;
        range = r.networkText + " und " + r.blockEndText + " (beide Endpunkte, RFC 3021)";
        usableText = "2 (Endpunkte einer Punkt-zu-Punkt-Verbindung, RFC 3021)";
        formula = "2^1 = 2, kein Abzug (RFC 3021)";
      }
    } else if (p === 32) {
      broadcastLabel = "Gerichtete Broadcastadresse";
      broadcast = "keine (/32 ist eine einzelne Adresse)";
      if (!r.assignable) {
        first = last = "keine (255.255.255.255 ist Limited Broadcast)";
        range = r.usable; usableText = r.usableCount;
        formula = "2^0 = 1. Diese eine Adresse ist Limited Broadcast und nicht zuweisbar.";
      } else {
        first = last = r.networkText;
        range = "Einzelne Adresse " + r.networkText + " (Hostroute)";
        usableText = "1 (einzelne Adresse, Hostroute)";
        formula = "2^0 = 1, kein Abzug";
      }
    } else {
      broadcastLabel = "Blockende";
      broadcast = "keine gerichtete Broadcastadresse (255.255.255.255 ist Limited Broadcast)";
      first = last = "keine gewöhnliche Hostadresse";
      range = "kein gewöhnlicher Hostbereich (Lehrrechnung: 0.0.0.1 bis 255.255.255.254)";
      usableText = "keine gewöhnliche LAN-Zahl";
      formula = "2^32 − 2 = 4.294.967.294 gilt hier nur als Lehrrechnung und ist keine Anzahl zuweisbarer Hostadressen";
    }
    var totalText = groupNumber(r.count);
    var rows = [
      { id:"mask", label:"Netzmaske", value:r.maskText },
      { id:"netbits", label:"Netzbits", value:String(r.networkBits) },
      { id:"hostbits", label:"Hostbits", value:String(r.hostBits) },
      { id:"network", label:"Netzadresse", value:r.networkText },
      { id:"broadcast", label:broadcastLabel, value:broadcast },
      { id:"first", label:"Erste nutzbare Adresse", value:first },
      { id:"last", label:"Letzte nutzbare Adresse", value:last },
      { id:"total", label:"Gesamtadressen", value:totalText },
      { id:"usable", label:"Nutzbare Adressen", value:usableText }
    ];
    var werte = {};
    rows.forEach(function (row) { werte[row.id] = row.value; });
    return { ok:true, prefix:p, rows:rows, werte:werte, range:range, usableText:usableText, networkText:r.networkText, formula:formula, totalFormula:"2^" + h + " = " + totalText, wegText: wegText || ("Rechenweg: 2^" + h + " = " + totalText + " Adressen; nutzbar: " + formula), calc:r };
  }
  /* Eine Zeile der Präfix-Tabelle: Netzbits und Hostbits kommen aus calculate(). */
  function prefixRow(prefix) {
    var r = calculate("192.0.2.1", String(prefix));
    return { prefix:r.prefix, maskText:r.maskText, networkBits:r.networkBits, hostBits:r.hostBits, total:groupNumber(r.count),
      usable: r.prefix===0?"keine übliche LAN-Zahl":r.usableCount.replace(/^\d+/,function(n){return groupNumber(n);}) };
  }
  var labor = { example:{ address:"192.168.1.20", prefix:24 }, parsePrefix:parsePrefix, stepPrefix:stepPrefix, boundary:boundary, und:und, ergebnis:laborErgebnis, prefixRow:prefixRow };
  /* Teilnetz-Rechner (Subnetting): reine Funktionen ohne DOM. Jede Zahl eines Teilnetzes kommt aus laborErgebnis() und damit aus calculate().
     Es gibt keine zweite IPv4-Rechnung; /31 und /32 liefern ihre Sonderfälle aus dem Rechenkern. Die Liste ist auf SUB_MAX Teilnetze gedeckelt. */
  var SUB_MAX = 16;
  function subPrefixOk(v) { return typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 32; }
  function nutzZahl(c) {
    if (c.prefix === 32) return c.assignable ? 1 : 0;
    if (c.prefix === 31) return c.assignable ? 2 : 1;
    return Number(c.usableNumber);
  }
  /* Nur Textklassifikation, keine Adressrechnung: liegt ein Block ganz oder teilweise im Bereich 224.0.0.0 bis 255.255.255.255?
     Multicast 224.0.0.0/4 und Reserviert 240.0.0.0/4 sind keine zuweisbaren Unicast-Hostadressen. */
  var MULTI_START = 0xe0000000n, RESERV_START = 0xf0000000n;
  function klassifiziere(lo, hi) {
    if (hi < MULTI_START) return null;
    if (lo >= RESERV_START) return { art:"reserviert", kurz:"Reserviert", name:"liegt im reservierten Bereich 240.0.0.0/4" };
    if (lo >= MULTI_START && hi < RESERV_START) return { art:"multicast", kurz:"Multicast", name:"liegt im Multicast-Bereich 224.0.0.0/4" };
    if (lo >= MULTI_START) return { art:"multicast-reserviert", kurz:"Multicast und Reserviert", name:"überdeckt Multicast 224.0.0.0/4 und Reserviert 240.0.0.0/4" };
    return { art:"gemischt", kurz:"teils Multicast oder Reserviert", name:"überdeckt gewöhnliche Adressen sowie Multicast 224.0.0.0/4 und Reserviert 240.0.0.0/4" };
  }
  /* Kennzeichnet eine Karte als Lehrrechnung. Zahlen (gesamtZahl, nutzZahl) bleiben unverändert; nur Beschriftung und Einstufung ändern sich. */
  function lehrAnpassung(tn, kl, maxEnd) {
    if (!tn.lehr) return;
    tn.nutzLabel = "Rechnerische Adressen (Lehrrechnung)";
    if (!kl) {
      tn.lehrText = "Lehrrechnung: Das Ausgangsnetz /0 ist der gesamte IPv4-Raum. Die Zahlen sind reine Mathematik des Präfixes; nicht jeder Bereich ist als gewöhnliches Unicast-Netz nutzbar.";
      return;
    }
    tn.lehrText = "Lehrrechnung: Dieses Teilnetz " + kl.name + ". Das sind keine zuweisbaren Unicast-Hostadressen und keine gewöhnliche Broadcastadresse. Gezählt wird nur die Mathematik des Präfixes.";
    if (!maxEnd) { tn.broadcastLabel = "Blockende (keine Broadcastadresse)"; tn.broadcast = tn.ende + " (letzte Adresse des Blocks, " + kl.kurz + ")"; }
    tn.erste = tn.letzte = "keine zuweisbare Unicast-Hostadresse (" + kl.kurz + ")";
    tn.bereich = "Lehrrechnung: " + tn.netz + " bis " + tn.ende + " (" + kl.kurz + ", keine Unicast-Hostadressen)";
    tn.nutzbar = groupNumber(tn.nutzZahl) + " rechnerisch (Lehrrechnung, " + kl.kurz + ": keine Unicast-Hostadressen)";
  }
  function teile(address, vonPrefix, nachPrefix) {
    if (!subPrefixOk(vonPrefix) || !subPrefixOk(nachPrefix)) return { ok:false, code:"praefix", error:"Ausgangs- und Zielpräfix müssen ganze Zahlen von 0 bis 32 sein." };
    var start = calculate(address, String(vonPrefix));
    if (!start.ok) return start;
    if (nachPrefix <= vonPrefix) {
      var warum = vonPrefix === 32 ? "Ein /32 ist eine einzelne Adresse und lässt sich nicht weiter teilen."
        : nachPrefix === vonPrefix ? "Das Zielpräfix /" + nachPrefix + " ist gleich dem Ausgangspräfix. Das Netz bleibt dann ein einziges Netz."
        : "Das Zielpräfix /" + nachPrefix + " ist kleiner als /" + vonPrefix + ". Ein kleineres Präfix bedeutet ein größeres Netz; das wäre Zusammenfassen, nicht Teilen.";
      return { ok:false, code:"kein-teilen", error:"Hier gibt es nichts zu teilen. " + warum + " Zum Teilen muss das Zielpräfix größer sein als das Ausgangspräfix." };
    }
    var geliehen = nachPrefix - vonPrefix, anzahl = Math.pow(2, geliehen);
    if (anzahl > SUB_MAX) return { ok:false, code:"zu-viele", anzahl:anzahl, error:"Aus /" + vonPrefix + " nach /" + nachPrefix + " entstünden 2^" + geliehen + " = " + groupNumber(anzahl) + " Teilnetze. Das Labor listet höchstens " + SUB_MAX + " Teilnetze auf und erzeugt bei mehr keine Liste. Wähle ein Zielpräfix bis /" + Math.min(32, vonPrefix + 4) + "." };
    var blockBig = 1n << BigInt(32 - nachPrefix), blockZahl = Number(blockBig);
    var teilnetze = [], summeNutz = 0, summeGesamt = 0;
    for (var i = 0; i < anzahl; i++) {
      var netzWert = start.network + BigInt(i) * blockBig, netzText = formatIP(netzWert);
      var res = laborErgebnis(netzText, nachPrefix), c = res.calc, nutz = nutzZahl(c);
      var bcRow = res.rows.filter(function (row) { return row.id === "broadcast"; })[0];
      summeNutz += nutz; summeGesamt += blockZahl;
      var kl = klassifiziere(netzWert, c.blockEnd), lehr = vonPrefix === 0 || kl !== null;
      var eintrag = { nummer:i + 1, netz:netzText, praefix:nachPrefix, cidr:netzText + "/" + nachPrefix, maske:c.maskText, broadcast:res.werte.broadcast, broadcastLabel:bcRow.label, ende:c.blockEndText,
        erste:res.werte.first, letzte:res.werte.last, bereich:res.range, gesamt:res.werte.total, gesamtZahl:blockZahl, nutzbar:res.werte.usable, nutzZahl:nutz,
        geliehenBits:i.toString(2).padStart(geliehen, "0"), lage:"Start = " + start.networkText + " + " + i + " × " + groupNumber(blockZahl) + " = " + netzText,
        weg:res.wegText, formel:res.formula, nutzLabel:"Nutzbare Adressen", klasse:kl ? kl.art : null, lehr:lehr, lehrText:"" };
      lehrAnpassung(eintrag, kl, c.blockEnd === MAX);
      teilnetze.push(eintrag);
    }
    var gesamtVorher = Number(start.count), nutzVorher = nutzZahl(start), unterschied = nutzVorher - summeNutz;
    var G = groupNumber(gesamtVorher), U = groupNumber(nutzVorher), S = groupNumber(summeNutz), B = groupNumber(blockZahl);
    /* Gerichtete Differenz mit Worten: nie ein Minuszeichen. unterschied bleibt als rohe Rechengröße (vorher − nachher) erhalten. */
    var richtung = summeNutz > nutzVorher ? "hoeher" : summeNutz < nutzVorher ? "niedriger" : "gleich";
    var BT = groupNumber(Math.abs(unterschied));
    var unterschiedText = richtung === "gleich" ? "Nutzbar nachher ist gleich Nutzbar vorher" : "Nutzbar nachher ist um " + BT + (richtung === "hoeher" ? " höher" : " niedriger") + " als vorher";
    var anyLehr = teilnetze.some(function (t) { return t.lehr; }), anyKl = teilnetze.some(function (t) { return t.klasse; });
    var lehrText = anyLehr ? "Lehrrechnung: " + (vonPrefix === 0 ? "Das Ausgangsnetz /0 ist der gesamte IPv4-Raum. " : "")
      + (anyKl ? "Mindestens ein Teilnetz berührt den Bereich 224.0.0.0 bis 255.255.255.255 (Multicast 224.0.0.0/4, Reserviert 240.0.0.0/4). Diese Adressen sind keine zuweisbaren Unicast-Hostadressen. " : "")
      + "Auch die Summe " + S + " und der Unterschied sind deshalb rechnerische Werte und keine Anzahl zuweisbarer Hostadressen." : "";
    var text;
    if (vonPrefix >= 1 && nachPrefix <= 30 && richtung === "niedriger") {
      text = "Vorher: ein Netz mit " + G + " Adressen, davon " + U + " nutzbar (Netzadresse und Broadcastadresse abgezogen). "
        + "Nachher: " + anzahl + " Teilnetze mit je " + B + " Adressen, zusammen wieder " + groupNumber(summeGesamt) + " Adressen. "
        + "Nutzbar sind je Teilnetz " + B + " − 2, zusammen " + S + ". Die Nutzzahl sinkt also von " + U + " auf " + S + ", um " + BT + ". "
        + "Die " + BT + " Adressen sind nicht verloren: Jedes gewöhnliche Teilnetz behält eine eigene Netzadresse und eine eigene Broadcastadresse, die nicht an Geräte vergeben werden. "
        + "Statt 2 reservierter Adressen sind es jetzt 2 × " + anzahl + " = " + groupNumber(2 * anzahl) + ".";
    } else {
      text = "Die Gesamtzahl bleibt " + G + " Adressen. Nutzbar waren im Ausgangsnetz " + U + ", in der Summe der Teilnetze sind es " + S + " (so, wie jedes Teilnetz sie ausweist). ";
      text += unterschiedText + ". ";
      if (nachPrefix >= 31) text += "/31 (RFC 3021) und /32 (einzelne Adresse) ziehen keine Netz- und Broadcastadresse ab. Deshalb muss die Nutzzahl hier nicht sinken; sie kann gleich bleiben oder steigen. ";
      if (vonPrefix === 0) text += "/0 ist der gesamte IPv4-Raum und kein gewöhnliches LAN. Die Ausgangszahl " + U + " ist nur eine Lehrrechnung. ";
      text += "Sonderfälle werden vom Rechenkern ausgewiesen und nicht mit einem pauschalen Abzug von zwei Adressen überschrieben.";
    }
    if (lehrText) text += " " + lehrText;
    var blockText = "2^" + (32 - nachPrefix) + " = " + B;
    var schritte = [
      start.networkSteps,
      "Präfix von /" + vonPrefix + " auf /" + nachPrefix + ": " + geliehen + " Hostbit" + (geliehen === 1 ? " wird" : "s werden") + " zu Netzbits geliehen. Netzbits " + vonPrefix + " → " + nachPrefix + ", Hostbits " + (32 - vonPrefix) + " → " + (32 - nachPrefix) + ".",
      "Anzahl der Teilnetze = 2 hoch geliehene Bits = 2^" + geliehen + " = " + anzahl + ".",
      "Blockgröße = 2 hoch neue Hostbits = " + blockText + " Adressen je Teilnetz. Neue Netzmaske: " + teilnetze[0].maske + ".",
      "Jedes Teilnetz beginnt eine Blockgröße nach dem vorigen. Die geliehenen Bits zählen die Teilnetze durch (" + teilnetze.map(function (t) { return t.geliehenBits; }).join(", ") + ")."
    ];
    return { ok:true, von:vonPrefix, nach:nachPrefix, geliehen:geliehen, anzahl:anzahl, blockgroesse:blockZahl, maskeVorher:start.maskText, maskeNachher:teilnetze[0].maske,
      hostbitsVorher:32 - vonPrefix, hostbitsNachher:32 - nachPrefix, ausgang:{ netz:start.networkText, cidr:start.networkText + "/" + vonPrefix, binaer:start.networkBinary, broadcast:laborErgebnis(start.networkText, vonPrefix).werte.broadcast, gesamt:groupNumber(gesamtVorher), nutzbar:laborErgebnis(start.networkText, vonPrefix).werte.usable },
      teilnetze:teilnetze, schritte:schritte,
      vergleich:{ gesamtVorher:gesamtVorher, gesamtNachher:summeGesamt, nutzVorher:nutzVorher, nutzNachher:summeNutz, unterschied:unterschied, richtung:richtung, betrag:Math.abs(unterschied), unterschiedText:unterschiedText, lehr:anyLehr, lehrText:lehrText, text:text } };
  }
  function zuordnung(address, vonPrefix, nachPrefix, probe) {
    var t = teile(address, vonPrefix, nachPrefix);
    if (!t.ok) return t;
    var p = parseIPv4Detailed(probe, "Prüfadresse");
    if (!p.ok) return { ok:false, code:p.code, error:p.error };
    var probeText = formatIP(p.value), netz = und(probeText, nachPrefix).zeilen[2].text;
    for (var i = 0; i < t.teilnetze.length; i++) {
      var tn = t.teilnetze[i], von = parseIPv4(tn.netz), bis = parseIPv4(tn.ende);
      if (p.value < von || p.value > bis) continue;
      var pk = klassifiziere(p.value, p.value);
      var rolle = p.value === MAX ? "Limited Broadcast 255.255.255.255 (Lehrrechnung, Reserviert: keine zuweisbare Hostadresse)"
        : pk ? (p.value === von ? "Erste Adresse dieses Teilnetzes" : p.value === bis ? "Letzte Adresse dieses Teilnetzes" : "Adresse in diesem Teilnetz") + " (Lehrrechnung, " + pk.kurz + ": keine zuweisbare Unicast-Hostadresse und keine gewöhnliche Broadcastadresse)"
        : tn.praefix >= 31 ? "Adresse dieses Teilnetzes (Sonderfall /" + tn.praefix + ")"
        : p.value === von ? "Netzadresse dieses Teilnetzes (wird nicht an Geräte vergeben)"
        : p.value === bis ? "Broadcastadresse dieses Teilnetzes (wird nicht an Geräte vergeben)" : "nutzbare Hostadresse in diesem Teilnetz";
      if (!pk && p.value !== MAX && tn.lehr) rolle += " (Lehrrechnung, siehe Hinweis an der Karte)";
      return { ok:true, drin:true, index:i, nummer:tn.nummer, teilnetz:tn, probe:probeText, netz:netz, rolle:rolle,
        text:"Prüfadresse " + probeText + " liegt in Teilnetz " + tn.nummer + " (" + tn.cidr + "). Mit der Netzmaske " + tn.maske + " ergibt " + probeText + " UND Maske die Netzadresse " + netz + ". Rolle: " + rolle + "." };
    }
    return { ok:true, drin:false, index:-1, nummer:0, teilnetz:null, probe:probeText, netz:netz,
      text:"Prüfadresse " + probeText + " liegt außerhalb des Ausgangsnetzes " + t.ausgang.cidr + ". Mit /" + nachPrefix + " gehört sie zum Netz " + netz + "/" + nachPrefix + ", und das ist keines der " + t.anzahl + " Teilnetze." };
  }
  /* Zielpräfix nur oberhalb des Ausgangs und höchstens vier geliehene Bits. /32 hat kein Ziel. */
  function zielGrenze(von) {
    if (typeof von !== "number" || !Number.isInteger(von) || von < 0 || von > 32) {
      return { ok:false, teilbar:false, min:null, max:null, hinweis:"Das Ausgangspräfix muss eine ganze Zahl von 0 bis 32 sein." };
    }
    if (von >= 32) {
      return { ok:true, teilbar:false, min:null, max:null, hinweis:"Ein /32 ist eine einzelne Adresse. Eine weitere Teilung ist nicht möglich. Es gibt kein Zielpräfix." };
    }
    return { ok:true, teilbar:true, min:von + 1, max:Math.min(32, von + 4), hinweis:"" };
  }
  function klemmeZiel(von, nach) {
    var g = zielGrenze(von);
    if (!g.ok || !g.teilbar) return null;
    var n = Number(nach);
    if (!Number.isInteger(n)) return g.min;
    return Math.max(g.min, Math.min(g.max, n));
  }
  var subnet = { example:{ address:"192.168.1.0", von:24, nach:25, probe:"192.168.1.20" }, max:SUB_MAX, teile:teile, zuordnung:zuordnung, zielGrenze:zielGrenze, klemmeZiel:klemmeZiel };
  var api={parseIPv4:parseIPv4,parseIPv4Detailed:parseIPv4Detailed,parseMask:parseMask,calculate:calculate,tableRows:tableRows,formatIP:formatIP,groupNumber:groupNumber,explorer:explorer,labor:labor,teile:teile,zuordnung:zuordnung,zielGrenze:zielGrenze,klemmeZiel:klemmeZiel,subnet:subnet};
  root.IPV4_RECHNER=api; if(typeof module!=="undefined"&&module.exports) module.exports=api;
  if(!root.document)return;
  var d=root.document, byId=function(id){return d.getElementById(id);};
  function clear(){var out=byId("ip-result"),err=byId("ip-error"); if(out){out.hidden=true;out.textContent="";} if(err){err.hidden=true;err.textContent="";} byId("ip-address").removeAttribute("aria-invalid");byId("ip-prefix-mask").removeAttribute("aria-invalid");}
  function text(tag,content,cls){var e=d.createElement(tag);if(cls)e.className=cls;e.textContent=content;return e;}
  function render(r){var out=byId("ip-result");out.textContent="";out.appendChild(text("h2","Ergebnis",""));var dl=d.createElement("dl");dl.className="ip-results";var hostLabel=r.assignable?(r.prefix===0?"Adressen der Lehrrechnung":"Nutzbare Hostadressen"):"Adressbedeutung";var firstLabel=r.assignable?(r.prefix===0?"Erste Adresse der Lehrrechnung":"Erste nutzbare Hostadresse"):"Adresse";var lastLabel=r.assignable?(r.prefix===0?"Letzte Adresse der Lehrrechnung":"Letzte nutzbare Hostadresse"):"Adresse";var pairs=[["Präfix","/"+r.prefix],["Netzmaske",r.maskText],["Netzbits",String(r.networkBits)],["Hostbits",String(r.hostBits)],["Netzadresse",r.networkText],["Gesamtadresszahl",groupNumber(r.count)],[hostLabel,r.usableCount],[firstLabel,r.firstUsableText]]; if(r.assignable) pairs.push([lastLabel,r.lastUsableText]); if(r.broadcastPresent) pairs.push([r.blockEndText==="255.255.255.255"?"Blockende":"Broadcastadresse", r.blockEndText==="255.255.255.255"?"255.255.255.255 (Limited Broadcast, keine zuweisbare Hostadresse)":r.broadcastText]); pairs.push(["Bedeutung",r.usable]); pairs.forEach(function(pair){dl.appendChild(text("dt",pair[0]));dl.appendChild(text("dd",pair[1]));});out.appendChild(dl);
    out.appendChild(text("h2","Rechenweg mit deinen Werten"));out.appendChild(text("p","Eingegeben: "+r.input+"/"+r.prefix+". Netzbits: "+r.prefix+"; Hostbits: "+r.hostBits+"."));out.appendChild(text("p","IPv4-Adresse binär: "+r.inputBinary,"ip-mono"));
    var figure=d.createElement("figure");figure.className="ip-binary-figure";
    var cap=text("figcaption","Eingegebene IPv4-Adresse (nicht die Maske): N = Netzanteil, G = Geräteanteil.");figure.appendChild(cap);var binary=d.createElement("p");binary.className="ip-binary";binary.innerHTML=r.coloredBinary;figure.appendChild(binary);figure.appendChild(text("p","Maske binär (1 = Netzbit, 0 = Gerätebit): "+r.maskBinary,"ip-mono"));out.appendChild(figure);
    out.appendChild(text("ol", "", "ip-steps"));var ol=out.querySelector(".ip-steps");[r.maskSteps,r.networkSteps,r.endSteps,r.countSteps,r.rangeNote].forEach(function(s){ol.appendChild(text("li",s));});
    out.appendChild(text("p", r.blockEndText==="255.255.255.255" ? "Warum das hier anders ist: 255.255.255.255 ist die Limited-Broadcast-Adresse. Sie ist keine gerichtete Subnetz-Broadcastadresse, keine zuweisbare Hostadresse, keine Hostroute und kein gewöhnlicher Endpunkt." : (r.broadcastPresent ? "Warum das funktioniert: Bei der UND-Verknüpfung bleiben nur die Netzbits der Eingabe erhalten. Für die Broadcastadresse werden alle Hostbits auf 1 gesetzt; damit ist es die letzte Adresse des Bereichs." : "Warum das hier anders ist: Die UND-Verknüpfung bestimmt die Netzadresse. Dieses Präfix hat keine gerichtete Subnetz-Broadcastadresse.")));out.hidden=false;
  }
  function submit(e){e.preventDefault();clear();var r=calculate(byId("ip-address").value,byId("ip-prefix-mask").value);if(!r.ok){var err=byId("ip-error");err.textContent=r.error;err.hidden=false;if(parseIPv4(byId("ip-address").value)===null)byId("ip-address").setAttribute("aria-invalid","true");else byId("ip-prefix-mask").setAttribute("aria-invalid","true");return;}render(r);}
  function mkEl(tag, cls, content) { var e = d.createElement(tag); if (cls) e.className = cls; if (content != null) e.textContent = content; return e; }
  /* Nur Darstellung: HTML escapen, dann "2^n" als 2 mit Hochzahl zeigen. Die Datenstrings bleiben unverändert. */
  function escapeHtml(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function hochzahlHtml(s) {
    return escapeHtml(s).replace(/\b2\^(\d+)/g, '2<sup class="lab-hoch" aria-hidden="true">$1</sup><span class="lab-sr"> hoch $1</span>');
  }
  /* Präfix-Schild: macht die Wertblase eines range-Inputs ziehbar (Maus, Stift, Touch). Tastatur bedient weiter der Regler selbst.
     Das Schild schreibt nur in den range-Input und löst dessen "input" aus; Zustand, Tabelle und Rechnung bleiben beim Aufrufer.
     Ein zweiter Finger übernimmt einen aktiven Zug nicht. Grenzen kommen aus min/max des Reglers, damit /0 und /32 genauso
     erreichbar sind wie der eingeschränkte Bereich im Subnetting. */
  function schildZiehbar(regler, schild, aktuell) {
    if (!schild || !root.PointerEvent) return;
    var zieht = null;
    var wertAusX = function (clientX, versatz) {
      var min = Number(regler.min || 0), max = Number(regler.max || 32);
      var r = regler.getBoundingClientRect(), daumen = 1.25 * (parseFloat(root.getComputedStyle(d.documentElement).fontSize) || 16);
      var f = (clientX - versatz - r.left - daumen / 2) / Math.max(1, r.width - daumen);
      return Math.max(min, Math.min(max, min + Math.round(f * (max - min))));
    };
    var ziehe = function (e) {
      if (regler.disabled) return;
      var p = wertAusX(e.clientX, zieht.versatz);
      if (p === aktuell()) return;
      regler.value = String(p);
      regler.dispatchEvent(new Event("input", { bubbles:true }));
    };
    schild.addEventListener("pointerdown", function (e) {
      if (zieht || regler.disabled) return;
      if (e.button !== undefined && e.button > 0) return;
      e.preventDefault();
      var b = schild.getBoundingClientRect();
      zieht = { id:e.pointerId, versatz:e.clientX - (b.left + b.width / 2) };
      try { schild.setPointerCapture(e.pointerId); } catch (x) { /* Capture optional */ }
      schild.classList.add("lab-zieht");
      ziehe(e);
    });
    schild.addEventListener("pointermove", function (e) { if (zieht && e.pointerId === zieht.id) ziehe(e); });
    var ende = function (e) {
      if (!zieht || e.pointerId !== zieht.id) return;
      try { schild.releasePointerCapture(e.pointerId); } catch (x) { /* schon frei */ }
      zieht = null; schild.classList.remove("lab-zieht");
    };
    schild.addEventListener("pointerup", ende);
    schild.addEventListener("pointercancel", ende);
    schild.addEventListener("lostpointercapture", ende);
  }
  /* Netzmasken-Labor (DOM). Zustand = { address, prefix }; jede gültige Änderung rechnet sofort neu. */
  function initLab() {
    if (!byId("lab-form")) return null;
    var adresse = byId("lab-adresse"), regler = byId("lab-regler"), minus = byId("lab-minus"), plus = byId("lab-plus");
    var fehler = byId("lab-fehler"), stand = byId("lab-stand"), summary = byId("lab-summary"), grenzText = byId("lab-grenze");
    var bitsBox = byId("lab-bits"), undWeg = byId("lab-und-weg"), ergebnis = byId("lab-ergebnis"), weg = byId("lab-weg");
    var reglerWert = byId("lab-regler-wert"), praefixGross = byId("lab-praefix-gross"), maskeNah = byId("lab-maske-nah"), netzbitsNah = byId("lab-netzbits-nah"), hostbitsNah = byId("lab-hostbits-nah"), gesamtNah = byId("lab-gesamt-nah"), nutzbarNah = byId("lab-nutzbar-nah");
    var reglerSpur = regler.parentNode;
    var state = { address:labor.example.address, prefix:labor.example.prefix };
    var listeners = [];
    function showError(input, message) { fehler.textContent = message; fehler.hidden = false; input.setAttribute("aria-invalid", "true"); }
    function clearError() { fehler.textContent = ""; fehler.hidden = true; adresse.removeAttribute("aria-invalid"); }
    byId("lab-form").addEventListener("submit", function (e) { e.preventDefault(); });
    function render() {
      var res = laborErgebnis(state.address, state.prefix), u = und(state.address, state.prefix), g = boundary(state.prefix);
      var p = state.prefix;
      stand.textContent = "Zuletzt gültig: " + state.address + "/" + p;
      summary.textContent = state.address + "/" + p + " · Netzadresse " + res.networkText + " · nutzbare Adressen: " + res.usableText;
      grenzText.textContent = g.text + " Links der Trennlinie stehen " + g.networkBits + " Netzbits (N), rechts " + g.hostBits + " Hostbits (G).";
      regler.value = String(p); regler.setAttribute("aria-valuetext", "Präfix /" + p);
      /* Nahanzeige am Regler: nur Anzeige, alle Werte stammen aus laborErgebnis(). */
      reglerSpur.style.setProperty("--f", String(p / 32));
      if (reglerWert) reglerWert.textContent = "/" + p;
      if (praefixGross) praefixGross.textContent = "/" + p;
      if (maskeNah) maskeNah.textContent = res.werte.mask;
      if (netzbitsNah) netzbitsNah.textContent = res.werte.netbits;
      if (hostbitsNah) hostbitsNah.textContent = res.werte.hostbits;
      if (gesamtNah) gesamtNah.textContent = res.werte.total;
      if (nutzbarNah) nutzbarNah.textContent = res.werte.usable;
      minus.textContent = "Minus";
      plus.textContent = "Plus";
      minus.setAttribute("aria-label", p > 0 ? "Präfix um 1 verringern" : "Minus, Präfix /0 ist das Minimum");
      plus.setAttribute("aria-label", p < 32 ? "Präfix um 1 erhöhen" : "Plus, Präfix /32 ist das Maximum");
      minus.setAttribute("aria-disabled", p === 0 ? "true" : "false");
      plus.setAttribute("aria-disabled", p === 32 ? "true" : "false");
      bitsBox.textContent = "";
      var band = mkEl("div", "lab-oktette lab-band");
      u.zeilen[0].octets.forEach(function (o) {
        band.appendChild(mkEl("span", "lab-bandzelle", o.netBits === 8 ? "N · Netzanteil, 8 Bit" : o.netBits === 0 ? "G · Geräteanteil, 8 Bit" : "N " + o.netBits + " Bit | G " + (8 - o.netBits) + " Bit"));
      });
      bitsBox.appendChild(band);
      u.zeilen.forEach(function (z, zi) {
        var wrap = mkEl("div", "lab-zeile");
        wrap.appendChild(mkEl("p", "lab-zeilenname", (zi === 1 ? "UND " : zi === 2 ? "= " : "") + z.label + " " + z.text));
        var grp = mkEl("div", "lab-oktette"); grp.setAttribute("role", "group"); grp.setAttribute("aria-label", z.label + " dezimal und binär");
        z.octets.forEach(function (o, i) {
          var cell = mkEl("div", "lab-oktett");
          cell.appendChild(mkEl("span", "lab-dez", String(o.dec)));
          var bin = mkEl("span", "lab-bin"); bin.setAttribute("role", "img"); bin.setAttribute("aria-label", o.bin + ", " + o.netBits + " Netzbits");
          for (var k = 0; k < 8; k++) {
            var bit = mkEl("span", "lab-bit " + (k < o.netBits ? "lab-n" : "lab-g"), o.bin.charAt(k));
            var abs = i * 8 + k;
            if (abs === p) bit.classList.add("lab-trenn");
            if (p === 32 && abs === 31) bit.classList.add("lab-trenn-rechts");
            bin.appendChild(bit);
          }
          cell.appendChild(bin); grp.appendChild(cell);
        });
        wrap.appendChild(grp); bitsBox.appendChild(wrap);
      });
      undWeg.innerHTML = hochzahlHtml("Rechenweg je Oktett: " + u.weg.join(" · "));
      ergebnis.textContent = "";
      res.rows.forEach(function (row) {
        var dt = mkEl("dt", row.id === "usable" ? "lab-wichtig" : "", row.label), dd = mkEl("dd", row.id === "usable" ? "lab-wichtig" : "", row.value);
        ergebnis.appendChild(dt); ergebnis.appendChild(dd);
      });
      ergebnis.appendChild(mkEl("dt", "", "Bereich")); ergebnis.appendChild(mkEl("dd", "", res.range));
      weg.innerHTML = hochzahlHtml(res.wegText);
      listeners.forEach(function (fn) { fn(state); });
    }
    function refreshErrors() {
      var a = parseIPv4Detailed(adresse.value, "IPv4-Adresse");
      if (a.ok) { adresse.removeAttribute("aria-invalid"); fehler.textContent = ""; fehler.hidden = true; return; }
      adresse.setAttribute("aria-invalid", "true");
      fehler.textContent = a.error + " Gerechnet wird mit dem zuletzt gültigen Stand " + state.address + "/" + state.prefix + ", nicht mit dem ungültigen Text im Feld.";
      fehler.hidden = false;
    }
    function setPrefix(p) { state = { address:state.address, prefix:p }; refreshErrors(); render(); }
    function set(address, p) { state = { address:address, prefix:p }; adresse.value = address; refreshErrors(); render(); }
    adresse.addEventListener("input", function () {
      var r = parseIPv4Detailed(adresse.value, "IPv4-Adresse");
      if (r.ok) state = { address:adresse.value.trim(), prefix:state.prefix };
      refreshErrors(); render();
    });
    minus.addEventListener("click", function () { if (state.prefix > 0) setPrefix(stepPrefix(state.prefix, -1)); });
    plus.addEventListener("click", function () { if (state.prefix < 32) setPrefix(stepPrefix(state.prefix, 1)); });
    regler.addEventListener("input", function () { setPrefix(Number(regler.value)); });
    /* Wertblase ziehbar: nur Eingabeweg. Sie schreibt in den range-Input und löst dessen "input" aus; die Zustandsquelle bleibt setPrefix. */
    schildZiehbar(regler, reglerWert, function () { return state.prefix; });
    regler.addEventListener("keydown", function (e) {
      var delta = e.key === "PageUp" ? 8 : e.key === "PageDown" ? -8 : 0;
      if (!delta) return;
      e.preventDefault();
      setPrefix(stepPrefix(state.prefix, delta));
    });
    byId("lab-beispiel").addEventListener("click", function () { set(labor.example.address, labor.example.prefix); });
    set(state.address, state.prefix);
    return { set:set, setPrefix:setPrefix, get:function () { return { address:state.address, prefix:state.prefix }; }, onChange:function (fn) { listeners.push(fn); fn(state); } };
  }
  /* Präfix-Tabelle: vollständig /0 bis /32, Zeile wählbar, aktuelles Präfix des Labors hervorgehoben. */
  function renderTable(lab, showLab) {
    var body = byId("ip-table-body");
    if (!body) return;
    var zeilen = [];
    for (var p = 0; p <= 32; p++) (function (p) {
      var row = prefixRow(p), tr = d.createElement("tr");
      var head = d.createElement("th"); head.scope = "row";
      var btn = mkEl("button", "ip-pfx", "/" + row.prefix); btn.type = "button";
      btn.setAttribute("aria-label", "Präfix /" + row.prefix + " ins Netzmasken-Labor übernehmen");
      head.appendChild(btn); head.appendChild(mkEl("span", "ip-pfx-marke", ""));
      tr.appendChild(head);
      [row.maskText, String(row.networkBits), String(row.hostBits), row.total, row.usable].forEach(function (v) { tr.appendChild(text("td", v)); });
      tr.addEventListener("click", function () { if (lab) lab.setPrefix(p); });
      body.appendChild(tr);
      zeilen.push({ tr:tr, btn:btn, marke:head.lastChild, prefix:p });
    })(p);
    var stand = byId("ip-tabelle-stand");
    var zumLabor = byId("ip-zum-labor");
    if (zumLabor) zumLabor.addEventListener("click", function () { if (showLab) showLab(); });
    function mark(s) {
      zeilen.forEach(function (z) {
        var on = z.prefix === s.prefix;
        z.tr.classList.toggle("ip-zeile-aktiv", on);
        if (on) z.tr.setAttribute("aria-current", "true"); else z.tr.removeAttribute("aria-current");
        z.btn.setAttribute("aria-pressed", on ? "true" : "false");
        z.marke.textContent = on ? " ✓ aktuell im Labor" : "";
      });
      if (stand) stand.textContent = "Aktuelles Präfix im Netzmasken-Labor: /" + s.prefix + " (Adresse " + s.address + "). Wähle eine Zeile, um das Präfix zu übernehmen.";
    }
    if (lab) lab.onChange(mark);
  }
  /* Reiter im Werkzeug: Adresse, Netzmaske, Subnetting, Präfix-Tabelle. */
  function initTabs(onShow) {
    var tabs = Array.prototype.slice.call(d.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return null;
    function show(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1;
        var panel = byId(t.getAttribute("aria-controls")); if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
      try { root.history.replaceState(null, "", "#" + tab.getAttribute("data-tab")); } catch (e) { /* file:// ohne Verlauf */ }
      if (onShow) onShow(tab.getAttribute("data-tab"));
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { show(t, false); });
      t.addEventListener("keydown", function (e) {
        var to = e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i + tabs.length - 1) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
        if (to >= 0) { e.preventDefault(); show(tabs[to], true); }
      });
    });
    var wanted = String((root.location && root.location.hash) || "").replace("#", "");
    var start = tabs.filter(function (t) { return t.getAttribute("data-tab") === wanted; })[0] || tabs[0];
    show(start, false);
    return { open:function (name) { var t = tabs.filter(function (x) { return x.getAttribute("data-tab") === name; })[0]; if (t) show(t, true); } };
  }
  function initExplorer() {
    var cardBox = byId("ipx-oktette"), bitBox = byId("ipx-bits");
    if (!cardBox || !bitBox) return;
    var state = { octets:[0, 0, 0, 0], selected:1 };
    var adresse = byId("ipx-adresse"), wert = byId("ipx-oktett-wert"), fehler = byId("ipx-fehler"), stand = byId("ipx-stand"), titel = byId("ipx-bit-titel"), weg = byId("ipx-weg");
    var cards = [], switches = [];
    byId("ipx-form").addEventListener("submit", function (e) { e.preventDefault(); });
    function mk(tag, cls, content) { var e = d.createElement(tag); if (cls) e.className = cls; if (content != null) e.textContent = content; return e; }
    function showError(input, message) {
      fehler.textContent = message; fehler.hidden = false;
      input.setAttribute("aria-invalid", "true");
    }
    function clearError() {
      fehler.textContent = ""; fehler.hidden = true;
      adresse.removeAttribute("aria-invalid"); wert.removeAttribute("aria-invalid");
    }
    for (var i = 0; i < 4; i++) (function (n) {
      var b = mk("button", "ipx-karte"); b.type = "button";
      b.appendChild(mk("span", "ipx-pos")); b.appendChild(mk("span", "ipx-dez")); b.appendChild(mk("span", "ipx-bin"));
      b.appendChild(mk("span", "ipx-karte-weg")); b.appendChild(mk("span", "ipx-wahl"));
      b.addEventListener("click", function () { select(n); });
      b.addEventListener("keydown", function (e) {
        var to = e.key === "ArrowRight" ? n + 1 : e.key === "ArrowLeft" ? n - 1 : 0;
        if (to >= 1 && to <= 4) { e.preventDefault(); select(to); cards[to - 1].focus(); }
      });
      cards.push(b); cardBox.appendChild(b);
    })(i + 1);
    WEIGHTS.forEach(function (w, idx) {
      var b = mk("button", "bl-bit bl-aus"); b.type = "button";
      b.appendChild(mk("span", "bl-wert", String(w))); b.appendChild(mk("span", "bl-ziffer")); b.appendChild(mk("span", "bl-status"));
      b.addEventListener("click", function () { state = { octets:expApplyBit(state.octets, state.selected, idx), selected:state.selected }; clearError(); render(true); });
      switches.push(b); bitBox.appendChild(b);
    });
    function select(n) { state = { octets:state.octets, selected:n }; clearError(); render(true); }
    function render(syncFields) {
      var addr = expAddressFrom(state.octets);
      var v = state.octets[state.selected - 1];
      cards.forEach(function (c, k) {
        var val = state.octets[k], on = state.selected === k + 1;
        c.children[0].textContent = (k + 1) + ". Oktett";
        c.children[1].textContent = String(val);
        c.children[2].textContent = expBinaryGrouped(val);
        c.children[3].textContent = expPath(val);
        c.children[4].textContent = on ? "✓ Ausgewählt" : "Nicht ausgewählt";
        c.setAttribute("aria-pressed", on ? "true" : "false");
        c.classList.toggle("ipx-gewaehlt", on);
        c.setAttribute("aria-label", (k + 1) + ". Oktett, Wert " + val + ", binär " + expBinaryGrouped(val) + ", " + (on ? "ausgewählt" : "nicht ausgewählt"));
      });
      var bits = expBits(v);
      switches.forEach(function (s, k) {
        var an = bits[k] === 1;
        s.classList.toggle("bl-an", an); s.classList.toggle("bl-aus", !an);
        s.setAttribute("aria-pressed", an ? "true" : "false");
        s.setAttribute("aria-label", "Stellenwert " + WEIGHTS[k] + ", " + (an ? "aktiv" : "aus"));
        s.children[1].textContent = String(bits[k]);
        s.children[2].textContent = an ? "✓ Aktiv (+" + WEIGHTS[k] + ")" : "Aus";
      });
      titel.textContent = "Bit-Labor für das " + state.selected + ". Oktett";
      weg.textContent = "Rechenweg: " + expPath(v);
      stand.textContent = "Zuletzt gültig: " + addr;
      if (syncFields) { adresse.value = addr; wert.value = String(v); }
    }
    adresse.addEventListener("input", function () {
      var r = expSetAddress(state, adresse.value);
      clearError();
      if (!r.ok) { showError(adresse, r.error + " Angezeigt bleibt die zuletzt gültige Adresse."); return; }
      state = r.state; wert.value = String(state.octets[state.selected - 1]); render(false);
    });
    wert.addEventListener("input", function () {
      var r = expSetOctet(state, wert.value);
      clearError();
      if (!r.ok) { showError(wert, r.error + " Angezeigt bleibt der zuletzt gültige Wert."); return; }
      state = r.state; render(false); adresse.value = expAddressFrom(state.octets);
    });
    byId("ipx-beispiel").addEventListener("click", function () { state = { octets:expParseAddress(explorer.example).octets, selected:4 }; clearError(); render(true); });
    byId("ipx-null").addEventListener("click", function () { state = { octets:[0, 0, 0, 0], selected:1 }; clearError(); render(true); });
    render(true);
  }
  /* Teilnetz-Labor (DOM). Zustand = { address, von, nach, probe }; jedes Feld behält seinen zuletzt gültigen Wert, ungültiger Text im Feld ändert ihn nicht. */
  function initSubnetting() {
    if (!byId("sub-form")) return;
    var adresseIn = byId("sub-adresse"), vonIn = byId("sub-von"), probeIn = byId("sub-probe"), regler = byId("sub-regler"), minus = byId("sub-minus"), plus = byId("sub-plus");
    var nachGross = byId("sub-nach-gross"), fehler = byId("sub-fehler"), stand = byId("sub-stand"), meldung = byId("sub-meldung"), summary = byId("sub-summary");
    var bitsBox = byId("sub-bits"), bitsInfo = byId("sub-bits-info"), karten = byId("sub-karten"), vergleich = byId("sub-vergleich"), schritteBox = byId("sub-schritte"), erklaerung = byId("sub-erklaerung"), probeText = byId("sub-probe-text"), ergebnisBox = byId("sub-ergebnis");
    var ex = subnet.example, state = { address:ex.address, von:ex.von, nach:ex.nach, probe:ex.probe };
    byId("sub-form").addEventListener("submit", function (e) { e.preventDefault(); });
    /* Präfix-Schild über dem Schieber, wie im Netzmasken-Labor. Das Gerüst entsteht hier, die Seite bleibt unverändert. */
    var spur = mkEl("div", "lab-regler-spur lab-regler-spur-sub");
    var host = regler.parentNode;
    if (host && host.insertBefore) host.insertBefore(spur, regler);
    var schild = mkEl("output", "lab-regler-wert", "/" + state.nach);
    schild.id = "sub-regler-wert"; schild.setAttribute("for", "sub-regler"); schild.setAttribute("aria-hidden", "true");
    spur.appendChild(schild); spur.appendChild(regler);
    var nutzZeile = mkEl("p", "lab-nutz-zeile");
    nutzZeile.id = "sub-nutz-zeile"; nutzZeile.setAttribute("aria-live", "polite");
    if (host && host.insertBefore) host.insertBefore(nutzZeile, spur.nextSibling);
    schildZiehbar(regler, schild, function () { return state.nach; });
    function grenzen(von) { var g = zielGrenze(von); return g.teilbar ? { min:g.min, max:g.max } : null; }
    function klemme(von, nach) { return klemmeZiel(von, nach); }
    function refreshErrors() {
      var msgs = [];
      [[adresseIn, parseIPv4Detailed(adresseIn.value, "Ausgangsadresse")], [vonIn, labor.parsePrefix(vonIn.value)], [probeIn, parseIPv4Detailed(probeIn.value, "Prüfadresse")]].forEach(function (pair) {
        if (pair[1].ok) pair[0].removeAttribute("aria-invalid"); else { pair[0].setAttribute("aria-invalid", "true"); msgs.push(pair[1].error); }
      });
      var zieltext = grenzen(state.von) ? (" nach /" + state.nach) : ", keine Teilung";
      if (msgs.length) { fehler.textContent = msgs.join(" ") + " Gerechnet wird mit dem zuletzt gültigen Stand " + state.address + "/" + state.von + zieltext + ", Prüfadresse " + state.probe + ", nicht mit dem ungültigen Text im Feld."; fehler.hidden = false; }
      else { fehler.textContent = ""; fehler.hidden = true; }
    }
    function leereErgebnis() {
      [bitsBox, bitsInfo, karten, vergleich, schritteBox, erklaerung, probeText, summary].forEach(function (e) { if (e) e.textContent = ""; });
      if (ergebnisBox) ergebnisBox.hidden = true;
      if (summary) summary.hidden = true;
      if (nutzZeile) nutzZeile.textContent = "";
    }
    function render() {
      var g = grenzen(state.von), nach = g ? klemme(state.von, state.nach) : null;
      if (g) state.nach = nach;
      regler.disabled = !g;
      /* Nicht teilbares Ausgangspräfix (zum Beispiel /32): Schild, Regler, Plus und Minus entfallen. Beim Wechsel zu einem teilbaren Präfix kehren sie zurück. */
      spur.hidden = !g; minus.hidden = !g; plus.hidden = !g;
      if (g) {
        regler.min = String(g.min); regler.max = String(g.max); regler.value = String(nach);
        regler.setAttribute("aria-valuetext", "Neues Präfix /" + nach);
        nachGross.textContent = "/" + nach;
        schild.textContent = "/" + nach;
        if (spur.style) spur.style.setProperty("--f", g.max > g.min ? String((nach - g.min) / (g.max - g.min)) : "0");
      } else {
        regler.setAttribute("aria-valuetext", "Keine Teilung möglich");
        nachGross.textContent = "\u2014";
        schild.textContent = "—";
        if (spur.style) spur.style.setProperty("--f", "0");
      }
      minus.setAttribute("aria-disabled", !g || nach <= g.min ? "true" : "false");
      plus.setAttribute("aria-disabled", !g || nach >= g.max ? "true" : "false");
      if (!g) {
        stand.textContent = "Ausgangspräfix /" + state.von + ": eine einzelne Adresse. Eine weitere Teilung ist nicht möglich.";
        leereErgebnis();
        meldung.hidden = false;
        meldung.textContent = zielGrenze(state.von).hinweis;
        return;
      }
      stand.textContent = "Zuletzt gültig: " + state.address + "/" + state.von + " nach /" + nach + ", Prüfadresse " + state.probe;
      var t = teile(state.address, state.von, nach), z = t.ok ? zuordnung(state.address, state.von, nach, state.probe) : null;
      [bitsBox, bitsInfo, karten, vergleich, schritteBox, erklaerung, probeText, summary].forEach(function (e) { e.textContent = ""; });
      ergebnisBox.hidden = !t.ok;
      meldung.hidden = t.ok; meldung.textContent = t.ok ? "" : t.error;
      nutzZeile.textContent = t.ok ? "Nutzbare Adressen je Teilnetz (rechnerisch): " + groupNumber(t.teilnetze[0].nutzZahl) + " bei " + t.anzahl + " Teilnetzen /" + nach + "." : "";
      if (!t.ok) return;
      if (summary) summary.hidden = false;
      summary.textContent = t.ausgang.cidr + " → " + t.anzahl + " Teilnetze /" + nach + " · " + (z.drin ? "Prüfadresse " + z.probe + " liegt in Teilnetz " + z.nummer : "Prüfadresse " + z.probe + " liegt außerhalb");
      probeText.textContent = z.text;
      /* Präfix, Netzmaske und Hostbits: 32 Bits, Rolle jedes Bits steht als Buchstabe unter der Ziffer (nicht nur als Farbe). */
      var oktette = t.ausgang.binaer.split("."), pos = 0;
      bitsBox.setAttribute("aria-label", "32 Bits der Netzadresse " + t.ausgang.netz + ": " + t.von + " Netzbits, " + t.geliehen + " geliehene Bits, " + t.hostbitsNachher + " Hostbits");
      oktette.forEach(function (okt) {
        var grp = mkEl("span", "sub-okt");
        okt.split("").forEach(function (b) {
          var rolle = pos < t.von ? "N" : pos < t.nach ? "L" : "G";
          var c = mkEl("span", "sub-bit sub-" + rolle.toLowerCase(), b); c.setAttribute("data-r", rolle); c.setAttribute("aria-hidden", "true");
          grp.appendChild(c); pos++;
        });
        bitsBox.appendChild(grp);
      });
      [["Präfix", "/" + t.von + " → /" + t.nach], ["Netzmaske", t.maskeVorher + " → " + t.maskeNachher], ["Netzbits", t.von + " → " + t.nach + " (geliehen: " + t.geliehen + ")"], ["Hostbits", t.hostbitsVorher + " → " + t.hostbitsNachher]].forEach(function (r) { bitsInfo.appendChild(mkEl("dt", "", r[0])); bitsInfo.appendChild(mkEl("dd", "", r[1])); });
      karten.setAttribute("data-anzahl", String(t.teilnetze.length));
      t.teilnetze.forEach(function (tn, i) {
        var treffer = z.drin && z.index === i;
        var li = mkEl("li", "sub-karte" + (treffer ? " sub-treffer" : ""));
        if (treffer) li.setAttribute("aria-current", "true");
        li.appendChild(mkEl("h4", "", "Teilnetz " + tn.nummer + ": " + tn.cidr));
        if (treffer) li.appendChild(mkEl("p", "sub-marke", "✓ Prüfadresse liegt hier"));
        if (tn.lehr) li.appendChild(mkEl("p", "klein", tn.lehrText));
        /* Kennzahl getrennt vom Erklärungstext: Zahl aus nutzZahl (Rechenkern), Text unverändert aus tn.nutzbar. */
        var kennzahl = mkEl("div", "sub-kennzahl");
        kennzahl.appendChild(mkEl("span", "sub-kennzahl-zahl", groupNumber(tn.nutzZahl)));
        kennzahl.appendChild(mkEl("span", "sub-kennzahl-label", tn.nutzLabel));
        if (tn.nutzbar !== groupNumber(tn.nutzZahl)) kennzahl.appendChild(mkEl("p", "sub-kennzahl-text", tn.nutzbar));
        li.appendChild(kennzahl);
        var dl = mkEl("dl", "ip-results sub-werte");
        [["Netzadresse", tn.netz, false], ["Netzmaske", tn.maske, false], [tn.broadcastLabel, tn.broadcast, false], ["Nutzbarer Bereich", tn.bereich, false], ["Gesamtadressen", tn.gesamt, false], ["Geliehene Bits", tn.geliehenBits, false]].forEach(function (r) {
          dl.appendChild(mkEl("dt", r[2] ? "lab-wichtig" : "", r[0])); dl.appendChild(mkEl("dd", r[2] ? "lab-wichtig" : "", r[1]));
        });
        li.appendChild(dl);
        var weg = mkEl("p", "sub-weg ip-mono"); weg.innerHTML = hochzahlHtml(tn.lage + ". " + tn.weg); li.appendChild(weg);
        karten.appendChild(li);
      });
      var v = t.vergleich;
      [["Gesamtadressen vorher", groupNumber(v.gesamtVorher)], ["Gesamtadressen nachher (Summe)", groupNumber(v.gesamtNachher)], ["Nutzbar vorher", groupNumber(v.nutzVorher)], ["Nutzbar nachher (Summe)" + (v.lehr ? " (Lehrrechnung)" : ""), groupNumber(v.nutzNachher)], ["Nutzbar nachher gegenüber vorher", v.unterschiedText]].forEach(function (r) {
        vergleich.appendChild(mkEl("dt", "", r[0])); vergleich.appendChild(mkEl("dd", "lab-wichtig", r[1]));
      });
      erklaerung.innerHTML = hochzahlHtml(v.text);
      t.schritte.forEach(function (s) { var li = d.createElement("li"); li.innerHTML = hochzahlHtml(s); schritteBox.appendChild(li); });
    }
    function lies() {
      var a = parseIPv4Detailed(adresseIn.value, "Ausgangsadresse"), p = labor.parsePrefix(vonIn.value), q = parseIPv4Detailed(probeIn.value, "Prüfadresse");
      if (a.ok) state.address = adresseIn.value.trim();
      if (p.ok) state.von = p.prefix;
      if (q.ok) state.probe = probeIn.value.trim();
      aktualisiere();
    }
    /* Erst rechnen (render klemmt das Zielpräfix), dann die Meldung aus genau diesem Stand erzeugen: Meldung, Stand und Ergebnis nennen denselben Präfixstand. */
    function aktualisiere() { render(); refreshErrors(); }
    [adresseIn, vonIn, probeIn].forEach(function (i) { i.addEventListener("input", lies); });
    regler.addEventListener("input", function () { state.nach = Number(regler.value); aktualisiere(); });
    minus.addEventListener("click", function () { var g = grenzen(state.von); if (g && state.nach > g.min) { state.nach -= 1; aktualisiere(); } });
    plus.addEventListener("click", function () { var g = grenzen(state.von); if (g && state.nach < g.max) { state.nach += 1; aktualisiere(); } });
    byId("sub-beispiel").addEventListener("click", function () {
      state = { address:ex.address, von:ex.von, nach:ex.nach, probe:ex.probe };
      adresseIn.value = ex.address; vonIn.value = "/" + ex.von; probeIn.value = ex.probe; aktualisiere();
    });
    adresseIn.value = state.address; vonIn.value = "/" + state.von; probeIn.value = state.probe;
    render();
  }
  function init() {
    initExplorer();
    var lab = initLab();
    initSubnetting();
    var tabs = initTabs(function (name) {
      if (name !== "praefix") return;
      var aktiv = d.querySelector("#ip-table-body .ip-zeile-aktiv");
      if (aktiv && aktiv.scrollIntoView) aktiv.scrollIntoView({ block:"nearest" });
    });
    renderTable(lab, function () { if (tabs) tabs.open("netzmaske"); });
    if (!byId("ip-form")) return;
    byId("ip-form").addEventListener("submit", submit);
    ["ip-address", "ip-prefix-mask"].forEach(function (id) { byId(id).addEventListener("input", clear); });
    byId("ip-example").addEventListener("click", function () {
      byId("ip-address").value = "192.168.1.70"; byId("ip-prefix-mask").value = "/26";
      submit({ preventDefault:function () {} });
    });
    /* Netz berechnen und Labor teilen sich den Rechenkern; ein gültiges Ergebnis stellt auch das Labor ein. */
    function syncLab() {
      if (!lab) return;
      var r = calculate(byId("ip-address").value, byId("ip-prefix-mask").value);
      if (r.ok) lab.set(byId("ip-address").value.trim(), r.prefix);
    }
    byId("ip-form").addEventListener("submit", syncLab);
    byId("ip-example").addEventListener("click", syncLab);
  }
  if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",init);else init();
})(typeof window!=="undefined"?window:globalThis);
