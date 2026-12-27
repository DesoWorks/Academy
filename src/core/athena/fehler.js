"use strict";

/* Fehler der dokumentierten Plan-Nutzung. Keine Wiederholungsschleife bei Ablehnung.
   Quelle: developers.openai.com/siwc/token-sharing-open-source/errors-and-recovery, gelesen 27.12.2026. */

const EINMAL = new Set([
  "access_denied",
  "subscription_sharing_user_not_eligible",
  "subscription_sharing_unsupported_capability",
  "subscription_sharing_route_not_supported",
  "chatpass_v2_scope_not_authorized",
  "chatpass_v2_invalid_authorization_context"
]);

const SPAETER = new Set([
  "subscription_sharing_usage_unavailable",
  "subscription_sharing_user_unavailable"
]);

function codeAus(body) {
  if (!body || typeof body !== "object") return "";
  if (typeof body.error === "string") return body.error;
  if (body.error && typeof body.error.code === "string") return body.error.code;
  if (typeof body.code === "string") return body.code;
  return "";
}

function fehlerEinordnen(eingabe) {
  const quelle = eingabe || {};
  const status = Number(quelle.status) || 0;
  const code = quelle.oauthError || codeAus(quelle.body);
  if (code === "access_denied") {
    return { ok: false, code: "zugang-abgelehnt", wiederholen: false, zugangsdaten: "unberuehrt" };
  }
  if (code === "subscription_sharing_user_not_eligible") {
    return { ok: false, code: "konto-nicht-berechtigt", wiederholen: false, zugangsdaten: "behalten" };
  }
  if (code === "invalid_grant") {
    return { ok: false, code: "code-verbraucht", wiederholen: false, zugangsdaten: "client-behalten" };
  }
  if (SPAETER.has(code) || status === 503) {
    return { ok: false, code: "voruebergehend", wiederholen: false, spaeter: true, zugangsdaten: "behalten" };
  }
  if (status === 401 || code === "subscription_sharing_invalid_user") {
    return { ok: false, code: "berechtigung-fehlt", wiederholen: false, zugangsdaten: "behalten" };
  }
  if (status === 403 || EINMAL.has(code)) {
    return { ok: false, code: "berechtigung-fehlt", wiederholen: false, zugangsdaten: "behalten" };
  }
  if (status === 0 || code === "nicht-erreichbar" || code === "zeitueberschreitung") {
    return { ok: false, code: "nicht-erreichbar", wiederholen: false, spaeter: true, zugangsdaten: "behalten" };
  }
  return { ok: false, code: "anbieter", wiederholen: false, status: status || undefined };
}

module.exports = { fehlerEinordnen };
