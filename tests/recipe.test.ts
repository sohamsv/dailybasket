import assert from "node:assert/strict";
import { test } from "node:test";
import { answerSchema, groupIngredients, packCount } from "../src/lib/recipe";

test("amounts become pack counts", () => {
  assert.equal(packCount(400, "g", "200 g"), 2);
  assert.equal(packCount(1.5, "kg", "500 g"), 3);
  assert.equal(packCount(250, "ml", "1 L"), 1);
  assert.equal(packCount(2, "tbsp", "100 g"), 1);
  assert.equal(packCount(500, "ml", "200 g"), 1);
  assert.equal(packCount(999, "kg", "1 g"), 20);
  assert.equal(packCount(0, "g", "200 g"), 1);
});

const products = [
  { id: 1, name: "Paneer", unit: "200 g", price: 90, stock: 1 },
  { id: 2, name: "Butter", unit: "100 g", price: 60, stock: 0 },
];

test("unknown ids are not trusted, repeats are merged and stock caps the packs", () => {
  const answer = answerSchema.parse({
    isDish: true,
    ingredients: [
      { name: "Paneer", amount: 200, unit: "g", productId: 1 },
      { name: "Paneer cubes", amount: 0.2, unit: "kg", productId: 1 },
      { name: "Butter", amount: 50, unit: "g", productId: 2 },
      { name: "Saffron", amount: 1, unit: "pinch", productId: 999 },
    ],
  });
  const result = groupIngredients(answer, products);
  assert.deepEqual(result.inStore, [
    { productId: 1, name: "Paneer", unit: "200 g", price: 90, need: "400 g", packs: 1, max: 1, limited: true },
  ]);
  assert.deepEqual(result.outOfStock, ["Butter"]);
  assert.deepEqual(result.notSold, ["Saffron"]);
});

test("an answer in the wrong shape is rejected", () => {
  assert.throws(() => answerSchema.parse({ isDish: true, ingredients: [{ name: "x", amount: -1, unit: "g" }] }));
  assert.throws(() => answerSchema.parse({ isDish: true, ingredients: [{ name: "x", amount: 1, unit: "cups" }] }));
});
