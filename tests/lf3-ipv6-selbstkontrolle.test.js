"use strict";
/* LF3 J2: Fachliche Prüfung der freiwilligen IPv6-Selbstkontrolle (Zählfall der Nullgruppen). */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const HTML = path.join(__dirname, "..", "modules", "it-systemintegration", "web", "module", "lf3-ipv6.html");

/* Längste Folge aufeinanderfolgender Nullgruppen einer vollständig ausgeschriebenen IPv6-Adresse. */
function nullFolge(adresse) {
  let best = 0, lauf = 0;
  for (const g of adresse.split(":")) { lauf = /^0+$/.test(g) ? lauf + 1 : 0; best = Math.max(best, lauf); }
  return best;
}
function kuerzen(adresse) {
  const gruppen = adresse.split(":").map((g) => g.replace(/^0+(?=.)/, ""));
  const text = gruppen.join(":");
  return text.replace(/(^|:)0(:0)+(:|$)/, "::").replace(/:{3,}/, "::");
}

test("Selbstkontrolle 1: acht Gruppen, fünf aufeinanderfolgende Nullgruppen, Ergebnis 2001:db8::1", () => {
  const html = fs.readFileSync(HTML, "utf8");
  const m = html.match(/<summary>1\. Kürze ([0-9a-f:]+)\.<\/summary>\s*<p>([^<]+)<\/p>/i);
  assert.ok(m, "Selbstkontrolle 1 nicht gefunden");
  const [, adresse, erklaerung] = m;
  assert.equal(adresse.split(":").length, 8);
  assert.equal(nullFolge(adresse), 5);
  assert.equal(kuerzen(adresse), "2001:db8::1");
  assert.match(erklaerung, /^2001:db8::1\./);
  assert.match(erklaerung, /fünf aufeinanderfolgenden Nullgruppen/);
  assert.doesNotMatch(erklaerung, /sechs/);
});
