import assert from "node:assert/strict";
import { test } from "node:test";
import { filterQuery, parseFilters } from "../src/lib/filters";

const categories = [{ slug: "dairy" }, { slug: "snacks" }];

test("reads sort, stock and prices from the address", () => {
  const f = parseFilters({ q: " milk ", category: "dairy", sort: "price-asc", stock: "1", min: "20", max: "300" }, categories);
  assert.deepEqual(f, { q: "milk", category: "dairy", sort: "price-asc", inStock: true, min: 20, max: 300 });
});

test("ignores anything unknown or malformed", () => {
  const f = parseFilters({ category: "toys", sort: "random", stock: "yes", min: "-5", max: "abc" }, categories);
  assert.deepEqual(f, { q: "", category: "", sort: "name", inStock: false, min: null, max: null });
});

test("a repeated parameter is ignored, not trusted", () => {
  const f = parseFilters({ sort: ["price-asc", "price-desc"], min: ["1", "2"] }, categories);
  assert.equal(f.sort, "name");
  assert.equal(f.min, null);
});

test("the query leaves out defaults, and zero is kept as a price", () => {
  assert.deepEqual(filterQuery(parseFilters({}, categories)), {});
  assert.deepEqual(filterQuery(parseFilters({ min: "0", sort: "price-desc" }, categories)), { sort: "price-desc", min: "0" });
});
