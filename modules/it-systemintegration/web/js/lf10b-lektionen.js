/* Lernfeld 10b: Übungsdaten der Lektionen nach lf10b-dienst.
 * Alle Firmen, Personen, Server und Werte sind erfunden. Nichts wird ausgeführt, kein Netzwerkzugriff.
 * Antworten werden über die Options-ID gespeichert und geprüft, nie über die Beschriftung oder die Position. */
(function (g) {
  "use strict";
  function frage(id, text, richtig, hinweis, optionen) {
    return Object.freeze({ id: id, text: text, richtig: richtig, hinweis: hinweis,
      optionen: Object.freeze(optionen.map(function (o) { return Object.freeze({ id: o[0], text: o[1] }); })) });
  }
  var LEKTIONEN = {
    "lf10b-anforderung": {
      id: "lf10b-anforderung", key: "it-ausbildung.lf10b-anforderung.v1",
      fragen: [
        frage("q1", "Welcher Dienst deckt die Anforderung „Arbeitsplätze erhalten ihre IP-Adresse automatisch“ ab?", "dhcp",
          "Ordne jede Anforderung dem Dienst zu, der genau diese Aufgabe übernimmt, nicht einem verwandten Dienst.",
          [["dhcp", "DHCP, weil er Adressen und Netzangaben an die Clients verteilt."], ["dns", "DNS, weil er Rechnernamen und IP-Adressen einander zuordnet."], ["ntp", "NTP, weil er die Uhrzeit aller Geräte im Netz abgleicht."]]),
        frage("q2", "Welche Anforderung aus Weserkontors Liste ist nicht-funktional?", "verfuegbar",
          "Eine nicht-funktionale Anforderung beschreibt, wie gut oder wann etwas funktionieren muss, nicht was es tut.",
          [["verfuegbar", "Die Inventaranwendung ist werktags von 6 bis 20 Uhr erreichbar."], ["ablage", "Jede Abteilung erhält einen eigenen Ordner in der Dateiablage."], ["namen", "Der Server ist im Lager unter einem internen Namen erreichbar."]]),
        frage("q3", "Warum plant Samira zusätzlich einen Zeitabgleich, obwohl niemand ihn bestellt hat?", "abhaengig",
          "Prüfe, welche anderen Dienste stillschweigend von einer gemeinsamen Uhrzeit abhängen.",
          [["abhaengig", "Protokolle und Anmeldungen lassen sich nur mit gleicher Uhrzeit zuverlässig auswerten."], ["schneller", "Ein Zeitabgleich beschleunigt Dateizugriffe im Netz merklich."], ["pflicht", "Ohne Zeitabgleich startet auf dem Server kein anderer Dienst."]]),
        frage("q4", "Ein Lagerarbeiter wünscht Fernzugriff von zu Hause. Die Leitung hat das nicht bestätigt. Was gilt?", "offen",
          "Ein Wunsch ist erst eine Anforderung, wenn die auftraggebende Stelle ihn bestätigt.",
          [["einplanen", "Der Fernzugriff wird vorsorglich eingeplant und gleich mit eingerichtet."], ["offen", "Der Wunsch bleibt als offene Frage markiert, bis die Leitung entscheidet."], ["streichen", "Der Wunsch wird ohne Rückfrage aus allen Unterlagen gestrichen."]])
      ]
    },
    "lf10b-rechte": {
      id: "lf10b-rechte", key: "it-ausbildung.lf10b-rechte.v1",
      fragen: [
        frage("q1", "Wie erhält die neue Lagerkraft Jonas Zugriff auf den Ordner Lager?", "gruppe",
          "Rechte hängen an der Aufgabe. Eine Person bekommt sie über die passende Gruppe.",
          [["gruppe", "Jonas wird Mitglied der Gruppe Lager, die am Ordner das Recht Ändern hat."], ["einzeln", "Jonas wird mit einem eigenen Eintrag direkt am Ordner berechtigt."], ["voll", "Jonas erhält Vollzugriff, damit später keine Rückfragen entstehen."]]),
        frage("q2", "Die Freigabe erlaubt Ändern, das Dateisystem nur Lesen. Was darf Jonas über das Netz?", "lesen",
          "Beim Zugriff über eine Freigabe werden beide Ebenen geprüft. Durchsetzen kann sich nur, was beide erlauben.",
          [["aendern", "Ändern, weil die Freigabe die Rechte im Dateisystem ersetzt."], ["lesen", "Nur Lesen, weil die strengere der beiden Berechtigungen gilt."], ["nichts", "Gar nichts, weil sich die beiden Angaben widersprechen."]]),
        frage("q3", "Mit welchem Konto beantwortet Samira ihre E-Mails?", "alltag",
          "Administratorrechte werden nur für Aufgaben benutzt, die sie wirklich erfordern.",
          [["admin", "Mit ihrem Administratorkonto, weil es alle nötigen Rechte hat."], ["geteilt", "Mit dem gemeinsamen Konto des Serviceteams für Kundenpost."], ["alltag", "Mit ihrem normalen Benutzerkonto ohne Administratorrechte."]]),
        frage("q4", "Petra wechselt vom Einkauf ins Lager. Was ist richtig?", "wechseln",
          "Rechte, die zur alten Aufgabe gehören, enden mit der alten Aufgabe.",
          [["wechseln", "Sie kommt in die Gruppe Lager und wird aus der Gruppe Einkauf entfernt."], ["behalten", "Sie bleibt zusätzlich in Einkauf, falls sie alte Unterlagen braucht."], ["kopieren", "Ihre Einkaufsdateien werden zur Sicherheit in den Lagerordner kopiert."]])
      ]
    },
    "lf10b-skript": {
      id: "lf10b-skript", key: "it-ausbildung.lf10b-skript.v1",
      fragen: [
        frage("q1", "Welcher Baustein sorgt dafür, dass jede Zeile der Kontenliste bearbeitet wird?", "schleife",
          "Ein Baustein wiederholt, einer entscheidet, einer merkt sich einen Wert.",
          [["bedingung", "Eine Bedingung, die prüft, ob eine Angabe fehlt."], ["schleife", "Eine Schleife, die jede Zeile nacheinander durchläuft."], ["variable", "Eine Variable, die den Namen des Kontos speichert."]]),
        frage("q2", "Was zeigt der Probelauf, bevor das Skript wirklich etwas ändert?", "vorschau",
          "Ein Probelauf ist eine Vorschau. Er verändert nichts am System.",
          [["schnell", "Dieselben Änderungen, nur deutlich schneller als im echten Lauf."], ["teil", "Die Änderungen der ersten Zeile, der Rest folgt im echten Lauf."], ["vorschau", "Welche Änderungen das Skript vornehmen würde, ohne sie auszuführen."]]),
        frage("q3", "Das Konto j.krause gibt es bereits. Was soll ein gutes Skript tun?", "melden",
          "Ein wiederholbares Skript richtet beim zweiten Lauf keinen Schaden an und legt nichts doppelt an.",
          [["melden", "Die Zeile überspringen und das vorhandene Konto im Protokoll melden."], ["ueberschreiben", "Das vorhandene Konto löschen und mit den Angaben neu anlegen."], ["zweites", "Ein zweites Konto j.krause2 anlegen, damit die Liste vollständig ist."]]),
        frage("q4", "Welcher Umgang mit Startkennwörtern ist falsch?", "klartext",
          "Alles, was in einer Skriptdatei steht, kann jede Person lesen, die die Datei öffnen darf.",
          [["einzeln", "Jedes Konto erhält ein eigenes, zufällig erzeugtes Startkennwort."], ["klartext", "Alle Startkennwörter stehen im Klartext in der Skriptdatei im Teamordner."], ["aendern", "Das Startkennwort muss bei der ersten Anmeldung geändert werden."]])
      ]
    },
    "lf10b-ueberwachung": {
      id: "lf10b-ueberwachung", key: "it-ausbildung.lf10b-ueberwachung.v1",
      fragen: [
        frage("q1", "Laufwerk D: hat noch 12 % frei. Warnung gilt unter 20 %, kritisch unter 10 %. Welche Stufe gilt?", "warnung",
          "Vergleiche den Messwert mit beiden Schwellwerten nacheinander.",
          [["warnung", "Warnung, weil 12 % unter 20 %, aber nicht unter 10 % liegt."], ["kritisch", "Kritisch, weil 12 % schon nahe an der Grenze von 10 % liegt."], ["ok", "Keine Meldung, weil noch mehr als ein Zehntel frei ist."]]),
        frage("q2", "Der freie Platz auf D: sinkt um 2 Prozentpunkte pro Tag. Wann liegt er unter 10 %, wenn nichts geschieht?", "zwei",
          "Rechne Tag für Tag: Erst wenn der Wert kleiner als 10 ist, gilt die kritische Stufe.",
          [["sofort", "Bereits heute, denn der Wert liegt schon im Warnbereich."], ["zwei", "In etwa zwei Tagen, denn nach einem Tag sind es genau 10 %."], ["woche", "In etwa einer Woche, denn der Platz sinkt nur langsam."]]),
        frage("q3", "Warum meldet Samira nicht jeden Eintrag der Ebene Information als Störung?", "muede",
          "Eine Überwachung ist nur hilfreich, wenn ihre Meldungen ernst genommen werden.",
          [["speicher", "Weil Einträge der Ebene Information nicht gespeichert werden."], ["verboten", "Weil Einträge der Ebene Information nicht gelesen werden dürfen."], ["muede", "Weil viele unwichtige Meldungen wichtige Alarme untergehen lassen."]]),
        frage("q4", "Das Ereignisprotokoll zeigt „Sicherung fehlgeschlagen“ auf der Ebene Fehler. Was ist der nächste Schritt?", "melden",
          "Ein Protokolleintrag ist ein Befund. Er wird festgehalten, nicht beseitigt.",
          [["melden", "Zeit, Quelle und Wortlaut notieren und den Fehler als Störung melden."], ["leeren", "Das Protokoll leeren, damit die Meldung nicht noch einmal erscheint."], ["warten", "Abwarten, ob die Sicherung in der nächsten Woche wieder läuft."]])
      ]
    },
    "lf10b-sicherung": {
      id: "lf10b-sicherung", key: "it-ausbildung.lf10b-sicherung.v1",
      fragen: [
        frage("q1", "Der Dateiserver fällt am Donnerstag um 10 Uhr aus. Was braucht Samira für die Wiederherstellung?", "kette",
          "Eine inkrementelle Sicherung enthält nur die Änderungen seit der vorherigen Sicherung. Keine Lücke darf fehlen.",
          [["kette", "Die Vollsicherung vom Sonntag und die inkrementellen Sicherungen von Montag, Dienstag und Mittwoch."], ["letzte", "Nur die inkrementelle Sicherung aus der Nacht zum Donnerstag."], ["voll", "Nur die Vollsicherung vom Sonntag, weil sie alle Dateien enthält."]]),
        frage("q2", "Welche Änderungen sind trotz der Sicherungen verloren?", "morgen",
          "Gesichert ist nur, was vor dem letzten Sicherungslauf entstanden ist.",
          [["woche", "Alle Änderungen seit der Vollsicherung am Sonntag."], ["morgen", "Die Änderungen vom Donnerstagmorgen bis zum Ausfall."], ["keine", "Keine, weil jede Nacht eine Sicherung läuft."]]),
        frage("q3", "Was verlangt die 3-2-1-Regel?", "regel",
          "Die Regel schützt vor einem Ausfall, der Original und Sicherung zugleich trifft.",
          [["drei", "Drei Sicherungen am Tag, zwei Prüfungen, eine verantwortliche Person."], ["tage", "Drei Tage aufbewahren, zwei Tage prüfen, am dritten Tag löschen."], ["regel", "Drei Kopien der Daten, zwei Medienarten, eine Kopie an einem anderen Ort."]]),
        frage("q4", "Wann ist eine Sicherung als brauchbar belegt?", "test",
          "Brauchbar ist eine Sicherung erst, wenn aus ihr tatsächlich wiederhergestellt werden konnte.",
          [["test", "Wenn eine Wiederherstellung probeweise gelungen und dokumentiert ist."], ["gruen", "Wenn das Sicherungsprogramm nach dem Lauf einen grünen Haken zeigt."], ["gross", "Wenn die Sicherungsdatei ungefähr so groß ist wie die Quelldaten."]])
      ]
    }
  };
  Object.keys(LEKTIONEN).forEach(function (id) { LEKTIONEN[id].fragen = Object.freeze(LEKTIONEN[id].fragen); Object.freeze(LEKTIONEN[id]); });
  Object.freeze(LEKTIONEN);
  g.LF10B_LEKTIONEN = LEKTIONEN;
  if (typeof module !== "undefined" && module.exports) module.exports = LEKTIONEN;
})(typeof window !== "undefined" ? window : globalThis);
