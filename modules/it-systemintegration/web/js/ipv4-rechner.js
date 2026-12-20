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
  var api={parseIPv4:parseIPv4,parseIPv4Detailed:parseIPv4Detailed,parseMask:parseMask,calculate:calculate,tableRows:tableRows,formatIP:formatIP,groupNumber:groupNumber,explorer:explorer};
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
  function renderTable(){var body=byId("ip-table-body");tableRows().forEach(function(r){var tr=d.createElement("tr");["/"+r.prefix,r.maskText,groupNumber(r.count),r.prefix===0?"keine übliche LAN-Zahl":r.usableCount.replace(/^\d+/,function(n){return groupNumber(n);})].forEach(function(v){tr.appendChild(text("td",v));});body.appendChild(tr);});}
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
  function init(){initExplorer();if(!byId("ip-form"))return;byId("ip-form").addEventListener("submit",submit);["ip-address","ip-prefix-mask"].forEach(function(id){byId(id).addEventListener("input",clear);});byId("ip-example").addEventListener("click",function(){byId("ip-address").value="192.168.1.70";byId("ip-prefix-mask").value="/26";submit({preventDefault:function(){}});});renderTable();}
  if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",init);else init();
})(typeof window!=="undefined"?window:globalThis);
