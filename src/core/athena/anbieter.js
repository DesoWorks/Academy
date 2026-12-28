"use strict";

const { mustersatz } = require("./fragen");
const { randomInt } = require("node:crypto");

// Die vertragsgebundene Vorschau simuliert wechselnde Aufgaben je Lernziel.
// Keine Lösung in den Options-IDs; der statische Mustersatz bleibt unverändert.
function vorschauSatz(kontext) {
  const satz = mustersatz();

  const ziele = kontext.fachrahmen?.ziele || kontext.zielIds;
  // Fachneutrale Übungsfälle zum Prüfen eines Lernziels, keine Fachprüfung behaupten.
  const aufgaben = [
    ["Wie belegst du, dass du das Ziel erreicht hast?", "Eine neue Aufgabe selbst lösen und begründen", "Die Überschrift abschreiben", "Die Lernzeit verdoppeln"],
    ["Was gehört in einen nachvollziehbaren Testfall?", "Ausgangslage, Handlung und Erwartung", "Nur der Name des Prüfers", "Nur ein positives Ergebnis"],
    ["Wann legst du das Erfolgskriterium fest?", "Vor dem Versuch", "Erst nach der Auswertung", "Nur bei einem Fehler"],
    ["Wie untersuchst du einen unerwarteten Befund?", "Bedingungen festhalten und den Versuch wiederholen", "Den Befund auslassen", "Die Erwartung nachträglich anpassen"],
    ["Welcher Vergleich hilft bei der Fehlersuche?", "Soll und Ist unter gleichen Bedingungen", "Zwei unbekannte Ausgangslagen", "Zwei verschiedene Aufgaben ohne gemeinsame Kriterien"],
    ["Womit prüfst du eine vermutete Ursache?", "Eine Bedingung gezielt verändern", "Alle Bedingungen gleichzeitig wechseln", "Nur das Endergebnis umbenennen"],
    ["Welche Aussage erlaubt ein bestandener Einzelfall?", "Der geprüfte Fall erfüllt das Kriterium", "Alle denkbaren Fälle sind erledigt", "Weitere Tests sind überflüssig"],
    ["Wozu dient ein Gegenbeispiel?", "Die Grenzen einer Aussage prüfen", "Eine Regel grundsätzlich bestätigen", "Eine Beobachtung ersetzen"],
    ["Was macht eine Quelle überprüfbar?", "Eine genaue Fundstelle mit Versionsstand", "Nur ein allgemeiner Hinweis", "Die Länge des Textes"],
    ["Wie zeigst du Wissenstransfer?", "Den Lösungsweg auf einen veränderten Fall anwenden", "Eine Antwort auswendig wiederholen", "Die Seitenzahl nennen"]
  ];
  for (const [i, frage] of satz.fragen.entries()) {
    const [text, ...antworten] = aufgaben.splice(randomInt(aufgaben.length), 1)[0];
    frage.text = `${kontext.lernziel || kontext.seitenId} (${ziele[i % ziele.length]}): ${text}`;
    frage.optionen.forEach((option, j) => { option.text = antworten[j]; });
    for (let j = frage.optionen.length - 1; j > 0; j--) {
      const k = randomInt(j + 1);
      [frage.optionen[j], frage.optionen[k]] = [frage.optionen[k], frage.optionen[j]];
    }
    frage.optionen.forEach((option, j) => { option.id = ["a", "b", "c"][j]; });
  }
  return satz;
}

function erstelleTestadapter(verhalten) {
  const wunsch = verhalten || {};
  let aufrufe = 0;
  let letzter = null;
  return {
    id: "test",
    test: true,
    echt: false,
    aufrufe() {
      return aufrufe;
    },
    letzter() {
      return letzter;
    },
    antworten(payload, signal) {
      aufrufe += 1;
      letzter = payload;
      if (wunsch.haengen) return wunsch.haengen(payload, signal);
      return Promise.resolve({
        ok: true,
        test: true,
        text: "Testantwort. Kein echter Dienst."
      });
    },
    kontrollsatz(payload) {
      aufrufe += 1;
      letzter = payload;
      if (wunsch.satz) return Promise.resolve(wunsch.satz);
      return Promise.resolve(wunsch.dynamisch === true ? vorschauSatz(payload.kontext) : mustersatz());
    }
  };
}

function istZulaessig(anbieter) {
  return Boolean(anbieter && anbieter.test === true && anbieter.echt !== true && anbieter.id === "test");
}

module.exports = { erstelleTestadapter, istZulaessig };
