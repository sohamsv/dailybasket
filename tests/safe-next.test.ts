import assert from "node:assert/strict";
import { test } from "node:test";
import { safeNext } from "../src/lib/safe-next";

test("keeps paths on this site", () => {
  assert.equal(safeNext("/cart"), "/cart");
  assert.equal(safeNext("/products?q=dal"), "/products?q=dal");
});

test("refuses anything that leaves the site", () => {
  for (const bad of ["https://evil.com", "//evil.com", "/\\evil.com", "/\t/evil.com", "/..//evil.com", "cart", "", null, undefined]) {
    assert.equal(safeNext(bad), "/", `should refuse ${JSON.stringify(bad)}`);
  }
});
