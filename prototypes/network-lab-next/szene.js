/* Isolierte Spiellogik für das 2D-Netzwerklabor. Nur der physische Fall.
   Kein Speicher, kein Netzwerk, keine Windows-Befehle. */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.NETWORK_LAB = api;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : null), function () {
  "use strict";

  var FALL = "physisch";
  var GERAETE = ["mira", "kabel", "dose", "switch", "dienst"];

  function kopie(z) {
    return {
      fallId: z.fallId,
      gewaehlt: z.gewaehlt,
      aktionen: z.aktionen.slice(),
      befunde: z.befunde.slice(),
      gesehen: z.gesehen,
      kabel: z.kabel,
      versuche: z.versuche.slice(),
      test: z.test,
      hilfe: z.hilfe,
      aufgegeben: z.aufgegeben,
      meldung: z.meldung,
      begriff: z.begriff,
      begriffName: z.begriffName
    };
  }

  function starten() {
    return {
      fallId: FALL,
      gewaehlt: "mira",
      aktionen: [],
      befunde: [],
      gesehen: false,
      kabel: "schein",
      versuche: [],
      test: "",
      hilfe: 0,
      aufgegeben: false,
      meldung: "Mira meldet: Der Dienst ist nicht erreichbar.",
      begriff: "",
      begriffName: ""
    };
  }

  function hat(z, id) {
    return z.befunde.indexOf(id) !== -1;
  }

  function merke(next, aktion, beobachtungen) {
    if (next.aktionen.indexOf(aktion) === -1) next.aktionen.push(aktion);
    beobachtungen.forEach(function (obs) {
      if (next.befunde.indexOf(obs.id) === -1) next.befunde.push(obs.id);
    });
  }

  function begriffZu(ids) {
    if (ids.indexOf("link-mira-down") !== -1 || ids.indexOf("link-mira-up") !== -1) {
      return { name: "Linkstatus", text: "Linkstatus heißt: ob an diesem Anschluss eine aktive Leitung erkannt wird." };
    }
    if (ids.indexOf("config-passend") !== -1 || ids.indexOf("config-falsches-netz") !== -1) {
      return { name: "Subnetzmaske", text: "Die Subnetzmaske sagt, welcher Teil der Adresse das Netz bezeichnet." };
    }
    if (ids.indexOf("ping-name-fail") !== -1 || ids.indexOf("ping-name-ok") !== -1 || ids.indexOf("dns-ok") !== -1) {
      return { name: "DNS", text: "DNS übersetzt einen Namen in eine IP-Adresse. Hier scheitern Name und IP-Adresse gemeinsam." };
    }
    return { name: "", text: "" };
  }

  function untersuche(zustand, ziel, kern) {
    var next = kopie(zustand);
    if (next.test === "ok" || next.aufgegeben) return next;
    var geraet = ziel === "ping-ip" || ziel === "ping-name" ? "dienst" : ziel;
    if (GERAETE.indexOf(geraet) === -1 && ziel !== "ping-ip" && ziel !== "ping-name") return next;
    next.gewaehlt = geraet;
    var aktion = ziel === "mira" ? "config" : (ziel === "ping-ip" || ziel === "ping-name" ? ziel : "link");
    var obs = kern.beobachtungen(FALL, aktion);
    merke(next, aktion, obs);
    if (ziel === "dose" || ziel === "kabel") {
      next.gesehen = true;
      next.meldung = next.kabel === "gesteckt"
        ? "Der Stecker sitzt in Dose D-12. Der Link ist wieder da. Der Verbindungstest prüft, ob der Dienst antwortet."
        : "An Dose D-12 ist kein Link. Der Stecker sitzt nicht ganz.";
    } else if (ziel === "switch") {
      next.meldung = next.kabel === "gesteckt"
        ? "Port 12 hat jetzt Link. Port 14 bleibt bei Mira-02. Der Verbindungstest prüft den Dienst."
        : "Port 12: kein Link. Port 14: Link aktiv. Mira-02 erreicht den Dienst.";
    } else {
      next.meldung = obs.map(function (ein) { return ein.text; }).join(" ");
    }
    var begriff = begriffZu(ziel === "switch" ? [] : next.befunde);
    next.begriffName = begriff.name;
    next.begriff = begriff.text;
    return next;
  }

  function nimmKabel(zustand) {
    var next = kopie(zustand);
    if (next.test === "ok" || next.aufgegeben) return next;
    next.gewaehlt = "kabel";
    if (!next.gesehen) {
      next.meldung = "Noch kein Befund. Prüfe den Link an einem Anschluss, bevor du etwas aufnimmst.";
      return next;
    }
    if (next.kabel === "gesteckt") {
      next.meldung = "Das Patchkabel sitzt bereits in Dose D-12.";
      return next;
    }
    next.kabel = "hand";
    next.meldung = "Kabelende in der Hand. Stecke es an den Anschluss, an dem der Link fehlt.";
    return next;
  }

  function stecke(zustand, ziel) {
    var next = kopie(zustand);
    if (next.test === "ok" || next.aufgegeben) return next;
    if (next.kabel !== "hand") {
      next.meldung = "Nimm zuerst das Kabelende auf. Ein einzelner Reparieren-Klick steckt nichts.";
      next.versuche.push("ohne-kabel:" + ziel);
      return next;
    }
    if (ziel === "dose") {
      next.kabel = "gesteckt";
      next.gewaehlt = "dose";
      next.meldung = "Der Stecker sitzt in Dose D-12. Starte den Verbindungstest, ob der Dienst jetzt antwortet.";
      return next;
    }
    next.versuche.push("falsch:" + ziel);
    next.gewaehlt = ziel === "port14" || ziel === "port12" ? "switch" : (ziel === "dienst" ? "dienst" : "mira");
    if (ziel === "mira") {
      next.meldung = "Der Stecker am Rechner saß schon. Der fehlende Link wurde an Dose D-12 gesehen, nicht am Rechnergehäuse.";
    } else if (ziel === "port14") {
      next.meldung = "Port 14 gehört Mira-02 und hat bereits Link. Dort steckt ein anderes Kabel. Dein Ende gehört nicht dorthin.";
    } else if (ziel === "port12") {
      next.meldung = "Port 12 ist das Switch-Ende der Gebäudeleitung. Das lose Patchkabel sitzt an Dose D-12, nicht im Switch.";
    } else if (ziel === "dienst") {
      next.meldung = "Der Server ist kein Patchplatz für diesen Arbeitsplatz. Das Kabelende bleibt in der Hand.";
    } else {
      next.meldung = "Dieser Anschluss ist nicht der fehlende Link. Das Kabelende bleibt in der Hand.";
    }
    return next;
  }

  function falsch(zustand, art, kern) {
    var next = kopie(zustand);
    if (next.test === "ok" || next.aufgegeben) return next;
    var erklaerung = kern.fallVon(FALL).erklaerung.falsche;
    next.versuche.push(art);
    if (art === "adresse") {
      next.gewaehlt = "mira";
      if (!hat(next, "config-passend") && !hat(next, "config-falsches-netz")) {
        next.meldung = "Die Adresse bleibt, wie sie ist. Lies sie zuerst. Eine neue Adresse ist erst sinnvoll, wenn die alte nicht zum Netz passt.";
      } else if (!next.gesehen) {
        next.meldung = "Adresse und Maske passen zum vorgesehenen Netz. Eine neue Adresse erklärt den Ausfall noch nicht. Prüfe, ob die Daten den Rechner verlassen.";
      } else {
        next.meldung = erklaerung.ip;
      }
      return next;
    }
    if (art === "dienst") {
      next.gewaehlt = "dienst";
      if (!hat(next, "link-mira02-up")) {
        next.meldung = "Der Dienst wurde nicht neu gestartet. Du weißt noch nicht, ob ein anderer Arbeitsplatz ihn erreicht.";
      } else {
        next.meldung = erklaerung.dienst;
      }
      return next;
    }
    if (art === "dns") {
      next.gewaehlt = "dienst";
      if (!hat(next, "ping-ip-fail") && !hat(next, "ping-ip-ok")) {
        next.meldung = "DNS bleibt unangetastet. Prüfe zuerst, ob die bekannte IP-Adresse antwortet. Name und Adresse sind zwei Befunde.";
      } else if (!next.gesehen) {
        next.meldung = "Name und IP-Adresse scheitern beide. Das isoliert noch keine Namensauflösung.";
      } else {
        next.meldung = erklaerung.dns;
      }
      return next;
    }
    return next;
  }

  function verbindungstest(zustand) {
    var next = kopie(zustand);
    if (next.aufgegeben) return next;
    next.gewaehlt = "mira";
    if (next.kabel !== "gesteckt") {
      next.test = "fail";
      next.meldung = next.gesehen
        ? "Der Test scheitert. An Dose D-12 ist kein aktiver Link. Der Test steckt das Kabel nicht."
        : "Der Test scheitert. Der Dienst antwortet nicht. Das allein nennt die Ursache nicht.";
      return next;
    }
    next.test = "ok";
    if (next.aktionen.indexOf("ping-ip") === -1) next.aktionen.push("ping-ip");
    next.meldung = "Verbindung steht. Mira erreicht 10.20.30.80. Der Dienst antwortet, weil Dose D-12 jetzt Link hat.";
    return next;
  }

  function hilfeZeigen(zustand, kern) {
    var next = kopie(zustand);
    if (next.test === "ok" || next.aufgegeben) return next;
    var stufe = Math.min(3, next.hilfe + 1);
    var eintrag = kern.hilfe(FALL, stufe);
    next.hilfe = stufe;
    next.meldung = eintrag ? eintrag.text : "";
    next.begriff = "";
    next.begriffName = "";
    return next;
  }

  function aufgeben(zustand, kern) {
    var next = kopie(zustand);
    if (next.test === "ok") return next;
    var loesung = kern.musterloesung(FALL);
    next.aufgegeben = true;
    next.kabel = next.kabel;
    next.meldung = "Fall aufgegeben. " + loesung.ursache + " " + loesung.massnahme;
    return next;
  }

  function gewonnen(z) {
    return z.test === "ok" && z.kabel === "gesteckt" && z.gesehen === true && z.aufgegeben === false;
  }

  function darfZiehen(z) {
    return z.gesehen === true && z.kabel !== "gesteckt" && z.test !== "ok" && z.aufgegeben === false;
  }

  function zeichnung(z) {
    var linkDa = z.kabel === "gesteckt" || z.test === "ok";
    var linkWeg = !z.gesehen ? "nicht geprüft" : (linkDa ? "Link an" : "Link aus");
    return {
      luecke: z.gesehen && z.kabel !== "gesteckt",
      stecker: z.kabel === "hand" ? "hand" : (z.gesehen && z.kabel !== "gesteckt" ? "lose" : "sitz"),
      ledDose: linkWeg,
      ledP12: !hat(z, "link-mira-down") ? "nicht geprüft" : (linkDa ? "Link an" : "Link aus"),
      ledP14: !hat(z, "link-mira02-up") ? "nicht geprüft" : "Link an",
      schirm: z.test === "ok" ? "Dienst erreichbar" : "nicht erreichbar",
      configSichtbar: hat(z, "config-passend") || hat(z, "config-falsches-netz")
    };
  }

  function naechstes(id, richtung) {
    var index = GERAETE.indexOf(id);
    if (index === -1) index = 0;
    var ziel = index + (richtung < 0 ? -1 : 1);
    if (ziel < 0) ziel = GERAETE.length - 1;
    if (ziel >= GERAETE.length) ziel = 0;
    return GERAETE[ziel];
  }

  function waehle(zustand, id) {
    var next = kopie(zustand);
    if (GERAETE.indexOf(id) === -1) return next;
    next.gewaehlt = id;
    return next;
  }

  function rueckblick(z) {
    if (!gewonnen(z) && !z.aufgegeben) return null;
    var punkte = [];
    if (hat(z, "link-mira-down")) punkte.push("An Dose D-12 und Port 12 war kein Link.");
    if (hat(z, "link-mira02-up")) punkte.push("Mira-02 an Port 14 hatte Link und erreichte den Dienst.");
    if (hat(z, "config-passend")) punkte.push("Adresse und Maske von Mira-01 passten bereits.");
    if (hat(z, "ping-ip-fail")) punkte.push("Vor der Reparatur antwortete die bekannte IP-Adresse nicht.");
    if (!hat(z, "link-mira02-up")) punkte.push("Den Nachbarplatz hast du nicht verglichen. Das wäre der Beleg, dass Switch und Dienst leben.");
    if (!hat(z, "config-passend")) punkte.push("Die IP-Einstellungen hast du nicht gelesen. Sie waren passend und nicht die Ursache.");
    return {
      titel: z.aufgegeben ? "Fall aufgegeben" : "Fehler behoben",
      ursache: "Das Patchkabel an Dose D-12 saß nicht. Deshalb hatte Mira-01 keinen Link.",
      weg: punkte,
      loesung: z.aufgegeben
        ? "Du hast den Fall aufgegeben. Das Kabel wurde nicht von dir gesteckt."
        : "Du hast das Kabelende aufgenommen und in Dose D-12 gesteckt. Der Verbindungstest danach war erfolgreich."
    };
  }

  function feld(z) {
    var titel = {
      mira: "Mira-01",
      kabel: "Patchkabel",
      dose: "Dose D-12",
      switch: "Switch SW-EG",
      dienst: "Auftragskarte"
    }[z.gewaehlt] || "Arbeitsplatz";
    var aktionen = [];
    if (!gewonnen(z) && !z.aufgegeben) {
      if (z.gewaehlt === "mira") {
        aktionen.push({ id: "config", label: "Einstellungen lesen" });
        aktionen.push({ id: "test", label: "Verbindungstest" });
        aktionen.push({ id: "adresse", label: "Adresse ändern", neben: true });
      } else if (z.gewaehlt === "kabel" || z.gewaehlt === "dose") {
        aktionen.push({ id: "link", label: "Link prüfen" });
        if (darfZiehen(z) && z.kabel !== "hand") aktionen.push({ id: "nimm", label: "Kabelende aufnehmen" });
        if (z.kabel === "hand") aktionen.push({ id: "stecke-dose", label: "An Dose D-12 stecken" });
        if (z.kabel === "gesteckt") aktionen.push({ id: "test", label: "Verbindungstest" });
      } else if (z.gewaehlt === "switch") {
        aktionen.push({ id: "link", label: "Ports ansehen" });
        if (z.kabel === "hand") {
          aktionen.push({ id: "stecke-port12", label: "An Port 12 stecken", neben: true });
          aktionen.push({ id: "stecke-port14", label: "An Port 14 stecken", neben: true });
        }
      } else if (z.gewaehlt === "dienst") {
        aktionen.push({ id: "ping-ip", label: "Per IP-Adresse prüfen" });
        aktionen.push({ id: "ping-name", label: "Per Namen prüfen" });
        aktionen.push({ id: "dienst", label: "Dienst neu starten", neben: true });
        aktionen.push({ id: "dns", label: "DNS ändern", neben: true });
      }
      aktionen.push({ id: "hilfe", label: z.hilfe === 0 ? "Kleiner Tipp" : (z.hilfe === 1 ? "Nächster Schritt" : "Erklärung") });
      aktionen.push({ id: "aufgeben", label: "Fall aufgeben", neben: true });
    }
    return { titel: titel, text: z.meldung, aktionen: aktionen, begriff: z.begriff, begriffName: z.begriffName };
  }

  return {
    FALL: FALL,
    GERAETE: GERAETE,
    starten: starten,
    untersuche: untersuche,
    nimmKabel: nimmKabel,
    stecke: stecke,
    falsch: falsch,
    verbindungstest: verbindungstest,
    hilfeZeigen: hilfeZeigen,
    aufgeben: aufgeben,
    gewonnen: gewonnen,
    darfZiehen: darfZiehen,
    zeichnung: zeichnung,
    naechstes: naechstes,
    waehle: waehle,
    rueckblick: rueckblick,
    feld: feld
  };
});
