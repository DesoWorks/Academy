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

const TEXTE = {
  "nutzung-nicht-verfuegbar": "Die Nutzung über Token-Sharing ist derzeit nicht verfügbar. Ob das Kontingent erschöpft ist, lässt sich daraus nicht ableiten.",
  "kontingent-erschoepft": "Der Anbieter meldet ein ausgeschöpftes Nutzungskontingent für diese Anfrage.",
  "anfragelimit": "Der Anbieter begrenzt die Anfragen. Bitte versuche es später erneut.",
  "berechtigung-fehlt": "Die Anmeldung oder die Berechtigung für diese Anfrage fehlt. Prüfe Konto und Freigabe.",
  "konto-nicht-berechtigt": "Dieses Konto ist für die Plan-Nutzung nicht freigeschaltet.",
  "zugang-abgelehnt": "Der Zugriff wurde abgelehnt.",
  "modell": "Das gewählte Modell oder die Reasoning-Stufe ist nicht verfügbar. Prüfe die Auswahl.",
  "nicht-erreichbar": "Die Verbindung zu OpenAI ist fehlgeschlagen. Prüfe die Netzwerkverbindung.",
  "voruebergehend": "Der Dienst ist vorübergehend nicht verfügbar.",
  "strom-unvollstaendig": "Die Antwort wurde nicht vollständig übertragen.",
  "gesperrt": "Während der Lernzielkontrolle ist der Lernassistent gesperrt.",
  "verworfen": "Die Anfrage wurde abgebrochen.",
  "konto-inaktiv": "Wähle in den Einstellungen ein angemeldetes Konto aus.",
  "anmelden-erneut": "Die Sitzung ist abgelaufen. Melde das verknüpfte Konto in den Einstellungen erneut an.",
  "erneuerung-zu-frueh": "Der Zugriff lässt sich noch nicht erneuern. Bitte versuche es später erneut.",
  "datenschutz-offen": "Bestätige zuerst den aktuellen Datenschutzhinweis.",
  "frage-ungueltig": "Sende genau eine Lernfrage mit 1 bis 400 Zeichen oder starte den Verbindungstest separat.",
  "anbieter": "Der Anbieter hat die Anfrage nicht erfolgreich beantwortet."
};

// Kein Freitext, keine Header und keine Fehlerobjekte aus dem Transport an den Renderer.
function tutorFehler(antwort) {
  const code = antwort?.code || "anbieter";
  const modell = /^(modell-|standard-nicht-|katalog-|reasoning-|effort-)/.test(code);
  const status = Number.isInteger(antwort?.status) ? antwort.status : 0;
  const rohcode = antwort?.rohcode || (status ? "HTTP_" + status : code);
  const message = (TEXTE[modell ? "modell" : code] || "Die Anfrage konnte nicht abgeschlossen werden.") + " (" + rohcode + ")";
  return { ok: false, code, rohcode, status, message, meldung: message, gesendet: antwort?.gesendet === true };
}

function codeAus(body) {
  if (!body || typeof body !== "object") return "";
  if (typeof body.error === "string") return body.error;
  if (body.error && typeof body.error.code === "string") return body.error.code;
  if (typeof body.code === "string") return body.code;
  if (typeof body.error?.type === "string") return body.error.type;
  return "";
}

function fehlerEinordnen(eingabe) {
  const quelle = eingabe || {};
  const status = Number(quelle.status) || 0;
  const wert = quelle.oauthError || codeAus(quelle.body) || quelle.code;
  const code = typeof wert === "string" && /^[a-zA-Z][a-zA-Z0-9_.-]{0,95}$/.test(wert) && !/^(?:sk-|eyJ)/.test(wert) ? wert : "";
  const fehler = einordnen(code, status, quelle.body?.error?.param);
  return { ...fehler, status, rohcode: code || (status ? "HTTP_" + status : fehler.code) };
}

function einordnen(code, status, param) {
  if (code === "access_denied") {
    return { ok: false, code: "zugang-abgelehnt", wiederholen: false, zugangsdaten: "unberuehrt" };
  }
  if (code === "subscription_sharing_user_not_eligible") {
    return { ok: false, code: "konto-nicht-berechtigt", wiederholen: false, zugangsdaten: "behalten" };
  }
  if (code === "invalid_grant") {
    return { ok: false, code: "code-verbraucht", wiederholen: false, zugangsdaten: "client-behalten" };
  }
  if (/^(?:insufficient_quota|quota_exceeded|usage_limit_reached|subscription_sharing_(?:usage|quota)(?:_limit)?_(?:exhausted|exceeded|reached))$/.test(code)) {
    return { ok: false, code: "kontingent-erschoepft", wiederholen: false };
  }
  if (/^(?:subscription_sharing_)?(?:usage|quota)_/.test(code)) {
    return { ok: false, code: "nutzung-nicht-verfuegbar", wiederholen: false };
  }
  if (/^(?:model_|invalid_model|unsupported_model|subscription_sharing_model_|unsupported_reasoning)/.test(code) ||
      ["model", "reasoning", "reasoning.effort"].includes(param)) {
    return { ok: false, code: "modell", wiederholen: false };
  }
  if (code === "rate_limit_exceeded" || status === 429) return { ok: false, code: "anfragelimit", wiederholen: false };
  if (code === "subscription_sharing_user_unavailable" || status === 503) {
    return { ok: false, code: "voruebergehend", wiederholen: false, spaeter: true, zugangsdaten: "behalten" };
  }
  if (status === 401 || code === "subscription_sharing_invalid_user") {
    return { ok: false, code: "berechtigung-fehlt", wiederholen: false, zugangsdaten: "behalten" };
  }
  if (status === 403 || EINMAL.has(code) || ["permission_denied", "insufficient_permissions", "invalid_api_key", "invalid_token"].includes(code)) {
    return { ok: false, code: "berechtigung-fehlt", wiederholen: false, zugangsdaten: "behalten" };
  }
  if ([0, 408, 504].includes(status) || code === "nicht-erreichbar" || code === "zeitueberschreitung") {
    return { ok: false, code: "nicht-erreichbar", wiederholen: false, spaeter: true, zugangsdaten: "behalten" };
  }
  return { ok: false, code: "anbieter", wiederholen: false, status: status || undefined };
}

module.exports = { fehlerEinordnen, tutorFehler };
