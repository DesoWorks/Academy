(function (global) {
  "use strict";
  /* Fassung 1 (lf3-lernziel.js) bleibt für begonnene und gesperrte Altstände nach ihren Positionen gültig. */
  var FRAGEN_V1 = global.__LF3_FRAGEN || [];
  var HASH = global.__LF3_HASH;
  delete global.__LF3_FRAGEN;
  delete global.__LF3_HASH;

  /* Fassung 2: Transfer statt Wiedererkennung. Jede Frage bringt ihre Daten selbst mit und setzt keine
   * Erklärung einer anderen Frage voraus. Nur reguläre LF3-Lernziele; die isolierten Leseseiten
   * (OSI, Routing, TCP/UDP, Ports, IPv6) bleiben ohne Pflichtwertung. Hinweise tragen kein Urteil. */
  var FRAGEN = [
    { text: "Im Schulungsraum ruft der Arbeitsplatz-PC AP-07 im Browser eine Seite vom Intranetserver ab. Welches Gerät ist dabei der Client?", optionen: ["AP-07, weil er die Seite anfordert.", "Der Intranetserver, weil er die Seite bereitstellt.", "Der Switch, weil alle Rahmen über ihn laufen."], richtig: "a", hinweis: "Client ist, wer einen Dienst anfordert. Der Server liefert, der Switch vermittelt Rahmen im lokalen Netz." },
    { text: "Ein Firmenlaptop soll das interne Ticketsystem nutzen. Freigegeben sind ein LAN-Port im Büro und das Firmen-WLAN mit eingerichtetem Profil. Das Gast-WLAN bietet nur Internetzugang. Welche Wahl ist für diesen Auftrag nicht zulässig?", optionen: ["Das Firmen-WLAN mit dem freigegebenen Profil.", "Der freigegebene LAN-Port im Büro.", "Das Gast-WLAN."], richtig: "c", hinweis: "Das Gastnetz ist für interne Dienste nicht vorgesehen. LAN-Port und Firmen-WLAN sind beide freigegeben; die Wahl richtet sich nach Gerät und Arbeitsplatz." },
    { text: "Der Adapter von Laptop L-12 meldet „Verbunden“, die Link-LED leuchtet. Was ist damit belegt?", optionen: ["L-12 hat eine passende IPv4-Adresse erhalten.", "Die physische Verbindung zum Anschluss besteht. Ob eine passende Adresse vergeben wurde, ist ein eigener Befund.", "Der Zielserver ist erreichbar."], richtig: "b", hinweis: "Verbindungsstatus, Adressvergabe und Erreichbarkeit eines Ziels sind drei getrennte Prüfungen." },
    { text: "Ein Switch empfängt an Port 3 einen Rahmen mit der Absender-MAC 02:00:5E:10:00:0A. Was trägt er in seine MAC-Tabelle ein?", optionen: ["Die Ziel-MAC des Rahmens an Port 3.", "02:00:5E:10:00:0A ist über Port 3 erreichbar.", "Die IPv4-Adresse des Absenders an Port 3."], richtig: "b", hinweis: "Der Switch lernt aus der Absender-MAC, an welchem Port ein Gerät hängt. IPv4-Adressen wertet er dafür nicht aus." },
    { text: "Welche Netzmaske entspricht dem Präfix /25?", optionen: ["255.255.255.0", "255.255.255.192", "255.255.255.128"], richtig: "c", hinweis: "Bei /25 ist im vierten Oktett das erste Bit Netzanteil: 1000 0000 = 128. 255.255.255.0 entspricht /24, 255.255.255.192 entspricht /26." },
    { text: "Ein Netz hat die Adresse 172.16.5.0/25. Wie lautet seine Broadcastadresse?", optionen: ["172.16.5.255", "172.16.5.128", "172.16.5.127"], richtig: "c", hinweis: "Ein /25-Block umfasst 128 Adressen: .0 bis .127. Die letzte Adresse ist der Broadcast. .128 ist bereits die Netzadresse des zweiten Blocks." },
    { text: "Im Netz 172.16.5.128/25 soll ein Client eine Adresse erhalten. Welche Adresse ist als Geräteadresse nutzbar?", optionen: ["172.16.5.128", "172.16.5.200", "172.16.5.255"], richtig: "b", hinweis: "Der Block reicht von .128 (Netzadresse) bis .255 (Broadcast). Nutzbar sind .129 bis .254." },
    { text: "Client C-4 hat 10.1.1.70/26. Liegt das Ziel 10.1.1.130 im selben Netz?", optionen: ["Ja, weil die ersten drei Oktette gleich sind.", "Ja, weil ein /26-Netz mehr als 130 Adressen umfasst.", "Nein. 10.1.1.70 liegt im Block .64 bis .127, das Ziel im Block .128 bis .191."], richtig: "c", hinweis: "Ein /26-Block hat 64 Adressen. Gleiche Oktette reichen nicht; entscheidend ist der Netzanteil laut Präfix." },
    { text: "Netzplan 10.0.8.32/27: Router .33, DNS-Server .34. Ein Kollege schlägt für einen neuen Client die statische Adresse 10.0.8.34 vor. Wie bewertest du das?", optionen: ["Passt, weil .34 im nutzbaren Bereich .33 bis .62 liegt.", "Passt, wenn ein Ping an .34 gerade keine Antwort bringt.", "Passt nicht. .34 ist laut Plan bereits vergeben; es droht ein Adresskonflikt."], richtig: "c", hinweis: "Maßgeblich ist der Plan, nicht ein fehlender Ping. Ein Gerät kann ICMP filtern oder gerade ausgeschaltet sein." },
    { text: "Laut Netzplan erhalten Laptops ihre Adresse per DHCP. Nur der Etagendrucker hat eine fest zugewiesene Adresse. Wie bindest du einen neuen Laptop an?", optionen: ["Per DHCP, wie für Laptops vorgesehen.", "Eine scheinbar freie Adresse statisch eintragen.", "Die Adresse des Druckers übernehmen, weil sie sicher funktioniert."], richtig: "a", hinweis: "Statisch nur nach ausdrücklicher Zuweisung. Eine selbst gewählte Adresse kann mit einem anderen Gerät oder einem DHCP-Bereich kollidieren." },
    { text: "Mit welcher DHCP-Nachricht bestätigt der Server die Vergabe der Adresse an den Client?", optionen: ["DHCPDISCOVER", "DHCPOFFER", "DHCPACK"], richtig: "c", hinweis: "Ablauf: Discover (Client sucht), Offer (Server bietet an), Request (Client fordert an), Ack (Server bestätigt)." },
    { text: "Ein Client hat ein DHCPOFFER erhalten, aber noch kein DHCPACK. Darf er die angebotene Adresse schon verwenden?", optionen: ["Ja, das Angebot reicht als Zusage.", "Nein. Er fordert die Adresse mit einem Request an und nutzt sie erst nach dem Ack.", "Ja, sobald er die Adresse im eigenen ARP-Zwischenspeicher sieht."], richtig: "b", hinweis: "Ein Angebot ist noch keine Vergabe. Erst das Ack bestätigt Adresse und Lease." },
    { text: "Protokoll von Laptop L-9: Adapter auf automatische Adressvergabe per DHCP eingestellt, Link verbunden. 10:02 bis 10:03 Uhr vier DHCPDISCOVER gesendet, kein DHCPOFFER empfangen. Danach meldet L-9 die Adresse 169.254.31.7/16 mit der Herkunft „automatisch selbst vergeben“ und kein Gateway. Welcher Befund ist sachlich?", optionen: ["Der DHCP-Server ist ausgefallen.", "L-9 hat keine DHCP-Antwort erhalten und sich eine Link-Local-Adresse selbst gegeben. Wo die Antwort ausbleibt, ist offen.", "Der DHCP-Server hat L-9 diese Adresse regulär zugewiesen."], richtig: "b", hinweis: "Protokolliert sind DHCP-Modus, Anfragen ohne Angebot und die Selbstvergabe aus 169.254.0.0/16. Ein Serverausfall ist damit nicht belegt: Kabelweg, Port, Segment oder Weiterleitung zum Server können ebenso die Ursache sein." },
    { text: "Client 192.168.50.10/24, Gateway 192.168.50.1, will ein Paket an 192.168.50.77 senden. Nach welcher MAC-Adresse fragt er per ARP?", optionen: ["Nach der MAC-Adresse von 192.168.50.77.", "Nach der MAC-Adresse des Gateways 192.168.50.1.", "Nach der MAC-Adresse des DNS-Servers."], richtig: "a", hinweis: "Das Ziel liegt im eigenen /24-Netz. Der Rahmen geht direkt an den Empfänger, ohne Gateway." },
    { text: "Derselbe Client (192.168.50.10/24, Gateway .1) sendet an 192.168.60.20. Welche Ziel-MAC und welche Ziel-IP trägt das ausgehende Paket?", optionen: ["Ziel-MAC des Gateways 192.168.50.1, Ziel-IP 192.168.60.20.", "Ziel-MAC und Ziel-IP des Gateways 192.168.50.1.", "Ziel-MAC von 192.168.60.20, per ARP über die Netzgrenze erfragt."], richtig: "a", hinweis: "Das Ziel liegt in einem anderen Netz. Der Rahmen geht an den nächsten Empfänger, das Gateway; die IP-Zieladresse bleibt das endgültige Ziel. ARP wirkt nur im lokalen Netz." },
    { text: "Client 10.0.8.45/27 hat das Gateway 10.0.8.65 eingetragen. Was stimmt?", optionen: ["Das Gateway liegt außerhalb des eigenen Netzes .32 bis .63. Der Client kann es nicht direkt erreichen.", "Das passt, weil Client und Gateway die ersten drei Oktette teilen.", "Das Gateway darf irgendwo im /24 liegen, solange es antwortet."], richtig: "a", hinweis: "Das Standardgateway muss im eigenen Netz liegen. Bei /27 reicht der Block von .32 bis .63." },
    { text: "Client 10.0.8.45 hat versehentlich /24 statt /27. Router .33, das Ziel 10.0.8.80 liegt laut Plan in einem anderen Segment hinter dem Router. Was macht der Client beim Senden an .80?", optionen: ["Er hält .80 für lokal und fragt per ARP direkt nach .80. Aus dem eigenen Segment kommt voraussichtlich keine Antwort.", "Er sendet korrekt an den Router .33, weil das Gateway eingetragen ist.", "Nichts ändert sich, denn das Präfix betrifft nur Broadcasts."], richtig: "a", hinweis: "Mit /27 läge .80 außerhalb von .32 bis .63; dann ginge der Rahmen an den Router .33 mit unveränderter Ziel-IP .80." },
    { text: "Eine DNS-Anfrage zu intranet.firma.test wird vom befragten Server mit NXDOMAIN beantwortet. Was bedeutet das?", optionen: ["Der Server hat geantwortet und meldet den Namen als nicht vorhanden.", "Der Server hat innerhalb der Wartezeit nicht geantwortet.", "Das Netzwerkkabel des Clients ist getrennt."], richtig: "a", hinweis: "NXDOMAIN ist eine negative Antwort. Der Weg zum Server funktioniert; der Name fehlt in dessen Daten oder ist falsch geschrieben." },
    { text: "Eine DNS-Anfrage an 10.0.0.53 endet mit einer Zeitüberschreitung. Was ist damit belegt?", optionen: ["Der Name existiert nicht.", "Der DNS-Server ist abgeschaltet.", "Innerhalb der Wartezeit kam keine Antwort. Die Ursache ist offen."], richtig: "c", hinweis: "Bei einer Zeitüberschreitung fehlt jede Aussage über den Namen. Server, Weg oder Filter kommen als Ursache in Frage." },
    { text: "Ein Ping an 10.0.0.80 erhält Echo-Antworten. Der Browser meldet für https://10.0.0.80 „Verbindung abgelehnt“. Was ist belegt?", optionen: ["Der Webdienst funktioniert, weil der Ping gelingt.", "ICMP kommt zurück. Ein Verbindungsaufbau zu TCP 443 wird abgelehnt.", "Das Netzwerkkabel ist defekt."], richtig: "b", hinweis: "ICMP und der TCP-Dienst sind getrennte Befunde. Eine Ablehnung ist eine Antwort; der Weg zum Host besteht." },
    { text: "Der Browser erhält von wiki.firma.test den Status HTTP 200, zeigt aber eine Wartungsseite statt des Raumplans. Ist der Dienst damit nachgewiesen?", optionen: ["Ja, HTTP 200 genügt als Nachweis.", "Ja, weil das Zertifikat akzeptiert wurde.", "Nein. Der erwartete Inhalt fehlt; der Nachweis ist unvollständig."], richtig: "c", hinweis: "Ein Dienstnachweis braucht den richtigen Inhalt für den richtigen Pfad, nicht nur einen Statuscode." },
    { text: "Gemeldet ist: Der Raumplan unter https://wiki.firma.test/raum/plan lädt nicht. Die Startseite des Wikis lädt mit HTTP 200. Welche Prüfung passt zur Meldung?", optionen: ["Die Startseite noch einmal laden.", "Genau den Pfad /raum/plan aufrufen und Status und Inhalt festhalten.", "Einen Ping an das Wiki senden."], richtig: "b", hinweis: "Geprüft wird der gemeldete Pfad. Startseite und Ping belegen einen anderen Teil des Weges." },
    { text: "Welcher Protokolleintrag ist eine Beobachtung?", optionen: ["14:05 Uhr, Laptop L-3: nslookup wiki.firma.test, Zeitüberschreitung nach 2 s.", "Der DNS-Server ist wahrscheinlich überlastet.", "Der Kollege hat den Laptop falsch eingerichtet."], richtig: "a", hinweis: "Eine Beobachtung nennt Zeit, Gerät, Schritt und Ergebnis. Vermutungen und Schuldzuweisungen gehören nicht als Tatsache ins Protokoll." },
    { text: "Du übergibst einen ungelösten Fall an den 2nd-Level-Support. Was gehört in die Übergabe?", optionen: ["Nur der Satz „Netzwerk geht nicht“.", "Die vermutete Ursache als Tatsache und eine Frist zur Behebung.", "Soll, Ausgangslage, durchgeführte Schritte mit Ergebnis und der offene Punkt."], richtig: "c", hinweis: "Wer übernimmt, muss ohne Rückfrage sehen, was erwartet war, was geprüft wurde und was noch offen ist." }
  ];

  /* Zuordnung Lernziel -> Übung -> Frage (1-basiert), Grundlage für Tests und Paketprüfung. */
  var ZUORDNUNG = [
    { lernziel: "Client, Anschluss und Zugang begründet wählen", uebung: "lf3-client-anbindung", fragen: [1, 2, 3, 4] },
    { lernziel: "Netz, Präfix, Netzgrenzen und nutzbare Adressen bestimmen", uebung: "netzmaske, subnetting, lf3-ipv4-konfiguration", fragen: [5, 6, 7, 8] },
    { lernziel: "Adressvergabe nach Plan: DHCP oder Zuweisung, keine vergebene Adresse", uebung: "lf3-dhcp, lf3-ipv4-konfiguration", fragen: [9, 10, 11, 12, 13] },
    { lernziel: "Lokales Ziel gegenüber Gateway-MAC, Gateway und Präfix prüfen", uebung: "lf3-ipv4-konfiguration", fragen: [14, 15, 16, 17] },
    { lernziel: "DNS: negative Antwort gegenüber Zeitüberschreitung", uebung: "lf3-dns, lf3-verbindung-eingrenzen", fragen: [18, 19] },
    { lernziel: "ICMP gegenüber Dienst, richtigen Pfad und Inhalt prüfen", uebung: "lf3-verbindung-eingrenzen", fragen: [20, 21, 22] },
    { lernziel: "Beobachtung dokumentieren und sachlich übergeben", uebung: "lf3-fehlerbild-protokoll", fragen: [23, 24] }
  ];
  var FASSUNG = 2;
  function fragenFuer(fassung) { return fassung === FASSUNG ? FRAGEN : FRAGEN_V1; }
  /* Altbestände können noch ein Urteil im Hinweis tragen. Beim Zeichnen gibt es genau ein Urteil. */
  function hinweisText(frage) { return String(frage.hinweis || "").replace(/^\s*(Richtig|Nicht richtig|Noch nicht)\.\s*/, ""); }
  function rueckmeldung(frage, antwort) {
    return (antwort === frage.richtig ? "Richtig. " : "Nicht richtig. ") + hinweisText(frage);
  }

  function passwortPasst(wort) {
    if (!global.crypto || !global.crypto.subtle || typeof wort !== "string" || wort.length === 0) return Promise.resolve(false);
    return global.crypto.subtle.digest("SHA-256", new TextEncoder().encode(wort)).then(function (digest) {
      var hex = Array.from(new Uint8Array(digest)).map(function (byte) { return byte.toString(16).padStart(2, "0"); }).join("");
      return hex === HASH;
    });
  }

  var api = { FRAGEN: FRAGEN, FRAGEN_V1: FRAGEN_V1, FASSUNG: FASSUNG, ZUORDNUNG: ZUORDNUNG, fragenFuer: fragenFuer, rueckmeldung: rueckmeldung, HASH: HASH, passwortPasst: passwortPasst };
  global.LF3_LERNZIEL = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!global.document) return;

  var doc = global.document;
  var key = "it-ausbildung.lf3-lernziel.v1";
  /* Gleicher Speicherschlüssel. Ein Stand ohne Kennung ist ein Altversuch der Fassung 1. */
  var state = { answers: {}, finish: false, fassung: FASSUNG };
  var aktiv = FRAGEN;
  var lesefehler = false;
  var beschaeftigt = false;
  function $(id) { return doc.getElementById(id); }
  var form = $("lernziel-form");
  var host = $("lernziel-fragen");
  var status = $("lernziel-status");
  var speicherhinweis = $("speicher-hinweis");
  var dialog = $("reset-dialog");
  var passwort = $("reset-passwort");
  var resetHinweis = $("reset-hinweis");
  if (!form || !host || !dialog || FRAGEN.length !== 24 || FRAGEN_V1.length !== 24) return;

  function benachrichtigen() {
    if (global.LERNFORTSCHRITT && global.LERNFORTSCHRITT.benachrichtigen) global.LERNFORTSCHRITT.benachrichtigen();
  }
  try {
    var raw = global.localStorage.getItem(key);
    if (raw !== null) {
      var saved = JSON.parse(raw);
      if (!saved || typeof saved.answers !== "object" || saved.answers === null || Array.isArray(saved.answers) || typeof saved.finish !== "boolean") throw new Error("ungültig");
      if (saved.fassung !== undefined && saved.fassung !== FASSUNG) throw new Error("ungültig");
      var leer = !saved.finish && Object.keys(saved.answers).length === 0;
      /* Altstand mit Antworten oder gesperrt: bleibt Fassung 1. Ein leerer Altstand startet mit Fassung 2. */
      state = saved.fassung === FASSUNG || leer
        ? { answers: saved.answers, finish: saved.finish, fassung: FASSUNG }
        : { answers: saved.answers, finish: saved.finish };
    }
  } catch (e) { lesefehler = true; }
  aktiv = fragenFuer(state.fassung);
  form.setAttribute("data-fassung", state.fassung === FASSUNG ? String(FASSUNG) : "1");

  function speichern() {
    try {
      global.localStorage.setItem(key, JSON.stringify(state));
      if (speicherhinweis) speicherhinweis.textContent = "";
      lesefehler = false;
      return true;
    } catch (e) {
      lesefehler = true;
      if (speicherhinweis) speicherhinweis.textContent = "Der Stand konnte nicht gespeichert werden. Die Kontrolle bleibt auf diesem Gerät nur für diesen Besuch sichtbar.";
      return false;
    }
  }
  function buchstabe(index) { return String.fromCharCode(97 + index); }
  function zeichnen() {
    host.textContent = "";
    aktiv.forEach(function (frage, index) {
      var feld = doc.createElement("fieldset");
      feld.className = "frage";
      var legende = doc.createElement("legend");
      legende.textContent = (index + 1) + ". " + frage.text;
      feld.appendChild(legende);
      frage.optionen.forEach(function (option, optionIndex) {
        var id = "f" + index + buchstabe(optionIndex);
        var label = doc.createElement("label");
        label.className = "quiz-option";
        label.setAttribute("for", id);
        var input = doc.createElement("input");
        input.type = "radio";
        input.name = "f" + index;
        input.id = id;
        input.value = buchstabe(optionIndex);
        if (state.answers[index] === buchstabe(optionIndex)) input.checked = true;
        input.disabled = !!state.finish;
        input.addEventListener("change", function () {
          if (state.finish) return;
          state.answers[index] = input.value;
          speichern();
        });
        label.appendChild(input);
        label.appendChild(doc.createTextNode(" " + option));
        feld.appendChild(label);
      });
      if (state.finish) {
        var hinweis = doc.createElement("p");
        hinweis.className = "hinweis";
        hinweis.textContent = rueckmeldung(frage, state.answers[index]);
        feld.appendChild(hinweis);
      }
      host.appendChild(feld);
    });
    var abgeben = $("lernziel-abgeben");
    if (abgeben) abgeben.hidden = !!state.finish;
    form.querySelectorAll("input").forEach(function (input) { input.disabled = !!state.finish; });
    var richtig = aktiv.filter(function (frage, index) { return state.answers[index] === frage.richtig; }).length;
    var offen = aktiv.filter(function (_, index) { return !state.answers[index]; }).length;
    if (!status) return;
    if (!state.finish) status.textContent = offen ? "Noch " + offen + " von 24 Antworten offen." : "Alle 24 Antworten sind gewählt. Die Kontrolle ist noch nicht abgegeben.";
    else if (richtig === 24) status.textContent = "Bestanden. Alle 24 Antworten sind richtig. Die Kontrolle bleibt gesperrt, bis sie mit dem Passwort zurückgesetzt wird.";
    else status.textContent = richtig + " von 24 richtig. Die Kontrolle ist nicht bestanden und bleibt gesperrt. Ein neuer Versuch braucht das Passwort.";
  }
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (state.finish || beschaeftigt) return;
    var fehlend = aktiv.map(function (_, index) { return state.answers[index] ? null : index + 1; }).filter(Boolean);
    if (fehlend.length) {
      if (status) status.textContent = "Noch offen: Frage " + fehlend.join(", ") + ".";
      return;
    }
    state.finish = true;
    speichern();
    benachrichtigen();
    zeichnen();
    if (status) status.focus();
  });
  var resetKnopf = $("lernziel-reset");
  if (resetKnopf) resetKnopf.addEventListener("click", function () {
    if (resetHinweis) resetHinweis.textContent = "";
    if (passwort) passwort.value = "";
    try { if (typeof dialog.showModal === "function") dialog.showModal(); }
    catch (e) { /* Sandbox ohne allow-modals. */ }
    if (dialog && !dialog.open && typeof dialog.show === "function") dialog.show();
    if (passwort) passwort.focus();
  });
  var abbrechen = $("reset-abbrechen");
  if (abbrechen) abbrechen.addEventListener("click", function () { dialog.close(); });
  var resetForm = $("reset-form");
  if (resetForm) resetForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (beschaeftigt) return;
    var wort = passwort ? passwort.value : "";
    beschaeftigt = true;
    passwortPasst(wort).then(function (ok) {
      beschaeftigt = false;
      if (passwort) passwort.value = "";
      if (!ok) {
        if (resetHinweis) resetHinweis.textContent = wort.length === 0 ? "Kein Passwort eingegeben. Der Stand bleibt erhalten." : "Passwort nicht richtig. Der Stand bleibt erhalten.";
        if (passwort) passwort.focus();
        return;
      }
      state = { answers: {}, finish: false, fassung: FASSUNG };
      aktiv = FRAGEN;
      form.setAttribute("data-fassung", String(FASSUNG));
      try { global.localStorage.removeItem(key); } catch (e) { speichern(); }
      dialog.close();
      benachrichtigen();
      zeichnen();
      if (status) status.textContent = "Die Lernzielkontrolle ist zurückgesetzt. Die Einzeltests der Lektionen bleiben unverändert.";
    }).catch(function () {
      beschaeftigt = false;
      if (resetHinweis) resetHinweis.textContent = "Prüfung nicht möglich. Der Stand bleibt erhalten.";
    });
  });
  zeichnen();
  if (lesefehler && speicherhinweis) speicherhinweis.textContent = "Der gespeicherte Stand ließ sich nicht lesen. Die Kontrolle startet ohne diesen Stand.";
})(typeof window !== "undefined" ? window : globalThis);
