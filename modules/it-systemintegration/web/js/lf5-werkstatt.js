/* Leihpool: frei formulierte Anzeigeregel, ohne Ausführung von Benutzercode. */
(function () {
  "use strict";

  // Die Mini-Sprache kennt genau einen Vergleich und zwei Ausgaben.
  function uebersetzen(text) {
    const regel = /^wenn laenge (=|<|>|<=|>=) ([0-9]) dann (.+) sonst (.+)$/.exec(text.trim());
    if (!regel) throw new Error("Prüfe die Reihenfolge: wenn laenge Vergleich Ziffer dann Ausgabe sonst Ausgabe. Trenne die Teile mit Leerzeichen.");
    const grenze = Number(regel[2]);
    const vergleich = {
      "=": n => n === grenze, "<": n => n < grenze, ">": n => n > grenze,
      "<=": n => n <= grenze, ">=": n => n >= grenze
    }[regel[1]];
    function ausgabe(zeile) {
      const teile = zeile.split(/\s*\+\s*/);
      if (!teile.every(t => /^(kennung|zahl|"[A-Za-z0-9-]{1,16}")$/.test(t))) {
        throw new Error('Verwende kennung, zahl oder Text in geraden Anführungszeichen (1 bis 16 Buchstaben A–Z, a–z, Ziffern oder Bindestriche). Verbinde Teile mit +.');
      }
      return eingabe => teile.map(t => {
        if (t === "kennung") return eingabe;
        if (t === "zahl") return String(Number(eingabe));
        return t.slice(1, -1);
      }).join("");
    }
    const dann = ausgabe(regel[3]);
    const sonst = ausgabe(regel[4]);
    return eingabe => vergleich(eingabe.length) ? dann(eingabe) : sonst(eingabe);
  }

  const alt = 'wenn laenge > 0 dann zahl sonst "Fehler"';
  const original = uebersetzen(alt);
  const werkstatt = document.getElementById("lf5-werkstatt");
  if (!werkstatt) return;
  werkstatt.style.overflowWrap = "anywhere";
  const felder = new Map();
  function baue(eltern, tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    eltern.appendChild(element);
    return element;
  }
  function abschnitt(titel, aufgabe) {
    const block = baue(werkstatt, "details", "");
    baue(block, "summary", titel).className = "knopf";
    baue(block, "p", aufgabe);
    return block;
  }
  function feld(block, id, titel, kurz = false) {
    const label = baue(baue(block, "p", ""), "label", titel);
    const input = baue(label, kurz ? "input" : "textarea", "");
    input.id = "pool-" + id;
    input.maxLength = kurz ? 120 : 800;
    input.style.cssText = "display:block;box-sizing:border-box;width:100%;margin-top:.3em;font:inherit;color:inherit;background:transparent;border:1px solid currentColor;padding:.45em";
    if (!kurz) input.rows = 3;
    felder.set(input, titel);
    return input;
  }
  function taste(block, text, aktion) {
    const knopf = baue(block, "button", text);
    knopf.type = "button";
    knopf.className = "knopf";
    knopf.addEventListener("click", aktion);
  }
  function status(block) {
    const p = baue(block, "p", "");
    p.setAttribute("role", "status");
    return p;
  }
  function fehlt(liste, meldung) {
    const leer = liste.find(f => !f.value.trim());
    if (!leer) return false;
    meldung.textContent = "Noch offen: " + felder.get(leer);
    leer.closest("details").open = true;
    leer.focus();
    return true;
  }

  const daten = abschnitt("1 · Daten und Ablage beurteilen", "Zwei Ausgabestellen brauchen gleichzeitig den aktuellen Bestand. Eine defekte Station darf die Ausleihe nicht stoppen. Die lokale Liste von gestern enthält Kennung und Status. Nur das Poolteam darf lesen, nur die Ausgabe darf den Status ändern. Eine getrennte Liste ordnet die Geräte Personen zu.");
  feld(daten, "verfuegbarkeit", "Wie verfügbar und aktuell sind die Daten heute? Was droht beim Ausfall oder bei zwei gleichzeitigen Ausleihen?");
  feld(daten, "schutz", "Beurteile die Folgen von Einsicht und falschen Änderungen. Welche Rechte und Kontrollen brauchst du?");
  feld(daten, "format", "Wähle ein Datenformat. Begründe es am Beispiel 008 und am Status. Vergleiche mit einer Alternative.");
  feld(daten, "speicher", "Begründe einen Speicherort anhand beider Risiken. Wie hältst du den Betrieb aufrecht und prüfst die Wiederherstellung?");
  const massstab = baue(daten, "details", "");
  baue(massstab, "summary", "Nach deiner Entscheidung: Was muss die Lösung leisten?");
  baue(massstab, "p", 'Beispiel: Beim Austausch hält JSON mit „008“ als Zeichenkette die Nullen fest. Auch CSV ist möglich, wenn der Import die Spalte als Text liest. Kein Format regelt Zugriffe. Ein zentraler Datenbankdienst kann konkurrierende Buchungen durch eine bedingte Änderung des Status absichern. Prüfe Rollen und Änderungsprotokoll. Ein zweiter Server kann bei Ausfall übernehmen. Gegen versehentliches Löschen helfen getrennte Sicherungen mit erprobtem Rückspielen. Ein Backup allein hält den Dienst nicht verfügbar.');

  const plan = abschnitt("2 · Anzeige ändern", "Das Eingabefeld nimmt eine bis sechs Ziffern an. Bei genau drei Ziffern soll die Karte LP- und die unveränderte Kennung zeigen, sonst Fehler. Der alte Stand macht aus 008 eine 8. Ändere nur die Anzeigeregel, nicht die Quelldaten.");
  const ziel = feld(plan, "plan", "Plane deine Schritte von der Fehlerstelle bis zum Nachtest. Was bleibt unverändert?");
  const grund = feld(plan, "grund", "Welches Vorgehen wählst du und warum? Vergleiche es mit einer anderen Lösung.");
  baue(plan, "p", 'Schreibe die Regel im Editor um. laenge zählt Ziffern. Vergleiche mit =, <, >, <= oder >= und einer Ziffer. kennung liefert den Originaltext, zahl den Zahlenwert. Mit + verbindest du Teile: "K-" + zahl ergibt für 008 den Text K-8. Schreibe feste Texte in geraden Anführungszeichen.');
  baue(plan, "p", "Achtung: Sobald du die Regel bearbeitest, werden Dokumentation, Testprotokoll und Rückblick der vorherigen Fassung geleert. Kopiere sie vorher, wenn du sie behalten möchtest.");
  const editor = feld(plan, "regel", "Anzeigeregel im Editor (anfangs der alte Stand)", true);
  editor.value = alt;
  editor.spellcheck = false;
  let aktiv = null;
  taste(plan, "Regel übernehmen", () => {
    if (fehlt([ziel, grund, editor], stand)) return;
    const text = editor.value.trim();
    if (text === alt) {
      stand.textContent = "Das ist noch der alte Stand. Ändere die Regel.";
      return;
    }
    try {
      aktiv = uebersetzen(text);
      dokuStand.textContent = "Aktive Änderung: " + text;
      stand.textContent = "Regel aktiv: " + text + ". Dokumentiere sie und prüfe sie in Schritt 4. Die Übernahme bestätigt nur die Schreibweise.";
    } catch (fehler) {
      stand.textContent = fehler.message;
      editor.focus();
    }
  });
  const stand = status(plan);
  const doku = abschnitt("3 · Softwaredokumentation schreiben", "Schreibe für die nächste Schicht. Sie soll deine aktive Fassung ohne Rückfrage bedienen und die Änderung nachvollziehen können.");
  const dokuStand = baue(doku, "p", "Noch keine aktive Änderung.");
  const beschreibung = feld(doku, "doku", "Version, Zweck und Änderung gegenüber der alten Anzeige: Welche Bedingung und welche Ausgaben hast du umgesetzt?");
  const anleitung = feld(doku, "anleitung", "Beschreibe Eingabe, Bedienung und Ausgabe mit einem eigenen Beispiel, einem Fehlerfall und einer Grenze der Funktion.");

  const test = abschnitt("4 · Eigene Fassung testen", "Notiere vor jedem Lauf die erwartete Anzeige. Prüfe eine dreistellige Kennung mit führender Null, eine kürzere und eine längere Eingabe. Vergleiche das Ist deiner Fassung mit deinem Soll und mit dem Auftrag aus Schritt 2.");
  const eingabe = feld(test, "eingabe", "Eingabe (1 bis 6 Ziffern)", true);
  eingabe.inputMode = "numeric";
  eingabe.maxLength = 6;
  const vorher = baue(test, "p", "Gib Ziffern ein, um die alte Anzeige zu sehen.");
  eingabe.addEventListener("input", () => {
    vorher.textContent = /^[0-9]{1,6}$/.test(eingabe.value) ? "Alte Anzeige: " + original(eingabe.value) : "Gib eine bis sechs Ziffern ein.";
    testInfo.textContent = "";
  });
  const soll = feld(test, "soll", "Soll vor dem Test", true);
  const laeufe = [];
  taste(test, "Anzeige testen", () => {
    if (!aktiv) {
      testInfo.textContent = "Übernimm zuerst eine eigene Regel in Schritt 2.";
      return;
    }
    if (fehlt([eingabe, soll], testInfo)) return;
    const wert = eingabe.value;
    if (!/^[0-9]{1,6}$/.test(wert)) {
      testInfo.textContent = "Die Karte nimmt nur eine bis sechs Ziffern an.";
      eingabe.focus();
      return;
    }
    const ist = aktiv(wert);
    const erwartet = soll.value.trim();
    const auftrag = wert.length === 3 ? "LP-" + wert : "Fehler";
    const zeile = `Eingabe ${wert} · Alt: ${original(wert)} · Soll: ${erwartet} · Ist: ${ist}`;
    baue(protokoll, "li", zeile);
    laeufe.push({ wert, zeile, ist, erwartet, auftrag });
    testInfo.textContent = zeile + ". Halte deinen Vergleich fest.";
    soll.value = "";
    vergleich.value = eignung.value = rueckblick.value = besser.value = "";
  });
  const testInfo = status(test);
  const protokoll = baue(test, "ol", "");
  baue(test, "p", "Jeder neue Lauf ergänzt das Protokoll und leert Vergleich, Urteil und Rückblick. Kopiere bei Bedarf vorher deine Notizen.");
  const vergleich = feld(test, "vergleich", "Vergleiche Soll und Ist je Lauf. Welche Abweichung oder Übereinstimmung siehst du? Nenne die Eingaben.");
  const eignung = feld(test, "eignung", "Ist deine Fassung für die Ausgabe geeignet? Begründe dein Urteil mit den Befunden und nenne offene Prüfungen.");
  const prozess = abschnitt("5 · Entwicklung auswerten", "Betrachte deinen Plan, deine aktive Regel und die Testläufe. Bewerte dein Vorgehen, nicht nur das Ergebnis.");
  const rueckblick = feld(prozess, "rueckblick", "Was lief wie geplant, wo musstest du anders vorgehen? Erkläre an einer konkreten Umsetzung und einem Testbefund, was geholfen oder Zeit gekostet hat.");
  const besser = feld(prozess, "besser", "Welche Verbesserung leitest du daraus für den nächsten Durchlauf ab? Wann setzt du sie ein und woran erkennst du ihre Wirkung?");
  const abgabe = baue(werkstatt, "p", "");
  taste(abgabe, "Arbeitsprotokoll prüfen und anzeigen", () => {
    if (!aktiv) {
      info.textContent = "Übernimm zuerst eine eigene Regel in Schritt 2.";
      return;
    }
    if (!laeufe.some(l => /^0\d\d$/.test(l.wert)) || !laeufe.some(l => l.wert.length < 3) || !laeufe.some(l => l.wert.length > 3)) {
      info.textContent = "Teste in Schritt 4 alle drei Fälle: drei Ziffern mit führender Null, weniger als drei und mehr als drei Ziffern.";
      test.open = true;
      eingabe.focus();
      return;
    }
    if (fehlt([...felder.keys()].filter(f => f !== eingabe && f !== soll), info)) return;
    const notizen = ["Leihpool · Alte Regel: " + alt];
    for (const [feld, titel] of felder) {
      if (feld === eingabe) {
        for (const l of laeufe) {
          notizen.push(l.zeile + " · " + (l.ist === l.erwartet ? "Soll erreicht" : "Soll verfehlt") + " · Auftrag: " + l.auftrag);
        }
      } else if (feld !== soll) notizen.push(titel + "\n" + feld.value.trim());
    }
    bericht.value = notizen.join("\n\n");
    bericht.hidden = false;
    const falsch = laeufe.some(l => l.ist !== l.auftrag || l.erwartet !== l.auftrag);
    info.textContent = (falsch ? "Soll oder Ist weicht vom Auftrag ab. Prüfe die betroffenen Zeilen und dein Urteil. " : "In den protokollierten Fällen stimmen Soll, Ist und Auftrag überein. ") + "Freitext wird nicht bewertet. Prüft zu zweit: Folgt die Ablage aus den Risiken? Ist die Änderung mit der Anleitung reproduzierbar? Belegen die Läufe dein Urteil und die Verbesserung?";
  });
  const info = status(werkstatt);
  const bericht = baue(werkstatt, "textarea", "");
  bericht.setAttribute("aria-label", "Arbeitsprotokoll zum Kopieren");
  bericht.style.cssText = "width:100%;box-sizing:border-box;font:inherit";
  bericht.rows = 12;
  bericht.readOnly = true;
  bericht.hidden = true;
  function verwerfen() {
    info.textContent = bericht.value = "";
    bericht.hidden = true;
  }
  werkstatt.addEventListener("input", verwerfen);
  editor.addEventListener("input", () => {
    aktiv = null;
    laeufe.length = 0;
    protokoll.textContent = testInfo.textContent = "";
    stand.textContent = "Entwurf geändert. Übernimm die neue Regel und prüfe sie erneut.";
    dokuStand.textContent = "Noch keine aktive Änderung.";
    for (const f of [beschreibung, anleitung, soll, vergleich, eignung, rueckblick, besser]) f.value = "";
  });
})();
