/* Nur von formativen Übungen nach dem jeweiligen Lektionsskript geladen. */
(function (global, document) {
  "use strict";
  var lesson = global[document.currentScript.dataset.lesson];
  var questions = document.getElementById("questions");
  var result = document.getElementById("result");
  if (!lesson || !lesson.QUESTIONS || !questions || !result) return;

  function clear() {
    questions.querySelectorAll("[data-feedback-state]").forEach(function (label) {
      label.removeAttribute("data-feedback-state");
      var alt = label.querySelector(".antwort-status");
      if (alt) alt.remove();
    });
    // Ältere Lektionen blenden bei einer Änderung nur das Gesamtergebnis aus.
    questions.querySelectorAll('[id^="fb-"]').forEach(function (text) { text.hidden = true; });
  }

  function render() {
    if (result.hidden) return clear();
    questions.querySelectorAll(".antwort-status").forEach(function (mark) { mark.remove(); });
    questions.querySelectorAll(".opt input").forEach(function (input) {
      var label = input.closest(".opt");
      label.removeAttribute("data-feedback-state");
      var question = lesson.QUESTIONS.find(function (q) { return q.id === input.name; });
      if (!question) return;
      var correct = Array.isArray(question.correct) ? question.correct : [question.correct];
      if (!input.checked) return;
      var right = correct.includes(input.value);
      // Eine Kennzeichnung. Der Text kommt aus styles.css, dieselbe Zeile wie in Lernfeld 3.
      label.dataset.feedbackState = right ? "richtig" : "falsch";
    });
  }

  // Bestehende Prüfung, Wiederherstellung und Reset steuern die Sichtbarkeit.
  new MutationObserver(render).observe(result, { attributes: true, attributeFilter: ["hidden"] });
  render();
})(window, document);
