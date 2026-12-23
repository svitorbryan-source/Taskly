import test from "node:test";
import assert from "node:assert/strict";
import { classifyMyloIntent, getModelsForIntent } from "./intent-router.mjs";

const cases = [
  ["coding", "Quero corrigir um bug em JavaScript", false, "coding"],
  ["learning", "Me ensina Java do zero", false, "learning"],
  ["learning-code", "Quero aprender programação em Python", false, "learning"],
  ["business", "Quero ganhar dinheiro pela internet", false, "business"],
  ["wellbeing", "Estou muito triste e preciso desabafar", false, "wellbeing"],
  ["creative", "Crie um aplicativo para organizar tarefas", false, "creative"],
  ["research", "Pesquise fontes atuais sobre energia solar", false, "research"],
  ["general", "Oi, tudo bem?", false, "general"],
  ["coding-image", "Analise esse erro no código", true, "coding"],
  ["creative-image", "", true, "creative"],
];

for (const [name, text, image, expected] of cases) {
  test(`routes ${name} correctly`, () => {
    assert.equal(classifyMyloIntent(text, image), expected);
  });
}

test("general requests use the lightweight model path", () => {
  assert.deepEqual(getModelsForIntent("general"), [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
  ]);
});

test("specialized requests prefer the stronger model and retain fallbacks", () => {
  assert.deepEqual(getModelsForIntent("coding"), [
    "gemini-3.5-flash",
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
  ]);
});
