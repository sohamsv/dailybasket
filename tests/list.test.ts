import assert from "node:assert/strict";
import { test } from "node:test";
import { matchLines } from "../src/lib/list";

const products = [
  { id: 1, name: "Basmati Rice", unit: "5 kg", price: 380, stock: 10 },
  { id: 2, name: "Toned Milk", unit: "1 L", price: 64, stock: 10 },
  { id: 3, name: "Banana", unit: "6 pcs", price: 50, stock: 10 },
  { id: 4, name: "Potato", unit: "1 kg", price: 40, stock: 10 },
  { id: 5, name: "Potato Chips", unit: "150 g", price: 50, stock: 10 },
  { id: 6, name: "Tea Leaves", unit: "500 g", price: 240, stock: 10 },
  { id: 7, name: "Green Tea", unit: "100 g", price: 180, stock: 10 },
  { id: 8, name: "Brown Bread", unit: "400 g", price: 45, stock: 0 },
  { id: 9, name: "Tomato", unit: "500 g", price: 35, stock: 2 },
];
const picked = (text: string) => matchLines(text, products).inStore.map((item) => [item.productId, item.packs]);

test("amounts become pack counts", () => {
  assert.deepEqual(picked("2 kg rice"), [[1, 1]]);
  assert.deepEqual(picked("milk 2 l"), [[2, 2]]);
  assert.deepEqual(picked("2x milk"), [[2, 2]]);
  assert.deepEqual(picked("12 bananas"), [[3, 2]]);
  assert.deepEqual(picked("- milk\n1. potatoes"), [[2, 1], [4, 1]]);
});

test("an exact name wins, otherwise the cheapest that fits", () => {
  assert.deepEqual(picked("potato, chips, tea"), [[4, 1], [5, 1], [7, 1]]);
});

test("repeats add up and stock is the limit", () => {
  const [item] = matchLines("tomato\ntomato\n3 tomatoes", products).inStore;
  assert.equal(item.packs, 2);
  assert.equal(item.limited, true);
});

test("out of stock and unknown items are listed apart", () => {
  const result = matchLines("bread\neggs", products);
  assert.deepEqual(result.outOfStock, ["Brown Bread"]);
  assert.deepEqual(result.notSold, ["eggs"]);
  assert.deepEqual(result.inStore, []);
});
