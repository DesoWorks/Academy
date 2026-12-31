"use strict";
(function () {
  // Kein HTML-Parser: ausschließlich feste Elemente und Textknoten. Auch im Code
  // werden aktive Markierungen entfernt. Die Textfilter sind keine Vertrauensgrenze.
  function passiv(text) {
    return text.replace(/<(script|iframe)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi, "")
      .replace(/<\/?(?:script|iframe|object|embed|svg|img|link|style|meta|form|a)\b[^>]*>/gi, "")
      .replace(/\bon[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      .replace(/\bjavascript\s*:[^\s<>]*/gi, "");
  }

  function rendereTutorMarkdown(text, doc = document) {
    const wurzel = doc.createElement("div");
    wurzel.className = "athena-markdown";
    const zeilen = passiv(String(text ?? "").replace(/\r\n?/g, "\n")).split("\n");
    function kind(eltern, name) {
      const el = doc.createElement(name);
      eltern.appendChild(el);
      return el;
    }
    function inline(el, wert) {
      const muster = /`([^`\n]+)`|\*\*([^*\n]+)\*\*|__([^_\n]+)__|\*([^*\n]+)\*|\b_([^_\n]+)_\b/g;
      let start = 0;
      for (const treffer of wert.matchAll(muster)) {
        if (treffer.index > start) el.appendChild(doc.createTextNode(wert.slice(start, treffer.index)));
        const [, code, fett, stark, kursiv, betont] = treffer;
        const knoten = kind(el, code ? "code" : fett || stark ? "strong" : "em");
        knoten.textContent = code || fett || stark || kursiv || betont;
        start = treffer.index + treffer[0].length;
      }
      if (start < wert.length) el.appendChild(doc.createTextNode(wert.slice(start)));
    }
    function zellen(zeile) {
      return zeile.trim().replace(/^\||\|$/g, "").split("|").map(wert => wert.trim());
    }
    function spalten(i) {
      if (!zeilen[i].includes("|") || !zeilen[i + 1]?.includes("|")) return 0;
      const trenner = zellen(zeilen[i + 1]);
      return trenner.length >= 2 && trenner.length <= 16 && trenner.every(z => /^:?-{3,}:?$/.test(z))
        && zellen(zeilen[i]).length === trenner.length ? trenner.length : 0;
    }
    const punkt = /^\s*(?:[-+*]|(\d+)[.)])\s+(.+)$/;
    const titel = /^\s*(#{1,6})\s+(.+)$/;
    const zaun = /^\s*```(.*)$/;
    let i = 0;
    while (i < zeilen.length) {
      const zeile = zeilen[i];
      if (!zeile.trim()) { i++; continue; }
      const block = zeile.match(zaun);
      const kopf = zeile.match(titel);
      const liste = zeile.match(punkt);
      const breite = spalten(i);
      if (block || /^(?: {4}|\t)/.test(zeile) && !liste) {
        const pre = kind(wurzel, "pre");
        pre.className = block?.[1].trim() === "schema" ? "athena-schema" : "athena-code";
        pre.style.whiteSpace = "pre";
        pre.style.overflowX = "auto";
        const code = kind(pre, "code");
        code.style.fontFamily = "ui-monospace, Consolas, monospace";
        const inhalt = [];
        if (block) {
          i++;
          while (i < zeilen.length && !/^\s*```\s*$/.test(zeilen[i])) inhalt.push(zeilen[i++]);
          if (i < zeilen.length) i++;
        } else {
          while (i < zeilen.length && /^(?: {4}|\t)/.test(zeilen[i])) inhalt.push(zeilen[i++].replace(/^(?: {4}|\t)/, ""));
        }
        code.textContent = inhalt.join("\n");
      } else if (kopf) {
        inline(kind(wurzel, "h" + Math.min(6, kopf[1].length + 2)), kopf[2]);
        i++;
      } else if (breite) {
        const rahmen = kind(wurzel, "div");
        rahmen.className = "athena-tabelle";
        rahmen.style.overflowX = "auto";
        const tabelle = kind(rahmen, "table");
        const reihe = kind(kind(tabelle, "thead"), "tr");
        for (const zelle of zellen(zeile)) inline(kind(reihe, "th"), zelle);
        const rumpf = kind(tabelle, "tbody");
        i += 2;
        while (i < zeilen.length && zeilen[i].includes("|")) {
          const werte = zellen(zeilen[i]);
          if (werte.length !== breite) break;
          const tr = kind(rumpf, "tr");
          for (const zelle of werte) inline(kind(tr, "td"), zelle);
          i++;
        }
      } else if (liste) {
        const gruppe = kind(wurzel, liste[1] ? "ol" : "ul");
        while (i < zeilen.length) {
          const eintrag = zeilen[i].match(punkt);
          if (!eintrag || Boolean(eintrag[1]) !== Boolean(liste[1])) break;
          inline(kind(gruppe, "li"), eintrag[2]);
          i++;
        }
      } else {
        const absatz = kind(wurzel, "p");
        absatz.style.whiteSpace = "pre-wrap";
        const start = i++;
        while (i < zeilen.length && zeilen[i].trim() && !/^(?: {4}|\t)/.test(zeilen[i]) &&
          !zaun.test(zeilen[i]) && !titel.test(zeilen[i]) && !punkt.test(zeilen[i]) && !spalten(i)) i++;
        inline(absatz, zeilen.slice(start, i).join("\n"));
      }
    }
    return wurzel;
  }
  if (typeof module !== "undefined" && module.exports) module.exports = { rendereTutorMarkdown };
  if (typeof window !== "undefined") window.rendereTutorMarkdown = rendereTutorMarkdown;
})();
