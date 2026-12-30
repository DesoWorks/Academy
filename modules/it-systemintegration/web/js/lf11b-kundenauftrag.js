/* LF11b: Kundenauftrag im Praxisbeispiel. Nur fiktive Rollen und Testdaten. */
(function () {
  "use strict";

  const rechte = [["kein", "Kein Zugriff"], ["lesen", "Nur lesen"], ["pflege", "Lesen und ändern"]];
  const schritte = [
    {
      titel: "1 · Schutzbedarfsgespräch vorbereiten", knopf: "Gesprächsplan prüfen",
      info: "Morgen besprichst du die digitale Passagierliste mit der Fährgesellschaft. Stelle eine Einladung mit zwei Leitfragen zusammen. Kläre zuerst, wer die Arbeit kennt und wer die Folgen eines Fehlers beurteilen kann.",
      fragen: [
        { id: "person", text: "Wen lädst du ein?", richtig: "leitung", optionen: [
          ["lieferant", "Den Lieferanten des Lesegeräts und den Einkauf"],
          ["leitung", "Die verantwortliche Betriebsleitung, die Disposition und das Team am Kai"]
        ], hinweis: "Die Leitung bewertet den Schaden. Disposition und Kai kennen den Ablauf beim Ablegen." },
        { id: "zugang", text: "Wie klärst du den Zweck der Zugriffe?", richtig: "kreis", optionen: [
          ["kreis", "Wer darf die Liste wofür lesen oder ändern? Wann muss der Zugriff enden?"],
          ["bestand", "Wie viele Lizenzen und Lesegeräte gibt es heute?"]
        ], hinweis: "Der Gerätebestand verrät dir nicht, wer welche Aufgabe hat und wie lange Rechte nötig sind." },
        { id: "folgen", text: "Wie ermittelst du die Schadenshöhe je Schutzziel?", richtig: "schaden", optionen: [
          ["haeufigkeit", "Wie oft ist die Liste im letzten Jahr ausgefallen?"],
          ["schaden", "Welche Folgen hätten fremde Einsicht, falsche Einträge oder ein Ausfall? Wie lange hilft ein Ersatzverfahren?"]
        ], hinweis: "Die Häufigkeit allein sagt nichts über den möglichen Schaden aus. Frage nach den Folgen und der überbrückbaren Zeit." }
      ]
    },
    {
      titel: "2 · Aussagen der Betriebsleitung auswerten", knopf: "Schutzbedarf prüfen",
      info: "Notiere zu jeder Antwort das unmittelbar betroffene Schutzziel und den Schutzbedarf. Die Fährgesellschaft stuft einen schweren Schaden als hoch ein. Eine kurze Verzögerung mit erprobtem Ersatz gilt als normal. Das ist die Skala dieses Falls, keine Berechnung der Eintrittswahrscheinlichkeit.",
      fragen: [
        { id: "liste", text: "„Bei fremder Einsicht würden Namen und Reisewege unserer Fahrgäste bekannt. Der Vertrauensschaden wäre schwer.“", richtig: "vertraulich-hoch", optionen: [
          ["vertraulich-normal", "Vertraulichkeit · normal, weil bisher nichts passiert ist"],
          ["integer-hoch", "Integrität · hoch, weil die Liste Namen enthält"],
          ["vertraulich-hoch", "Vertraulichkeit · hoch, weil Unbefugte Reisewege erfahren könnten"]
        ], hinweis: "Schon das Lesen durch Unbefugte schadet schwer, selbst wenn kein Eintrag verändert wird." },
        { id: "zahl", text: "„Eine unbemerkte Änderung der Personenzahl kann die Abfahrt verhindern. Eine ganze Überfahrt fällt aus, das kostet uns viel Geld.“", richtig: "integer-hoch", optionen: [
          ["integer-hoch", "Integrität · hoch, weil eine falsche Zahl die Überfahrt gefährdet"],
          ["verfuegbar-hoch", "Verfügbarkeit · hoch, weil das Schiff stehen bleibt"],
          ["integer-normal", "Integrität · normal, weil nur eine Zahl falsch ist"]
        ], hinweis: "Das Problem ist ein verfälschter Eintrag. Der Ausfall der Fahrt ist der schwere Folgeschaden." },
        { id: "pause", text: "„Ist die digitale Liste bis zu 15 Minuten nicht erreichbar, arbeiten wir mit der geprüften Ersatzliste weiter. Das kostet uns höchstens zwei Minuten.“", richtig: "verfuegbar-normal", optionen: [
          ["verfuegbar-hoch", "Verfügbarkeit · hoch, weil jede Unterbrechung eine Fahrt kostet"],
          ["verfuegbar-normal", "Verfügbarkeit · normal für diese 15 Minuten, weil die Ersatzliste reicht"],
          ["vertraulich-normal", "Vertraulichkeit · normal, weil die Liste offline ist"]
        ], hinweis: "Beurteile die Nutzbarkeit im genannten Zeitraum. Für längere Ausfälle musst du nachfragen." }
      ]
    },
    {
      titel: "3 · Rechte für die Passagierliste einrichten", knopf: "Im Modell anwenden und testen",
      info: "Namen und Reisewege sind personenbezogene Daten. Schütze sie vor unbefugter Einsicht und Änderung (Art. 5 Abs. 1 Buchst. f DSGVO). Dafür gilt im Betrieb verbindlich die Anweisung P7: Die Disposition prüft und korrigiert die Liste. Das Team am Kai gleicht Namen ab und meldet Fehler der Disposition. Alle anderen bleiben ausgeschlossen. P7 verlangt außerdem, dass jeder Zugriff spätestens fünf Minuten nach Schichtende endet. Nur das Modell mit drei Testkonten ist freigegeben. Vergib je Rolle die kleinsten nötigen Rechte. Das Modell prüft Lesen und Ändern in der Schicht. Danach erhältst du das Protokoll zum Schichtwechsel.",
      fragen: [
        { id: "dispo", text: "Disposition", optionen: rechte, soll: [true, true], hinweis: "Die Disposition muss die Liste prüfen und selbst korrigieren können." },
        { id: "kai", text: "Kai", optionen: rechte, soll: [true, false], hinweis: "Am Kai ist der Abgleich nötig. Zum Schutz der Integrität darf nur die Disposition Einträge korrigieren." },
        { id: "gast", text: "Gast", optionen: rechte, soll: [false, false], hinweis: "Ein Gast hat keine Aufgabe mit der Liste. Schon das Lesen der Namen würde die Vertraulichkeit verletzen." }
      ]
    },
    {
      titel: "4 · Der Betriebsleitung das Ergebnis erklären", knopf: "Kundenbericht prüfen",
      info: "Zusatztest im Modell: Schichtende 18:00 Uhr. Eine offene Sitzung am Kai zeigt um 18:29 Uhr noch aktuelle Namen. Erst ab 18:30 Uhr ist der Zugriff gesperrt. Die Einrichtung kostete drei Stunden zu je 60 Euro. Das Gesamtbudget beträgt 240 Euro. Ein automatischer Sitzungsentzug zum Schichtende samt Nachtest kostet zusätzlich 45 Euro, ein Systemwechsel 600 Euro. Stelle den Bericht aus passenden Sätzen zusammen. Unterscheide die gemessene Wirkung vom Vorschlag.",
      fragen: [
        { id: "niveau", text: "Welches Schutzniveau hat das Modell erreicht?", richtig: "teil", optionen: [
          ["voll", "Alle Rollen stimmen. Damit sind sämtliche Anforderungen erfüllt."],
          ["teil", "Das Modell erfüllt P7 teilweise. In der Schicht bestehen 6 von 6 Zugriffstests: Die Disposition kann lesen und ändern, das Team am Kai nur lesen. Gäste haben keinen Zugriff. Die Sperre am Kai greift aber erst nach 30 statt 5 Minuten."],
          ["wirkungslos", "Da die Sperre zu spät greift, hat keine der Rollen eine Schutzwirkung."]
        ], hinweis: "Vergleiche die sechs Einzeltests und die Sperrfrist getrennt. Das Ziel umfasst beides." },
        { id: "kosten", text: "Wie bewertest du den bisherigen Aufwand?", richtig: "rahmen", optionen: [
          ["rahmen", "Für 180 Euro sind die Rollen im Modell korrekt getrennt. Von Ihren 240 Euro bleiben 60 Euro für die Nachbesserung."],
          ["ende", "Die Einrichtung liegt unter dem Budget. Weitere Tests sind deshalb entbehrlich."],
          ["teuer", "Die Einrichtung kostet bereits 240 Euro. Für die Sperre bleibt kein Geld."]
        ], hinweis: "Multipliziere Stunden mit Stundensatz. Prüfe, welche Lücke sich mit dem verbleibenden Betrag schließen lässt." },
        { id: "rest", text: "Welches Restrisiko hältst du fest und wer entscheidet?", richtig: "sitzung", optionen: [
          ["intern", "Wir haben den Fehler intern notiert und akzeptieren ihn für Sie."],
          ["null", "Da Gäste während der Schicht gesperrt sind, bleibt kein Risiko."],
          ["sitzung", "Restrisiko: Über die offene Sitzung könnten Unbefugte noch 25 Minuten über die Frist hinaus Reisewege sehen. Ihre Leitung muss über das weitere Vorgehen entscheiden. Wir empfehlen noch keine Freigabe."]
        ], hinweis: "Eine offene Sitzung ist kein neues Gastkonto. Erkläre die mögliche Einsicht nach Fristablauf und lasse die Entscheidung bei der Leitung." },
        { id: "vorschlag", text: "Welche Verbesserung empfiehlst du aus dem Vergleich?", richtig: "entzug", optionen: [
          ["wechsel", "Wechseln Sie für weitere 600 Euro das System. Damit entfällt der Nachtest."],
          ["entzug", "Wir empfehlen, offene Sitzungen zum Schichtende automatisch zu beenden. Das kostet mit Nachtest 45 Euro zusätzlich, insgesamt 225 Euro. Ein Systemwechsel für weitere 600 Euro sprengt Ihr Budget. Vor der Freigabe prüft Nordlicht erneut, ob die Sperre auch für offene Sitzungen spätestens um 18:05 Uhr greift. Nehmen Sie diesen Test in jede Abnahme nach einer Rechteänderung auf."],
          ["rollen", "Streichen Sie dem Kai das Leserecht. Das kostet nichts und erspart die Sperre."]
        ], hinweis: "Der Abgleich muss möglich bleiben. Wähle die gezielte Maßnahme im Budget und prüfe sie gegen die Fünf-Minuten-Frist." }
      ]
    }
  ];

  function pruefen(nr, antworten) {
    const fragen = schritte[nr].fragen;
    const auswahl = fragen.map(f => f.optionen.find(([id]) => id === antworten[f.id]));
    if (auswahl.some(o => !o)) return { ok: false, zeilen: ["Wähle zu jedem Punkt eine Antwort."] };
    const zeilen = [];
    let ok = true;
    fragen.forEach((f, i) => {
      const [wert] = auswahl[i];
      let stimmt = wert === f.richtig;
      if (f.soll) {
        // Je Testkonto zwei unabhängige Anfragen an das gewählte Rechteprofil.
        const lesen = wert === "lesen" || wert === "pflege";
        const schreiben = wert === "pflege";
        stimmt = lesen === f.soll[0] && schreiben === f.soll[1];
        zeilen.push(f.text + ": Lesen " + (lesen ? "erlaubt" : "gesperrt") + ", Ändern " + (schreiben ? "erlaubt" : "gesperrt") + ".");
      }
      if (!stimmt) { ok = false; zeilen.push("Punkt " + (i + 1) + ": " + f.hinweis); }
    });
    if (ok && nr === 3) zeilen.push("Bericht an die Fährgesellschaft", ...auswahl.map(o => o[1]));
    else if (ok) zeilen.push(["Gespräch vorbereitet. Lies jetzt die Antworten der Betriebsleitung.", "Schutzbedarf begründet. Setze nun die Vorgabe im Modell um.", "6 von 6 Zugriffstests bestanden. Prüfe auch das Schichtende."][nr]);
    return { ok, zeilen };
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { schritte, pruefen };
  if (typeof document === "undefined") return;
  const ziel = document.getElementById("auftrag-teile");
  if (!ziel) return;

  function element(tag, text, klasse) {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    if (klasse) e.className = klasse;
    return e;
  }
  function aufbauen(nr) {
    const schritt = schritte[nr];
    const teil = element("div");
    const ausgabe = element("div");
    ausgabe.setAttribute("aria-live", "polite");
    const antworten = {};
    teil.append(element("h4", schritt.titel), element("p", schritt.info));
    function verwerfen() {
      ausgabe.textContent = "";
      while (teil.nextElementSibling) teil.nextElementSibling.remove();
    }
    schritt.fragen.forEach(f => {
      const feld = element("fieldset", "", "question"), gruppe = element("div", "", "opts");
      feld.append(element("legend", f.text), gruppe);
      f.optionen.forEach(([id, text]) => {
        const label = element("label", "", "opt"), input = element("input");
        input.type = "radio";
        input.name = "auftrag-" + f.id;
        input.value = id;
        input.autocomplete = "off";
        input.addEventListener("change", () => { antworten[f.id] = input.value; verwerfen(); });
        label.append(input, element("span", text));
        gruppe.append(label);
      });
      teil.append(feld);
    });
    const pruefenKnopf = element("button", schritt.knopf, "knopf knopf-haupt");
    pruefenKnopf.type = "button";
    pruefenKnopf.addEventListener("click", () => {
      const ergebnis = pruefen(nr, antworten);
      ausgabe.textContent = "";
      const box = element("div", "", "result");
      ergebnis.zeilen.forEach(z => box.append(element("p", z)));
      ausgabe.append(box);
      if (ergebnis.ok && nr + 1 < schritte.length && !teil.nextElementSibling) aufbauen(nr + 1);
    });
    teil.append(pruefenKnopf, ausgabe);
    ziel.append(teil);
  }
  document.getElementById("auftrag-reset").addEventListener("click", () => {
    ziel.textContent = "";
    aufbauen(0);
    ziel.querySelector("input").focus();
  });
  aufbauen(0);
})();
