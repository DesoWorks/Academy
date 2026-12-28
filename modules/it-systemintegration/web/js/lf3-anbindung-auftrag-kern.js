/* Lernfeld 3: Praxisauftrag „Arbeitsplatz anbinden und nachweisen“. Reine Daten und Bewertung.
 * Keine Netzwerkzugriffe, keine echten Befehle, keine Speicherung, kein Freitext.
 * Alle Ausgaben sind gespeicherte, frei erfundene Beispielausgaben. */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.LF3_ANBINDUNG = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  /* ---------- IPv4-Hilfen ---------- */
  function zuZahl(ip) {
    var teile = String(ip).split(".");
    if (teile.length !== 4) throw new Error("Keine IPv4-Adresse: " + ip);
    return teile.reduce(function (summe, teil) {
      var n = Number(teil);
      if (!/^\d{1,3}$/.test(teil) || n > 255) throw new Error("Keine IPv4-Adresse: " + ip);
      return summe * 256 + n;
    }, 0);
  }
  function zuText(zahl) {
    return [24, 16, 8, 0].map(function (s) { return Math.floor(zahl / Math.pow(2, s)) % 256; }).join(".");
  }
  function blockGroesse(praefix) { return Math.pow(2, 32 - praefix); }
  function maske(praefix) { return zuText(Math.pow(2, 32) - blockGroesse(praefix)); }
  function netzadresse(ip, praefix) { var g = blockGroesse(praefix); return zuText(Math.floor(zuZahl(ip) / g) * g); }
  function broadcast(ip, praefix) { return zuText(zuZahl(netzadresse(ip, praefix)) + blockGroesse(praefix) - 1); }
  function imNetz(ip, netz, praefix) { return netzadresse(ip, praefix) === netzadresse(netz, praefix); }
  function linkLocal(ip) { return netzadresse(ip, 16) === "169.254.0.0"; }
  /* Rolle einer Adresse im geplanten Netz: netz, broadcast, nutzbar oder ausserhalb. */
  function rolle(ip, netz, praefix) {
    if (!imNetz(ip, netz, praefix)) return "ausserhalb";
    if (ip === netzadresse(netz, praefix)) return "netz";
    if (ip === broadcast(netz, praefix)) return "broadcast";
    return "nutzbar";
  }

  /* Prüft eine Client-Konfiguration gegen den Plan. Leere Liste = passt zum Plan.
   * Die Vergabeart gehört dazu: statisch eingetragen in einem DHCP-Segment passt nicht und umgekehrt. */
  function pruefeKonfiguration(ist, plan) {
    var befunde = [];
    if (!ist.adresse || linkLocal(ist.adresse)) return ["dhcp-ohne-antwort"];
    if (plan.vergabe && ist.quelle !== plan.vergabe) befunde.push("vergabe");
    if (ist.praefix !== plan.praefix) befunde.push("praefix");
    var r = rolle(ist.adresse, plan.netz, plan.praefix);
    if (r !== "nutzbar") befunde.push("adresse-" + r);
    else if (plan.belegt && plan.belegt.indexOf(ist.adresse) !== -1) befunde.push("adresse-vergeben");
    else if (plan.vergabe === "statisch" && ist.adresse !== plan.zugewiesen) befunde.push("adresse-nicht-zugewiesen");
    if (!ist.gateway || !imNetz(ist.gateway, plan.netz, plan.praefix)) befunde.push("gateway-ausserhalb");
    else if (ist.gateway !== plan.gateway) befunde.push("gateway-falsch");
    if (ist.dns !== plan.dns) befunde.push("dns");
    return befunde;
  }

  /* Wohin geht der Rahmen? Lokales Ziel: ARP für das Ziel. Sonst ARP für das Gateway. Die Ziel-IP bleibt. */
  function naechsterEmpfaenger(ist, zielIp) {
    var lokal = imNetz(zielIp, ist.adresse, ist.praefix);
    return { lokal: lokal, arpFuer: lokal ? zielIp : ist.gateway, zielIp: zielIp };
  }

  /* Dienstnachweis: alle Stufen bis zum richtigen Inhalt auf dem gemeldeten Pfad. */
  var STUFEN = ["dns", "tcp", "tls", "pfad", "status", "inhalt"];
  function dienstNachweis(ergebnis, soll) {
    var fehlend = [];
    if (ergebnis.dnsWert !== soll.zielIp) fehlend.push("dns");
    if (ergebnis.tcp !== "aufgebaut") fehlend.push("tcp");
    if (ergebnis.tls !== "gueltig") fehlend.push("tls");
    if (ergebnis.pfad !== soll.pfad) fehlend.push("pfad");
    if (ergebnis.status !== 200) fehlend.push("status");
    if (ergebnis.inhalt !== soll.inhalt) fehlend.push("inhalt");
    return { erbracht: fehlend.length === 0, fehlend: fehlend };
  }

  /* Anzeige: Adresse und Maske getrennt, nie gemischt. */
  function konfigZeilen(ist) {
    if (!ist.link) return ["Verbindungsstatus: getrennt"];
    return [
      "Verbindungsstatus: verbunden",
      "Herkunft: " + (ist.quelle === "dhcp" ? "DHCP-Lease" : ist.quelle === "statisch" ? "statisch eingetragen" : "selbst vergeben, keine DHCP-Antwort"),
      "IPv4: " + ist.adresse,
      "Maske: " + maske(ist.praefix) + " (/" + ist.praefix + ")",
      "Gateway: " + (ist.gateway || "keins"),
      "DNS-Server: " + (ist.dns || "keiner")
    ];
  }
  function dienstZeilen(e, soll) {
    return [
      "DNS-Anfrage " + soll.name + ": " + (e.dnsWert ? "Antwort " + e.dnsWert : "keine Antwort"),
      "TCP " + e.dnsWert + ":443: " + (e.tcp === "aufgebaut" ? "Verbindung aufgebaut" : e.tcp),
      "TLS: " + (e.tls === "gueltig" ? "Zertifikat gültig für " + soll.name : e.tls),
      "HTTP GET " + e.pfad + ": Status " + e.status,
      "Angezeigter Seitentitel: „" + e.inhalt + "“"
    ];
  }

  /* ---------- Fälle ---------- */
  var PLAN_BUERO = { netz: "10.40.8.0", praefix: 24, vergabe: "dhcp", gateway: "10.40.8.1", dns: "10.40.8.2", belegt: ["10.40.8.1", "10.40.8.2"] };
  var PLAN_MOBIL = { netz: "10.40.12.0", praefix: 24, vergabe: "dhcp", gateway: "10.40.12.1", dns: "10.40.8.2", belegt: ["10.40.12.1"] };
  var PLAN_LABOR = { netz: "192.168.20.32", praefix: 27, vergabe: "statisch", zugewiesen: "192.168.20.45", gateway: "192.168.20.33", dns: "192.168.20.34", belegt: ["192.168.20.33", "192.168.20.34"] };
  var TICKET = { name: "tickets.firma.test", zielIp: "10.40.9.20", pfad: "/tickets/start", inhalt: "Ticketübersicht" };
  var WIKI = { name: "wiki.labor.test", zielIp: "192.168.20.80", pfad: "/raum/plan", inhalt: "Raumplan Labor" };

  var AUSGABEN = {
    a1: { link: true, quelle: "linklocal", adresse: "169.254.88.12", praefix: 16, gateway: "", dns: "" },
    a2: { link: true, quelle: "dhcp", adresse: "10.40.8.57", praefix: 24, gateway: "10.40.8.1", dns: "10.40.8.2" },
    aDienst: { dnsWert: "10.40.9.20", tcp: "aufgebaut", tls: "gueltig", pfad: "/tickets/start", status: 200, inhalt: "Ticketübersicht" },
    b1: { link: true, quelle: "statisch", adresse: "192.168.20.45", praefix: 24, gateway: "192.168.20.65", dns: "192.168.20.34" },
    b2: { link: true, quelle: "statisch", adresse: "192.168.20.45", praefix: 27, gateway: "192.168.20.33", dns: "192.168.20.34" },
    bDienst: { dnsWert: "192.168.20.80", tcp: "aufgebaut", tls: "gueltig", pfad: "/raum/plan", status: 200, inhalt: "Raumplan Labor" },
    c1: { link: true, quelle: "dhcp", adresse: "10.40.12.71", praefix: 24, gateway: "10.40.12.1", dns: "10.40.8.2" },
    cDienst: { dnsWert: "10.40.9.20", tcp: "aufgebaut", tls: "gueltig", pfad: "/tickets/start", status: 200, inhalt: "Wartungsarbeiten – Dienst vorübergehend nicht verfügbar" }
  };

  function o(id, text, richtig, erklaerung, zusatz) {
    var opt = { id: id, text: text, richtig: richtig, erklaerung: erklaerung };
    if (zusatz) Object.keys(zusatz).forEach(function (k) { opt[k] = zusatz[k]; });
    return opt;
  }
  function w(wert, text) { return { wert: String(wert), text: text || String(wert) }; }

  var FAELLE = [
    {
      id: "dhcp", titel: "Fall 1 · Arbeitsplatz AP-14 per LAN und DHCP", ergebnis: "abgeschlossen",
      auftrag: "Der stationäre PC AP-14 in Büro 2.14 soll das interne Ticketsystem nutzen. AP-14 hat einen Netzwerkanschluss, aber kein WLAN-Modul.",
      plan: [
        "Segment Büro: 10.40.8.0/24, Adressvergabe per DHCP. Gateway 10.40.8.1, DNS-Server 10.40.8.2.",
        "Ticketsystem: https://tickets.firma.test/tickets/start (10.40.9.20, hinter dem Router). Rückroute und Freigabe für das Büro-Segment sind vorhanden.",
        "Abnahme: Die Seite „Ticketübersicht“ wird auf AP-14 angezeigt."
      ],
      zugaenge: [
        "LAN-Dose B-214 in Büro 2.14: freigegeben für das Büro-Segment.",
        "Firmen-WLAN mit Profil FIRMA-INTERN: freigegeben für mobile Geräte.",
        "Gast-WLAN: nur Internetzugang, für interne Dienste nicht zugelassen."
      ],
      plandaten: PLAN_BUERO, soll: TICKET,
      schritte: [
        { id: "zugang", frage: "Welchen Zugang wählst du für AP-14?", optionen: [
          o("wlan", "Firmen-WLAN FIRMA-INTERN.", false, "Das Profil ist freigegeben, aber AP-14 hat kein WLAN-Modul. Der Auftrag lässt sich so nicht umsetzen."),
          o("gast", "Gast-WLAN, weil es ohne Profil funktioniert.", false, "Das Gastnetz bietet nur Internetzugang und ist für interne Dienste nicht zugelassen."),
          o("lan", "LAN-Dose B-214, weil sie für das Büro-Segment freigegeben ist und AP-14 einen Netzwerkanschluss hat.", true, "Passt zum Gerät und zur Freigabe.")
        ]},
        { id: "vergabe", frage: "Wie erhält AP-14 seine Adresse?", optionen: [
          o("frei", "Eine Adresse, die gerade auf Ping nicht antwortet, statisch eintragen.", false, "Ein fehlender Ping beweist nicht, dass eine Adresse frei ist. Ohne Zuweisung droht ein Konflikt mit anderen Geräten oder dem DHCP-Bereich."),
          o("dhcp", "Per DHCP, wie im Plan für das Büro-Segment vorgesehen.", true, "Der Plan sieht DHCP vor. Es gibt keine ausdrückliche statische Zuweisung."),
          o("gw", "Die Adresse des Gateways übernehmen, weil sie sicher im Netz liegt.", false, "10.40.8.1 ist das Gateway und damit vergeben. Doppelte Adressen stören beide Geräte.")
        ]},
        { id: "befund1", frage: "Gespeicherte Ausgabe nach dem Einstecken. Welcher Befund ist sachlich?", ausgabe: { art: "konfig", daten: AUSGABEN.a1 }, optionen: [
          o("linklocal", "Der Link steht. AP-14 hat keine DHCP-Antwort erhalten und sich eine Link-Local-Adresse selbst gegeben. Die Ursache ist offen.", true, "169.254.0.0/16 ist ein Indiz für eine fehlende DHCP-Antwort, kein Beweis für einen Serverausfall."),
          o("server", "Der DHCP-Server ist ausgefallen.", false, "Das ist eine Vermutung. Port, Segment oder Weg zum Server können ebenso die Ursache sein."),
          o("kabel", "Das Kabel ist nicht eingesteckt.", false, "Der Verbindungsstatus ist „verbunden“. Der Link steht; es fehlt die Adressvergabe.")
        ]},
        { id: "naechste", frage: "Was prüfst du als Nächstes, ohne selbst Systeme zu ändern?", optionen: [
          o("statisch", "Eine Adresse aus 10.40.8.0/24 statisch eintragen, damit es weitergeht.", false, "Ohne Zuweisung keine statische Adresse. Außerdem bleibt die eigentliche Ursache verdeckt."),
          o("neustart", "Den DHCP-Server neu starten lassen.", false, "Dafür gibt es keinen Beleg. Ein Neustart betrifft alle Clients und ist kein erster Prüfschritt."),
          o("patch", "In der Patch- und Portliste nachsehen, welchem Segment Dose B-214 tatsächlich zugeordnet ist.", true, "Link ohne Adresse passt zu einem Anschluss im falschen oder ungenutzten Segment. Das lässt sich ohne Eingriff nachsehen.")
        ]},
        { id: "befund2", frage: "Laut Portliste lag B-214 in einem ungenutzten Segment. Die zuständige Netzwerkadministration hat die Zuordnung laut Plan korrigiert, AP-14 hat erneut eine Adresse angefordert. Passt die neue Ausgabe zum Plan?", ausgabe: { art: "konfig", daten: AUSGABEN.a2 }, optionen: [
          o("gateway", "Nein, das Gateway liegt außerhalb des Netzes.", false, "10.40.8.1 liegt in 10.40.8.0/24 und entspricht dem Plan."),
          o("passt", "Ja. Adresse aus dem DHCP-Lease im nutzbaren Bereich, /24, Gateway 10.40.8.1 und DNS 10.40.8.2 wie geplant.", true, "Soll und Ist stimmen überein. Das ist aber noch kein Dienstnachweis."),
          o("fertig", "Ja, damit ist der Auftrag abgeschlossen.", false, "Die Konfiguration passt. Abgenommen wird aber die angezeigte Ticketübersicht.")
        ]},
        { id: "nachweis", frage: "Gespeicherte Prüfung des Dienstes. Ist der Nachweis erbracht?", ausgabe: { art: "dienst", daten: AUSGABEN.aDienst }, optionen: [
          o("link", "Ja, schon der verbundene Link war der Nachweis.", false, "Der Link belegt nur die physische Verbindung."),
          o("status", "Nein, ein Status 200 reicht grundsätzlich nie.", false, "Status 200 allein reicht nicht. Hier ist aber auch der erwartete Inhalt belegt."),
          o("ja", "Ja. Name aufgelöst zum Sollwert, TCP und TLS stehen, der gemeldete Pfad liefert Status 200 mit der Ticketübersicht.", true, "Alle Stufen bis zum richtigen Inhalt sind belegt.", { nachweis: true })
        ]},
        { id: "uebergabe", frage: "Welche Übergabe schließt den Auftrag sachlich ab?", optionen: [
          o("kurz", "Netzwerk geht wieder.", false, "Ohne Ausgangslage, Maßnahme und Nachweis lässt sich nichts nachvollziehen."),
          o("voll", "Soll: AP-14 nutzt das Ticketsystem. Ausgangslage: Link verbunden, 169.254.88.12/16, keine DHCP-Antwort. Maßnahme: Segment von B-214 laut Plan korrigiert. Nachweis: Lease 10.40.8.57/24, Ticketübersicht angezeigt. Offen: keiner.", true, "Wer übernimmt, sieht Soll, Ausgangslage, Maßnahme, Nachweis und offenen Punkt."),
          o("schuld", "DHCP-Server war kaputt, jetzt läuft er.", false, "Das widerspricht den Befunden: Die Ursache lag in der Segmentzuordnung des Anschlusses.")
        ]}
      ]
    },
    {
      id: "statisch", titel: "Fall 2 · Messplatz MP-3 mit zugewiesener statischer Adresse", ergebnis: "abgeschlossen",
      auftrag: "Der Messplatz-PC MP-3 im Labor soll den Raumplan im Labor-Wiki anzeigen. Für MP-3 ist per Ticket die statische Adresse 192.168.20.45 zugewiesen. Das Labor-Segment hat keinen DHCP-Dienst.",
      plan: [
        "Labor-Segment: 192.168.20.32/27. Router 192.168.20.33, DNS-Server 192.168.20.34.",
        "Für MP-3 zugewiesen (Soll): IPv4 192.168.20.45 im Labor-Segment.",
        "Labor-Wiki wiki.labor.test: 192.168.20.80 im Segment 192.168.20.64/27 hinter dem Router. Der Router kennt beide Segmente direkt, die Rückroute ist damit vorhanden. Der Dienst ist für das Labor-Segment freigegeben.",
        "Abnahme: https://wiki.labor.test/raum/plan zeigt „Raumplan Labor“."
      ],
      zugaenge: ["LAN-Dose L-03 am Messplatz: freigegeben für das Labor-Segment."],
      plandaten: PLAN_LABOR, soll: WIKI,
      schritte: [
        { id: "grenzen", frage: "Welche Grenzen hat das Labor-Segment 192.168.20.32/27?", optionen: [
          o("24er", "Netzadresse .0, Broadcast .255, nutzbar .1 bis .254.", false, "Das wären die Grenzen eines /24. Das Präfix /27 teilt das vierte Oktett in Blöcke zu 32."),
          o("richtig", "Netzadresse .32, Broadcast .63, nutzbar .33 bis .62.", true, "Ein /27-Block hat 32 Adressen: .32 bis .63. Erste und letzte Adresse sind nicht für Geräte nutzbar."),
          o("verschoben", "Netzadresse .32, Broadcast .64, nutzbar .33 bis .63.", false, ".64 ist bereits die Netzadresse des nächsten Blocks. .63 ist der Broadcast und nicht nutzbar.")
        ]},
        { id: "adresse", frage: "Ein Kollege schlägt .34 vor, weil ein Ping darauf gerade keine Antwort bringt. Welche Adresse trägst du ein?", optionen: [
          o("dns", "192.168.20.34, weil der Ping keine Antwort bringt.", false, ".34 ist laut Plan der DNS-Server. Ein fehlender Ping beweist keine freie Adresse."),
          o("broadcast", "192.168.20.63, die letzte Adresse ist meist frei.", false, ".63 ist der Broadcast des /27 und für Geräte nicht nutzbar."),
          o("zugewiesen", "192.168.20.45, wie im Ticket zugewiesen.", true, "Statisch nur mit ausdrücklicher Zuweisung, und genau diese liegt vor.")
        ]},
        { id: "befund", pruefung: "befunde", frage: "Gespeicherte Ausgabe von MP-3 nach der Einrichtung durch eine Vertretung. Was weicht vom Plan ab?", ausgabe: { art: "konfig", daten: AUSGABEN.b1 }, optionen: [
          o("beides", "Die Maske entspricht /24 statt /27, und das Gateway .65 liegt außerhalb von .33 bis .62.", true, "Adresse und DNS passen. Präfix und Gateway weichen ab.", { befunde: ["praefix", "gateway-ausserhalb"] }),
          o("nurgw", "Nur das Gateway ist falsch, die Maske passt.", false, "255.255.255.0 entspricht /24. Der Plan verlangt /27.", { befunde: ["gateway-ausserhalb"] }),
          o("nichts", "Nichts. .65 und .45 haben dieselben ersten drei Oktette.", false, "Gleiche Oktette reichen nicht. Entscheidend ist der Netzanteil laut Präfix.", { befunde: [] })
        ]},
        { id: "arp-falsch", route: { konfig: AUSGABEN.b1, ziel: "192.168.20.80" }, frage: "Was macht MP-3 mit dieser fehlerhaften Konfiguration beim Senden an das Wiki 192.168.20.80?", optionen: [
          o("gateway", "MP-3 fragt per ARP nach dem Gateway .65 und erreicht über ihn das Wiki.", false, "Das Gateway käme nur bei einem fremden Ziel ins Spiel. Mit /24 gilt .80 als lokal. .65 läge außerdem nicht im Labor-Segment.", { route: { arpFuer: "192.168.20.65", zielIp: "192.168.20.80" } }),
          o("direkt", "MP-3 hält .80 für lokal, fragt per ARP direkt nach .80 und erhält aus dem eigenen Segment voraussichtlich keine Antwort.", true, "Mit /24 erscheint das Wiki direkt erreichbar. Es steht aber hinter dem Router.", { route: { arpFuer: "192.168.20.80", zielIp: "192.168.20.80" } }),
          o("router", "MP-3 sendet korrekt an den Router .33.", false, ".33 ist gar nicht als Gateway eingetragen. Mit /24 wird ohnehin kein Gateway benutzt.", { route: { arpFuer: "192.168.20.33", zielIp: "192.168.20.80" } })
        ]},
        { id: "korrektur", art: "konfig", frage: "Stelle die Konfiguration für MP-3 selbst aus Netzplan und Ticket zusammen. Erst eine gültige Konfiguration wird nachgetestet.", felder: [
          { id: "quelle", label: "Vergabeart", optionen: [w("dhcp", "Automatisch per DHCP"), w("statisch", "Statisch eintragen")] },
          { id: "adresse", label: "IPv4-Adresse", optionen: [w("192.168.20.34"), w("192.168.20.45"), w("192.168.20.63")] },
          { id: "praefix", label: "Präfix und Maske", optionen: [w(24, "/24 · 255.255.255.0"), w(26, "/26 · 255.255.255.192"), w(27, "/27 · 255.255.255.224")] },
          { id: "gateway", label: "Standardgateway", optionen: [w("192.168.20.65"), w("192.168.20.33"), w("192.168.20.40")] },
          { id: "dns", label: "DNS-Server", optionen: [w("192.168.20.33"), w("192.168.20.34"), w("10.40.8.2")] }
        ]},
        { id: "nachtest-route", nachKorrektur: true, route: { konfig: "korrektur", ziel: "192.168.20.80" }, frage: "Nachtest mit deiner gültigen Konfiguration: Wie geht der Rahmen an das Wiki 192.168.20.80 jetzt los?", ausgabe: { art: "konfig", quelle: "korrektur" }, optionen: [
          o("zielip", "Der Rahmen geht an den Router, die Ziel-IP wird dabei 192.168.20.33.", false, "Die IP-Zieladresse bleibt das endgültige Ziel. Nur die Ziel-MAC gehört zum Router.", { route: { arpFuer: "192.168.20.33", zielIp: "192.168.20.33" } }),
          o("arp80", "MP-3 fragt weiterhin per ARP direkt nach .80.", false, "ARP wirkt nur im lokalen Segment. Mit /27 liegt .80 nicht mehr im eigenen Netz.", { route: { arpFuer: "192.168.20.80", zielIp: "192.168.20.80" } }),
          o("router", "MP-3 fragt per ARP nach .33. Der Rahmen geht an die MAC-Adresse des Routers, die Ziel-IP bleibt 192.168.20.80.", true, ".80 liegt außerhalb von .32 bis .63. Next Hop ist der Router; die IP-Zieladresse ändert sich nicht.", { route: { arpFuer: "192.168.20.33", zielIp: "192.168.20.80" } })
        ]},
        { id: "nachweis", nachKorrektur: true, frage: "Nachtest des Dienstes mit deiner Konfiguration (gespeicherte Prüfung). Ist der Nachweis erbracht?", ausgabe: { art: "dienst", daten: AUSGABEN.bDienst }, optionen: [
          o("ja", "Ja. Sollwert für den Namen, TCP und TLS stehen, der gemeldete Pfad /raum/plan zeigt den Raumplan Labor.", true, "Alle Stufen bis zum richtigen Inhalt sind belegt.", { nachweis: true }),
          o("ping", "Ein Ping an .80 hätte schon gereicht.", false, "ICMP belegt keinen Webdienst und keinen Inhalt."),
          o("start", "Ein Status 200 der Startseite hätte gereicht.", false, "Gemeldet und abgenommen wird der Pfad /raum/plan mit seinem Inhalt.")
        ]},
        { id: "uebergabe", nachKorrektur: true, frage: "Welche Übergabe passt?", optionen: [
          o("voll", "Soll: MP-3 mit 192.168.20.45/27 zeigt den Raumplan. Ausgangslage: Maske /24 und Gateway .65 statt /27 und .33. Maßnahme: statisch nach Plan und Ticket eingetragen: 192.168.20.45/27, Gateway .33, DNS .34. Nachweis: Nachtest mit ARP für .33 bei Ziel-IP .80, Raumplan Labor angezeigt. Offen: keiner.", true, "Soll, Ausgangslage, Maßnahme, Nachweis und offener Punkt sind getrennt benannt."),
          o("schuld", "Die Vertretung hat falsch eingerichtet, jetzt geht es.", false, "Schuldzuweisungen helfen nicht. Es fehlen Befunde und Nachweis."),
          o("ohne", "Konfiguration angepasst.", false, "Welche Werte, warum und mit welchem Nachweis, bleibt offen.")
        ]}
      ]
    },
    {
      id: "eskalation", titel: "Fall 3 · Laptop L-30 im Firmen-WLAN, Dienst unvollständig", ergebnis: "eskaliert",
      auftrag: "Der Firmenlaptop L-30 soll im Besprechungsraum das Ticketsystem nutzen. Das WLAN-Profil FIRMA-INTERN ist auf L-30 eingerichtet.",
      plan: [
        "Segment Mobil: 10.40.12.0/24, Adressvergabe per DHCP. Gateway 10.40.12.1, DNS-Server 10.40.8.2.",
        "Ticketsystem: https://tickets.firma.test/tickets/start (10.40.9.20). Rückroute und Freigabe für das Segment Mobil sind vorhanden.",
        "Abnahme: Die Seite „Ticketübersicht“ wird auf L-30 angezeigt. Für das Ticketsystem selbst ist der Anwendungsbetrieb zuständig."
      ],
      zugaenge: [
        "Firmen-WLAN mit Profil FIRMA-INTERN: freigegeben für mobile Geräte.",
        "Gast-WLAN: nur Internetzugang, für interne Dienste nicht zugelassen.",
        "LAN-Dose am Platz eines Kollegen: nicht für L-30 freigegeben."
      ],
      plandaten: PLAN_MOBIL, soll: TICKET,
      schritte: [
        { id: "zugang", frage: "Welchen Zugang wählst du für L-30?", optionen: [
          o("gast", "Das Gast-WLAN, weil es im Raum am stärksten ist.", false, "Signalstärke ändert nichts an der Zulassung. Interne Dienste sind dort nicht vorgesehen."),
          o("wlan", "Das Firmen-WLAN mit dem eingerichteten Profil FIRMA-INTERN.", true, "Mobiles Gerät, freigegebenes Profil, passendes Segment."),
          o("kollege", "Die LAN-Dose am Platz des Kollegen.", false, "Diese Dose ist für L-30 nicht freigegeben.")
        ]},
        { id: "befund", frage: "Gespeicherte Ausgabe nach dem Verbinden. Passt sie zum Plan?", ausgabe: { art: "konfig", daten: AUSGABEN.c1 }, optionen: [
          o("dns", "Nein, der DNS-Server muss im eigenen Segment liegen.", false, "Der DNS-Server darf in einem anderen Netz stehen. Erreicht wird er über das Gateway. Der Plan nennt 10.40.8.2."),
          o("praefix", "Nein, das Präfix passt nicht.", false, "255.255.255.0 entspricht /24, wie im Plan."),
          o("passt", "Ja. Lease im nutzbaren Bereich von 10.40.12.0/24, Gateway und DNS wie geplant.", true, "Die Client-Seite entspricht dem Plan.")
        ]},
        { id: "nachweis", frage: "Gespeicherte Prüfung des Dienstes. Ist der Nachweis erbracht?", ausgabe: { art: "dienst", daten: AUSGABEN.cDienst }, optionen: [
          o("nein", "Nein. Name, TCP, TLS und Status 200 sind belegt, aber statt der Ticketübersicht kommt eine Wartungsseite.", true, "Ohne den erwarteten Inhalt ist der Dienstnachweis unvollständig.", { nachweis: false }),
          o("ja", "Ja, Status 200 belegt den Dienst.", false, "Ein Statuscode ist kein Inhaltsnachweis. Hier kommt sichtbar die falsche Seite.", { nachweis: true }),
          o("client", "Nein, die Client-Konfiguration ist falsch.", false, "Die Client-Seite passt zum Plan und alle Netzstufen sind belegt. Das Problem liegt beim Dienst.")
        ]},
        { id: "naechste", frage: "Was ist jetzt der richtige Schritt?", optionen: [
          o("eskalieren", "Den Fall mit den Befunden an den zuständigen Anwendungsbetrieb übergeben und nicht als erledigt melden.", true, "Die Client-Anbindung ist belegt. Der offene Punkt liegt außerhalb deines Auftrags."),
          o("statisch", "Eine statische Adresse eintragen und erneut prüfen.", false, "Die Adressvergabe ist nicht das Problem. Eine Änderung ohne Befund verschlechtert nur die Spur."),
          o("erledigt", "Als erledigt melden, weil der Server antwortet.", false, "Abgenommen wird die Ticketübersicht. Sie fehlt.")
        ]},
        { id: "uebergabe", frage: "Welche Übergabe an den Anwendungsbetrieb passt?", optionen: [
          o("vermutung", "Der Server ist überlastet, bitte neu starten.", false, "Vermutung und Anweisung statt Befund. Die Ursache ist offen."),
          o("kurz", "Ticketsystem geht nicht.", false, "Ohne Soll, Befunde und offenen Punkt muss der Anwendungsbetrieb alles erneut prüfen."),
          o("voll", "Soll: L-30 zeigt die Ticketübersicht. Ausgangslage: L-30 im Firmen-WLAN, Lease 10.40.12.71/24 nach Plan. Maßnahme: keine Änderung nötig. Nachweis: DNS 10.40.9.20, TCP 443 und TLS stehen, GET /tickets/start liefert Status 200 mit Wartungsseite. Offen: falscher Inhalt des Dienstes.", true, "Der Anwendungsbetrieb kann ohne Rückfrage weiterarbeiten.")
        ]}
      ]
    }
  ];

  function findeFall(id) { for (var i = 0; i < FAELLE.length; i++) if (FAELLE[i].id === id) return FAELLE[i]; return null; }
  function findeSchritt(fall, schrittId) { return fall ? fall.schritte.filter(function (s) { return s.id === schrittId; })[0] || null : null; }
  function gleicheMenge(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    return a.every(function (x) { return b.indexOf(x) !== -1; });
  }

  /* Nur eine zum Plan passende Konfiguration gilt als Korrektur. */
  function konfigGueltig(fall, konfig) {
    return !!(fall && konfig && konfig.adresse && pruefeKonfiguration(konfig, fall.plandaten).length === 0);
  }

  var BEFUND_TEXT = {
    vergabe: "Vergabeart: Sie passt nicht zu Plan und Zuweisung.",
    praefix: "Präfix: Es passt nicht zum geplanten Segment.",
    "adresse-vergeben": "Adresse: Sie ist laut Plan bereits vergeben.",
    "adresse-nicht-zugewiesen": "Adresse: Sie ist nicht die zugewiesene Adresse.",
    "adresse-netz": "Adresse: Das ist die Netzadresse des Segments.",
    "adresse-broadcast": "Adresse: Das ist die Broadcastadresse des Segments.",
    "adresse-ausserhalb": "Adresse: Sie liegt außerhalb des Segments.",
    "gateway-ausserhalb": "Gateway: Es liegt außerhalb des eigenen Segments.",
    "gateway-falsch": "Gateway: Es ist nicht der geplante Router.",
    dns: "DNS-Server: Er entspricht nicht dem Plan.",
    "dhcp-ohne-antwort": "Adresse: Es ist keine gültige Adresse eingetragen."
  };

  /* Prüft die vom Lernenden zusammengestellte Konfiguration. Nur angebotene Werte, kein Freitext. */
  function pruefeKorrektur(fallId, schrittId, werte) {
    var fall = findeFall(fallId);
    var schritt = findeSchritt(fall, schrittId);
    if (!schritt || schritt.art !== "konfig") return null;
    werte = werte || {};
    var vollstaendig = schritt.felder.every(function (feld) {
      return feld.optionen.some(function (opt) { return werte[feld.id] !== undefined && opt.wert === String(werte[feld.id]); });
    });
    if (!vollstaendig) return { gueltig: false, befunde: ["unvollstaendig"], konfig: null, text: "Nicht richtig. Wähle für jedes Feld einen der angebotenen Werte." };
    var konfig = { link: true, quelle: String(werte.quelle), adresse: String(werte.adresse), praefix: Number(werte.praefix), gateway: String(werte.gateway), dns: String(werte.dns) };
    var befunde = pruefeKonfiguration(konfig, fall.plandaten);
    if (befunde.length) {
      return { gueltig: false, befunde: befunde, konfig: null,
        text: "Nicht richtig. " + befunde.map(function (b) { return BEFUND_TEXT[b] || b; }).join(" ") + " Korrigiere die Werte und prüfe erneut." };
    }
    return { gueltig: true, befunde: [], konfig: konfig, text: "Richtig. Die Konfiguration passt zu Plan und Zuweisung. Route und Dienst werden jetzt damit nachgetestet." };
  }

  /* Bewertet eine Entscheidung. kontext.konfig ist die gültige eigene Korrektur, falls vorhanden. */
  function bewerte(fallId, schrittId, optionId, kontext) {
    var fall = findeFall(fallId);
    if (!fall) return null;
    var schritt = findeSchritt(fall, schrittId);
    if (!schritt) return null;
    if (schritt.art === "konfig") return { richtig: false, text: "Diese Stufe wird über die eigene Konfiguration geprüft." };
    var konfig = kontext && kontext.konfig;
    if (schritt.nachKorrektur && !konfigGueltig(fall, konfig)) {
      return { richtig: false, gesperrt: true, text: "Erst die Konfiguration gültig zusammenstellen. Route und Dienst werden danach geprüft." };
    }
    var option = schritt.optionen.filter(function (x) { return x.id === optionId; })[0];
    if (!option) return { richtig: false, text: "Wähle eine Antwort." };
    var richtig = option.richtig;
    if (schritt.route && option.route) {
      var basis = schritt.route.konfig === "korrektur" ? konfig : schritt.route.konfig;
      var e = naechsterEmpfaenger(basis, schritt.route.ziel);
      richtig = option.route.arpFuer === e.arpFuer && option.route.zielIp === e.zielIp;
    } else if (schritt.pruefung === "befunde" && option.befunde) {
      richtig = gleicheMenge(option.befunde, pruefeKonfiguration(schritt.ausgabe.daten, fall.plandaten));
    } else if (schritt.ausgabe && schritt.ausgabe.art === "dienst" && typeof option.nachweis === "boolean") {
      richtig = dienstNachweis(schritt.ausgabe.daten, fall.soll).erbracht === option.nachweis;
    }
    return { richtig: richtig, text: (richtig ? "Richtig. " : "Nicht richtig. ") + option.erklaerung };
  }

  return {
    zuZahl: zuZahl, zuText: zuText, maske: maske, netzadresse: netzadresse, broadcast: broadcast, imNetz: imNetz,
    linkLocal: linkLocal, rolle: rolle, pruefeKonfiguration: pruefeKonfiguration, naechsterEmpfaenger: naechsterEmpfaenger,
    dienstNachweis: dienstNachweis, STUFEN: STUFEN, konfigZeilen: konfigZeilen, dienstZeilen: dienstZeilen,
    PLAENE: { buero: PLAN_BUERO, mobil: PLAN_MOBIL, labor: PLAN_LABOR }, SOLL: { ticket: TICKET, wiki: WIKI },
    AUSGABEN: AUSGABEN, FAELLE: FAELLE, findeFall: findeFall, findeSchritt: findeSchritt,
    konfigGueltig: konfigGueltig, pruefeKorrektur: pruefeKorrektur, bewerte: bewerte
  };
});
