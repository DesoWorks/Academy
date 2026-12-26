"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { Readable } = require("node:stream");
const { protocol } = require("electron");
const { CSP, MODULE_CSP, resolveAcademyPath, mimeFor } = require("./protocol-path");

const BRIDGE = '<script src="/__desktop/bridge.js"></script>';
const HOST_LINKS = '<link rel="stylesheet" href="/__academy/design-tokens.css"><link rel="stylesheet" href="/__academy/host.css"><link rel="stylesheet" href="/__academy/learn/learn.css">';
const THEME_PARAM = "academy-theme";
const THEMES = Object.freeze(["hell", "dunkel", "kontrast"]);
const THEME_FALLBACK = "hell";
const ACCENTS = Object.freeze(["standard", "industrial-dark", "steel-blue", "forest-green", "champagne-sand", "bordeaux-pearl", "comic-breeze", "retro"]);
const SCALES = Object.freeze(["100", "125", "150", "200"]);
const LEADING = Object.freeze(["normal", "weit"]);
const FONTS = Object.freeze(["standard", "comic", "segoe"]);
const HTML_ROOT = /<html(?=[\s>\/])((?:"[^"]*"|'[^']*'|[^>"'])*)>/i;
const ATTRIBUTE = /\s+([^\s"'<>\/=]+)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?/g;
const HOST_ASSETS = {
  "/__academy/design-tokens.css": "design-tokens.css",
  "/__academy/host.css": "host.css",
  "/__academy/learn/learn.css": "learn/learn.css",
  "/__academy/learn/machine.js": "learn/machine.js",
  "/__academy/learn/order.js": "learn/order.js",
  "/__academy/learn/round.js": "learn/round.js",
  "/__academy/learn/render.js": "learn/render.js",
  "/__academy/learn/update-state.js": "learn/update-state.js",
  "/__academy/fehlerbericht.js": "fehlerbericht.js",
  "/__academy/ki-kern.js": "ki-kern.js"
};
const MELDUNG_SCRIPT = '<script src="/__academy/fehlerbericht.js"></script>';
const KI_SCRIPT = '<script src="/__academy/ki-kern.js"></script>';
const DISPLAY_ATTRS = ["data-academy-accent", "data-academy-scale", "data-academy-leading", "data-academy-font"];

function declareScheme() {
  protocol.registerSchemesAsPrivileged([
    {
      scheme: "academy",
      privileges: {
        standard: true,
        secure: true,
        supportFetchAPI: true,
        corsEnabled: true,
        stream: true,
        codeCache: true
      }
    }
  ]);
}

function policy(value) {
  if (process.env.ACADEMY_CSP_OFF !== "1" || process.env.ACADEMY_BULKHEAD_PROBE !== "1") return value;
  try {
    if (require("electron").app.isPackaged === true) return value;
  } catch (error) {
    return value;
  }
  return "";
}

function injectBridge(html) {
  if (/<head[^>]*>/i.test(html)) {
    return html.replace(/<head[^>]*>/i, (match) => `${match}${BRIDGE}`);
  }
  return BRIDGE + html;
}

function injectHost(html) {
  const source = String(html);
  if (/<\/head>/i.test(source)) {
    return source.replace(/<\/head>/i, `${HOST_LINKS}</head>`);
  }
  return HOST_LINKS + source;
}

function injectWorkshopHost(html) {
  const source = String(html);
  if (source.includes("/__academy/host.css")) return source;
  const link = '<link rel="stylesheet" href="/__academy/host.css">';
  if (/<\/head>/i.test(source)) return source.replace(/<\/head>/i, `${link}</head>`);
  return link + source;
}

function injectMeldung(html) {
  const source = String(html);
  if (hatMeldung(source)) return source;
  if (/<\/body>/i.test(source)) return source.replace(/<\/body>/i, `${MELDUNG_SCRIPT}</body>`);
  return source + MELDUNG_SCRIPT;
}

// Eine Seite gilt als versorgt, wenn sie den Melde-Skript-Tag, den neuen
// Meldeknopf oder den Legacy-Meldeknopf (button#fehler mit aria-controls="meldung")
// schon besitzt. Ein reiner Inhaltsabschnitt mit id="fehler" zählt nicht.
function hatMeldung(source) {
  if (source.includes("/__academy/fehlerbericht.js")) return true;
  if (/\bid\s*=\s*["']academy-meldung["']/i.test(source)) return true;
  const buttons = source.match(/<button\b[^>]*>/gi) || [];
  return buttons.some((tag) =>
    /\bid\s*=\s*["']fehler["']/i.test(tag) && /\baria-controls\s*=\s*["']meldung["']/i.test(tag)
  );
}

function injectKi(html) {
  const source = String(html);
  if (source.includes("/__academy/ki-kern.js")) return source;
  if (/<\/body>/i.test(source)) return source.replace(/<\/body>/i, `${KI_SCRIPT}</body>`);
  return source + KI_SCRIPT;
}

function themeFromUrl(url) {
  let values;
  try {
    values = url.searchParams.getAll(THEME_PARAM);
  } catch (error) {
    return THEME_FALLBACK;
  }
  if (values.length !== 1) return THEME_FALLBACK;
  const match = THEMES.find((theme) => theme === values[0]);
  return match || THEME_FALLBACK;
}

function oneParam(url, name, allow, fallback) {
  let values;
  try {
    values = url.searchParams.getAll(name);
  } catch (error) {
    return fallback;
  }
  if (values.length !== 1) return fallback;
  return allow.includes(values[0]) ? values[0] : fallback;
}

function applyTheme(html, theme) {
  const source = String(html);
  const literal = THEMES.find((entry) => entry === theme) || THEME_FALLBACK;
  return source.replace(HTML_ROOT, (whole, attributes) => {
    const kept = attributes.replace(ATTRIBUTE, (token, name) =>
      name.toLowerCase() === "data-academy-theme" ? "" : token
    );
    return `<html${kept} data-academy-theme="${literal}">`;
  });
}

function applyDisplay(html, url) {
  const themed = applyTheme(html, themeFromUrl(url));
  const accent = oneParam(url, "academy-accent", ACCENTS, "standard");
  const scale = oneParam(url, "academy-scale", SCALES, "100");
  const leading = oneParam(url, "academy-leading", LEADING, "normal");
  const font = oneParam(url, "academy-font", FONTS, "standard");
  return themed.replace(HTML_ROOT, (whole, attributes) => {
    const kept = attributes.replace(ATTRIBUTE, (token, name) =>
      DISPLAY_ATTRS.includes(name.toLowerCase()) ? "" : token
    );
    return `<html${kept} data-academy-accent="${accent}" data-academy-scale="${scale}" data-academy-leading="${leading}" data-academy-font="${font}">`;
  });
}

function serveHostAsset(options, url) {
  const name = HOST_ASSETS[url.pathname];
  if (!name) return null;
  const root = options.desktopRoot;
  if (!root) return new Response("Nicht gefunden", { status: 404 });
  const resolved = path.resolve(root, name);
  const rootResolved = path.resolve(root);
  if (resolved !== rootResolved && !resolved.startsWith(rootResolved + path.sep)) {
    return new Response("Anfrage abgelehnt", { status: 403 });
  }
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    return new Response("Nicht gefunden", { status: 404 });
  }
  return new Response(fs.readFileSync(resolved), {
    headers: {
      "content-type": mimeFor(resolved),
      "content-security-policy": policy(MODULE_CSP),
      "x-content-type-options": "nosniff",
      "cache-control": "no-store"
    }
  });
}

function serveWorkshop(options, url) {
  if (options.packaged === true || !options.workshopRoot) {
    return new Response("Nicht verfügbar", { status: 404 });
  }
  if (url.pathname.startsWith("/__academy/")) {
    return serveHostAsset(options, url) || new Response("Nicht gefunden", { status: 404 });
  }
  let file;
  try {
    file = resolveAcademyPath(options.workshopRoot, url.pathname === "/" ? "/index.html" : url.pathname);
  } catch (error) {
    return new Response("Anfrage abgelehnt", { status: 403 });
  }
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
    return new Response("Nicht gefunden", { status: 404 });
  }
  const headers = {
    "content-type": mimeFor(file),
    "content-security-policy": policy(MODULE_CSP),
    "x-content-type-options": "nosniff",
    "cache-control": "no-store"
  };
  if (path.extname(file).toLowerCase() === ".html") {
    const page = injectMeldung(injectWorkshopHost(fs.readFileSync(file, "utf8")));
    return new Response(applyDisplay(applyTheme(page, themeFromUrl(url)), url), { headers });
  }
  return new Response(Readable.toWeb(fs.createReadStream(file)), { headers });
}

function serveModule(options, url) {
  const hostAsset = serveHostAsset(options, url);
  if (hostAsset) return hostAsset;
  const resolve = options.resolveModuleFile;
  if (typeof resolve !== "function") return new Response("Unbekannter Host", { status: 404 });
  let id;
  try {
    id = decodeURIComponent(url.hostname);
  } catch (error) {
    return new Response("Ungültige Adresse", { status: 400 });
  }
  const file = resolve(id, url.pathname);
  if (!file) return new Response("Nicht gefunden", { status: 404 });
  const headers = {
    "content-type": mimeFor(file),
    "content-security-policy": policy(MODULE_CSP),
    "x-content-type-options": "nosniff",
    "cache-control": "no-store"
  };
  if (path.extname(file).toLowerCase() === ".html") {
    const page = injectKi(injectMeldung(injectHost(fs.readFileSync(file, "utf8"))));
    return new Response(applyDisplay(page, url), { headers });
  }
  return new Response(Readable.toWeb(fs.createReadStream(file)), { headers });
}

function registerProtocol(options) {
  const contentRoot = options.contentRoot;
  const desktopRoot = options.desktopRoot;
  protocol.handle("academy", (request) => {
    let url;
    try {
      url = new URL(request.url);
    } catch (error) {
      return new Response("Ungültige Adresse", { status: 400 });
    }
    if (url.hostname === "werkstatt") return serveWorkshop(options, url);
    if (url.hostname !== "app") return serveModule(options, url);
    const pathname = url.pathname;
    try {
      if (pathname === "/__desktop/bridge.js" || pathname.startsWith("/__desktop/")) {
        const file = resolveAcademyPath(desktopRoot, pathname.replace(/^\/__desktop\//, ""));
        if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
          return new Response("Nicht gefunden", { status: 404 });
        }
        return new Response(fs.readFileSync(file), {
          headers: {
            "content-type": mimeFor(file),
            "content-security-policy": policy(CSP),
            "x-content-type-options": "nosniff"
          }
        });
      }
      const relative = pathname.replace(/^\/+/, "");
      if (/^(?:\.git|desktop|node_modules)(?:\/|$)/i.test(relative)) {
        return new Response("Nicht verfügbar", { status: 403 });
      }
      const file = resolveAcademyPath(contentRoot, pathname === "/" ? "/home.html" : pathname);
      if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
        return new Response("Nicht gefunden", { status: 404 });
      }
      const headers = {
        "content-type": mimeFor(file),
        "x-content-type-options": "nosniff"
      };
      headers["content-security-policy"] = policy(CSP);
      if (path.extname(file).toLowerCase() === ".html") {
        const html = injectBridge(fs.readFileSync(file, "utf8"));
        return new Response(html, { headers });
      }
      return new Response(Readable.toWeb(fs.createReadStream(file)), { headers });
    } catch (error) {
      const status = error.code === "traversal" || error.code === "bad-path" ? 403 : 500;
      return new Response("Anfrage abgelehnt", { status });
    }
  });
}

module.exports = {
  declareScheme,
  registerProtocol,
  injectBridge,
  injectHost,
  injectWorkshopHost,
  injectMeldung,
  injectKi,
  applyTheme,
  applyDisplay,
  themeFromUrl,
  THEMES,
  ACCENTS,
  THEME_PARAM
};
