/* Lernfeld 6: Servicefall-Werkstatt. Ein frei erfundener Vorgang bei Nordlicht IT-Service trägt drei eigene Handlungen:
 * - lf6-status: das Ticket selbst fortschreiben, von der Aufnahme über Rückfragen, Support-Level, Reaktionsfrist und Status
 *   bis zur begründeten Übergabe und zum bestätigten Abschluss.
 * - lf6-gespraech: eine englische Rückfrage und einen englischen nächsten Schritt selbst formulieren.
 * - lf6-qualitaet: die Wirkung einer eigenen Antwort reflektieren und eine Alternative begründen.
 * Eigene Fassung, eigener Schlüssel. Die Werkstatt zählt nicht zum Lernfortschritt und nicht zur Lernzielkontrolle.
 * Freitexte prüft sie nur lokal über Signalwörter; die Oberfläche sagt das offen. Kein echtes Ticketsystem, kein Login. */
(function (g) {
  "use strict";

  var KEY = "it-ausbildung.lf6-servicefall-werkstatt.v1";
  var FASSUNG = 1;
  var TEILE = { "lf6-status": "ticket", "lf6-gespraech": "englisch", "lf6-qualitaet": "reflexion" };

  /* ---------- Übungs-SLA und Reaktionsfrist ---------- */
  var SERVICETAGE = ["mo", "di", "mi", "do", "fr"];
  var TAGNAME = { mo: "Montag", di: "Dienstag", mi: "Mittwoch", do: "Donnerstag", fr: "Freitag" };
  var BEGINN = 8 * 60, ENDE = 16 * 60, FRIST_MINUTEN = 120;

  /* Zählt nur Servicezeit Montag bis Freitag 8 bis 16 Uhr. Ohne Feiertage. */
  function fristBerechnen(tag, minute, dauer) {
    var i = SERVICETAGE.indexOf(tag);
    if (i < 0) return null;
    var rest = dauer;
    for (var runde = 0; runde < 50; runde++) {
      if (minute < BEGINN) minute = BEGINN;
      if (minute >= ENDE) { i = (i + 1) % SERVICETAGE.length; minute = BEGINN; continue; }
      var frei = ENDE - minute;
      if (rest <= frei) return { tag: SERVICETAGE[i], minute: minute + rest };
      rest -= frei;
      i = (i + 1) % SERVICETAGE.length;
      minute = BEGINN;
    }
    return null;
  }
  function zeitLesen(text) {
    var m = String(text || "").trim().toLowerCase().match(/^(\d{1,2})(?:[:.](\d{2}))?(?:\s*uhr)?$/);
    if (!m) return null;
    var h = Number(m[1]), min = m[2] ? Number(m[2]) : 0;
    if (h > 23 || min > 59) return null;
    return h * 60 + min;
  }
  function zeitText(minute) { var m = minute % 60; return Math.floor(minute / 60) + ":" + (m < 10 ? "0" : "") + m; }

  var EINGANG = { tag: "do", minute: 15 * 60 + 20 };
  var FRIST = fristBerechnen(EINGANG.tag, EINGANG.minute, FRIST_MINUTEN);

  /* ---------- Textprüfung ---------- */
  function klein(t) { return String(t || "").toLowerCase(); }
  function woerter(t) { return klein(t).match(/[a-zäöüß']+/g) || []; }
  var EN = ["the", "a", "an", "you", "your", "i", "we", "is", "are", "can", "could", "would", "please", "to", "of", "in", "it", "my", "our", "will", "do", "does", "have", "has", "and", "me", "this", "that", "be", "for", "with", "what", "which", "whether", "if", "on", "by", "before", "after", "let", "know"];
  var DE = ["ich", "sie", "ihr", "ihre", "ihnen", "der", "das", "und", "nicht", "bitte", "können", "könnten", "wir", "ist", "sind", "mit", "auf", "für", "wann", "ein", "eine", "dem", "den", "wie", "oder", "uhr"];
  function istEnglisch(t) {
    var w = woerter(t);
    if (/[äöüß]/i.test(String(t || ""))) return false;
    var en = w.filter(function (x) { return EN.indexOf(x) >= 0; }).length;
    var de = w.filter(function (x) { return DE.indexOf(x) >= 0; }).length;
    return en >= 2 && de === 0;
  }
  function wortzahl(t) { return woerter(t).length; }

  var PASSWORT = /\b(password|passcode|pin code|login details|credentials)\b/;
  var VORWURF = /\b(your fault|you should have|you didn'?t|you did not|you broke|you deleted|calm down|not my (problem|fault)|as i (already )?(said|told)|obviously)\b/;
  var ZUSAGE = /\b(guarantee\w*|definitely|i promise|for sure|100 ?%|i will give you (the )?(access|permission)|i('ll| will) grant)\b/;

  /* Englische Rückfrage: muss eine noch offene Angabe klären. */
  function pruefeFrage(text) {
    var t = klein(text).trim(), hinweise = [], tipps = [];
    if (wortzahl(t) < 5) hinweise.push("Schreibe einen ganzen Satz mit mindestens fünf Wörtern.");
    else if (!istEnglisch(t)) hinweise.push("Die Rückfrage soll auf Englisch sein, Mr Hughes spricht kein Deutsch.");
    if (!/\?\s*$/.test(t)) hinweise.push("Eine Rückfrage endet mit einem Fragezeichen.");
    if (PASSWORT.test(t)) hinweise.push("Nach einem Passwort oder Zugangsdaten fragt der Service nie.");
    if (VORWURF.test(t)) hinweise.push("Die Frage enthält einen Vorwurf. Frage nur nach der Sache.");
    var bekannt = /\b(when|since)\b[^?]*\b(start|started|begin|began|happen|happened)\b/.test(t) || /\bhow urgent\b/.test(t) || /\bwhich folder\b/.test(t);
    var offen = /\b(colleagues?|team ?mates?|anyone|anybody|someone|somebody|others|other people|other users?|other folders?|other drives?|other files?|exact|exactly|word for word|wording|full message|error message|message say|message says|does it say|what does|screenshot)\b/.test(t);
    if (bekannt && !offen) hinweise.push("Das steht schon im Ticket. Frage nach einer Angabe, die noch fehlt.");
    else if (!offen && !hinweise.length) hinweise.push("Die Werkstatt erkennt nicht, welche offene Angabe du klären willst. Nenne sie deutlich: andere Personen, andere Ordner oder den genauen Wortlaut der Meldung.");
    if (!/\b(could|would|can|may|please)\b/.test(t)) tipps.push("Mit could, would oder please klingt die Frage höflicher.");
    return { ok: hinweise.length === 0, hinweise: hinweise, tipps: tipps };
  }

  function uhrzeiten(t) {
    var liste = [], re = /\b(\d{1,2})(?:[:.](\d{2}))?\s*(a\.?m\.?|p\.?m\.?|o'?clock)?(?=[\s.,!?;)]|$)/g, m;
    while ((m = re.exec(t))) {
      var h = Number(m[1]), min = m[2] ? Number(m[2]) : 0, z = m[3] || "";
      if (!m[2] && !z) continue; /* nackte Zahl ohne Uhrzeitmerkmal zählt nicht */
      if (/^p/.test(z) && h < 12) h += 12;
      if (h <= 23 && min <= 59) liste.push(h * 60 + min);
    }
    if (/\bnoon\b/.test(t)) liste.push(12 * 60);
    return liste;
  }

  /* Englischer nächster Schritt nach der Antwort von Mr Hughes. */
  function pruefeSchritt(text) {
    var t = klein(text).trim(), hinweise = [], tipps = [];
    if (wortzahl(t) < 8) hinweise.push("Schreibe mindestens zwei kurze Sätze oder einen Satz mit acht Wörtern.");
    else if (!istEnglisch(t)) hinweise.push("Der nächste Schritt soll auf Englisch sein.");
    if (!/\b(i|we|our|my colleagues?)\b/.test(t)) hinweise.push("Sage, wer etwas tut: I, we oder our team.");
    if (!/\b(forward\w*|pass\w*|hand\w* (it )?over|escalat\w*|second[- ]level|colleagues?|team|admins?|administrators?|approv\w*|permissions?|access rights?)\b/.test(t)) hinweise.push("Nenne den nächsten Schritt: Wer kümmert sich um die Berechtigung, und wer muss zustimmen?");
    var zeiten = uhrzeiten(t);
    if (!zeiten.length) hinweise.push("Nenne eine Uhrzeit, bis wann Mr Hughes von dir hört, zum Beispiel 10 a.m. oder 10:00.");
    else if (Math.max.apply(null, zeiten) >= 11 * 60 && !/\b(presentation|meeting)\b[^.]*\b11\b/.test(t)) tipps.push("Prüfe die Uhrzeit: Die Präsentation beginnt um 11 Uhr. Eine Rückmeldung danach hilft Mr Hughes nicht mehr.");
    if (ZUSAGE.test(t)) hinweise.push("Sage nichts zu, was du nicht selbst entscheidest. Die Projektleitung muss zustimmen.");
    if (VORWURF.test(t) || PASSWORT.test(t)) hinweise.push("Kein Vorwurf und keine Frage nach Zugangsdaten.");
    return { ok: hinweise.length === 0, hinweise: hinweise, tipps: tipps };
  }

  /* Merkmale einer Antwort auf die verärgerte Nachricht von Mr Hughes. */
  function merkmale(text) {
    var t = klein(text);
    return {
      ernst: /\b(sorry|apologi[sz]e|understand|i see|i know|i hear|urgent|urgency|frustrat\w*|stress\w*|annoy\w*|important|we (do )?care|i (do )?care)\b/.test(t),
      schritt: /\b(sign(ing)? (out|in|off|back)|log(ging)? (out|in|off|back)|re-?log\w*|log ?off|restart\w*|reboot\w*)\b/.test(t),
      rueckmeldung: /\b(let me know|tell me|confirm\w*|reply|call me|get back to me|message me|write (to )?me|ring me)\b/.test(t),
      vorwurf: VORWURF.test(t),
      zusage: ZUSAGE.test(t)
    };
  }
  var MERKMAL_TEXT = {
    ernst: "nimmt den Ärger und die Eile ernst",
    schritt: "nennt den konkreten Schritt: abmelden und wieder anmelden",
    rueckmeldung: "bittet um eine Bestätigung"
  };
  function aehnlichkeit(a, b) {
    /* Anteil gemeinsamer Wörter an allen verschiedenen Wörtern beider Texte. */
    var x = woerter(a), y = woerter(b);
    if (!x.length || !y.length) return 0;
    var inA = {}, inB = {}, alle = {};
    x.forEach(function (w) { inA[w] = true; alle[w] = true; });
    y.forEach(function (w) { inB[w] = true; alle[w] = true; });
    var schluessel = Object.keys(alle);
    var gemeinsam = schluessel.filter(function (w) { return inA[w] && inB[w]; }).length;
    return gemeinsam / schluessel.length;
  }

  function pruefeReflexion(r) {
    r = r || {};
    var hinweise = [], abgleich = [];
    var eigen = merkmale(r.antwort), alt = merkmale(r.alternative);
    if (wortzahl(r.antwort) < 6 || !istEnglisch(r.antwort)) hinweise.push("Schritt 1: Schreibe zuerst deine eigene Antwort an Mr Hughes auf Englisch, mindestens sechs Wörter.");
    ["ernst", "schritt", "rueckmeldung"].forEach(function (k) {
      var wahl = r[k];
      if (wahl !== "ja" && wahl !== "nein") { hinweise.push("Schritt 2: Schätze ein, ob deine Antwort " + MERKMAL_TEXT[k] + "."); return; }
      if ((wahl === "ja") !== eigen[k]) abgleich.push("Du sagst " + wahl + " zu: Die Antwort " + MERKMAL_TEXT[k] + ". Die Werkstatt findet dafür " + (eigen[k] ? "ein" : "kein") + " Signalwort. Lies deine Antwort noch einmal mit den Augen von Mr Hughes.");
    });
    var w = klein(r.wirkung);
    if (w.trim().length < 40) hinweise.push("Schritt 2: Beschreibe in mindestens zwei Sätzen, wie deine Antwort bei Mr Hughes vermutlich ankommt.");
    else if (!/(wirk|beruhig|verärger|ärger|verunsicher|versteh|vertrau|fühl|reagier|merkt|klar|ernst genommen|allein gelassen|abgewiesen|weiß, was|weiss, was)/.test(w)) hinweise.push("Schritt 2: Beschreibe die Wirkung auf Mr Hughes, nicht nur den Inhalt deiner Antwort.");
    if (wortzahl(r.alternative) < 6 || !istEnglisch(r.alternative)) hinweise.push("Schritt 3: Schreibe die Alternative ebenfalls auf Englisch, mindestens sechs Wörter.");
    else {
      if (aehnlichkeit(r.antwort, r.alternative) > 0.85) hinweise.push("Schritt 3: Die Alternative ist fast wortgleich mit deiner Antwort. Ändere sie dort, wo sie wirken soll.");
      ["ernst", "schritt", "rueckmeldung"].forEach(function (k) { if (!alt[k]) hinweise.push("Schritt 3: Die Alternative " + MERKMAL_TEXT[k].replace(/^nimmt/, "nimmt noch nicht").replace(/^nennt/, "nennt noch nicht").replace(/^bittet/, "bittet noch nicht") + "."); });
      if (alt.vorwurf) hinweise.push("Schritt 3: Die Alternative enthält einen Vorwurf oder eine Belehrung.");
      if (alt.zusage) hinweise.push("Schritt 3: Die Alternative verspricht mehr, als du sicher weißt.");
    }
    var b = klein(r.begruendung);
    if (b.trim().length < 40) hinweise.push("Schritt 3: Begründe in mindestens zwei Sätzen, warum die Alternative besser wirkt.");
    else {
      if (!/(weil|damit|dadurch|denn|sodass|so dass|deshalb|deswegen|daher)/.test(b)) hinweise.push("Schritt 3: Verknüpfe die Begründung mit weil, damit oder dadurch.");
      if (!/(ärger|ernst|schritt|abmeld|anmeld|bestätig|rückmeld|vorwurf|ton|zeit|eile|präsentation|klar|verspr|wirk)/.test(b)) hinweise.push("Schritt 3: Nenne in der Begründung, was sich ändert: Ton, Schritt, Bestätigung oder Zusage.");
    }
    var verbessert = ["ernst", "schritt", "rueckmeldung"].filter(function (k) { return !eigen[k] && alt[k]; });
    if (eigen.vorwurf && !alt.vorwurf) verbessert.push("vorwurf");
    return { ok: hinweise.length === 0, hinweise: hinweise, abgleich: abgleich, eigen: eigen, alternative: alt, verbessert: verbessert };
  }

  /* ---------- Das Ticket: fünf Lagen ---------- */
  var STATUS = [
    { id: "neu", label: "Neu" },
    { id: "arbeit", label: "In Bearbeitung" },
    { id: "warten", label: "Wartet auf Rückmeldung" },
    { id: "erledigt", label: "Erledigt" }
  ];
  var LEVEL = [{ id: "first", label: "First-Level" }, { id: "second", label: "Second-Level" }];
  function labelVon(liste, id) { var x = liste.filter(function (o) { return o.id === id; })[0]; return x ? x.label : ""; }
  var VERMUTUNG = /(ursache|bestimmt|garantiert|sicher (ist|hat|wurde)|gelöscht|entzogen|kaputt|schuld)/;

  var LAGEN = [
    {
      id: "l1", zeit: "Donnerstag, 15:20 Uhr",
      ereignis: "Über das Kundenportal kommt eine Meldung von Daniel Hughes, Gastberater im Projektbüro, Raum 3.12: „Since lunch I can't open the project folder Delta on the shared drive. Windows says I don't have permission. I need my slides from that folder for a presentation tomorrow at 11 a.m.“",
      auftrag: "Nimm den Vorgang auf. Schreibe die Aufnahme auf Deutsch in eigenen Worten und lege Support-Level, Status beim Eingang und Reaktionsfrist fest.",
      felder: [
        { id: "notiz", art: "text", label: "Aufnahme in eigenen Worten: wer meldet, was geht nicht, seit wann, wie dringend" },
        { id: "level", art: "wahl", label: "Support-Level beim Eingang", optionen: LEVEL },
        { id: "status", art: "wahl", label: "Status beim Eingang", optionen: STATUS },
        { id: "fristTag", art: "wahl", label: "Reaktionsfrist: Tag der ersten qualifizierten Rückmeldung", optionen: [{ id: "do", label: "Donnerstag" }, { id: "fr", label: "Freitag" }, { id: "mo", label: "Montag" }] },
        { id: "fristZeit", art: "zeile", label: "Reaktionsfrist: Uhrzeit, zum Beispiel 9:45" }
      ],
      pruefen: function (e) {
        var h = [], n = klein(e.notiz);
        if (n.trim().length < 40) h.push("Die Aufnahme ist zu knapp. Schreibe mindestens einen vollständigen Satz zu jeder der vier Angaben.");
        else {
          var fehlt = [];
          if (!/hughes/.test(n)) fehlt.push("wer meldet");
          if (!(/(delta|ordner|projektordner)/.test(n) && /(zugriff|berecht|öffn|recht|permission)/.test(n))) fehlt.push("was nicht geht");
          if (!/(mittag|seit)/.test(n)) fehlt.push("seit wann");
          if (!/(präsentation|praesentation|morgen|11)/.test(n)) fehlt.push("wie dringend");
          if (fehlt.length) h.push("In der Aufnahme fehlt noch: " + fehlt.join(", ") + ".");
          if (VERMUTUNG.test(n)) h.push("Die Aufnahme legt eine Ursache fest, die niemand geprüft hat. Halte nur fest, was gemeldet wurde.");
        }
        if (e.level !== "first") h.push(e.level ? "Jeder Vorgang wird zuerst im First-Level aufgenommen." : "Wähle das Support-Level.");
        if (e.status !== "neu") h.push(e.status ? "Beim Eingang ist noch kein Bearbeitungsschritt passiert." : "Wähle den Status beim Eingang.");
        var zeit = zeitLesen(e.fristZeit);
        if (!e.fristTag || zeit === null) h.push("Gib die Reaktionsfrist mit Tag und Uhrzeit an, zum Beispiel 9:45.");
        else if (e.fristTag !== FRIST.tag || zeit !== FRIST.minute) h.push("Die Reaktionsfrist stimmt noch nicht. Zähle nur Servicezeit: Am Donnerstag bleiben bis 16 Uhr 40 Minuten.");
        return h;
      },
      eintrag: function (e) { return { status: "neu", level: "first", text: String(e.notiz).trim() + " Reaktionsfrist: " + TAGNAME[FRIST.tag] + ", " + zeitText(FRIST.minute) + " Uhr." }; }
    },
    {
      id: "l2", zeit: "Donnerstag, 15:40 Uhr",
      ereignis: "Du willst den Fall eingrenzen. Mr Hughes sitzt in einem Termin und liest Nachrichten erst morgen früh. Du schickst ihm eine Nachricht mit Rückfragen.",
      auftrag: "Wähle die Rückfragen, die in die Nachricht gehören, setze den Status, beurteile die Reaktionsfrist und schreibe den Verlaufseintrag.",
      felder: [
        { id: "fragen", art: "mehrfach", label: "Welche Rückfragen nimmst du in die Nachricht auf?", optionen: [
          { id: "kollegen", label: "Können andere Personen im Projektteam den Ordner Delta öffnen?" },
          { id: "beginn", label: "Seit wann lässt sich der Ordner nicht öffnen?" },
          { id: "andere", label: "Lassen sich andere Ordner auf demselben Laufwerk öffnen?" },
          { id: "passwort", label: "Schicken Sie mir bitte Ihr Passwort, dann prüfe ich die Anmeldung selbst." },
          { id: "wortlaut", label: "Wie lautet die Meldung von Windows wörtlich?" }
        ] },
        { id: "status", art: "wahl", label: "Status nach dem Versand der Nachricht", optionen: STATUS },
        { id: "fristOk", art: "wahl", label: "Ist diese Nachricht als erste qualifizierte Rückmeldung fristgerecht?", optionen: [{ id: "ja", label: "Ja, sie liegt vor der Reaktionsfrist" }, { id: "nein", label: "Nein, die Frist ist schon überschritten" }] },
        { id: "notiz", art: "text", label: "Verlaufseintrag: Was hast du getan, und worauf wartest du?" }
      ],
      pruefen: function (e) {
        var h = [], f = e.fragen || [];
        var gut = ["kollegen", "andere", "wortlaut"].filter(function (x) { return f.indexOf(x) >= 0; }).length;
        if (f.indexOf("passwort") >= 0) h.push("Nach einem Passwort fragt der Service nie. Diese Frage gehört nicht in die Nachricht.");
        if (f.indexOf("beginn") >= 0) h.push("Den Beginn hat Mr Hughes schon genannt. Eine doppelte Frage kostet ihn Zeit.");
        if (gut < 2) h.push("Bei indirektem Kontakt kostet jede Runde Zeit. Sammle mindestens zwei Rückfragen, die eine offene Angabe klären.");
        if (e.status !== "warten") h.push(e.status ? "Du bist nicht mehr am Zug: Ohne die Antwort kommst du nicht weiter." : "Wähle den Status.");
        if (e.fristOk !== "ja") h.push(e.fristOk ? "Vergleiche 15:40 Uhr am Donnerstag mit der Reaktionsfrist im Ticketkopf." : "Beurteile die Reaktionsfrist.");
        var n = klein(e.notiz);
        if (n.trim().length < 25) h.push("Der Verlaufseintrag ist zu knapp.");
        else if (!/(rückfrage|gefragt|nachricht|frage|angeschrieben|geschrieben)/.test(n)) h.push("Halte im Verlaufseintrag fest, dass du Rückfragen geschickt hast.");
        return h;
      },
      eintrag: function (e) {
        var gewaehlt = LAGEN[1].felder[0].optionen.filter(function (o) { return (e.fragen || []).indexOf(o.id) >= 0; }).map(function (o) { return o.label; });
        return { status: "warten", level: "first", text: String(e.notiz).trim() + " Rückfragen: " + gewaehlt.join(" ") + " Erste Rückmeldung fristgerecht." };
      }
    },
    {
      id: "l3", zeit: "Freitag, 8:25 Uhr",
      ereignis: "Antwort von Mr Hughes: „Other folders on the drive open fine. My colleague Ms Kraus can open Delta without problems. The exact message is: You don't currently have permission to access this folder. I joined the project team on Monday.“ Laut Servicevereinbarung ändert das First-Level keine Berechtigungen. Rechte auf Projektordner setzt das Second-Level, wenn die Projektleitung zugestimmt hat.",
      auftrag: "Entscheide, wie es weitergeht, setze Level und Status und schreibe die Übergabenotiz so, dass das Second-Level nicht neu fragen muss.",
      felder: [
        { id: "weg", art: "wahl", label: "Wie geht es weiter?", optionen: [
          { id: "selbst", label: "Du trägst Mr Hughes selbst in die Berechtigung des Ordners ein." },
          { id: "usb", label: "Ms Kraus kopiert ihm die Folien auf einen USB-Stick." },
          { id: "uebergabe", label: "Du übergibst den Vorgang an das Second-Level und bittest um Zustimmung der Projektleitung." },
          { id: "schliessen", label: "Du schließt den Vorgang, weil andere Ordner funktionieren." }
        ] },
        { id: "level", art: "wahl", label: "Support-Level nach deiner Entscheidung", optionen: LEVEL },
        { id: "status", art: "wahl", label: "Status nach der Übergabe", optionen: STATUS },
        { id: "notiz", art: "text", label: "Übergabenotiz an das Second-Level mit Begründung" }
      ],
      pruefen: function (e) {
        var h = [], n = klein(e.notiz);
        if (e.weg === "selbst") h.push("Berechtigungen ändert das First-Level nicht, und die Projektleitung hat noch nicht zugestimmt.");
        else if (e.weg === "usb") h.push("Ein USB-Stick umgeht die Berechtigung. Der Ordner ist aus gutem Grund geschützt.");
        else if (e.weg === "schliessen") h.push("Der Ordner Delta öffnet weiterhin nicht. Der Vorgang ist nicht gelöst.");
        else if (e.weg !== "uebergabe") h.push("Entscheide, wie es weitergeht.");
        if (e.level !== "second") h.push(e.level ? "Wer setzt Berechtigungen auf Projektordner?" : "Wähle das Support-Level.");
        if (e.status !== "arbeit") h.push(e.status === "erledigt" ? "Übergeben heißt nicht erledigt. Der Vorgang bleibt offen." : e.status ? "Das Second-Level arbeitet jetzt aktiv an dem Vorgang." : "Wähle den Status.");
        if (n.trim().length < 60) h.push("Die Übergabenotiz ist zu knapp. Das Second-Level soll ohne Rückfrage weiterarbeiten können.");
        else {
          var fehlt = [];
          if (!/delta/.test(n)) fehlt.push("welcher Ordner");
          if (!/(berecht|permission|zugriff|keine rechte|kein recht)/.test(n)) fehlt.push("die Meldung");
          if (!/(kraus|kolleg|andere ordner|andere laufwerk)/.test(n)) fehlt.push("was schon geklärt ist");
          if (!/(präsentation|praesentation|11)/.test(n)) fehlt.push("wie dringend");
          if (!/hughes/.test(n)) fehlt.push("die Ansprechperson");
          if (!/(projektleitung|zustimm|freigabe|darf|zuständig|nicht im first|first-level|rechte (setzen|vergeben|ändern))/.test(n)) fehlt.push("warum du übergibst");
          if (fehlt.length) h.push("In der Übergabenotiz fehlt noch: " + fehlt.join(", ") + ".");
          if (VERMUTUNG.test(n)) h.push("Die Notiz behauptet eine Ursache. Halte fest, was beobachtet und geklärt wurde.");
        }
        return h;
      },
      tipps: function (e) { return /(montag|neu im|seit montag)/.test(klein(e.notiz)) ? [] : ["Tipp: Dass Mr Hughes erst seit Montag im Projektteam ist, hilft dem Second-Level beim Eingrenzen."]; },
      eintrag: function (e) { return { status: "arbeit", level: "second", text: "Übergabe an das Second-Level: " + String(e.notiz).trim() }; }
    },
    {
      id: "l4", zeit: "Freitag, 9:50 Uhr",
      ereignis: "Das Second-Level meldet: „Die Projektleitung hat zugestimmt. Mr Hughes ist jetzt in der Gruppe Projekt-Delta. Das Recht wirkt nach einer neuen Anmeldung an Windows. Bitte informiert ihn.“ Der Vorgang liegt wieder bei dir.",
      auftrag: "Entscheide den nächsten Schritt, setze Level und Status und schreibe den Verlaufseintrag.",
      felder: [
        { id: "schritt", art: "wahl", label: "Nächster Schritt", optionen: [
          { id: "schliessen", label: "Den Vorgang auf erledigt setzen, weil das Recht jetzt gesetzt ist." },
          { id: "bitten", label: "Mr Hughes bitten, sich ab- und wieder anzumelden und zu bestätigen, dass Delta sich öffnet." },
          { id: "nichts", label: "Nichts schreiben, Mr Hughes merkt es beim nächsten Versuch." }
        ] },
        { id: "level", art: "wahl", label: "Support-Level", optionen: LEVEL },
        { id: "status", art: "wahl", label: "Status nach deiner Nachricht", optionen: STATUS },
        { id: "notiz", art: "text", label: "Verlaufseintrag" }
      ],
      pruefen: function (e) {
        var h = [], n = klein(e.notiz);
        if (e.schritt === "schliessen") h.push("Gesetzt heißt noch nicht bestätigt. Mr Hughes hat den Ordner noch nicht geöffnet.");
        else if (e.schritt === "nichts") h.push("Ohne Hinweis auf die neue Anmeldung probiert Mr Hughes weiter und scheitert. Das Second-Level hat dich gebeten, ihn zu informieren.");
        else if (e.schritt !== "bitten") h.push("Wähle den nächsten Schritt.");
        if (e.level !== "first") h.push(e.level ? "Die Rückmeldung an den Kunden übernimmt wieder das First-Level." : "Wähle das Support-Level.");
        if (e.status !== "warten") h.push(e.status ? "Du wartest jetzt auf die Bestätigung von Mr Hughes." : "Wähle den Status.");
        if (n.trim().length < 25) h.push("Der Verlaufseintrag ist zu knapp.");
        else if (!/(anmeld|abmeld|bestätig)/.test(n)) h.push("Halte fest, worum du Mr Hughes gebeten hast.");
        return h;
      },
      eintrag: function (e) { return { status: "warten", level: "first", text: String(e.notiz).trim() }; }
    },
    {
      id: "l5", zeit: "Freitag, 10:15 Uhr",
      ereignis: "Mr Hughes schreibt: „Signed out and in again. Delta opens, my slides are there. Thanks!“",
      auftrag: "Schließe den Vorgang ab und schreibe die Abschlussnotiz.",
      felder: [
        { id: "status", art: "wahl", label: "Status", optionen: STATUS },
        { id: "ablage", art: "wahl", label: "Was passiert mit dem Vorgang?", optionen: [
          { id: "sichtbar", label: "Er bleibt mit seinem Verlauf sichtbar." },
          { id: "loeschen", label: "Er wird gelöscht, weil er erledigt ist." }
        ] },
        { id: "notiz", art: "text", label: "Abschlussnotiz: Lösung und Bestätigung" }
      ],
      pruefen: function (e) {
        var h = [], n = klein(e.notiz);
        if (e.status !== "erledigt") h.push(e.status ? "Die Lösung ist umgesetzt und bestätigt." : "Wähle den Status.");
        if (e.ablage !== "sichtbar") h.push(e.ablage ? "Erledigt heißt nicht unsichtbar. Der Verlauf hilft beim nächsten ähnlichen Fall." : "Entscheide, was mit dem Vorgang passiert.");
        if (n.trim().length < 30) h.push("Die Abschlussnotiz ist zu knapp.");
        else {
          if (!/(gruppe|berecht|recht|zustimm|freigabe|anmeld)/.test(n)) h.push("Halte in der Abschlussnotiz fest, was das Problem gelöst hat.");
          if (!/(bestätig|hughes)/.test(n)) h.push("Halte fest, dass Mr Hughes die Lösung bestätigt hat.");
        }
        return h;
      },
      eintrag: function (e) { return { status: "erledigt", level: "first", text: String(e.notiz).trim() }; }
    }
  ];

  function pruefeLage(index, eingabe) {
    var lage = LAGEN[index];
    if (!lage) return { ok: false, hinweise: ["Unbekannte Lage."], tipps: [] };
    eingabe = eingabe || {};
    var hinweise = lage.pruefen(eingabe);
    var ok = hinweise.length === 0;
    return { ok: ok, hinweise: hinweise, tipps: ok && lage.tipps ? lage.tipps(eingabe) : [], eintrag: ok ? Object.assign({ lage: lage.id, zeit: lage.zeit }, lage.eintrag(eingabe)) : null };
  }

  /* Spielt eine Folge von Eingaben ab. Jede Lage wird erst übernommen, wenn sie besteht. */
  function fortschreiben(eingaben) {
    var verlauf = [];
    for (var i = 0; i < LAGEN.length; i++) {
      var r = pruefeLage(i, (eingaben || {})[LAGEN[i].id]);
      if (!r.ok) break;
      verlauf.push(r.eintrag);
    }
    return { verlauf: verlauf, offen: verlauf.length < LAGEN.length ? LAGEN[verlauf.length].id : "", abgeschlossen: verlauf.length === LAGEN.length };
  }
  function ticketKopf(verlauf) {
    var letzter = verlauf[verlauf.length - 1];
    return {
      status: letzter ? labelVon(STATUS, letzter.status) : "noch nicht aufgenommen",
      level: letzter ? labelVon(LEVEL, letzter.level) : "noch offen",
      frist: verlauf.length ? TAGNAME[FRIST.tag] + ", " + zeitText(FRIST.minute) + " Uhr" : "noch nicht bestimmt"
    };
  }

  var ENGLISCH = {
    frageLage: "Stand Donnerstag, 15:40 Uhr. Im Ticket steht schon: Mr Hughes kann seit Mittag den Projektordner Delta nicht öffnen. Windows meldet eine fehlende Berechtigung. Er braucht die Folien für eine Präsentation morgen um 11 Uhr. Er liest Nachrichten erst morgen früh.",
    frageAuftrag: "Formuliere selbst auf Englisch eine Rückfrage, die eine Angabe klärt, die im Ticket noch fehlt.",
    schrittLage: "Stand Freitag, 8:30 Uhr. Mr Hughes hat geantwortet: Andere Ordner gehen, eine Kollegin kann Delta öffnen, er ist seit Montag im Projektteam. Du übergibst an das Second-Level. Es setzt das Recht, sobald die Projektleitung zugestimmt hat, und meldet sich bis 10 Uhr bei dir.",
    schrittAuftrag: "Formuliere selbst auf Englisch eine kurze Rückmeldung an Mr Hughes: Was passiert als Nächstes, wer ist beteiligt, und bis wann hört er von dir?",
    vergleich: [
      "Could you tell me whether your colleagues in the Delta team can open the folder?",
      "Thank you for the details. I have passed your request to our second-level team. They will add the permission once your project lead approves it. I will update you by 10 a.m."
    ]
  };
  var REFLEXION = {
    lage: "Stand Freitag, 10:05 Uhr. Das Second-Level hat das Recht gesetzt. Es wirkt erst nach einer neuen Anmeldung an Windows. Bevor du Mr Hughes schreiben konntest, kommt seine Nachricht: „It still doesn't work!! My presentation starts at 11. Does anyone over there actually care?“"
  };

  var api = {
    KEY: KEY, FASSUNG: FASSUNG, TEILE: TEILE, LAGEN: LAGEN, STATUS: STATUS, LEVEL: LEVEL, EINGANG: EINGANG, FRIST: FRIST,
    ENGLISCH: ENGLISCH, REFLEXION: REFLEXION,
    fristBerechnen: fristBerechnen, zeitLesen: zeitLesen, zeitText: zeitText, istEnglisch: istEnglisch,
    pruefeLage: pruefeLage, fortschreiben: fortschreiben, ticketKopf: ticketKopf,
    pruefeFrage: pruefeFrage, pruefeSchritt: pruefeSchritt, merkmale: merkmale, pruefeReflexion: pruefeReflexion
  };
  g.LF6_SERVICEFALL = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (!g.document) return;

  /* ---------- Oberfläche ---------- */
  var d = g.document;
  var seite = d.body && d.body.getAttribute("data-page");
  var teil = TEILE[seite];
  var host = d.getElementById("sf-werkstatt");
  if (!teil || !host) return;

  function leer() { return { fassung: FASSUNG, ticket: { eingaben: {} }, englisch: { frage: "", schritt: "" }, reflexion: {} }; }
  var s = leer();
  try {
    var x = JSON.parse(g.localStorage.getItem(KEY) || "null");
    if (x && x.fassung === FASSUNG) { s = x; s.ticket = s.ticket || { eingaben: {} }; s.ticket.eingaben = s.ticket.eingaben || {}; s.englisch = s.englisch || {}; s.reflexion = s.reflexion || {}; }
  } catch (e) { /* Speicher kann gesperrt sein. */ }
  var speicherHinweis;
  function speichern() {
    try { g.localStorage.setItem(KEY, JSON.stringify(s)); speicherHinweis.textContent = "Dein Stand ist lokal in diesem Browser gespeichert."; }
    catch (e) { speicherHinweis.textContent = "Speichern ist hier nicht möglich. Die Werkstatt bleibt bedienbar."; }
  }

  function el(tag, attrs, kinder) {
    var n = d.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "hidden") n.hidden = !!attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (kinder || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function liste(punkte) { var ul = el("ul"); punkte.forEach(function (p) { ul.appendChild(el("li", { text: p })); }); return ul; }
  function rueckmeldung(box, titel, hinweise, tipps) {
    box.textContent = "";
    box.appendChild(el("h4", { text: titel }));
    if (hinweise && hinweise.length) box.appendChild(liste(hinweise));
    if (tipps && tipps.length) box.appendChild(liste(tipps));
    box.hidden = false;
  }

  var signalHinweis = "Die Werkstatt prüft deine Texte lokal nach Signalwörtern. Sie versteht sie nicht wie ein Mensch. Passt ein Hinweis nicht, formuliere deutlicher.";
  var inhalt = el("div", { id: "sf-inhalt" });
  host.appendChild(inhalt);
  speicherHinweis = el("p", { id: "sf-speicher", role: "status" });
  var neu = el("button", { type: "button", class: "knopf", id: "sf-neu", text: "Nur die Werkstatt neu beginnen" });
  host.appendChild(speicherHinweis);
  host.appendChild(neu);

  /* --- Teil Ticket --- */
  function feldBauen(lage, f, werte, beiAenderung) {
    var id = "sf-" + lage.id + "-" + f.id;
    if (f.art === "mehrfach") {
      var fs = el("fieldset", { id: id }, [el("legend", { text: f.label })]);
      var gewaehlt = werte[f.id] || [];
      f.optionen.forEach(function (o) {
        var box = el("input", { type: "checkbox", value: o.id, id: id + "-" + o.id });
        box.checked = gewaehlt.indexOf(o.id) >= 0;
        box.addEventListener("change", function () {
          werte[f.id] = Array.prototype.filter.call(fs.querySelectorAll("input:checked"), function () { return true; }).map(function (i) { return i.value; });
          beiAenderung();
        });
        fs.appendChild(el("label", { class: "sf-wahl", for: id + "-" + o.id }, [box, d.createTextNode(" " + o.label)]));
      });
      return fs;
    }
    var feld;
    if (f.art === "wahl") {
      feld = el("select", { id: id }, [el("option", { value: "", text: "Bitte wählen" })]);
      f.optionen.forEach(function (o) { feld.appendChild(el("option", { value: o.id, text: o.label })); });
    } else if (f.art === "zeile") feld = el("input", { id: id, type: "text", inputmode: "numeric", autocomplete: "off" });
    else feld = el("textarea", { id: id, rows: "4" });
    feld.value = werte[f.id] || "";
    feld.addEventListener(f.art === "wahl" ? "change" : "input", function () { werte[f.id] = feld.value; beiAenderung(); });
    return el("label", { for: id }, [d.createTextNode(f.label), feld]);
  }

  function ticketZeichnen() {
    inhalt.textContent = "";
    var lauf = fortschreiben(s.ticket.eingaben), kopf = ticketKopf(lauf.verlauf);
    inhalt.appendChild(el("p", { text: "Es gilt das fiktive Übungs-SLA: Servicezeit Montag bis Freitag 8 bis 16 Uhr, erste qualifizierte Rückmeldung innerhalb von zwei Servicestunden. In dieser Woche gibt es keinen Feiertag. Die Lagen folgen nacheinander; die nächste öffnet sich, wenn dein Eintrag stimmt." }));
    inhalt.appendChild(el("p", { class: "hinweis", text: signalHinweis }));
    var dl = el("dl", { id: "sf-kopf" });
    [["Ticket", "NL-0417 · Ordner Delta nicht erreichbar"], ["Meldende Person", "Daniel Hughes, Projektbüro, Raum 3.12"], ["Status", kopf.status], ["Support-Level", kopf.level], ["Reaktionsfrist", kopf.frist]].forEach(function (z) {
      dl.appendChild(el("dt", { text: z[0] })); dl.appendChild(el("dd", { text: z[1] }));
    });
    inhalt.appendChild(el("h3", { text: "Ticketkopf" }));
    inhalt.appendChild(dl);
    inhalt.appendChild(el("h3", { text: "Bearbeitungsverlauf" }));
    if (!lauf.verlauf.length) inhalt.appendChild(el("p", { id: "sf-verlauf-leer", text: "Noch kein Eintrag." }));
    else {
      var tbody = el("tbody");
      lauf.verlauf.forEach(function (v) { tbody.appendChild(el("tr", {}, [el("td", { text: v.zeit }), el("td", { text: labelVon(STATUS, v.status) }), el("td", { text: labelVon(LEVEL, v.level) }), el("td", { text: v.text })])); });
      inhalt.appendChild(el("table", { id: "sf-verlauf" }, [el("thead", {}, [el("tr", {}, ["Zeit", "Status", "Level", "Eintrag"].map(function (t) { return el("th", { scope: "col", text: t }); }))]), tbody]));
    }
    if (lauf.abgeschlossen) {
      inhalt.appendChild(el("p", { id: "sf-fertig", role: "status", text: "Vorgang vollständig fortgeschrieben: aufgenommen, eingegrenzt, begründet übergeben, gelöst und bestätigt. Der Verlauf bleibt sichtbar." }));
      return;
    }
    var index = lauf.verlauf.length, lage = LAGEN[index];
    var werte = s.ticket.eingaben[lage.id] = s.ticket.eingaben[lage.id] || {};
    var form = el("form", { id: "sf-form", autocomplete: "off" });
    form.appendChild(el("h3", { id: "sf-lage", text: "Lage " + (index + 1) + " von " + LAGEN.length + " · " + lage.zeit }));
    form.appendChild(el("p", { text: lage.ereignis }));
    form.appendChild(el("p", {}, [el("strong", { text: "Auftrag: " }), d.createTextNode(lage.auftrag)]));
    var box = el("div", { class: "result", id: "sf-rueckmeldung", tabindex: "-1", "aria-live": "polite", hidden: true });
    lage.felder.forEach(function (f) { form.appendChild(feldBauen(lage, f, werte, function () { box.hidden = true; speichern(); })); });
    form.appendChild(el("button", { type: "submit", class: "knopf knopf-haupt", id: "sf-eintragen", text: "Eintrag prüfen und ins Ticket schreiben" }));
    form.appendChild(box);
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var r = pruefeLage(index, werte);
      speichern();
      if (!r.ok) { rueckmeldung(box, "Noch nicht ins Ticket übernommen", r.hinweise); box.focus(); return; }
      ticketZeichnen();
      var neueBox = d.getElementById("sf-rueckmeldung") || d.getElementById("sf-fertig");
      if (neueBox && neueBox.id === "sf-rueckmeldung") { rueckmeldung(neueBox, "Eintrag übernommen. Die nächste Lage ist da.", [], r.tipps); }
      var ziel = d.getElementById("sf-lage") || d.getElementById("sf-fertig");
      if (ziel) { ziel.setAttribute("tabindex", "-1"); ziel.focus(); }
    });
    inhalt.appendChild(form);
  }

  /* --- Teil Englisch --- */
  function englischZeichnen() {
    inhalt.textContent = "";
    var e = s.englisch;
    inhalt.appendChild(el("p", { class: "hinweis", text: signalHinweis }));
    function block(nr, lageText, auftrag, feldId, pruefer, schluessel) {
      var id = "sf-" + feldId;
      var feld = el("textarea", { id: id, rows: "3", lang: "en", spellcheck: "true" });
      feld.value = e[schluessel] || "";
      var box = el("div", { class: "result", id: id + "-rueckmeldung", tabindex: "-1", "aria-live": "polite", hidden: true });
      feld.addEventListener("input", function () { e[schluessel] = feld.value; e[schluessel + "Ok"] = false; box.hidden = true; vergleich.hidden = !(e.frageOk && e.schrittOk); speichern(); });
      var knopf = el("button", { type: "button", class: "knopf knopf-haupt", id: id + "-pruefen", text: "Formulierung prüfen" });
      knopf.addEventListener("click", function () {
        var r = pruefer(feld.value);
        e[schluessel] = feld.value; e[schluessel + "Ok"] = r.ok;
        rueckmeldung(box, r.ok ? "Passt. Deine Formulierung erfüllt den Auftrag." : "Noch nicht passend", r.hinweise, r.tipps);
        vergleich.hidden = !(e.frageOk && e.schrittOk);
        speichern(); box.focus();
      });
      inhalt.appendChild(el("h3", { text: nr + " · " + (feldId === "frage" ? "Rückfrage selbst formulieren" : "Nächsten Schritt selbst formulieren") }));
      inhalt.appendChild(el("p", { text: lageText }));
      inhalt.appendChild(el("p", {}, [el("strong", { text: "Auftrag: " }), d.createTextNode(auftrag)]));
      inhalt.appendChild(el("label", { for: id }, [d.createTextNode(feldId === "frage" ? "Deine Rückfrage auf Englisch" : "Deine Rückmeldung auf Englisch"), feld]));
      inhalt.appendChild(knopf);
      inhalt.appendChild(box);
      if (e[schluessel + "Ok"]) rueckmeldung(box, "Passt. Deine Formulierung erfüllt den Auftrag.", [], []);
    }
    var vergleich = el("div", { id: "sf-vergleich", hidden: true }, [
      el("h3", { text: "Zum Vergleich: eine mögliche Fassung" }),
      el("p", { text: "Erst nach deinen eigenen Formulierungen sichtbar. Deine Fassung muss nicht so lauten." }),
      liste(ENGLISCH.vergleich)
    ]);
    block("1", ENGLISCH.frageLage, ENGLISCH.frageAuftrag, "frage", pruefeFrage, "frage");
    block("2", ENGLISCH.schrittLage, ENGLISCH.schrittAuftrag, "schritt", pruefeSchritt, "schritt");
    vergleich.hidden = !(e.frageOk && e.schrittOk);
    inhalt.appendChild(vergleich);
  }

  /* --- Teil Reflexion --- */
  function reflexionZeichnen() {
    inhalt.textContent = "";
    var r = s.reflexion;
    inhalt.appendChild(el("p", { text: REFLEXION.lage }));
    inhalt.appendChild(el("p", { class: "hinweis", text: signalHinweis }));
    var form = el("form", { id: "sf-reflexion", autocomplete: "off" });
    var box = el("div", { class: "result", id: "sf-reflexion-rueckmeldung", tabindex: "-1", "aria-live": "polite", hidden: true });
    function merke() { box.hidden = true; r.ok = false; speichern(); }
    function text(id, label, rows, lang) {
      var f = el("textarea", { id: "sf-" + id, rows: String(rows) });
      if (lang) f.setAttribute("lang", lang);
      f.value = r[id] || "";
      f.addEventListener("input", function () { r[id] = f.value; merke(); });
      return el("label", { for: "sf-" + id }, [d.createTextNode(label), f]);
    }
    function janein(id, label) {
      var f = el("select", { id: "sf-" + id }, [el("option", { value: "", text: "Bitte wählen" }), el("option", { value: "ja", text: "Ja" }), el("option", { value: "nein", text: "Nein" })]);
      f.value = r[id] || "";
      f.addEventListener("change", function () { r[id] = f.value; merke(); });
      return el("label", { for: "sf-" + id }, [d.createTextNode(label), f]);
    }
    form.appendChild(el("h3", { text: "1 · Deine eigene Antwort" }));
    form.appendChild(el("p", { text: "Schreibe Mr Hughes so, wie du es in dieser Lage wirklich tun würdest, auf Englisch. Es gibt hier noch keine Bewertung." }));
    form.appendChild(text("antwort", "Deine Antwort an Mr Hughes", 4, "en"));
    form.appendChild(el("h3", { text: "2 · Wirkung einschätzen" }));
    form.appendChild(janein("ernst", "Nimmt deine Antwort den Ärger und die Eile von Mr Hughes ernst?"));
    form.appendChild(janein("schritt", "Nennt sie einen konkreten Schritt, den er jetzt tun kann?"));
    form.appendChild(janein("rueckmeldung", "Bittet sie ihn um eine Bestätigung, ob es danach funktioniert?"));
    form.appendChild(text("wirkung", "Wie kommt deine Antwort bei Mr Hughes vermutlich an? Was löst sie bei ihm aus?", 4));
    form.appendChild(el("h3", { text: "3 · Alternative begründen" }));
    form.appendChild(text("alternative", "Deine verbesserte Antwort auf Englisch", 4, "en"));
    form.appendChild(text("begruendung", "Warum wirkt die Alternative besser? Was hast du geändert und weshalb?", 4));
    form.appendChild(el("button", { type: "submit", class: "knopf knopf-haupt", id: "sf-reflexion-pruefen", text: "Reflexion prüfen" }));
    form.appendChild(box);
    function zeigen(e) {
      var titel = e.ok ? "Reflexion vollständig" : "Noch nicht vollständig";
      var tipps = e.abgleich.slice();
      if (e.ok) tipps.push(e.verbessert.length ? "Deine Alternative ergänzt, was der ersten Antwort fehlte: " + e.verbessert.map(function (k) { return k === "vorwurf" ? "ohne Vorwurf" : MERKMAL_TEXT[k]; }).join("; ") + "." : "Deine erste Antwort hatte schon alle drei Merkmale. Deine Alternative ändert Ton oder Wortwahl; deine Begründung sagt, warum.");
      rueckmeldung(box, titel, e.hinweise, tipps);
    }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var e = pruefeReflexion(r);
      r.ok = e.ok; speichern(); zeigen(e); box.focus();
    });
    inhalt.appendChild(form);
    if (r.ok) zeigen(pruefeReflexion(r));
  }

  var zeichnen = { ticket: ticketZeichnen, englisch: englischZeichnen, reflexion: reflexionZeichnen }[teil];
  neu.addEventListener("click", function () {
    if (teil === "ticket") s.ticket = { eingaben: {} };
    else if (teil === "englisch") s.englisch = { frage: "", schritt: "" };
    else s.reflexion = {};
    speichern();
    zeichnen();
  });
  zeichnen();
})(typeof window !== "undefined" ? window : globalThis);
