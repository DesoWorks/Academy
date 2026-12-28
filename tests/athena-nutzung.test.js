"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { nutzungAusAntwort } = require("../src/core/athena/nutzung");

test("ATHENA: Fehlende Messwerte bleiben leer, auch bei Planangaben", () => {
  assert.deepEqual(nutzungAusAntwort(), {});
  assert.deepEqual(nutzungAusAntwort({ usage: null, plan: "test" }), {});
  assert.deepEqual(nutzungAusAntwort({ usage: {} }), {});
});

test("ATHENA: Nur Antwortmodell und gemeldete Tokenzahlen übernehmen", () => {
  const antwort = {
    model: "gpt-6.2-sol",
    input: "Lernfrage",
    access_token: "Testwert",
    usage: {
      input_tokens: 11, output_tokens: 7, total_tokens: 18,
      output_tokens_details: { reasoning_tokens: 3 }
    }
  };
  assert.deepEqual(nutzungAusAntwort(antwort), {
    model: "gpt-6.2-sol",
    usage: { input_tokens: 11, output_tokens: 7, total_tokens: 18 }
  });
});

test("ATHENA: Null Tokens sind ein Messwert, fehlende Summen werden nicht errechnet", () => {
  assert.deepEqual(nutzungAusAntwort({ usage: { input_tokens: 5, output_tokens: 0 } }), {
    usage: { input_tokens: 5, output_tokens: 0 }
  });
  assert.deepEqual(nutzungAusAntwort({
    model: " ", usage: { input_tokens: -1, output_tokens: "7", total_tokens: 2.5 }
  }), {});
});
