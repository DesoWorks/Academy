/* PC-Explorer (Desktop und Notebook). Läuft offline, ohne Bibliotheken. Daten und Darstellung sind getrennt,
   damit die Daten ohne Browser testbar sind. Maße stehen nur, wo eine Quelle sie nennt. */
(function (global) {
  "use strict";

  var roh = (typeof module !== "undefined" && module.exports) ? require("./pc-explorer-daten.js") : global.PC_EXPLORER_ROH;
  if (!roh) throw new Error("PC-Explorer-Daten fehlen.");
  var QUELLEN = roh.QUELLEN;
  var TEILE = roh.TEILE;
  var SOCKEL = roh.SOCKEL;
  var FORMEN = roh.FORMEN;
  var CAMM2_TEXT = roh.CAMM2_TEXT;
  var NOTEBOOK_TEILE = roh.NOTEBOOK_TEILE;
  var GRUPPEN = roh.GRUPPEN;
  var HDMI_FAKT = roh.HDMI_FAKT;
  var DP_FAKT = roh.DP_FAKT;
  var PCIE_FAKT = roh.PCIE_FAKT;
  var ATX_FAKT = roh.ATX_FAKT;
  var RUECK_TEILE = roh.RUECK_TEILE;
  var BEGRIFFE = roh.BEGRIFFE;
  var MAINBOARD_TEILE = roh.MAINBOARD_TEILE;
  var HIST_TEILE = roh.HIST_TEILE;
  var HINWEIS_SCHEMA = roh.HINWEIS_SCHEMA;
  var ANSICHTEN = roh.ANSICHTEN;
  var HINWEIS_MAINBOARD = roh.HINWEIS_MAINBOARD;
  var BILDHINWEIS = roh.BILDHINWEIS;
  var BILDHINWEIS_NOTEBOOK = roh.BILDHINWEIS_NOTEBOOK;
  var BILDTEXT = roh.BILDTEXT;
  var LABELS = roh.LABELS;
  var aktuelleAnsicht = "desktop";
  function svgForm(g, tag, attrs, cls) {
    attrs["class"] = "pe-form " + (cls || "");
    g.appendChild(svgEl(tag, attrs));
  }
  function svgRect(g, x, y, w, h, cls, rx) {
    svgForm(g, "rect", { x: x, y: y, width: w, height: h, rx: rx || 4 }, cls);
  }
  function svgKreis(g, cx, cy, r, cls) {
    svgForm(g, "circle", { cx: cx, cy: cy, r: r }, cls);
  }
  function svgText(g, x, y, text, cls) {
    g.appendChild(svgEl("text", { x: x, y: y, "text-anchor": "middle", "class": cls }, text));
  }
  /* Lüfter: Rahmenring, Nabe und Flügel. Nur Dekoration innerhalb des Bauteils. */
  function zeichneLuefter(g, cx, cy, r, fluegel) {
    svgKreis(g, cx, cy, r, "pe-fan");
    for (var i = 0; i < fluegel; i++) {
      var a = i * 2 * Math.PI / fluegel;
      g.appendChild(svgEl("line", {
        x1: cx + Math.cos(a) * 5, y1: cy + Math.sin(a) * 5,
        x2: cx + Math.cos(a) * (r - 4), y2: cy + Math.sin(a) * (r - 4), "class": "pe-blade"
      }));
    }
    svgKreis(g, cx, cy, 5, "pe-hub");
  }

  /* Etikettenschicht: Platte außerhalb des Gehäuses plus Verbindungslinie mit hellem Saum (auch auf dunklem Gehäuse lesbar). */
  function zeichneEtiketten(svg, teile, ansicht, waehle) {
    var tabelle = LABELS[ansicht];
    var schicht = svgEl("g", { "class": "pe-etiketten" });
    teile.forEach(function (t) {
      var p = tabelle[t.id];
      if (!p) return;
      var w = Math.max(70, Math.min(128, (t.kurz || "").length * 10.5 + 18));
      var sx = p[4] === "o" ? p[0] + w / 2 : (p[0] < 400 ? p[0] + w : p[0]);
      var sy = p[4] === "o" ? p[1] : p[1] + 14;
      var g = svgEl("g", { "class": "pe-etikett", "data-id": t.id, "aria-hidden": "true" });
      g.appendChild(svgEl("line", { x1: sx, y1: sy, x2: p[2], y2: p[3], "class": "pe-leader-saum" }));
      g.appendChild(svgEl("line", { x1: sx, y1: sy, x2: p[2], y2: p[3], "class": "pe-leader" }));
      g.appendChild(svgEl("circle", { cx: p[2], cy: p[3], r: 4, "class": "pe-punkt" }));
      g.appendChild(svgEl("rect", { x: p[0], y: p[1], width: w, height: 28, rx: 6, "class": "pe-label-platte" }));
      g.appendChild(svgEl("text", { x: p[0] + 8, y: p[1] + 20, "class": "pe-label" }, t.kurz));
      g.addEventListener("click", function () { waehle(t.id); });
      schicht.appendChild(g);
    });
    svg.appendChild(schicht);
  }
  /* Auswahlrahmen: liegt über allen Bauteilen, damit auch eine verdeckte CPU sichtbar umrandet wird. */
  function zeichneRahmen(svg, teile) {
    var schicht = svgEl("g", { "class": "pe-rahmenschicht", "aria-hidden": "true" });
    teile.forEach(function (t) {
      var r = t.layout;
      ["pe-rahmen-saum", "pe-rahmen"].forEach(function (cls) {
        schicht.appendChild(svgEl("rect", {
          x: r[0] - 3, y: r[1] - 3, width: r[2] + 6, height: r[3] + 6, rx: 8, "data-id": t.id, "class": cls
        }));
      });
    });
    svg.appendChild(schicht);
  }

  function zeichneDesktopTeil(t, g) {
    var r = t.layout, x = r[0], y = r[1], w = r[2], h = r[3];
    var i;
    if (t.id === "gehaeuse") {
      svgRect(g, x, y, w, h, "pe-case pe-haupt", 18);
      svgRect(g, x + 8, y + 16, 16, h - 32, "pe-front", 3);
      [84, 160, 236].forEach(function (cy) { zeichneLuefter(g, x + 60, cy, 26, 5); });
      svgRect(g, 170, 378, 244, 82, "pe-front", 4);                   /* Netzteilschacht unten vorn */
      svgRect(g, x + w - 24, y + 28, 14, 110, "pe-io", 2);
      for (i = 0; i < 4; i++) svgRect(g, x + w - 22, y + 32 + i * 26, 10, 18, "pe-conn", 1);
    } else if (t.id === "board") {
      svgRect(g, x, y, w, h, "pe-pcb pe-haupt", 6);
      svgRect(g, 298, 74, 104, 104, "pe-socket", 4);                 /* CPU-Sockel */
      svgRect(g, 566, 50, 14, 90, "pe-conn", 2);                      /* Hauptstrom-Stecker */
      svgRect(g, 288, 213, 12, 20, "pe-conn", 1);                     /* M.2-Steckplatz */
      svgRect(g, 244, 236, 336, 10, "pe-slot", 2);                    /* PCIe-Steckplatz */
      svgRect(g, 470, 212, 56, 22, "pe-chip", 3);                     /* Chipsatz-Kühlkörper */
      for (i = 0; i < 3; i++) svgRect(g, 252 + i * 20, 318, 16, 8, "pe-conn", 1); /* SATA-Anschlüsse */
    } else if (t.id === "cpu") {
      svgRect(g, x, y, w, h, "pe-cpu pe-haupt", 6);
      svgRect(g, x + 16, y + 16, w - 32, h - 32, "pe-die", 2);
      svgText(g, x + w / 2, y + h / 2 + 4, "CPU", "pe-dunkel");
    } else if (t.id === "cool") {
      var cx = x + w / 2, cy = y + h / 2, ro = w / 2 - 2, ri = 34, k = 8;
      svgForm(g, "path", {
        d: "M " + (x + k) + " " + (y + k) + " H " + (x + w - k) + " V " + (y + h - k) + " H " + (x + k) + " Z" +
          " M " + (cx - ri) + " " + cy + " a " + ri + " " + ri + " 0 1 0 " + (2 * ri) + " 0 a " + ri + " " + ri + " 0 1 0 " + (-2 * ri) + " 0 Z",
        "fill-rule": "evenodd"
      }, "pe-cool pe-haupt");
      svgKreis(g, cx, cy, ro - 6, "pe-ringlinie");
      for (i = 0; i < 8; i++) {
        var a = i * Math.PI / 4;
        g.appendChild(svgEl("line", {
          x1: cx + Math.cos(a) * (ri + 5), y1: cy + Math.sin(a) * (ri + 5),
          x2: cx + Math.cos(a) * (ro - 12), y2: cy + Math.sin(a) * (ro - 12), "class": "pe-blade"
        }));
      }
      [[x + 14, y + 14], [x + w - 14, y + 14], [x + 14, y + h - 14], [x + w - 14, y + h - 14]].forEach(function (p) {
        svgKreis(g, p[0], p[1], 4, "pe-screw");
      });
    } else if (t.id === "ram") {
      for (i = 0; i < 4; i++) svgRect(g, x + 4 + i * 25, y, 18, h, "pe-slotram", 3);
      [1, 3].forEach(function (s) {
        var sx = x + 4 + s * 25;
        svgRect(g, sx + 3, y + 4, 12, h - 8, "pe-ram pe-haupt", 2);
        for (var j = 0; j < 4; j++) svgRect(g, sx + 5, y + 14 + j * 31, 8, 22, "pe-chip", 1);
      });
    } else if (t.id === "gpu") {
      svgRect(g, x, y, w, h, "pe-gpu pe-haupt", 6);
      svgRect(g, x + 20, y - 4, 200, 8, "pe-gold", 1);               /* Kontaktleiste im PCIe-Steckplatz */
      zeichneLuefter(g, x + 100, y + 34, 24, 7);
      zeichneLuefter(g, x + 210, y + 34, 24, 7);
      svgRect(g, x + w - 72, y + h - 4, 34, 10, "pe-conn", 1);        /* Stromanschluss der Karte */
      svgRect(g, x + w - 4, y - 6, 8, h + 12, "pe-io", 1);            /* Slotblende */
    } else if (t.id === "ssd") {
      svgRect(g, x, y, w, h, "pe-ssd pe-haupt", 2);
      svgRect(g, x, y + 3, 8, h - 6, "pe-gold", 1);
      svgRect(g, x + 22, y + 4, 36, h - 8, "pe-chip", 2);
      svgRect(g, x + 64, y + 4, 36, h - 8, "pe-chip", 2);
      svgKreis(g, x + w - 5, y + h / 2, 4, "pe-screw");
    } else if (t.id === "hdd") {
      /* Laufwerkskäfig mit zwei Schächten (vorn unten); das Laufwerk sitzt im unteren Schacht. Das Layout ist die Laufwerksfläche. */
      svgRect(g, x - 10, y - 46, w + 20, h + 56, "pe-kaefig", 4);
      svgRect(g, x, y - 40, w, h, "pe-schacht", 2);                  /* freier oberer Schacht */
      svgRect(g, x, y, w, h, "pe-hdd pe-haupt", 3);                   /* 3,5-Zoll-Laufwerk, Seitenansicht */
      svgRect(g, x + 34, y + 6, 84, h - 12, "pe-aufkleber", 2);
      svgText(g, x + 76, y + h / 2 + 5, "HDD", "pe-dunkel");
      svgKreis(g, x + 14, y + h / 2, 3, "pe-screw");
      svgKreis(g, x + w - 30, y + h / 2, 3, "pe-screw");
      svgRect(g, x + w, y + 6, 8, 8, "pe-conn", 1);                    /* SATA-Datenanschluss */
      svgRect(g, x + w, y + 20, 8, 10, "pe-conn", 1);                 /* SATA-Stromanschluss */
    } else if (t.id === "psu") {
      svgRect(g, x, y, w, h, "pe-psu pe-haupt", 6);
      zeichneLuefter(g, x + 60, y + h / 2, 28, 7);
      svgKreis(g, x + 60, y + h / 2, 17, "pe-ringlinie");
      svgRect(g, x + w - 56, y + 16, 38, 26, "pe-conn", 2);          /* Netzanschluss */
      svgRect(g, x + w - 50, y + 50, 26, 10, "pe-chip", 2);          /* Schalter */
      svgRect(g, x + 150, y - 5, 60, 8, "pe-conn", 1);               /* Kabelausgänge */
    }
  }
  function zeichneNotebookTeil(t, g) {
    var r = t.layout, x = r[0], y = r[1], w = r[2], h = r[3];
    var i;
    if (t.id === "gehaeuse") {
      svgRect(g, x, y, w, h, "pe-base pe-haupt", 26);
      svgRect(g, x + 30, y + 2, w - 60, 10, "pe-hinge", 3);
      for (i = 0; i < 3; i++) svgRect(g, x + w - 4, y + 130 + i * 24, 8, 16, "pe-conn", 1);   /* Seitenanschlüsse */
      svgRect(g, x + w - 6, y + 286, 10, 14, "pe-conn", 1);                                    /* Ladebuchse */
    } else if (t.id === "board") {
      svgRect(g, x, y, w, h, "pe-pcb pe-haupt", 8);
      svgRect(g, 264, 112, 68, 68, "pe-socket", 4);                   /* Platz der CPU */
      svgRect(g, 252, 111, 8, 24, "pe-conn", 1);                      /* M.2-Anschluss */
      svgRect(g, 346, 242, 94, 44, "pe-slotram", 3);                  /* SO-DIMM-Steckplatz, passend zum Modul */
      svgRect(g, 343, 246, 4, 36, "pe-conn", 1);
      svgRect(g, 439, 246, 4, 36, "pe-conn", 1);
      svgRect(g, 228, 262, 10, 24, "pe-conn", 1);                     /* Akku-Anschluss */
    } else if (t.id === "cpu") {
      svgRect(g, x, y, w, h, "pe-cpu pe-haupt", 4);
      svgRect(g, x + 12, y + 12, w - 24, h - 24, "pe-die", 2);
      svgText(g, x + w / 2, y + h / 2 + 4, "CPU", "pe-dunkel");
    } else if (t.id === "cool") {
      /* Heatpipes von CPU und GPU zum Lüfter. Die Wärmeverteiler (pe-abdeckung) liegen über den Chips, fangen aber keine Klicks ab. */
      svgRect(g, x + 64, y + 22, 82, 10, "pe-heat pe-abdeckung", 5);
      svgRect(g, x + 72, y + 100, 74, 10, "pe-heat pe-abdeckung", 5);
      svgRect(g, x + 138, y + 88, 10, 22, "pe-heat pe-abdeckung", 3);
      svgRect(g, x + 144, y, 78, 88, "pe-fanhouse pe-haupt", 8);
      zeichneLuefter(g, x + 183, y + 44, 32, 6);
      svgRect(g, x + 222, y + 4, 30, 80, "pe-fin", 3);                 /* Kühlrippen am Luftauslass */
      for (i = 1; i < 4; i++) {
        g.appendChild(svgEl("line", { x1: x + 222 + i * 7.5, y1: y + 8, x2: x + 222 + i * 7.5, y2: y + 80, "class": "pe-blade" }));
      }
      svgRect(g, x, y, 64, 64, "pe-spreader pe-abdeckung", 6);        /* Wärmeverteiler über der CPU */
      svgRect(g, x, y + 82, 72, 60, "pe-spreader pe-abdeckung", 6);   /* Wärmeverteiler über der GPU */
    } else if (t.id === "ram") {
      svgRect(g, x, y, w, h, "pe-sodimm pe-haupt", 2);
      svgRect(g, x + 10, y + 6, 32, 22, "pe-chip", 2);
      svgRect(g, x + 48, y + 6, 32, 22, "pe-chip", 2);
      svgRect(g, x + 4, y + h - 8, w - 8, 5, "pe-gold", 1);           /* Kontaktleiste */
    } else if (t.id === "gpu") {
      svgRect(g, x, y, w, h, "pe-gpu pe-haupt", 4);
      svgRect(g, x + 14, y + 10, w - 28, h - 20, "pe-die", 2);
      svgText(g, x + w / 2, y + h / 2 + 4, "GPU", "pe-dunkel");
    } else if (t.id === "ssd") {
      svgRect(g, x, y, w, h, "pe-ssd pe-haupt", 2);
      svgRect(g, x + 8, y + 4, 28, h - 8, "pe-chip", 2);
      svgRect(g, x + 42, y + 4, 22, h - 8, "pe-chip", 2);
      svgRect(g, x + w - 8, y + 3, 8, h - 6, "pe-gold", 1);
    } else if (t.id === "akku") {
      svgRect(g, x, y, w, h, "pe-akku pe-haupt", 12);
      for (i = 0; i < 3; i++) svgRect(g, x + 14 + i * 104, y + 12, 96, h - 24, "pe-cell", 6);
    } else if (t.id === "netzteil") {
      svgRect(g, x, y, w, h, "pe-brick pe-haupt", 8);
      svgText(g, x + w / 2, y + h / 2 + 4, "extern", "pe-hell");
      svgKreis(g, x + w - 14, y + 14, 4, "pe-led");
    }
  }
  /* Anschlussansichten: erkennbare Formen statt Rechtecke. Didaktische Näherung, keine Normmaße, keine Pinbelegung. */
  var IO_KLASSE = { "mainboard-io": "pe-io-mb", "erweiterungskarte": "pe-io-karte", "mainboard": "pe-io-intern", "historisch": "pe-io-alt" };
  function ioKlasse(t) { return IO_KLASSE[t.gruppe] || "pe-io-intern"; }
  /* Anschlussformen: Seitenverhältnisse grob nach den echten Steckern, nicht normgenau. Gleiche Buchsen als Block, damit die Blende wie eine Blende aussieht. */
  function hohl(g, x, y, w, h, rx) { svgRect(g, x, y, w, h, "pe-hohlraum", rx || 1); }
  function buchseUsbA(g, x, y, w, h, cls) {
    var bw = 36, bh = 15, spalten = w >= 80 ? 2 : 1, links = x + (w - spalten * bw - (spalten - 1) * 8) / 2;
    for (var zeile = 0; zeile < 2; zeile++) {
      for (var sp = 0; sp < spalten; sp++) {
        var bx = links + sp * (bw + 8), by = y + 4 + zeile * 21;
        svgRect(g, bx, by, bw, bh, "pe-haupt " + cls, 1.5);
        hohl(g, bx + 3, by + 3, bw - 6, bh - 6);
        svgRect(g, bx + 5, by + 7.5, bw - 10, 3.5, "pe-zunge", 0);
      }
    }
  }
  function buchseUsbC(g, x, y, w, h, cls) {
    var bw = 34, bh = 14, bx = x + (w - bw) / 2, by = y + (h - bh) / 2;
    svgRect(g, bx, by, bw, bh, "pe-haupt " + cls, 7);
    hohl(g, bx + 3, by + 3, bw - 6, bh - 6, 4);
    svgRect(g, bx + 8, by + 6, bw - 16, 2, "pe-zunge", 1);
  }
  function buchseRj45(g, x, y, w, h, cls) {
    var bw = 40, bh = 34, bx = x + (w - bw) / 2, by = y + (h - bh) / 2;
    svgRect(g, bx, by, bw, bh, "pe-haupt " + cls, 2);
    hohl(g, bx + 4, by + 8, bw - 8, bh - 12);
    hohl(g, bx + bw * 0.34, by + 3, bw * 0.32, 6);
    for (var i = 0; i < 8; i++) svgRect(g, bx + 7 + i * 3.5, by + 12, 1.8, 9, "pe-kontakt", 0);
  }
  /* Klinkenbuchsen: Farben nur als Beispiel eines Herstellerhandbuchs (hellblau, lime, rosa), keine Norm. */
  function buchseKlinke(g, x, y, w, h) {
    var farben = ["pe-c-hellblau", "pe-c-lime", "pe-c-rosa"], cy = y + h / 2;
    for (var i = 0; i < 3; i++) {
      var cx = x + w * (2 * i + 1) / 6;
      svgKreis(g, cx, cy, 12, "pe-haupt " + farben[i]);
      svgKreis(g, cx, cy, 6.5, "pe-hohlraum");
      svgKreis(g, cx, cy, 2.5, "pe-zunge");
    }
  }
  function buchseHdmi(g, x, y, w, h, cls) {
    var bw = 40, bh = 16, bx = x + (w - bw) / 2, by = y + (h - bh) / 2, ci = 5;
    svgForm(g, "polygon", { points: [bx, by, bx + bw, by, bx + bw, by + bh - ci, bx + bw - ci, by + bh, bx + ci, by + bh, bx, by + bh - ci].join(" ") }, "pe-haupt " + cls);
    hohl(g, bx + 4, by + 4, bw - 8, bh - 8);
    svgRect(g, bx + 7, by + bh - 7, bw - 14, 2, "pe-kontakt", 0);
  }
  function buchseDisplayPort(g, x, y, w, h, cls) {
    var bw = 40, bh = 16, bx = x + (w - bw) / 2, by = y + (h - bh) / 2, cut = 6;
    svgForm(g, "polygon", { points: [bx, by, bx + bw - cut, by, bx + bw, by + cut, bx + bw, by + bh, bx, by + bh].join(" ") }, "pe-haupt " + cls);
    hohl(g, bx + 4, by + 4, bw - 10, bh - 8);
    svgRect(g, bx + 7, by + bh - 7, bw - 18, 2, "pe-kontakt", 0);
  }
  /* PS/2: zwei Mini-DIN-Buchsen. Grün (Maus) und violett (Tastatur) sind eine verbreitete Herstellerkonvention, keine Norm. */
  function buchsePs2(g, x, y, w, h) {
    var farben = ["pe-c-lila", "pe-c-gruen"], cy = y + h / 2;
    for (var i = 0; i < 2; i++) {
      var cx = x + w * (i ? 0.73 : 0.27);
      svgKreis(g, cx, cy, 13, "pe-haupt " + farben[i]);
      svgKreis(g, cx, cy, 9, "pe-hohlraum");
      svgRect(g, cx - 2.5, cy - 12, 5, 4, "pe-zunge", 0);
      for (var p = 0; p < 6; p++) {
        var a = Math.PI * (0.15 + p * 0.14 + 0.5);
        svgKreis(g, cx + Math.cos(a) * 5, cy + Math.sin(a) * 5, 1.2, "pe-zunge");
      }
    }
  }
  function buchseAntenne(g, x, y, w, h, cls) {
    var cy = y + h / 2;
    [0.3, 0.7].forEach(function (f) {
      var cx = x + w * f, pts = [];
      for (var k = 0; k < 6; k++) pts.push((cx + Math.cos(k * Math.PI / 3) * 12).toFixed(1) + "," + (cy + Math.sin(k * Math.PI / 3) * 12).toFixed(1));
      svgForm(g, "polygon", { points: pts.join(" ") }, "pe-haupt " + cls);
      svgKreis(g, cx, cy, 5, "pe-gold");
      svgKreis(g, cx, cy, 1.8, "pe-zunge");
    });
  }
  function steckplatzPcie(g, x, y, w, h, cls, kerbe) {
    var bh = Math.max(7, Math.min(h - 2, 16)), by = y + (h - bh) / 2;
    svgRect(g, x + 1, by, w - 2, bh, "pe-haupt " + cls, 1.5);
    hohl(g, x + 4, by + 4, w - 8, bh - 8, 0);
    svgRect(g, x + 2 + (kerbe || 0.18) * (w - 14), by - 1, 6, bh + 2, "pe-kerbe", 0);
  }
  function leisteIde(g, x, y, w, h, cls) {
    svgRect(g, x + 2, y + 2, w - 4, h - 4, "pe-haupt " + cls, 1);
    var cols = 20;
    for (var row = 0; row < 2; row++) {
      for (var col = 0; col < cols; col++) {
        svgRect(g, x + 6 + col * ((w - 12) / cols), y + 5 + row * ((h - 10) / 2), 2, 2, "pe-pin", 0);
      }
    }
  }
  /* Stiftleisten auf dem Board: Pinzahl nur als Zeichnung (Reihen und Anzahl je Typ plausibel, nicht als Aussage beschriftet). */
  var KOPF_STIFTE = { atx24: 12, eps: 4, "front-audio": 5, "usb-header": 5, frontpanel: 5 };
  var KOPF_EINREIHIG = { "cpu-fan": 4, "sys-fan": 4, aio: 3, argb: 3, rgb: 4 };
  function kopfZweireihig(g, x, y, w, h, cls) {
    var vertical = h > w * 1.3, id = g.getAttribute("data-id"), ein = KOPF_EINREIHIG[id];
    svgRect(g, x + 1, y + 1, Math.max(8, w - 2), Math.max(8, h - 2), "pe-haupt " + cls, 1.5);
    var n = ein || KOPF_STIFTE[id] || (vertical ? 10 : 5);
    for (var i = 0; i < n; i++) {
      if (ein) {
        svgRect(g, x + 4 + i * ((w - 8) / n) + 1, y + h / 2 - 1.5, 3, 3, "pe-pin", 0);
      } else if (vertical) {
        var yy = y + 5 + i * ((h - 10) / n);
        svgRect(g, x + 4, yy, 3, 3, "pe-pin", 0);
        svgRect(g, x + w - 7, yy, 3, 3, "pe-pin", 0);
      } else {
        var xx = x + 5 + i * ((w - 10) / n);
        svgRect(g, xx, y + 3, 3, 3, "pe-pin", 0);
        svgRect(g, xx, y + h - 6, 3, 3, "pe-pin", 0);
      }
    }
  }
  /* RAM: vier DIMM-Schächte mit Mittelkerbe und Haltebügeln an den Enden. */
  function schlitzeRam(g, x, y, w, h, cls) {
    var sw = (w - 6) / 4;
    for (var i = 0; i < 4; i++) {
      var sx = x + 3 + i * sw;
      svgRect(g, sx + 1, y + 2, sw - 2, h - 4, "pe-haupt " + cls, 1);
      hohl(g, sx + 3, y + 8, sw - 6, h - 16, 0);
      svgRect(g, sx + 1, y + h * 0.58, sw - 2, 3, "pe-kerbe", 0);
      svgRect(g, sx + 2, y + 3, sw - 4, 3, "pe-zunge", 0);
      svgRect(g, sx + 2, y + h - 6, sw - 4, 3, "pe-zunge", 0);
    }
  }
  function sataL(g, x, y, w, h, cls) {
    var x1 = x + 3, y1 = y + 2, ww = Math.max(20, w - 6), hh = Math.max(10, h - 4);
    svgForm(g, "path", { d: "M " + x1 + " " + y1 + " h " + (ww * 0.62) + " v " + (hh * 0.42) + " h " + (ww * 0.38) + " v " + (hh * 0.58) + " h -" + ww + " z" }, "pe-haupt " + cls);
    svgRect(g, x1 + 4, y1 + hh * 0.55, ww - 8, 2, "pe-kontakt", 0);
  }
  /* M.2: Steckverbinder an einem Ende, Abstandshalter (Schraubpunkt) am anderen Ende der Moduleinbaulänge. */
  function m2Schlitz(g, x, y, w, h, cls) {
    svgRect(g, x + 2, y + 3, 26, h - 6, "pe-haupt " + cls, 2);
    for (var i = 0; i < 6; i++) svgRect(g, x + 6 + i * 3, y + 6, 1.6, h - 12, "pe-gold", 0);
    svgKreis(g, x + w - 8, y + h / 2, 5, "pe-haupt " + cls);
    svgKreis(g, x + w - 8, y + h / 2, 1.8, "pe-zunge");
    svgForm(g, "line", { x1: x + 30, y1: y + h / 2, x2: x + w - 15, y2: y + h / 2 }, "pe-modul");
  }
  /* Standardname (USB 2.0, USB 3.2, USB4): Plakette mit Text, ausdrücklich keine Buchsenform. */
  function plaketteStandard(g, t, x, y, w, h, cls) {
    svgRect(g, x, y, w, h, "pe-haupt pe-io-std", h / 2);
    svgText(g, x + w / 2, y + h / 2 + 5, t.kurz, "pe-io-text");
  }
  function beschrifteAnschluss(g, t, x, y, w, h) {
    if (aktuelleAnsicht === "mainboard") return;
    var ty = aktuelleAnsicht === "rueckseite" ? y + h + 20 : (h >= 56 ? y + h - 4 : y - 3);
    svgText(g, x + w / 2, ty, t.kurz, "pe-io-text pe-io-aussen");
  }
  function zeichneAnschlussTeil(t, g) {
    var r = t.layout, x = r[0], y = r[1], w = r[2], h = r[3], cls = ioKlasse(t), id = t.id;
    if (id === "usb2" || id === "usb3" || id === "usb4") {
      /* Standardname, keine Buchse: Plakette mit Text statt Steckerform. */
      plaketteStandard(g, t, x, y, w, h, cls);
      return;
    }
    if (id === "usb-a") buchseUsbA(g, x, y, w, h, cls);
    else if (id === "usb-c") buchseUsbC(g, x, y, w, h, cls);
    else if (id === "rj45") buchseRj45(g, x, y, w, h, cls);
    else if (id === "audio") buchseKlinke(g, x, y, w, h);
    else if (id === "hdmi-mb" || id === "hdmi-gpu") buchseHdmi(g, x, y, w, h, cls);
    else if (id === "dp-mb" || id === "dp-gpu") buchseDisplayPort(g, x, y, w, h, cls);
    else if (id === "ps2") buchsePs2(g, x, y, w, h);
    else if (id === "wlan") buchseAntenne(g, x, y, w, h, cls);
    else if (id === "pcie-lang") steckplatzPcie(g, x, y, w, h, cls, 0.12);
    else if (id === "pcie-kurz") steckplatzPcie(g, x, y, w, h, cls, 0.4);
    else if (id === "pci") steckplatzPcie(g, x, y, w, h, cls, 0.2);
    else if (id === "agp") steckplatzPcie(g, x, y, w, h, cls, 0.68);
    else if (id === "ramslot") schlitzeRam(g, x, y, w, h, cls);
    else if (id === "m2") m2Schlitz(g, x, y, w, h, cls);
    else if (id === "sata") sataL(g, x, y, w, h, cls);
    else if (id === "ide") leisteIde(g, x, y, w, h, cls);
    else kopfZweireihig(g, x, y, w, h, cls);
    beschrifteAnschluss(g, t, x, y, w, h);
  }
  function istAnschlussAnsicht(key) { return key === "rueckseite" || key === "mainboard" || key === "historisch"; }
  /* Mainboard-Zeichnung: Platine im ATX-Höchstmaß, Hochformat 244 mm breit x 305 mm hoch (I/O-Blende links = Rückseite des Gehäuses),
     1,25 px je mm, Ursprung (60, 48). Die Teile-Layouts der Liste sind Pixelwerte im selben Raster. */
  var MB = { x0: 60, y0: 48, k: 1.25 };
  function mbx(mm) { return MB.x0 + mm * MB.k; }
  function mby(mm) { return MB.y0 + mm * MB.k; }
  /* Marken-Positionen (Pixel) in freier Platinenfläche neben dem jeweiligen Teil; Nummern stehen in der Legende rechts. */
  var MB_MARKE = {
    eps: [106.5, 59], "cpu-fan": [146.5, 59], aio: [181.5, 59], argb: [217, 59], "sys-fan": [311.5, 59],
    ramslot: [272, 150], atx24: [348, 135], m2: [262, 212], "pcie-kurz": [138, 304.5], "pcie-lang": [232, 338.5],
    sata: [324, 347], "front-audio": [106.5, 376], "usb-header": [166.5, 376], rgb: [220.5, 376], frontpanel: [299.5, 376]
  };
  function zeichneMainboardDeko(deko) {
    function r(x, y, w, h, cls, rx) { deko.appendChild(svgEl("rect", { x: mbx(x), y: mby(y), width: w * MB.k, height: h * MB.k, rx: rx || 0, "class": cls })); }
    function c(x, y, rad, cls) { deko.appendChild(svgEl("circle", { cx: mbx(x), cy: mby(y), r: rad * MB.k, "class": cls })); }
    function txt(x, y, text, cls) { deko.appendChild(svgEl("text", { x: x, y: y, "text-anchor": "middle", "class": cls }, text)); }
    function pfeil(x1, y1, x2, y2) {
      deko.appendChild(svgEl("line", { x1: x1, y1: y1, x2: x2, y2: y2, "class": "pe-masslinie" }));
      var waag = y1 === y2, d = [[x1, y1, 1], [x2, y2, -1]];
      d.forEach(function (p) {
        var pts = waag ? [p[0], p[1], p[0] + 7 * p[2], p[1] - 3, p[0] + 7 * p[2], p[1] + 3] : [p[0], p[1], p[0] - 3, p[1] + 7 * p[2], p[0] + 3, p[1] + 7 * p[2]];
        deko.appendChild(svgEl("polygon", { points: pts.join(" "), "class": "pe-massspitze" }));
      });
    }
    txt(210, 16, "Beispiel-Mainboard (schematisch, kein bestimmtes Modell)", "pe-bereichstext");
    pfeil(mbx(0), 33, mbx(244), 33);
    txt(mbx(122), 29, "244 mm", "pe-masstext");
    pfeil(385, mby(0), 385, mby(305));
    deko.appendChild(svgEl("text", { x: 398, y: mby(152.5), "text-anchor": "middle", "class": "pe-masstext", transform: "rotate(-90 398 " + mby(152.5) + ")" }, "305 mm"));
    r(-12, 8, 12, 150, "pe-blende", 2);
    deko.appendChild(svgEl("text", { x: mbx(-3.5), y: mby(83), "text-anchor": "middle", "class": "pe-masstext", transform: "rotate(-90 " + mbx(-3.5) + " " + mby(83) + ")" }, "hinten (I/O-Blende)"));
    r(0, 0, 244, 305, "pe-platine", 6);
    [[8, 8], [236, 8], [8, 150], [122, 150], [8, 298], [122, 298], [236, 246], [236, 298]].forEach(function (m) { c(m[0], m[1], 3.2, "pe-loch"); });
    r(70, 47, 45, 45, "pe-sockel-deko", 3);
    r(74, 51, 37, 37, "pe-sockel-rahmen", 2);
    txt(mbx(92.5), mby(70) + 4, "Sockel", "pe-bereichstext");
    r(38, 45, 20, 62, "pe-kuehlkoerper", 2);
    for (var i = 0; i < 5; i++) r(40 + i * 3.6, 48, 1.6, 56, "pe-rippe", 0);
    for (var j = 0; j < 6; j++) r(72 + j * 7.5, 36, 5.5, 6, "pe-drossel", 1);
    r(80, 162, 34, 32, "pe-kuehlkoerper", 3);
    for (var k = 0; k < 5; k++) r(83, 166 + k * 5.5, 28, 1.3, "pe-rippe", 0);
    txt(mbx(97), mby(180) + 4, "Chipsatz", "pe-masstext");
    c(136, 178, 10, "pe-batterie");
    c(136, 178, 6, "pe-batterie-innen");
    r(150, 170, 11, 9, "pe-chip-deko", 1);
    c(152, 172, 0.8, "pe-batterie-innen");
  }
  /* Marken: nummerierte Kreise auf der Platine. Die zugehörige Legende ist eine HTML-Liste unter der Zeichnung (Tastatur, Touch, Screenreader). Keine Linien quer über die Platine. */
  function zeichneMainboardLegende(svg, teile, waehle) {
    var schicht = svgEl("g", { "class": "pe-etiketten" });
    teile.forEach(function (t, i) {
      var m = MB_MARKE[t.id];
      if (!m) return;
      var cx = m[0], cy = m[1], nr = String(i + 1);
      var g = svgEl("g", { "class": "pe-etikett pe-legende", "data-id": t.id, "aria-hidden": "true" });
      g.appendChild(svgEl("circle", { cx: cx, cy: cy, r: 8, "class": "pe-badge" }));
      g.appendChild(svgEl("text", { x: cx, y: cy + 4, "text-anchor": "middle", "class": "pe-badge-zahl" }, nr));
      g.addEventListener("click", function () { waehle(t.id); });
      schicht.appendChild(g);
    });
    svg.appendChild(schicht);
  }
  function zeichneDeko(key) {
    var deko = svgEl("g", { "class": "pe-deko", "aria-hidden": "true" });
    deko.appendChild(svgEl("rect", { x: 0, y: 0, width: 780, height: 480, "class": "pe-platte" }));
    if (key === "notebook") {
      deko.appendChild(svgEl("rect", { x: 156, y: 14, width: 388, height: 34, rx: 8, "class": "pe-lid" }));
      deko.appendChild(svgEl("text", { x: 350, y: 36, "text-anchor": "middle", "class": "pe-hinweistext-hell" }, "Display-Deckel (aufgeklappt, von hinten)"));
    }
    if (key === "rueckseite") {
      deko.appendChild(svgEl("rect", { x: 52, y: 40, width: 460, height: 300, rx: 8, "class": "pe-bereich pe-bereich-mb" }));
      deko.appendChild(svgEl("text", { x: 64, y: 60, "class": "pe-bereichstext" }, "Mainboard-I/O (fest am Mainboard)"));
      deko.appendChild(svgEl("rect", { x: 524, y: 40, width: 244, height: 220, rx: 8, "class": "pe-bereich pe-bereich-karte" }));
      deko.appendChild(svgEl("text", { x: 538, y: 60, "class": "pe-bereichstext" }, "Erweiterungskarte (Grafik)"));
      deko.appendChild(svgEl("text", { x: 538, y: 250, "class": "pe-bereichstext" }, "Nur mit dedizierter Grafikkarte"));
      /* USB-Standards: eigener Bereich mit gestrichelten Plaketten, damit sie nicht wie Buchsen wirken. */
      deko.appendChild(svgEl("rect", { x: 56, y: 232, width: 452, height: 102, rx: 6, "class": "pe-bereich pe-bereich-std" }));
      deko.appendChild(svgEl("text", { x: 64, y: 248, "class": "pe-bereichstext" }, "USB-Standardnamen (keine Steckerformen)"));
      deko.appendChild(svgEl("text", { x: 64, y: 306, "class": "pe-bereichstext pe-notiz" }, "USB4 verwendet die Steckerform USB-C, hat aber keine eigene Buchse."));
      deko.appendChild(svgEl("text", { x: 64, y: 322, "class": "pe-bereichstext pe-notiz" }, "Nicht jedes USB-C ist USB4. Farbe beweist keine Geschwindigkeit."));
    }
    if (key === "mainboard") zeichneMainboardDeko(deko);
    if (key === "historisch") {
      deko.appendChild(svgEl("text", { x: 390, y: 120, "text-anchor": "middle", "class": "pe-bereichstext" }, "Historische Technik zum Vergleich, nicht auf aktuellen Mainboards"));
    }
    var anschlussHinweis = key === "rueckseite" || key === "mainboard" || key === "historisch";
    deko.appendChild(svgEl("text", { x: 8, y: 474, "class": "pe-hinweistext" }, key === "mainboard" ? "Platine im Maß 244 × 305 mm (Breite × Höhe), Bauteile vereinfacht" : anschlussHinweis ? "Beispiel, didaktische Näherung, nicht maßstäblich" : "Beispiel, nicht maßstäblich"));
    return deko;
  }
  /* Kabel: nur Dekoration über den Bauteilen, nicht anklickbar und nicht fokussierbar. Verlegt, ohne Beschriftung oder Bauteile zu verdecken. */
  function zeichneKabel(key) {
    var k = svgEl("g", { "class": "pe-kabelschicht", "aria-hidden": "true" });
    function pfad(d, cls) { k.appendChild(svgEl("path", { d: d, "class": "pe-kabel " + cls })); }
    if (key === "desktop") {
      pfad("M 380 380 C 380 350 424 352 424 326 L 604 326 C 604 200 574 190 574 142", "pe-kabel-a pe-kabel-dick"); /* Netzteil zum Mainboard */
      pfad("M 346 380 C 346 350 536 360 536 318", "pe-kabel-a");                                          /* Netzteil zur Grafikkarte */
      pfad("M 408 430 C 440 454 610 454 626 436 C 630 430 630 424 630 418", "pe-kabel-a");                /* Netzteil zur Festplatte */
      pfad("M 630 402 C 636 372 600 342 560 342 L 300 342 C 284 342 280 336 280 326", "pe-kabel-b pe-kabel-daten"); /* Festplatte zum Mainboard */
    } else if (key === "notebook") {
      pfad("M 588 360 C 574 360 572 352 558 352", "pe-kabel-a pe-kabel-dick");                            /* externes Netzteil zur Ladebuchse */
      pfad("M 233 300 L 233 288", "pe-kabel-a");                                                          /* Akku zum Mainboard */
    }
    return k;
  }


  var DATEN = { ansichten: ANSICHTEN, teile: TEILE, sockel: SOCKEL, formen: FORMEN, quellen: QUELLEN };

  /* Pfeiltasten in einer Liste mit n Einträgen: neuer Index oder -1. */
  function naechsterIndex(i, key, n) {
    if (!n) return -1;
    if (key === "ArrowRight" || key === "ArrowDown") return (i + 1) % n;
    if (key === "ArrowLeft" || key === "ArrowUp") return (i - 1 + n) % n;
    if (key === "Home") return 0;
    if (key === "End") return n - 1;
    return -1;
  }

  function finde(liste, id) {
    for (var i = 0; i < liste.length; i++) if (liste[i].id === id) return liste[i];
    return null;
  }

  /* Glossarlink nur, wenn der Begriff in der Glossarliste wirklich steht. */
  function glossarVorhanden(liste, begriff) {
    if (!begriff || !Array.isArray(liste)) return false;
    for (var i = 0; i < liste.length; i++) if (liste[i] && liste[i].begriff === begriff) return true;
    return false;
  }

  /* Merkzustand der Vertiefungen: Schlüssel ansicht:teilId:abschnitt, Wert true = offen. Fehlend = zu. */
  function fachSchluessel(ansicht, teilId, abschnitt) { return ansicht + ":" + teilId + ":" + abschnitt; }
  function fachOffen(speicher, ansicht, teilId, abschnitt) {
    return speicher[fachSchluessel(ansicht, teilId, abschnitt)] === true;
  }
  function fachUmschalten(speicher, ansicht, teilId, abschnitt) {
    var k = fachSchluessel(ansicht, teilId, abschnitt);
    speicher[k] = speicher[k] !== true;
    return speicher[k];
  }
  function fachBeschriftung(anzeigenText, offen) {
    return offen ? anzeigenText.replace(/ anzeigen$/, " ausblenden") : anzeigenText;
  }

  /* Zeichenreihenfolge: Gehäuse zuerst, Mainboard darüber, übrige Teile, Kühlung zuletzt (sie darf CPU und GPU überdecken). */
  function zeichenReihenfolge(teile) {
    function z(t) { return t.id === "gehaeuse" ? 0 : t.id === "board" ? 1 : t.id === "cool" ? 3 : 2; }
    return teile.map(function (t, i) { return { t: t, i: i }; })
      .sort(function (a, b) { return z(a.t) - z(b.t) || a.i - b.i; })
      .map(function (x) { return x.t; });
  }

  var api = { DATEN: DATEN, naechsterIndex: naechsterIndex, finde: finde, glossarVorhanden: glossarVorhanden, zeichenReihenfolge: zeichenReihenfolge,
    fachUmschalten: fachUmschalten, fachOffen: fachOffen, fachBeschriftung: fachBeschriftung, BILDTEXT: BILDTEXT };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.PC_EXPLORER = api;
  if (typeof document === "undefined") return;

  /* ---------- Darstellung (nur im Browser) ---------- */
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (text) e.textContent = text;
    return e;
  }
  function svgEl(tag, attrs, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (text) e.textContent = text;
    return e;
  }
  function liste(items) {
    var ul = el("ul");
    items.forEach(function (t) { ul.appendChild(el("li", {}, t)); });
    return ul;
  }

  /* Echtes Foto unverändert (contain, kein Beschnitt) mit sichtbarer Pflichtunterschrift und echten Links. */
  function baueFoto(f) {
    var fig = el("figure", { "class": "pe-foto" });
    fig.appendChild(el("img", { src: f.pfad, alt: f.alt, loading: "lazy" }));
    var cap = el("figcaption");
    cap.appendChild(el("span", {}, f.unterschrift));
    cap.appendChild(document.createTextNode(" "));
    cap.appendChild(el("a", { href: f.lizenzUrl, rel: "noopener" }, "Lizenz: " + f.lizenz));
    cap.appendChild(document.createTextNode(" · "));
    cap.appendChild(el("a", { href: f.commonsUrl, rel: "noopener" }, "Quelle: Wikimedia Commons"));
    fig.appendChild(cap);
    return fig;
  }

  function blendeFach() {
    ["pe-abschnitt-sockel", "pe-abschnitt-form", "pe-abschnitt-rueck"].forEach(function (id) {
      var n = document.getElementById(id);
      if (n) n.hidden = true;
    });
  }
  /* Vertiefungen werden je Ansicht und Bauteil gemerkt (fachSpeicher). Der Knopf schaltet um, setzt hidden,
     aria-expanded und Beschriftung; beim Öffnen springt der Fokus in den Abschnitt, beim Schließen bleibt er am Knopf. */
  var fachSpeicher = {};
  function fachKnopf(anzeigenText, zielId, teilId) {
    var ansicht = aktuelleAnsicht;
    var z = document.getElementById(zielId);
    var b = el("button", { type: "button", "class": "pe-fachknopf", "aria-controls": zielId }, anzeigenText);
    function zeige(offen) {
      if (z) z.hidden = !offen;
      b.setAttribute("aria-expanded", offen ? "true" : "false");
      b.textContent = fachBeschriftung(anzeigenText, offen);
    }
    zeige(fachOffen(fachSpeicher, ansicht, teilId, zielId));
    b.addEventListener("click", function () {
      var offen = fachUmschalten(fachSpeicher, ansicht, teilId, zielId);
      zeige(offen);
      if (offen && z) { z.setAttribute("tabindex", "-1"); z.focus(); }
    });
    return b;
  }
  /* haupt = true: Erklärung eines Bauteils der Abbildung (blendet Vertiefungen aus und stellt die gemerkten wieder her). */
  function zeigeDetail(box, eintrag, haupt) {
    if (haupt) blendeFach();
    box.textContent = "";
    box.appendChild(el("h3", {}, eintrag.name));
    var dl = el("dl");
    [["Funktion", eintrag.funktion], ["Einbauort", eintrag.ort], ["Zusammenarbeit", eintrag.zusammen]].forEach(function (p) {
      dl.appendChild(el("dt", {}, p[0])); dl.appendChild(el("dd", {}, p[1]));
    });
    if (eintrag.anschluesse) {
      dl.appendChild(el("dt", {}, "Wichtige Anschlüsse"));
      var dd = el("dd");
      dd.appendChild(el("p", {}, "Von außen erreichbar (je nach Gehäuse und Mainboard verschieden):"));
      dd.appendChild(liste(eintrag.anschluesse.aussen));
      dd.appendChild(el("p", {}, "Im Inneren:"));
      dd.appendChild(liste(eintrag.anschluesse.innen));
      dl.appendChild(dd);
    }
    [["Bauformen und Unterschiede", eintrag.bauformen], ["Praxisbeispiel", eintrag.praxis]].forEach(function (p) {
      dl.appendChild(el("dt", {}, p[0])); dl.appendChild(el("dd", {}, p[1]));
    });
    box.appendChild(dl);
    if (haupt && eintrag.id === "cpu") box.appendChild(fachKnopf("CPU-Bauformen anzeigen", "pe-abschnitt-sockel", eintrag.id));
    if (haupt && eintrag.id === "board" && aktuelleAnsicht === "desktop") {
      box.appendChild(fachKnopf("Formfaktoren anzeigen", "pe-abschnitt-form", eintrag.id));
      box.appendChild(fachKnopf("Anschlüsse auf der Rückseite anzeigen", "pe-abschnitt-rueck", eintrag.id));
    }
    if (eintrag.foto) box.appendChild(baueFoto(eintrag.foto));
    box.appendChild(el("p", { "class": "pe-merk" }, "Merksatz: " + eintrag.merk));
    if (glossarVorhanden(global.GLOSSAR, eintrag.glossar)) {
      var p = el("p");
      p.appendChild(el("a", { href: "../glossar.html?von=pc-explorer.html" }, "Im Glossar: " + eintrag.glossar));
      box.appendChild(p);
    }
    if (eintrag.fakt || (eintrag.q && eintrag.q.length)) {
      var d = el("details", { "class": "pe-mehr" });
      d.appendChild(el("summary", {}, "Mehr dazu"));
      if (eintrag.fakt) d.appendChild(el("p", { "class": "pe-quelle" }, "Belegt: " + eintrag.fakt));
      if (eintrag.q && eintrag.q.length) {
        d.appendChild(el("p", { "class": "pe-quelle" }, "Quellen:"));
        var ul = el("ul", { "class": "pe-quelle" });
        eintrag.q.forEach(function (id) {
          var q = QUELLEN[id], li = el("li");
          li.appendChild(el("a", { href: q.url, rel: "noopener" }, q.titel));
          li.appendChild(document.createTextNode(" · abgerufen " + q.abruf + (q.vorlaeufig ? " · vorläufig, keine Norm" : "")));
          ul.appendChild(li);
        });
        d.appendChild(ul);
      }
      box.appendChild(d);
    }
  }

  /* Eine Auswahlgruppe mit Rovingfokus: ein Tab-Stopp, Pfeiltasten bewegen den Fokus, Enter/Leertaste oder Klick wählt. */
  function baueGruppe(container, eintraege, onWahl) {
    var knoepfe = [];
    function tabstopp(n) { knoepfe.forEach(function (x, j) { x.setAttribute("tabindex", j === n ? "0" : "-1"); }); }
    function setze(i) {
      knoepfe.forEach(function (b, j) { b.setAttribute("aria-pressed", j === i ? "true" : "false"); });
      tabstopp(i);
      onWahl(eintraege[i]);
    }
    eintraege.forEach(function (eintrag, i) {
      var b = el("button", { type: "button", "aria-pressed": "false", tabindex: i === 0 ? "0" : "-1", "data-id": eintrag.id }, eintrag.name);
      b.addEventListener("click", function () { setze(i); });
      b.addEventListener("keydown", function (e) {
        var n = naechsterIndex(i, e.key, eintraege.length);
        if (n < 0) return;
        e.preventDefault();
        setze(n);
        knoepfe[n].focus();
      });
      container.appendChild(b); knoepfe.push(b);
    });
    return { waehle: function (id) { for (var i = 0; i < eintraege.length; i++) if (eintraege[i].id === id) { setze(i); return; } } };
  }

  function start() {
    var svg = document.getElementById("pe-svg"), teileBox = document.getElementById("pe-teile"), detail = document.getElementById("pe-detail");
    var ansichtBox = document.getElementById("pe-ansichten"), flaeche = document.querySelector(".pe-arbeitsflaeche");
    if (!svg || !teileBox || !detail || !ansichtBox) return;
    var sockelWahl = document.getElementById("pe-sockel-wahl"), sockelDetail = document.getElementById("pe-sockel-detail");
    var formWahl = document.getElementById("pe-form-wahl"), formDetail = document.getElementById("pe-form-detail");
    var abschnittSockel = document.getElementById("pe-abschnitt-sockel"), abschnittForm = document.getElementById("pe-abschnitt-form");
    var hinweis = document.getElementById("pe-bildhinweis");
    var titel = document.getElementById("pe-titel"), einleitung = document.getElementById("pe-einleitung");

function markiere(id) {
      Array.prototype.forEach.call(svg.querySelectorAll(".pe-teil"), function (g) {
        var an = g.getAttribute("data-id") === id;
        g.classList.toggle("pe-aktiv", an);
        g.setAttribute("aria-pressed", an ? "true" : "false");
      });
      Array.prototype.forEach.call(svg.querySelectorAll(".pe-etikett, .pe-rahmen, .pe-rahmen-saum"), function (n) {
        n.classList.toggle("pe-aktiv", n.getAttribute("data-id") === id);
      });
    }

    function zeichne(ansicht, gruppeTeile) {
      svg.setAttribute("viewBox", aktuelleAnsicht === "mainboard" ? "0 0 420 480" : "0 0 780 480");
      svg.appendChild(zeichneDeko(aktuelleAnsicht));
      zeichenReihenfolge(ansicht.teile).forEach(function (t) {
        var g = svgEl("g", {
          "class": "pe-teil pe-teil-" + t.id + (t.grund ? " pe-grund" : ""),
          "data-id": t.id, role: "button", tabindex: "0",
          "aria-label": t.name, "aria-pressed": "false"
        });
        if (istAnschlussAnsicht(aktuelleAnsicht)) zeichneAnschlussTeil(t, g);
        else if (aktuelleAnsicht === "notebook") zeichneNotebookTeil(t, g); else zeichneDesktopTeil(t, g);
        g.addEventListener("click", function () { gruppeTeile.waehle(t.id); });
        g.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); gruppeTeile.waehle(t.id); return; }
          var parts = Array.prototype.slice.call(svg.querySelectorAll(".pe-teil"));
          var i = parts.indexOf(g);
          var n = naechsterIndex(i, e.key, parts.length);
          if (n < 0) return;
          e.preventDefault();
          gruppeTeile.waehle(parts[n].getAttribute("data-id"));
          parts[n].focus();
        });
        svg.appendChild(g);
      });
      svg.appendChild(zeichneKabel(aktuelleAnsicht));
      zeichneRahmen(svg, ansicht.teile);
      if (aktuelleAnsicht === "mainboard") zeichneMainboardLegende(svg, ansicht.teile, gruppeTeile.waehle);
      else if (!istAnschlussAnsicht(aktuelleAnsicht)) zeichneEtiketten(svg, ansicht.teile, aktuelleAnsicht, gruppeTeile.waehle);
    }

    function zeigeAnsicht(key) {
      var a = ANSICHTEN[key];
      if (!a) return;
      aktuelleAnsicht = key;
      [svg, teileBox, detail, sockelWahl, sockelDetail, formWahl, formDetail].forEach(function (n) { n.textContent = ""; });
      Array.prototype.forEach.call(ansichtBox.querySelectorAll("button"), function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-ansicht") === key ? "true" : "false");
      });
      titel.textContent = a.titel;
      einleitung.textContent = a.einleitung;
      var bildtext = document.getElementById("pe-bildtext");
      if (bildtext) bildtext.textContent = BILDTEXT[key] || "";
      if (hinweis) hinweis.textContent = key === "mainboard" ? HINWEIS_MAINBOARD : istAnschlussAnsicht(key) ? HINWEIS_SCHEMA : BILDHINWEIS + (key === "notebook" ? BILDHINWEIS_NOTEBOOK : "");
      var kuehlerKnopf = document.getElementById("pe-kuehler");
      if (kuehlerKnopf) kuehlerKnopf.hidden = istAnschlussAnsicht(key);
      document.title = a.titel + " (Entwurf)";
      /* Mainboard und Rückseite: Zeichnung in voller Breite, die Auswahl steht als Legende darunter. */
      var breit = key === "mainboard" || key === "rueckseite";
      if (flaeche) flaeche.classList.toggle("pe-breit", breit);
      teileBox.setAttribute("aria-label", breit ? "Legende: " + a.gruppe : a.gruppe);
      var gruppeTeile = baueGruppe(teileBox, a.teile, function (t) { markiere(t.id); zeigeDetail(detail, t, true); });
      if (key === "mainboard") {
        Array.prototype.forEach.call(teileBox.querySelectorAll("button"), function (b, i) { b.textContent = (i + 1) + ". " + a.teile[i].name; });
      }
      zeichne(a, gruppeTeile);
      abschnittSockel.hidden = true;
      abschnittForm.hidden = true;
      var rueck = document.getElementById("pe-abschnitt-rueck");
      if (rueck) rueck.hidden = true;
      if (SOCKEL.length) { baueGruppe(sockelWahl, SOCKEL, function (s) { zeigeDetail(sockelDetail, s); }); sockelDetail.textContent = "Wähle eine Bauform."; }
      if (key === "desktop" && FORMEN.length) { baueGruppe(formWahl, FORMEN, function (f) { zeigeDetail(formDetail, f); }); formDetail.textContent = "Wähle einen Formfaktor."; }
      gruppeTeile.waehle(a.teile[0].id);
    }

    Array.prototype.forEach.call(ansichtBox.querySelectorAll("button"), function (b) {
      b.addEventListener("click", function () { zeigeAnsicht(b.getAttribute("data-ansicht")); });
    });

    var ul = document.getElementById("pe-quellenliste");
    Object.keys(QUELLEN).forEach(function (k) {
      var li = el("li"), q = QUELLEN[k];
      li.appendChild(el("a", { href: q.url, rel: "noopener" }, q.titel));
      li.appendChild(document.createTextNode(" · abgerufen " + q.abruf + (q.vorlaeufig ? " · vorläufig, keine Norm" : "")));
      ul.appendChild(li);
    });
    var kuehler = document.getElementById("pe-kuehler");
    if (kuehler) kuehler.addEventListener("click", function () {
      var an = kuehler.getAttribute("aria-pressed") !== "true";
      kuehler.setAttribute("aria-pressed", an ? "true" : "false");
      kuehler.textContent = an ? "Kühlung wieder deckend" : "Kühlung durchsichtig";
      var zeichnung = svg.parentNode;
      if (zeichnung) zeichnung.classList.toggle("pe-kuehler-offen", an);
    });
    zeigeAnsicht("desktop");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})(typeof window !== "undefined" ? window : globalThis);
