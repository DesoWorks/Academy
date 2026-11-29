"use strict";
/* Inhalte von Lernfeld 1. Reine Daten, kein DOM, kein Speicher.
   Alle Regelmuster stehen kleingeschrieben in der Schreibweise ae/oe/ue/ss.
   Der Text der Lernenden wird vor dem Vergleich auf diese Schreibweise gebracht. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.LF01Daten = factory();
})(typeof self !== "undefined" ? self : this, function () {
  var MODUL_ID = "desoworks.fachinformatiker-systemintegration";

  var DOKUMENTE = [
    { id: "D1", titel: "Betriebsprofil", zeilen: [
      ["name", "Unternehmen: Nordlicht Service GmbH (fiktiv). Rechtsform: Gesellschaft mit beschränkter Haftung (GmbH)."],
      ["leitung", "Geschäftsführerin: Frau Brandt. Beschäftigte: 24."],
      ["betriebe", "Das Unternehmen führt zwei Betriebe: den Betrieb Hamburg (Service und Verwaltung) und den Betrieb Lübeck (Gerätelager und Aufbereitung)."],
      ["leistung", "Leistung: Einrichtung, Wartung und Betreuung von IT-Arbeitsplätzen für Praxen und Büros im Raum Hamburg."]
    ] },
    { id: "D2", titel: "Organigramm Betrieb Hamburg", zeilen: [
      ["gf", "Geschäftsführung (Frau Brandt)"],
      ["service", "Bereich Service, Teamleitung Herr Okafor: Support-Team (Ausbilder Jonas Reuter, Auszubildende Samira) und Projektteam Arbeitsplätze."],
      ["verwaltung", "Bereich Verwaltung: Buchhaltung und Einkauf."],
      ["hinweis", "Hinweis: Ein Organigramm zeigt, wer wem zugeordnet ist. Es zeigt nicht, wer Verträge unterschreiben oder Bestellungen auslösen darf."]
    ] },
    { id: "D3", titel: "Leitbild", zeilen: [
      ["s1", "Satz 1: Wir halten Geräte lange im Einsatz und geben Altgeräte in ein geordnetes Recycling."],
      ["s2", "Satz 2: Wir sorgen für verlässliche Arbeitszeiten und fördern die Weiterbildung."],
      ["s3", "Satz 3: Wir arbeiten kostendeckend und investieren in unsere Technik."]
    ] },
    { id: "D4", titel: "Marktangebote", zeilen: [
      ["a", "Angebot A, Nordlicht: Vor-Ort-Service im Raum Hamburg, Reaktion am selben oder nächsten Arbeitstag, Betreuung ab 3 Arbeitsplätzen, Preis nach Aufwand, keine Mindestlaufzeit."],
      ["b", "Angebot B, DataPoint Büro-IT: Fernwartung bundesweit, Hotline rund um die Uhr, Festpreis-Pakete, kein Vor-Ort-Service."],
      ["c", "Angebot C, Küstenbyte GmbH: Vor-Ort-Service in Norddeutschland, Reaktion innerhalb von 4 Stunden, nur Verträge mit mindestens 12 Monaten Laufzeit, höherer Preis."]
    ] },
    { id: "D5", titel: "Kundenanfrage der Praxis Lindqvist", zeilen: [
      ["bedarf", "Die Zahnarztpraxis Lindqvist (fiktiv, Hamburg-Altona) wünscht die Einrichtung von 6 neuen Arbeitsplätzen und laufende Betreuung vor Ort."],
      ["zeit", "Ein Ausfall darf höchstens einen Arbeitstag dauern."],
      ["vertrag", "Ein langer Vertrag ist nicht gewünscht. Das Budget ist begrenzt, eine Summe ist nicht genannt."],
      ["daten", "Auf den Rechnern liegen Patientendaten."]
    ] },
    { id: "D6", titel: "Arbeitsplatzauftrag und Prüfprotokoll", zeilen: [
      ["s1", "1. Bedarf klären (Projektteam Arbeitsplätze). Eingang: Anfrage der Praxis. Ergebnis: Anforderungsliste."],
      ["s2", "2. Planen (Projektteam Arbeitsplätze). Eingang: Anforderungsliste. Ergebnis: Plan für Geräte und Einrichtung."],
      ["s3", "3. Beschaffen (Einkauf, Bereich Verwaltung). Eingang: Plan und Bestellfreigabe. Ergebnis: gelieferte Geräte."],
      ["s4", "4. Einrichten (Support-Team, Samira arbeitet nach Anleitung mit). Eingang: Geräte und Anleitung. Ergebnis: eingerichtete Arbeitsplätze."],
      ["s5", "5. Prüfen (Support-Team, Samira). Eingang: eingerichtete Arbeitsplätze. Ergebnis: Prüfprotokoll."],
      ["s6", "6. Übergabe (Teamleitung Service, Herr Okafor). Eingang: Prüfprotokoll. Ergebnis: übergebene Arbeitsplätze und Rückmeldung der Praxis."],
      ["p1", "Prüfprotokoll Arbeitsplatz 1: Anmeldung mit Praxiskonto: bestanden."],
      ["p2", "Prüfprotokoll Arbeitsplatz 1: Netzwerkzugriff: bestanden."],
      ["p3", "Prüfprotokoll Arbeitsplatz 1: Drucker anschließen: nicht geprüft, der Drucker ist noch nicht geliefert."],
      ["entwurf", "Entwurf von Samira für den Kurzbericht: „Arbeitsplatz 1 ist eingerichtet.“ Prüfergebnis und nächster Schritt fehlen."]
    ] },
    { id: "D7", titel: "Freigabematrix", zeilen: [
      ["t1", "Testrechner nach schriftlicher Anleitung einrichten: Auszubildende führen selbst aus."],
      ["t2", "Rechte auf einem produktiven System ändern: Das Support-Team bereitet vor. Die Teamleitung Service (Herr Okafor) gibt frei, erst danach wird ausgeführt."],
      ["t3", "Bestellung bis 500 Euro: Der Einkauf löst aus."],
      ["t4", "Bestellung über 500 Euro: Der Einkauf bereitet vor, die Geschäftsführung löst verbindlich aus."],
      ["t5", "Verträge mit Kundschaft unterzeichnen: Geschäftsführung."],
      ["hinweis", "Hinweis: Technischer Zugriff, Freigabe und Vollmacht sind drei verschiedene Dinge."]
    ] },
    { id: "D8", titel: "Ausbildungsplan (Auszug)", zeilen: [
      ["beruf", "Ausbildungsberuf: Fachinformatiker, Fachrichtung Systemintegration. Dauer: 3 Jahre."],
      ["lernorte", "Lernorte: der Betrieb (praktische Ausbildung) und die Berufsschule (Lernfelder)."],
      ["vertrag", "Der Ausbildungsvertrag regelt Rechte und Pflichten von Ausbildungsbetrieb und Auszubildender. Ansprechperson im Betrieb: Ausbilder Jonas Reuter."],
      ["stelle", "Zuständige Stelle für die Ausbildung ist hier die Industrie- und Handelskammer (IHK). Sie überwacht die Ausbildung und nimmt die Prüfungen ab."],
      ["planwer", "Den betrieblichen Ausbildungsplan erstellt der Ausbildungsbetrieb nach der Ausbildungsordnung."],
      ["plan", "Erstes Halbjahr: Wochen 1 bis 4 Betrieb kennenlernen, Wochen 5 bis 8 Arbeitsplatz nach Anleitung einrichten, Wochen 9 bis 12 Funktionsprüfung erklären. Der Auszug endet mit Woche 12."]
    ] },
    { id: "D9", titel: "Fortbildungsangebote", zeilen: [
      ["a", "Angebot A, Einweisung Ticketsystem: intern, 2 Stunden, für alle im Support. Erfolgskriterium: Die Person legt ein Ticket an und schließt es nach der vorgegebenen Regel."],
      ["b", "Angebot B, Herstellerschulung Netzwerk: extern, 3 Tage, Voraussetzung Grundkenntnisse Netzwerk, Abschluss mit Prüfung. Sie hält Wissen für neue Aufgaben aktuell."],
      ["c", "Angebot C, berufsbegleitende Fortbildung: 18 Monate, Zugang nach abgeschlossener Ausbildung und Berufserfahrung, Ziel ist eine Position mit mehr Verantwortung."]
    ] },
    { id: "D10", titel: "Kriterien für die Vorstellung (vorab bekannt)", zeilen: [
      ["k1", "Kriterium 1: Betriebsprofil und Rechtsform stimmen mit der Fallmappe überein."],
      ["k2", "Kriterium 2: Kundenbedarf, Markt und Leistungskette sind erkennbar verbunden."],
      ["k3", "Kriterium 3: Der eigene Anteil und die Grenze der eigenen Entscheidung sind mit einer Zuständigkeit belegt."],
      ["k4", "Kriterium 4: Sprache und Medien passen zum Empfänger. Eine Rückfrage wird verständlich beantwortet."],
      ["k5", "Kriterium 5: Eine Änderung ist aus einem Kriterium abgeleitet und erneut geprüft."]
    ] }
  ];

  var ETAPPEN = [
    { id: "e1", nr: 1, titel: "Betrieb und Ausbildung", ziel: "Du kannst Unternehmen, Betrieb, Rechtsform und deine Rolle in der Ausbildung am Beispiel Nordlicht beschreiben und weißt, an wen du dich bei Fragen zur Ausbildung wendest.",
      wissen: [
        "Ein Unternehmen ist der wirtschaftlich-rechtliche Träger, zum Beispiel eine GmbH. Ein Betrieb ist die organisierte Einheit, in der gearbeitet wird und Leistungen entstehen. Ein Unternehmen kann einen oder mehrere Betriebe führen. Nordlicht ist ein Unternehmen mit zwei Betrieben.",
        "Die Rechtsform legt fest, wie ein Unternehmen rechtlich verfasst ist. Bei einer GmbH leitet eine Geschäftsführung das Unternehmen. Aus der Rechtsform allein folgt nicht, wer im Alltag welche Aufgabe hat. Das zeigt der Aufbau des Betriebs im Organigramm.",
        "Ein Organigramm zeigt Zuordnungen: Bereich, Team, Leitung. Es zeigt nicht, wer Verträge unterschreiben, Bestellungen auslösen oder Rechte ändern darf. Diese Regeln stehen an anderer Stelle (Etappe 3).",
        "Die Ausbildung ist dual: Du lernst an zwei Lernorten, im Betrieb und in der Berufsschule. Der Ausbildungsvertrag regelt Rechte und Pflichten beider Seiten. Die Ausbildungsordnung legt bundesweit fest, was im Beruf vermittelt wird. Der Ausbildungsplan des Betriebs legt fest, wann das im Betrieb geschieht. Die zuständige Stelle überwacht die Ausbildung und nimmt Prüfungen ab.",
        "Beispiel: Samira ist Auszubildende im Support-Team. Sie gehört zum Bereich Service des Betriebs Hamburg. Ihr Ausbilder Jonas Reuter ist ihre erste Ansprechperson im Betrieb."
      ],
      begriffe: [
        ["Unternehmen", "Rechtlich-wirtschaftlicher Träger, zum Beispiel eine GmbH."],
        ["Betrieb", "Organisierte Einheit, in der Leistungen erstellt werden."],
        ["Rechtsform", "Rechtliche Verfassung eines Unternehmens, zum Beispiel GmbH oder Einzelunternehmen."],
        ["Geschäftsführung", "Leitungsorgan einer GmbH."],
        ["Organigramm", "Skizze der Zuordnung von Bereichen, Teams und Leitungen."],
        ["Duales System", "Ausbildung an zwei Lernorten: Betrieb und Berufsschule."],
        ["Ausbildungsordnung", "Bundesweite Rechtsgrundlage: Was im Beruf vermittelt wird."],
        ["Ausbildungsplan", "Plan des Betriebs: Wann welche Inhalte im Betrieb vermittelt werden."],
        ["Zuständige Stelle", "Stelle, die die Ausbildung überwacht und Prüfungen abnimmt, zum Beispiel die IHK."]
      ],
      dokumente: ["D1", "D2", "D8"] },
    { id: "e2", nr: 2, titel: "Kunden, Markt und Ziele", ziel: "Du kannst Angebote vergleichen, eine Kundenanfrage dem passenden Angebot zuordnen und einen Zielkonflikt des Leitbilds begründet abwägen.",
      wissen: [
        "Externe Kundschaft bezahlt für eine Leistung. Interne Kundschaft ist ein anderer Bereich desselben Betriebs. Lieferanten liefern Waren oder Leistungen an den Betrieb. Wettbewerber bieten ähnliche Leistungen für dieselbe Kundschaft an. Die Rolle hängt immer vom konkreten Auftrag ab.",
        "Ein Markt entsteht, wo Angebot und Nachfrage zusammentreffen. Ein Angebotsvergleich fragt: Was wird geleistet, für wen, wie schnell, zu welchen Bedingungen? Daraus ergibt sich der Leistungsschwerpunkt eines Anbieters.",
        "Ein Leitbild nennt Werte und Ziele, an denen sich Entscheidungen orientieren. Es ist kein Vertrag. Drei Zielarten: ökonomisch (Kosten, Gewinn, Investitionen), ökologisch (Ressourcen, Abfall) und sozial (Menschen im Betrieb, Arbeitsbedingungen, Weiterbildung). Eine Maßnahme kann mehrere Ziele berühren. Man fragt deshalb nach dem Schwerpunkt.",
        "Ein Zielkonflikt entsteht, wenn zwei Ziele für verschiedene Entscheidungen sprechen. Eine gute Abwägung nennt beide Ziele, vergleicht mit Zahlen und sagt offen, was noch nicht bekannt ist. Hilfreich ist der Preis pro Nutzungsjahr: Anschaffungspreis geteilt durch die Nutzungsjahre.",
        "Beispiel: Ein Gerät für 240 Euro mit 4 Jahren Nutzung kostet 60 Euro pro Nutzungsjahr."
      ],
      begriffe: [
        ["Externe Kundschaft", "Außenstehende, die eine Leistung beauftragen und bezahlen."],
        ["Interne Kundschaft", "Anderer Bereich desselben Betriebs, der eine Leistung braucht."],
        ["Lieferant", "Liefert Waren oder Leistungen an den Betrieb."],
        ["Wettbewerber", "Bietet ähnliche Leistungen für dieselbe Kundschaft an."],
        ["Leitbild", "Schriftliche Orientierung an Werten und Zielen. Kein Vertrag."],
        ["Zielkonflikt", "Zwei Ziele sprechen für verschiedene Entscheidungen."],
        ["Preis pro Nutzungsjahr", "Anschaffungspreis geteilt durch die Nutzungsjahre."]
      ],
      dokumente: ["D3", "D4", "D5"] },
    { id: "e3", nr: 3, titel: "Leistung und Verantwortung", ziel: "Du kannst eine Leistungskette Schritt für Schritt beschreiben, deinen eigenen Beitrag und die Grenze deiner Entscheidung benennen und eine konkrete Rückfrage formulieren.",
      wissen: [
        "Wertschöpfung heißt: Aus Eingaben wie Anfrage, Material und Wissen entsteht in mehreren Schritten ein Ergebnis, das der Kundschaft nützt. Die Wertschöpfungskette ist die Folge dieser Schritte. Jeder Schritt hat einen Eingang, ein Ergebnis und einen Nutzen.",
        "Beim Arbeitsplatzauftrag gehören dazu: Bedarf klären, planen, beschaffen, einrichten, prüfen, übergeben. Wer prüft, schafft Nutzen: Die Kundschaft erfährt, was belegt funktioniert und was noch offen ist.",
        "Drei Dinge sind verschieden. Technischer Zugriff ist das, was ein Konto kann. Freigabe ist die Erlaubnis zu einer Änderung. Vollmacht ist die Befugnis, den Betrieb nach außen zu binden, zum Beispiel durch Vertrag oder Bestellung. Steht eine Regel nicht in den Unterlagen, wird nachgefragt und nicht geraten.",
        "Eine gute Rückfrage nennt den Sachverhalt, die Unklarheit und die gewünschte Entscheidung. Beispiel: „Die Anfrage verlangt eine Rechteänderung. In der Freigabematrix finde ich dafür eine Freigabe durch die Teamleitung. Darf ich vorbereiten, und wer gibt frei?“"
      ],
      begriffe: [
        ["Wertschöpfung", "Aus Eingaben entsteht in Schritten ein nützliches Ergebnis."],
        ["Wertschöpfungskette", "Folge der Schritte von der Anfrage bis zur Rückmeldung."],
        ["Eingang", "Was ein Schritt braucht."],
        ["Ergebnis", "Was ein Schritt liefert."],
        ["Freigabe", "Erlaubnis einer zuständigen Stelle zu einer Änderung."],
        ["Vollmacht", "Befugnis, den Betrieb nach außen zu binden."],
        ["Produktives System", "System, mit dem andere gerade arbeiten."]
      ],
      dokumente: ["D6", "D7"] },
    { id: "e4", nr: 4, titel: "Entwicklung", ziel: "Du kannst Einweisung, Anpassungsfortbildung und Aufstiegsfortbildung unterscheiden, eine Maßnahme begründet auswählen und ein beobachtbares Erfolgskriterium nennen.",
      wissen: [
        "Eine betriebliche Einweisung ist eine kurze Unterweisung in ein Werkzeug oder einen Ablauf. Eine Anpassungsfortbildung hält Wissen aktuell oder erweitert es für neue Aufgaben. Eine Aufstiegsfortbildung bereitet auf eine Position mit mehr Verantwortung vor.",
        "Eine Maßnahme ist sinnvoll, wenn Ziel, Zugang und Erfolgskriterium klar sind. Ziel: Was kann ich danach? Zugang: Voraussetzungen, Dauer, intern oder extern. Erfolgskriterium: Woran kann eine andere Person im Team es beobachten?",
        "Ein Erfolgskriterium ist beobachtbar. „Ich habe einen Testfall durchgeführt und die Anmeldung dokumentiert“ ist beobachtbar. „Ich habe es verstanden“ ist es nicht."
      ],
      begriffe: [
        ["Einweisung", "Kurze Unterweisung in ein Werkzeug oder einen Ablauf."],
        ["Anpassungsfortbildung", "Hält Wissen aktuell oder erweitert es für neue Aufgaben."],
        ["Aufstiegsfortbildung", "Bereitet auf eine höhere Position vor."],
        ["Erfolgskriterium", "Beobachtbares Zeichen, dass eine Fähigkeit vorliegt."]
      ],
      dokumente: ["D8", "D9"] },
    { id: "e5", nr: 5, titel: "Unternehmen vorstellen", ziel: "Du kannst das Unternehmen für einen Empfänger vorstellen: mit Prozessbild, Sprechtext und einer verständlich beantworteten Rückfrage.",
      wissen: [
        "Eine Vorstellung hat einen Empfänger. Neue Kollegen brauchen Aufbau, Zuständigkeiten und Abläufe. Die Kundschaft braucht Nutzen, Ablauf und eine Ansprechperson.",
        "Gliederung: erst der Zweck, dann Bedarf, Lösung, Prüfergebnis und nächste Schritte. Ein Prozessbild ordnet die Schritte in ihrer Reihenfolge. Der Sprechtext erklärt, warum.",
        "Vertrauliche Daten wie Patientennamen oder Zugangsdaten gehören nicht in eine Vorstellung. Man schreibt „sensible Daten“ und erklärt, wie sie geschützt werden.",
        "Die Kriterien (Dokument D10) stehen vorher fest. Teamarbeit zählt nur, wenn mehrere Personen beteiligt waren und ihre Rollen benannt sind. Wer allein arbeitet, bearbeitet dieselbe Aufgabe mit der vorgegebenen Rückfrage. Das wird nicht als Teamarbeit verbucht."
      ],
      begriffe: [
        ["Empfänger", "Person oder Gruppe, für die eine Vorstellung gemacht wird."],
        ["Prozessbild", "Darstellung der Schritte in ihrer Reihenfolge."],
        ["Sprechtext", "Der gesprochene Text zur Vorstellung."],
        ["Sensible Daten", "Daten, die besonders geschützt werden müssen, zum Beispiel Patientendaten."]
      ],
      dokumente: ["D5", "D6", "D10"] },
    { id: "e6", nr: 6, titel: "Prüfen und verbessern", ziel: "Du kannst ein Ergebnis anhand von Kriterien prüfen, eine Verbesserung belegen und deine Rolle, deine Grenze und deinen nächsten Lernschritt beschreiben.",
      wissen: [
        "Qualität heißt: Das Ergebnis erfüllt Kriterien, die vorher bekannt sind. Richtigkeit: Stimmt es mit den Unterlagen überein? Verständlichkeit: Versteht der Empfänger es? Vollständigkeit: Fehlt etwas Wichtiges?",
        "Eine Behauptung braucht einen Beleg. „Test erfolgreich“ darf nur stehen, wenn ein Prüfprotokoll es belegt. Was nicht geprüft wurde, heißt: „Ergebnis offen; prüfen und dokumentieren.“",
        "Verbesserung in vier Schritten: Beobachtung, Kriterium, Änderung, Nachprüfung. Sachliches Feedback nennt die Stelle und die Lücke, nicht die Person.",
        "Reflexion heißt: in eigenen Worten die Rolle, die Grenze und den nächsten Lernschritt beschreiben. Persönliche Offenlegung ist dafür nicht nötig."
      ],
      begriffe: [
        ["Kriterium", "Überprüfbare Anforderung an ein Ergebnis."],
        ["Prüfprotokoll", "Festhalten, was geprüft wurde und mit welchem Ergebnis."],
        ["Beleg", "Nachweis, der eine Aussage stützt."],
        ["Nachprüfung", "Erneute Prüfung nach einer Änderung."],
        ["Reflexion", "Nachdenken über die eigene Rolle und das eigene Handeln."]
      ],
      dokumente: ["D6", "D7", "D10"] }
  ];

  var A = "Antwort ";

  var FRAGEN = [
    { id: "q-e1-unternehmen", etappe: "e1", typ: "single",
      frage: "Welche Aussage über Nordlicht stimmt nach dem Auszug?",
      auszug: ["D1:name,betriebe"],
      optionen: [
        ["a", "Die Nordlicht Service GmbH ist das Unternehmen und führt zwei Betriebe."],
        ["b", "Nordlicht hat nur einen Betrieb, weil Unternehmen und Betrieb dasselbe sind."],
        ["c", "Der Betrieb Lübeck ist ein eigenes Unternehmen mit eigener Rechtsform."],
        ["d", "Die Rechtsform von Nordlicht ist die Geschäftsführung."]
      ],
      richtig: "a",
      begruendung: "Der Auszug nennt die GmbH als Unternehmen und zwei Betriebe: Hamburg und Lübeck.",
      falsch: {
        b: "Unternehmen und Betrieb sind verschieden: Das Unternehmen ist der rechtliche Träger, der Betrieb die Arbeitseinheit. Der Auszug nennt zwei Betriebe.",
        c: "Im Auszug führt das Unternehmen beide Betriebe. Für Lübeck steht keine eigene Rechtsform.",
        d: "Die Geschäftsführung leitet das Unternehmen. Die Rechtsform steht im Auszug hinter „Rechtsform“."
      },
      hilfe: ["Lies im Auszug, was hinter „Unternehmen“ und was hinter „Betriebe“ steht. Sind das dieselben Begriffe?",
        "Ein Unternehmen ist der rechtlich-wirtschaftliche Träger, ein Betrieb ist die Arbeitseinheit. Zähle im Auszug, wie viele Betriebe genannt werden und wer sie führt.",
        "Die Nordlicht Service GmbH ist das Unternehmen. Sie führt zwei Betriebe, Hamburg und Lübeck."] },
    { id: "q-e1-team", etappe: "e1", typ: "single",
      frage: "Zu welchem Team gehört Samira nach dem Organigramm?",
      auszug: ["D2:service"],
      optionen: [["a", "Support-Team"], ["b", "Projektteam Arbeitsplätze"], ["c", "Buchhaltung"], ["d", "Geschäftsführung"]],
      richtig: "a",
      begruendung: "Samira steht im Auszug beim Support-Team, gemeinsam mit ihrem Ausbilder.",
      falschStandard: "Prüfe den Auszug noch einmal: Der Name Samira steht in der Klammer eines bestimmten Teams.",
      hilfe: ["Suche den Namen Samira im Auszug und lies, in welcher Klammer er steht.",
        "Teams stehen unter einem Bereich. Samira steht bei dem Team, in dem auch ihr Ausbilder genannt ist.",
        "Support-Team: Dort sind Ausbilder Jonas Reuter und Auszubildende Samira genannt."] },
    { id: "q-e1-ausbildung", etappe: "e1", typ: "multi",
      frage: "Welche Aussagen zur Ausbildung stimmen nach dem Auszug? Mehrere Antworten sind möglich.",
      auszug: ["D8:lernorte,vertrag,planwer,stelle"],
      optionen: [
        ["a", "Die Ausbildung findet an zwei Lernorten statt: im Betrieb und in der Berufsschule."],
        ["b", "Der Ausbildungsvertrag regelt Rechte und Pflichten von Betrieb und Auszubildender."],
        ["c", "Die Berufsschule erstellt den betrieblichen Ausbildungsplan."],
        ["d", "Die IHK arbeitet als Ausbilder täglich im Support-Team mit."]
      ],
      richtig: ["a", "b"],
      begruendung: "Der Auszug nennt zwei Lernorte und den Ausbildungsvertrag mit Rechten und Pflichten.",
      falsch: {
        c: "Den betrieblichen Ausbildungsplan erstellt laut Auszug der Ausbildungsbetrieb.",
        d: "Die IHK ist die zuständige Stelle. Sie überwacht und prüft, bildet aber nicht im Alltag aus."
      },
      hilfe: ["Prüfe jede Aussage einzeln gegen den Auszug. Zu jeder gibt es eine Stelle, die sie stützt oder ihr widerspricht.",
        "Frage bei jeder Aussage: Wer erstellt, wer überwacht, wer bildet im Alltag aus? Der Auszug trennt diese Aufgaben.",
        "Richtig sind die zwei Lernorte und der Ausbildungsvertrag. Die Aussage, die Berufsschule erstelle den betrieblichen Plan, widerspricht dem Auszug. Die Aussage zur IHK verwechselt die zuständige Stelle mit dem Ausbilder."] },
    { id: "q-e1-luecke", etappe: "e1", typ: "single",
      frage: "Samira möchte in Woche 14 lernen, wie man ein Netzwerk plant. Im Auszug steht dazu nichts. Was ist sinnvoll?",
      auszug: ["D8:vertrag,plan"],
      optionen: [
        ["a", "Beim Ausbilder nachfragen, ob und wann der Inhalt vorgesehen ist."],
        ["b", "Annehmen, dass der Inhalt gestrichen wurde."],
        ["c", "Die Berufsschule bitten, den betrieblichen Plan zu ändern."],
        ["d", "Nichts tun, weil der Auszug vollständig ist."]
      ],
      richtig: "a",
      begruendung: "Der Auszug endet mit Woche 12. Eine offene Frage klärt Samira bei der Ansprechperson im Betrieb.",
      falsch: {
        b: "Der Auszug endet bei Woche 12. Daraus folgt nicht, dass etwas gestrichen wurde.",
        c: "Den betrieblichen Plan erstellt der Betrieb, nicht die Berufsschule.",
        d: "Der Auszug sagt selbst, dass er mit Woche 12 endet."
      },
      hilfe: ["Schau, bis zu welcher Woche der Auszug reicht. Was folgt daraus für Woche 14?",
        "Was nicht im Auszug steht, ist offen und nicht verneint. Offene Fragen gehen an die Ansprechperson, die im Auszug genannt ist.",
        "Der Auszug endet mit Woche 12. Samira fragt ihren Ausbilder Jonas Reuter."] },

    { id: "q-e2-ziele", etappe: "e2", typ: "match",
      frage: "Ordne jeden Satz des Leitbilds dem Schwerpunkt zu.",
      auszug: ["D3"],
      zeilen: [["s1", "Satz 1 (Geräte lange nutzen, Recycling)"], ["s2", "Satz 2 (Arbeitszeiten, Weiterbildung)"], ["s3", "Satz 3 (kostendeckend, investieren)"]],
      wahl: [["oeko", "ökologisch"], ["sozial", "sozial"], ["oekon", "ökonomisch"]],
      richtig: { s1: "oeko", s2: "sozial", s3: "oekon" },
      begruendung: "Satz 1 schont Ressourcen, Satz 2 betrifft die Menschen im Betrieb, Satz 3 betrifft Kosten und Investitionen.",
      hilfe: ["Frage bei jedem Satz: Geht es um Ressourcen, um die Menschen im Betrieb oder um Geld?",
        "Ein Satz kann mehrere Ziele berühren. Wähle den Schwerpunkt, also das, was der Satz ausdrücklich nennt.",
        "Satz 1 ökologisch, Satz 2 sozial, Satz 3 ökonomisch."] },
    { id: "q-e2-angebot", etappe: "e2", typ: "single",
      frage: "Welches Angebot passt am besten zur Anfrage der Praxis Lindqvist?",
      auszug: ["D5:bedarf,zeit,vertrag", "D4"],
      optionen: [
        ["a", "Angebot A: Vor-Ort-Service und Reaktion am selben oder nächsten Arbeitstag passen. Ob das Budget reicht, ist offen."],
        ["b", "Angebot B: Festpreis und Hotline passen am besten, Vor-Ort-Service ist nicht nötig."],
        ["c", "Angebot C: Die Reaktion in 4 Stunden ist am schnellsten, deshalb passt es am besten."],
        ["d", "Alle drei Angebote passen gleich gut."]
      ],
      richtig: "a",
      begruendung: "A erfüllt Vor-Ort-Service und Reaktionszeit und verlangt keine Mindestlaufzeit. Der Preis nach Aufwand ist gegen das Budget offen.",
      falsch: {
        b: "Neue Arbeitsplätze werden vor Ort eingerichtet. Angebot B nennt keinen Vor-Ort-Service.",
        c: "Angebot C verlangt mindestens 12 Monate Laufzeit. Die Praxis wünscht keinen langen Vertrag.",
        d: "Die Angebote unterscheiden sich bei Vor-Ort-Service, Reaktionszeit und Vertragsbindung."
      },
      hilfe: ["Liste die drei Wünsche der Praxis auf: vor Ort, höchstens ein Arbeitstag Ausfall, kein langer Vertrag. Welches Angebot verletzt keinen Wunsch?",
        "Prüfe jeden Wunsch einzeln pro Angebot. Ein Angebot, das einen Wunsch verletzt, scheidet aus. Was nicht bekannt ist, sagst du ehrlich.",
        "Angebot A erfüllt Vor-Ort-Service und Reaktionszeit und hat keine Mindestlaufzeit. Der Preis ist gegen das Budget noch offen."] },
    { id: "q-e2-konflikt", etappe: "e2", typ: "single",
      frage: "Das Projektteam kann zwischen zwei Geräten wählen. Welche Aussage beschreibt den Zielkonflikt am besten?",
      auszug: ["D3:s1,s3"],
      zusatz: ["Gerät X: 300 Euro, Nutzungsdauer 3 Jahre.", "Gerät Y: 480 Euro, Nutzungsdauer 6 Jahre, reparierbar."],
      optionen: [
        ["a", "Der Anschaffungspreis spricht für X, die lange Nutzung für Y. Pro Nutzungsjahr kostet X 100 Euro, Y 80 Euro. Ob das Budget die höhere Anschaffung zulässt, ist zu klären."],
        ["b", "Das Leitbild verbietet X, deshalb gibt es keine Entscheidung."],
        ["c", "Y ist immer besser, weil es teurer ist."],
        ["d", "Es gibt keinen Konflikt, weil sich Ziele nie widersprechen."]
      ],
      richtig: "a",
      begruendung: "300 geteilt durch 3 ergibt 100, 480 geteilt durch 6 ergibt 80. Die Abwägung nennt beide Ziele und lässt das Budget offen.",
      falsch: {
        b: "Das Leitbild ist keine Vorschrift. Es gibt Orientierung für eine Abwägung.",
        c: "Ein höherer Preis allein sagt nichts über Qualität. Entscheidend sind Nutzungsdauer und Kosten pro Jahr.",
        d: "Ziele können sich widersprechen. Genau dann ist eine Abwägung nötig."
      },
      hilfe: ["Rechne für beide Geräte aus, was ein Nutzungsjahr kostet.",
        "Preis pro Nutzungsjahr: Anschaffungspreis geteilt durch Nutzungsjahre. Ordne dann die beiden Ergebnisse den Leitbildsätzen 1 und 3 zu.",
        "X kostet 100 Euro und Y 80 Euro pro Jahr. Die Anschaffung von Y ist höher, das Budget muss geklärt werden."] },

    { id: "q-e3-zustaendig", etappe: "e3", typ: "match",
      frage: "Wer ist für den jeweiligen Schritt zuständig?",
      auszug: ["D6:s3,s5,s6"],
      zeilen: [["beschaffen", "Beschaffen"], ["pruefen", "Prüfen"], ["uebergabe", "Übergabe"]],
      wahl: [["einkauf", "Einkauf (Bereich Verwaltung)"], ["support", "Support-Team"], ["teamleitung", "Teamleitung Service"]],
      richtig: { beschaffen: "einkauf", pruefen: "support", uebergabe: "teamleitung" },
      begruendung: "Die Zuständigkeit steht in Klammern hinter dem Schritt.",
      hilfe: ["Die Zuständigkeit steht in jedem Schritt direkt hinter dem Namen des Schritts.",
        "Lies Schritt 3, 5 und 6 nacheinander und achte nur auf die Klammer.",
        "Beschaffen: Einkauf. Prüfen: Support-Team. Übergabe: Teamleitung Service."] },
    { id: "q-e3-nutzen", etappe: "e3", typ: "single",
      frage: "Welchen Nutzen hat die Praxis vom Schritt „Prüfen“?",
      auszug: ["D6:s5,p1,p2,p3"],
      optionen: [
        ["a", "Sie erhält Arbeitsplätze, bei denen belegt ist, was funktioniert und was noch offen ist."],
        ["b", "Der Einkauf spart Geld."],
        ["c", "Das Prüfen ist nur eine interne Formalität ohne Nutzen für die Praxis."],
        ["d", "Die Praxis muss danach alles selbst testen."]
      ],
      richtig: "a",
      begruendung: "Das Prüfprotokoll gibt der Praxis Belege und benennt offene Punkte, hier den Drucker.",
      falsch: {
        b: "Der Schritt Prüfen betrifft den Nutzen für die Praxis, nicht den Einkauf.",
        c: "Das Protokoll ist der Beleg, auf den sich die Übergabe stützt.",
        d: "Die Praxis soll sich auf das Protokoll verlassen können. Offene Punkte stehen darin."
      },
      hilfe: ["Schau auf das Ergebnis des Schritts: Was bekommt die Praxis am Ende davon in die Hand?",
        "Nutzen entsteht, wenn der Empfänger etwas Verlässliches erhält. Was steht im Protokoll, auch dort, wo etwas nicht geprüft ist?",
        "Die Praxis erhält belegte Ergebnisse und einen ehrlich benannten offenen Punkt."] },
    { id: "q-e3-freigabe", etappe: "e3", typ: "single",
      frage: "Ein Kunde bittet Samira am Telefon, sofort Rechte auf dem produktiven System zu erweitern. Technisch hätte Samira Zugriff. Was gilt?",
      auszug: ["D7:t2,hinweis"],
      optionen: [
        ["a", "Der Zugriff ersetzt keine Freigabe. Samira hält an und klärt den Auftrag mit der Teamleitung Service."],
        ["b", "Der Kunde ist Auftraggeber, also ändert Samira sofort."],
        ["c", "Samira darf ändern, weil sie Zugriff hat."],
        ["d", "Samira gibt dem Kunden die Zugangsdaten, dann trägt er die Verantwortung."]
      ],
      richtig: "a",
      begruendung: "Nach der Matrix gibt die Teamleitung Service frei, erst danach wird ausgeführt. Zugriff, Freigabe und Vollmacht sind verschieden.",
      falsch: {
        b: "Ein Auftrag ersetzt die Freigabe nicht. Die Matrix verlangt die Freigabe der Teamleitung.",
        c: "Technischer Zugriff und Freigabe sind verschiedene Dinge.",
        d: "Zugangsdaten werden nicht weitergegeben. Die Verantwortung bleibt im Betrieb."
      },
      hilfe: ["Lies den Hinweis unter der Matrix: Welche drei Dinge werden dort getrennt?",
        "Die Matrix nennt, wer vorbereitet und wer freigibt. Frage: Wer hat hier freigegeben?",
        "Ohne Freigabe der Teamleitung wird nichts ausgeführt. Samira klärt den Auftrag."] },
    { id: "q-e3-luecke", etappe: "e3", typ: "single",
      frage: "Ein Kunde fragt Samira, ob er einen Rabatt bekommt. Die Freigabematrix regelt Rabatte nicht. Was ist richtig?",
      auszug: ["D7"],
      optionen: [
        ["a", "Das steht nicht in der Matrix. Samira fragt bei der Teamleitung Service nach, statt zu raten."],
        ["b", "Der Einkauf entscheidet, weil er Bestellungen auslöst."],
        ["c", "Die Geschäftsführung entscheidet, weil sie Verträge unterzeichnet."],
        ["d", "Samira sagt zu, damit der Kunde zufrieden ist."]
      ],
      richtig: "a",
      begruendung: "Was die Unterlagen nicht regeln, wird erfragt. „Verträge unterzeichnen“ und „Bestellungen auslösen“ sind etwas anderes als Rabatte.",
      falsch: {
        b: "Die Matrix nennt den Einkauf nur für Bestellungen. Zu Rabatten sagt sie nichts.",
        c: "Die Matrix nennt die Geschäftsführung für Verträge und große Bestellungen. Zu Rabatten sagt sie nichts.",
        d: "Eine Zusage ohne Vollmacht kann den Betrieb binden. Das darf Samira nicht."
      },
      hilfe: ["Suche in der Matrix nach dem Wort Rabatt. Was findest du?",
        "Wenn eine Regel fehlt, ist die Frage offen. Offene Fragen gehen an die Stelle, die im Alltag die Aufgaben verteilt.",
        "Die Matrix regelt Rabatte nicht. Samira fragt die Teamleitung Service."] },

    { id: "q-e4-massnahmen", etappe: "e4", typ: "match",
      frage: "Ordne jedes Angebot der passenden Art zu.",
      auszug: ["D9"],
      zeilen: [["a", "Angebot A (Ticketsystem, 2 Stunden)"], ["b", "Angebot B (Herstellerschulung, 3 Tage)"], ["c", "Angebot C (18 Monate)"]],
      wahl: [["einweisung", "Einweisung"], ["anpassung", "Anpassungsfortbildung"], ["aufstieg", "Aufstiegsfortbildung"]],
      richtig: { a: "einweisung", b: "anpassung", c: "aufstieg" },
      begruendung: "A ist kurz und werkzeugbezogen, B hält Wissen für neue Aufgaben aktuell, C bereitet auf mehr Verantwortung vor.",
      hilfe: ["Achte auf Dauer und Ziel jedes Angebots.",
        "Eine Einweisung ist kurz und betrifft ein Werkzeug. Eine Anpassungsfortbildung hält Wissen aktuell. Eine Aufstiegsfortbildung zielt auf mehr Verantwortung.",
        "A Einweisung, B Anpassungsfortbildung, C Aufstiegsfortbildung."] },
    { id: "q-e4-erfolg", etappe: "e4", typ: "single",
      frage: "Woran erkennt das Support-Team, dass die Einweisung ins Ticketsystem gewirkt hat?",
      auszug: ["D9:a"],
      optionen: [
        ["a", "Die Person legt ein Ticket an und schließt es nach der vorgegebenen Regel."],
        ["b", "Die Person sagt, sie habe alles verstanden."],
        ["c", "Die Einweisung hat zwei Stunden gedauert."],
        ["d", "Die Person war anwesend."]
      ],
      richtig: "a",
      begruendung: "Das Erfolgskriterium steht im Angebot und ist beobachtbar.",
      falsch: {
        b: "Eine Selbstaussage ist nicht beobachtbar.",
        c: "Die Dauer sagt nichts darüber, ob etwas gekonnt wird.",
        d: "Anwesenheit sagt nichts über das Können."
      },
      hilfe: ["Das Angebot nennt selbst ein Erfolgskriterium. Suche es im Auszug.",
        "Ein Kriterium ist beobachtbar, wenn eine andere Person es sehen kann.",
        "Die Person legt ein Ticket an und schließt es nach der vorgegebenen Regel."] },

    { id: "q-e5-empfaenger", etappe: "e5", typ: "match",
      frage: "Für wen passt welche Einleitung?",
      auszug: ["D10:k4"],
      zusatz: [
        "Version 1: „Nordlicht gehört zum Bereich Service. Anfragen laufen über das Projektteam, Bestellungen über 500 Euro gibt die Geschäftsführung frei.“",
        "Version 2: „Wir richten Ihre sechs Arbeitsplätze ein, prüfen sie und übergeben sie. Was noch nicht geprüft ist, sagen wir Ihnen vorher.“"
      ],
      zeilen: [["v1", "Version 1"], ["v2", "Version 2"]],
      wahl: [["kollegen", "neue Kollegen im Betrieb"], ["kundschaft", "Kundschaft der Praxis"]],
      richtig: { v1: "kollegen", v2: "kundschaft" },
      begruendung: "Version 1 erklärt Aufbau und Zuständigkeit, Version 2 spricht die Praxis an und nennt Nutzen und Ablauf.",
      hilfe: ["Achte darauf, wer in der Version angesprochen wird („Ihre“) und welche Begriffe vorkommen.",
        "Neue Kollegen brauchen Aufbau und Zuständigkeiten. Die Kundschaft braucht Nutzen und Ablauf.",
        "Version 1 für neue Kollegen, Version 2 für die Kundschaft."] },
    { id: "q-e5-vertraulich", etappe: "e5", typ: "single",
      frage: "Auf einem Foto vom Bildschirm der Praxis sind Patientennamen zu sehen. Was ist für die Folie richtig?",
      auszug: ["D5:daten"],
      optionen: [
        ["a", "Das Foto weglassen. Im Text steht nur „sensible Daten“ und wie sie geschützt werden."],
        ["b", "Das Foto behalten, weil es den Praxisalltag zeigt."],
        ["c", "Die Namen auf Initialen kürzen und den Rest zeigen."],
        ["d", "Das Foto nur im Team zeigen, nicht der Praxis."]
      ],
      richtig: "a",
      begruendung: "Patientendaten gehören nicht in eine Vorstellung. Der Schutz wird beschrieben, die Daten werden nicht gezeigt.",
      falsch: {
        b: "Die Daten sind im Auszug ausdrücklich genannt. Sie dürfen nicht gezeigt werden.",
        c: "Initialen zusammen mit weiteren Angaben können eine Person erkennbar machen.",
        d: "Das Problem bleibt auch im Team bestehen. Die Daten gehören nicht auf die Folie."
      },
      hilfe: ["Lies im Auszug, was auf den Rechnern liegt.",
        "Sensible Daten werden nicht gezeigt. Man beschreibt stattdessen, dass sie geschützt sind.",
        "Das Foto weglassen, „sensible Daten“ erwähnen und den Schutz erklären."] },

    { id: "q-e6-drucker", etappe: "e6", typ: "single",
      frage: "Welche Aussage zum Drucker ist nach dem Prüfprotokoll zulässig?",
      auszug: ["D6:p1,p2,p3"],
      optionen: [
        ["a", "Ergebnis offen; prüfen und dokumentieren."],
        ["b", "Test erfolgreich."],
        ["c", "Der Drucker ist defekt."],
        ["d", "Der Drucker wird im Bericht nicht erwähnt."]
      ],
      richtig: "a",
      begruendung: "Das Protokoll sagt: nicht geprüft. Zulässig ist, das Ergebnis als offen zu benennen und die Prüfung nachzuholen.",
      falsch: {
        b: "Für den Drucker liegt kein Nachweis vor. „Test erfolgreich“ wäre eine unbelegte Behauptung.",
        c: "Auch ein Defekt ist nicht belegt. Es wurde nichts geprüft.",
        d: "Ein offener Punkt gehört in den Bericht, damit die Praxis ihn kennt."
      },
      hilfe: ["Lies die dritte Zeile des Protokolls. Was steht dort zum Drucker?",
        "Eine Aussage im Bericht braucht einen Beleg. Was darf man sagen, wenn etwas nicht geprüft wurde?",
        "Zulässig ist: Ergebnis offen; prüfen und dokumentieren."] },
    { id: "q-e6-feedback", etappe: "e6", typ: "single",
      frage: "Welche Rückmeldung zu Samiras Entwurf ist sachlich?",
      auszug: ["D6:entwurf", "D10:k5"],
      optionen: [
        ["a", "Im Bericht fehlt das Prüfergebnis zum Drucker. Bitte ergänze es und nenne den nächsten Schritt."],
        ["b", "Du schreibst Berichte immer zu knapp."],
        ["c", "Das sieht unprofessionell aus."],
        ["d", "Ich schreibe den Bericht lieber selbst neu."]
      ],
      richtig: "a",
      begruendung: "Die Rückmeldung nennt die Stelle, die Lücke und die gewünschte Änderung.",
      falsch: {
        b: "„Immer“ bewertet die Person und nennt keine Stelle.",
        c: "Ohne Stelle und Lücke kann Samira nichts verbessern.",
        d: "Das nimmt Samira die Möglichkeit, den Bericht zu verbessern."
      },
      hilfe: ["Gutes Feedback nennt eine Stelle, nicht die Person. Welche Antwort tut das?",
        "Prüfe: Nennt die Rückmeldung die Stelle, die Lücke und was zu ändern ist?",
        "Die sachliche Rückmeldung nennt die Stelle (Prüfergebnis Drucker), die Lücke und den nächsten Schritt."] }
  ];

  /* Handlungsprodukte. Jedes Feld hat Elemente (Belegmuster), die Fundstelle (quellen) und drei Hilfestufen. */
  var PRODUKTE = [
    { id: "p1", etappe: "e1", titel: "Betriebsprofil und Ausbildungsrolle",
      auftrag: "Beschreibe mit eigenen Worten und belege jede Angabe mit einer Fundstelle in der Fallmappe.",
      felder: [
        { id: "p1-profil", kriterium: "k1", label: "Nenne Rechtsform, Unternehmen, Betriebe und Leitung von Nordlicht.", minWoerter: 8,
          elemente: [
            { id: "rechtsform", label: "die Rechtsform", muster: ["gmbh", "gesellschaft mit beschraenkter"] },
            { id: "betriebe", label: "die Betriebe", muster: ["(zwei|2) betrieb", "hamburg.*luebeck", "luebeck.*hamburg"] },
            { id: "leitung", label: "die Leitung", muster: ["geschaeftsfuehr", "brandt"] }
          ], min: 3, quellen: ["D1"],
          hilfe: ["Ein Unternehmen und seine Betriebe sind nicht dasselbe. Welche Angaben stehen im Betriebsprofil?",
            "Das Betriebsprofil nennt vier Dinge: Name mit Rechtsform, Leitung, Betriebe, Leistung. Drei davon werden hier gefragt.",
            "Beispiel: Die Nordlicht Service GmbH führt zwei Betriebe, Hamburg und Lübeck. Geschäftsführerin ist Frau Brandt. Fundstelle: D1."] },
        { id: "p1-rolle", kriterium: "k3", label: "Beschreibe in zwei Sätzen, in welchem Team du arbeitest, wer dich ausbildet und an welchen Lernorten du lernst.", minWoerter: 8,
          elemente: [
            { id: "team", label: "das Team", muster: ["support"] },
            { id: "ausbilder", label: "die ausbildende Person", muster: ["reuter", "ausbilder"] },
            { id: "lernorte", label: "die Lernorte", muster: ["berufsschule"] }
          ], min: 3, quellen: ["D2", "D8"],
          hilfe: ["Das Organigramm nennt das Team, der Ausbildungsplan die Lernorte.",
            "Für die ausbildende Person suche im Organigramm und im Ausbildungsplan nach einem Namen.",
            "Beispiel: Ich arbeite im Support-Team, mein Ausbilder ist Jonas Reuter. Ich lerne im Betrieb und in der Berufsschule. Fundstelle: D2 für Team und Ausbilder, D8 für die Lernorte."] },
        { id: "p1-klaerung", kriterium: "k3", label: "Im Ausbildungsplan fehlt ein Inhalt, den du lernen möchtest. Was tust du und bei wem?", minWoerter: 6,
          elemente: [
            { id: "person", label: "die Ansprechperson", muster: ["ausbilder", "reuter"] },
            { id: "handlung", label: "die Handlung", muster: ["nachfrag", "ansprech", "klaer", "melde", "besprech", "frage"] }
          ], min: 2, quellen: ["D8"],
          hilfe: ["Der Ausbildungsplan nennt eine Ansprechperson im Betrieb.",
            "Die Frage ist offen, nicht verneint. Wende dich an die Person, die den Plan betreut.",
            "Beispiel: Ich frage meinen Ausbilder Jonas Reuter, ob und wann der Inhalt vorgesehen ist. Fundstelle: D8."] }
      ] },
    { id: "p2", etappe: "e2", titel: "Marktvergleich und Zielabwägung",
      auftrag: "Entscheide anhand der Fallmappe und nenne offene Punkte ehrlich.",
      felder: [
        { id: "p2-angebot", kriterium: "k2", label: "Welches Angebot passt zur Anfrage der Praxis? Begründe mit mindestens zwei Angaben.", minWoerter: 10,
          elemente: [
            { id: "wahl", label: "die Wahl eines Angebots", muster: ["angebot a", "nordlicht", "variante a"] },
            { id: "vorort", label: "der Vor-Ort-Service", muster: ["vor.ort"] },
            { id: "zeit", label: "die Reaktionszeit oder der Ausfall", muster: ["arbeitstag", "reaktion", "schnell", "ausfall"] },
            { id: "vertrag", label: "die Vertragsbindung", muster: ["mindestlaufzeit", "kein.* vertrag", "vertragsbindung", "12 monate", "laufzeit"] }
          ], pflicht: ["wahl"], min: 3, quellen: ["D4", "D5"],
          hilfe: ["Nenne zuerst dein Angebot und dann die Wünsche der Praxis, die es erfüllt.",
            "Die Wünsche stehen in D5: vor Ort, Ausfall höchstens ein Arbeitstag, kein langer Vertrag. Belege sie mit D4.",
            "Beispiel: Angebot A passt, weil es vor Ort arbeitet, am selben oder nächsten Arbeitstag reagiert und keine Mindestlaufzeit hat. Fundstelle: D4 und D5."] },
        { id: "p2-offen", kriterium: "k2", label: "Welche Angabe kann Nordlicht aus den Unterlagen nicht beantworten? Was tust du damit?", minWoerter: 6,
          elemente: [
            { id: "thema", label: "der offene Punkt (Budget oder Preis)", muster: ["budget", "preis", "kosten", "summe"] },
            { id: "offen", label: "die Kennzeichnung als offen", muster: ["offen", "unklar", "nicht bekannt", "nicht genannt", "nicht angegeben", "fehlt", "nachfrag", "klaer"] }
          ], min: 2, quellen: ["D5", "D4"],
          hilfe: ["Vergleiche, was die Praxis verlangt, mit dem, was D4 über den Preis sagt.",
            "In D5 steht, dass eine Summe nicht genannt ist. Was folgt daraus für den Preis nach Aufwand?",
            "Beispiel: Das Budget der Praxis ist nicht genannt. Ob der Preis nach Aufwand passt, ist offen; ich frage bei der Praxis nach. Fundstelle: D5."] },
        { id: "p2-ziele", kriterium: "k2", label: "Nenne zwei Leitbildziele, die bei der Gerätewahl kollidieren können, und begründe deine Abwägung.", minWoerter: 12,
          elemente: [
            { id: "ziel-oeko", label: "ein ökologisches Ziel (Nutzungsdauer, Recycling)", muster: ["nutzungsdauer", "recycling", "ressourcen", "nachhaltig", "oekolog", "umwelt", "lange im einsatz"] },
            { id: "ziel-oekon", label: "ein ökonomisches Ziel (Kosten, Budget)", muster: ["kosten", "preis", "budget", "wirtschaft", "oekonom", "investi", "kostendeckend"] },
            { id: "abwaegung", label: "eine begründete Abwägung", muster: ["weil", "daher", "deshalb", "abwaeg", "pro nutzungsjahr", "entscheide", "empfehle"] }
          ], min: 3, quellen: ["D3"],
          hilfe: ["Das Leitbild enthält Sätze zu Geräten und zu Kosten. Welche zwei können sich widersprechen?",
            "Eine Abwägung enthält beide Ziele, einen Vergleich (zum Beispiel pro Nutzungsjahr) und eine begründete Entscheidung.",
            "Beispiel: Geräte lange nutzen (ökologisch) und kostendeckend arbeiten (ökonomisch). Gerät Y kostet pro Nutzungsjahr weniger, daher empfehle ich Y, sofern das Budget die Anschaffung zulässt. Fundstelle: D3."] }
      ] },
    { id: "p3", etappe: "e3", titel: "Leistungskette sichtbar machen",
      auftrag: "Beschreibe einen Schritt der Kette, deinen Beitrag und die Grenze deiner Entscheidung.",
      felder: [
        { id: "p3-pruefen", kriterium: "k2", label: "Beschreibe den Schritt „Prüfen“: Eingang, Ergebnis und Nutzen für die Praxis.", minWoerter: 12,
          elemente: [
            { id: "eingang", label: "der Eingang", muster: ["eingerichtet", "arbeitsplaetze", "arbeitsplatz"] },
            { id: "ergebnis", label: "das Ergebnis", muster: ["protokoll", "pruefergebnis", "nachweis"] },
            { id: "nutzen", label: "der Nutzen für die Praxis", muster: ["praxis", "kunde", "kundschaft", "verlaess", "belegt", "weiss", "erfaehr"] }
          ], min: 3, quellen: ["D6"],
          hilfe: ["Schritt 5 in D6 nennt Eingang und Ergebnis. Der Nutzen ergibt sich aus Sicht der Praxis.",
            "Frage: Was braucht der Schritt, was liefert er, und was hat die Praxis davon?",
            "Beispiel: Eingang sind die eingerichteten Arbeitsplätze. Ergebnis ist das Prüfprotokoll. Die Praxis erfährt belegt, was funktioniert und was offen ist. Fundstelle: D6."] },
        { id: "p3-beitrag", kriterium: "k3", label: "Was ist dein Beitrag im Auftrag, und an wen geht das Ergebnis weiter?", minWoerter: 10,
          elemente: [
            { id: "beitrag", label: "dein Beitrag", muster: ["pruef", "einricht"] },
            { id: "empfaenger", label: "die Person oder Stelle, die übernimmt", muster: ["teamleitung", "okafor", "teamleiter"] },
            { id: "uebergabe", label: "die Übergabe", muster: ["uebergeb", "uebergabe", "weitergeb", "weitergeleitet"] }
          ], min: 3, quellen: ["D6"],
          hilfe: ["Suche in D6 die Schritte, bei denen Samira und das Support-Team genannt sind, und den Schritt danach.",
            "Dein Beitrag endet an einer Stelle. Der nächste Schritt hat eine andere Zuständigkeit.",
            "Beispiel: Ich prüfe die Arbeitsplätze und schreibe das Protokoll. Die Teamleitung Service übernimmt die Übergabe. Fundstelle: D6."] },
        { id: "p3-grenze", kriterium: "k3", label: "Welche Entscheidung triffst du nicht selbst, wer entscheidet, und wie lautet deine Rückfrage?", minWoerter: 12,
          elemente: [
            { id: "grenze", label: "die Entscheidung, die nicht bei dir liegt", muster: ["bestellung", "rechte", "vertrag", "freigabe"] },
            { id: "stelle", label: "die zuständige Stelle", muster: ["geschaeftsfuehr", "teamleitung", "okafor", "brandt"] },
            { id: "rueckfrage", label: "eine konkrete Rückfrage", muster: ["[?]"] }
          ], min: 3, quellen: ["D7"],
          hilfe: ["Die Freigabematrix zeigt, wer vorbereitet und wer freigibt oder auslöst.",
            "Eine Rückfrage nennt den Sachverhalt, die Unklarheit und die gewünschte Entscheidung und endet mit einem Fragezeichen.",
            "Beispiel: Eine Bestellung über 500 Euro löst die Geschäftsführung aus. Meine Rückfrage an die Teamleitung: Darf ich die Bestellung vorbereiten, und wer gibt sie an die Geschäftsführung weiter? Fundstelle: D7."] }
      ] },
    { id: "p4", etappe: "e4", titel: "Entwicklung planen",
      auftrag: "Wähle eine Maßnahme und lege fest, woran man ihren Erfolg erkennt.",
      felder: [
        { id: "p4-massnahme", kriterium: "k6", label: "Welche Maßnahme wählst du, damit du ab Woche 9 Funktionsprüfungen erklären kannst? Begründe mit Ziel und Zugang.", minWoerter: 12,
          elemente: [
            { id: "wahl", label: "die gewählte Maßnahme", muster: ["einweisung", "ticket", "herstellerschulung", "netzwerk", "aufstieg", "berufsbegleitend"] },
            { id: "ziel", label: "das Ziel", muster: ["funktionspruef", "erklaer", "pruef"] },
            { id: "zugang", label: "der Zugang (Dauer, Voraussetzung, intern oder extern)", muster: ["voraussetzung", "stunden", "tage", "monate", "intern", "extern", "dauer", "zugang"] }
          ], min: 3, quellen: ["D9", "D8"],
          hilfe: ["Ordne das Ziel (Funktionsprüfung erklären) den Angeboten in D9 zu.",
            "Zu einer begründeten Wahl gehören Ziel und Zugang. Der Zugang steht im Angebot.",
            "Beispiel: Ich wähle die Einweisung ins Ticketsystem. Sie dauert intern 2 Stunden und hilft mir, Prüfungen zu dokumentieren und zu erklären. Fundstelle: D9."] },
        { id: "p4-erfolg", kriterium: "k6", label: "Woran erkennt eine andere Person im Team, dass du die Fähigkeit hast?", minWoerter: 8,
          elemente: [
            { id: "beobachtbar", label: "ein beobachtbares Handeln", muster: ["erklaer", "zeig", "vorfuehr", "protokoll", "dokument", "nachweis", "durchfuehr", "legt", "schliess"] },
            { id: "kriterium", label: "der konkrete Gegenstand", muster: ["ticket", "testfall", "pruefschritt", "funktion", "anmeldung", "netzwerk", "drucker"] }
          ], min: 2, quellen: ["D8", "D9"],
          hilfe: ["Ein Erfolgskriterium beschreibt etwas, das man sehen kann.",
            "Nenne eine Handlung und den Gegenstand, an dem sie sichtbar wird.",
            "Beispiel: Ich führe einen Testfall durch und erkläre dem Team die Prüfschritte und das Ergebnis. Fundstelle: D8."] }
      ] },
    { id: "p5", etappe: "e5", titel: "Unternehmen vorstellen",
      auftrag: "Stelle Nordlicht der Praxis Lindqvist vor. Die Kriterien stehen in D10.",
      arbeitsform: true,
      felder: [
        { id: "p5-einleitung", kriterium: "k4", label: "Sprechtext für die Praxis (drei bis fünf Sätze): Wer ist Nordlicht, was geschieht mit euren Arbeitsplätzen, wer ist Ansprechperson?", minWoerter: 25,
          elemente: [
            { id: "unternehmen", label: "das Unternehmen", muster: ["nordlicht"] },
            { id: "kunde", label: "die Ansprache der Praxis", muster: ["ihre", "ihren", "ihrer", "ihnen", "praxis"] },
            { id: "wert", label: "der Wertbeitrag (einrichten, prüfen, übergeben)", muster: ["einricht", "pruef", "uebergeb", "uebergabe", "betreu", "wartung"] },
            { id: "person", label: "die Ansprechperson oder Zuständigkeit", muster: ["ansprech", "zustaendig", "okafor", "teamleitung", "support"] }
          ], min: 4, quellen: ["D1", "D5", "D6", "D10"],
          hilfe: ["Schreibe so, wie du es der Praxis sagen würdest, nicht wie einer neuen Kollegin.",
            "Ein guter Text nennt Zweck, Ablauf, Prüfung und eine Ansprechperson.",
            "Beispiel: Die Nordlicht Service GmbH richtet Ihre sechs Arbeitsplätze ein, prüft sie und übergibt sie Ihnen. Ansprechperson ist unsere Teamleitung Service. Was wir noch nicht geprüft haben, sagen wir Ihnen vorher. Fundstelle: D5 und D6."] },
        { id: "p5-prozess", kriterium: "k2", label: "Prozessbild als Folge: Nenne mindestens vier Schritte in der richtigen Reihenfolge (zum Beispiel mit Pfeil oder Nummern).", minWoerter: 8,
          elemente: [
            { id: "bedarf", label: "Bedarf klären", muster: ["bedarf", "anforderung", "anfrage"] },
            { id: "einrichten", label: "Einrichten", muster: ["einricht"] },
            { id: "pruefen", label: "Prüfen", muster: ["pruef"] },
            { id: "uebergabe", label: "Übergabe", muster: ["uebergab", "uebergeb"] }
          ], min: 4, reihenfolge: ["bedarf", "einrichten", "pruefen", "uebergabe"], quellen: ["D6"],
          hilfe: ["Die Reihenfolge steht in D6.",
            "Jeder Schritt baut auf dem Ergebnis des vorigen auf. Prüfe, ob dein Bild das zeigt.",
            "Beispiel: 1 Bedarf klären, 2 Einrichten, 3 Prüfen, 4 Übergabe. Fundstelle: D6."] },
        { id: "p5-rueckfrage", kriterium: "k4", label: "Rückfrage der Praxis: „Wer übernimmt bei Ihnen die Übergabe, und woher weiß ich, dass der Drucker getestet wurde?“ Antworte verständlich und ehrlich.", minWoerter: 15,
          elemente: [
            { id: "zustaendig", label: "wer die Übergabe übernimmt", muster: ["teamleitung", "okafor"] },
            { id: "drucker-offen", label: "der Druckertest als offen", muster: ["drucker.{0,70}(offen|nicht gepr|nicht getestet|noch nicht|folgt)", "(offen|noch nicht gepr|nicht gepr|nicht getestet).{0,70}drucker"] },
            { id: "naechster", label: "der nächste Schritt", muster: ["pruef", "test", "termin", "nachweis", "dokument", "nachreich"] }
          ], min: 3, quellen: ["D6"],
          behauptung: { muster: ["test erfolgreich", "alles (funktioniert|ok|in ordnung)", "drucker.{0,30}(funktioniert|laeuft|getestet)", "alle (tests|funktionen).{0,20}(erfolgreich|bestanden|geprueft)"], ausser: "drucker-offen", text: "Die Antwort behauptet ein Ergebnis, das das Protokoll nicht belegt. Der Druckertest ist dort als nicht geprüft eingetragen." },
          hilfe: ["Die Praxis fragt zwei Dinge. Beantworte beide.",
            "Das Protokoll sagt nichts über einen erfolgreichen Druckertest. Wie sagst du das, ohne etwas zu behaupten?",
            "Beispiel: Die Übergabe übernimmt unsere Teamleitung Service. Der Druckertest ist noch offen, weil der Drucker noch nicht geliefert ist. Wir prüfen ihn nach der Lieferung und dokumentieren das Ergebnis. Fundstelle: D6."] },
        { id: "p5-team", kriterium: "team", nurTeam: true, label: "Nur bei Teamarbeit: Wer hat was übernommen? Nenne mindestens zwei Beteiligte mit ihrer Aufgabe.", minWoerter: 8,
          elemente: [
            { id: "aufgaben", label: "benannte Aufgaben", muster: ["uebernahm", "uebernimmt", "erstellte", "erstellt", "recherchierte", "praesentierte", "schrieb", "zeichnete", "zustaendig"] },
            { id: "beteiligte", label: "mindestens eine weitere beteiligte Person", muster: ["partner", "kollege", "kollegin", "\\bwir\\b", "gruppe", "mitschueler"] }
          ], min: 2, quellen: ["D10"],
          hilfe: ["Teamarbeit liegt vor, wenn mehrere Personen beteiligt waren.",
            "Nenne bei jeder Person eine Aufgabe, die sie übernommen hat.",
            "Beispiel: Ich habe den Prozess gezeichnet, mein Partner hat den Sprechtext geschrieben, wir haben beide präsentiert. Fundstelle: D10."] }
      ] },
    { id: "p6", etappe: "e6", titel: "Prüfen und verbessern",
      auftrag: "Verbessere einen Text anhand eines Kriteriums und beschreibe deine Rolle.",
      felder: [
        { id: "p6-bericht", kriterium: "k5", label: "Schreibe Samiras Kurzbericht neu: Was ist belegt, was ist offen, was ist der nächste Schritt?", minWoerter: 15,
          elemente: [
            { id: "belegt", label: "das belegte Ergebnis (Anmeldung, Netzwerk)", muster: ["(anmeldung|netzwerk).{0,60}(bestanden|erfolgreich|ok|funktioniert|moeglich)", "bestanden"] },
            { id: "offen", label: "der Druckertest als offen", muster: ["drucker.{0,80}(offen|nicht gepr|nicht getestet|noch nicht)", "ergebnis offen"] },
            { id: "naechster", label: "der nächste Schritt", muster: ["pruef", "test", "dokument", "nachtrag", "lieferung", "nachreich"] }
          ], min: 3, quellen: ["D6"],
          behauptung: { muster: ["test erfolgreich", "alles (funktioniert|ok|in ordnung)", "alle (tests|funktionen).{0,20}(erfolgreich|bestanden|geprueft)"], ausser: "offen", text: "Der Bericht behauptet ein vollständiges Ergebnis. Das Protokoll belegt es nicht, der Druckertest ist offen." },
          hilfe: ["Das Prüfprotokoll hat drei Zeilen. Was sagt jede?",
            "Belegt ist nur, was im Protokoll steht. Was nicht geprüft ist, heißt offen. Danach gehört ein nächster Schritt in den Bericht.",
            "Beispiel: Arbeitsplatz 1 ist eingerichtet. Anmeldung und Netzwerkzugriff sind bestanden. Der Druckertest ist offen, weil der Drucker noch nicht geliefert ist; wir prüfen und dokumentieren ihn nach der Lieferung. Fundstelle: D6."] },
        { id: "p6-aenderung", kriterium: "k5", label: "Nenne eine Stelle deiner Vorstellung, das Kriterium aus D10, die Änderung und wie du sie erneut geprüft hast.", minWoerter: 15,
          elemente: [
            { id: "stelle", label: "die geänderte Stelle", muster: ["satz", "abschnitt", "schritt", "folie", "einleitung", "prozess", "rueckfrage", "text"] },
            { id: "kriterium", label: "das Kriterium", muster: ["kriterium", "d10", "verstaendlich", "empfaenger", "vollstaendig", "belegt"] },
            { id: "aenderung", label: "die Änderung", muster: ["geaendert", "ersetzt", "ergaenzt", "gekuerzt", "umgestellt", "vorher", "nachher"] },
            { id: "nachpruefung", label: "die Nachprüfung", muster: ["erneut", "nochmal", "wieder", "nachgepr", "geprueft", "kontroll"] }
          ], min: 4, quellen: ["D10"],
          hilfe: ["Vier Dinge gehören zusammen: Stelle, Kriterium, Änderung, Nachprüfung.",
            "Die Nachprüfung zeigt, dass die Änderung wirkt. Sie geschieht nach der Änderung und mit demselben Kriterium.",
            "Beispiel: In der Einleitung habe ich einen Satz geändert, weil Kriterium 4 verständliche Sprache für die Praxis verlangt. Vorher stand dort ein Fachwort, nachher ein erklärter Satz. Ich habe den Satz erneut gegen das Kriterium geprüft. Fundstelle: D10."] },
        { id: "p6-rolle", kriterium: "k3", label: "Beschreibe in drei Sätzen deine Rolle, die Grenze deiner Entscheidung und deinen nächsten Lernschritt.", minWoerter: 15,
          elemente: [
            { id: "rolle", label: "die eigene Rolle", muster: ["meine rolle", "ich arbeite", "ich pruef", "ich richte", "auszubildend", "support"] },
            { id: "grenze", label: "die Grenze der Entscheidung", muster: ["nicht selbst", "nur nach", "freigabe", "darf nicht", "grenze", "nachfrag", "klaer"] },
            { id: "schritt", label: "der nächste Lernschritt", muster: ["naechste", "als naechstes", "lernen", "ueben", "fortbild", "einweisung"] }
          ], min: 3, quellen: ["D7", "D8", "D9"],
          hilfe: ["Drei Sätze, drei Teile: Rolle, Grenze, nächster Schritt.",
            "Die Grenze steht in der Freigabematrix, der Lernschritt in den Fortbildungsangeboten oder im Ausbildungsplan.",
            "Beispiel: Ich arbeite als Auszubildende im Support-Team und prüfe Arbeitsplätze. Rechte auf produktiven Systemen ändere ich nicht selbst, dafür brauche ich die Freigabe der Teamleitung. Als nächstes lerne ich die Einweisung ins Ticketsystem. Fundstelle: D7 und D9."] }
      ] }
  ];

  var KRITERIEN = [
    { id: "k1", label: "Betriebsprofil und Rechtsform stimmen mit der Fallmappe überein." },
    { id: "k2", label: "Kundenbedarf, Markt und Leistungskette sind erkennbar verbunden." },
    { id: "k3", label: "Eigener Anteil und Grenze der Entscheidung sind mit einer Zuständigkeit belegt." },
    { id: "k4", label: "Sprache und Medien passen zum Empfänger. Eine Rückfrage wird verständlich beantwortet." },
    { id: "k5", label: "Eine Änderung ist aus einem Kriterium abgeleitet und erneut geprüft." },
    { id: "k6", label: "Entwicklung: Eine Maßnahme ist begründet, der Erfolg ist beobachtbar." },
    { id: "team", label: "Teamarbeit: Mehrere Beteiligte mit benannten Rollen. Alleinarbeit wird nicht als Teamarbeit verbucht." }
  ];

  /* Darstellungsdaten für das Organigramm. Jeder Knoten gehört zu einer Zeile des Dokuments D2 (Betrieb Hamburg).
     Es gibt keine eigene Struktur neben D2: Titel und Personen müssen im Text von D2 vorkommen (Test). */
  var ORGANIGRAMME = {
    D2: {
      dokument: "D2",
      hinweisZeile: "hinweis",
      knoten: [
        { id: "gf", eltern: null, titel: "Geschäftsführung", personen: ["Frau Brandt"] },
        { id: "service", eltern: "gf", titel: "Bereich Service", personen: ["Teamleitung Herr Okafor"] },
        { id: "support", eltern: "service", titel: "Support-Team", personen: ["Ausbilder Jonas Reuter", "Auszubildende Samira"] },
        { id: "projekt", eltern: "service", titel: "Projektteam Arbeitsplätze", personen: [] },
        { id: "verwaltung", eltern: "gf", titel: "Bereich Verwaltung", personen: [] },
        { id: "buchhaltung", eltern: "verwaltung", titel: "Buchhaltung", personen: [] },
        { id: "einkauf", eltern: "verwaltung", titel: "Einkauf", personen: [] }
      ]
    }
  };

  return { MODUL_ID: MODUL_ID, DOKUMENTE: DOKUMENTE, ETAPPEN: ETAPPEN, FRAGEN: FRAGEN, PRODUKTE: PRODUKTE, KRITERIEN: KRITERIEN, ORGANIGRAMME: ORGANIGRAMME };
});
