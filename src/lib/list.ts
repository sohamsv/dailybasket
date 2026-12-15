// Matches a shopping list to products by name. No AI: a line matches when the product has all its words.
import { packCount, toItem, type RecipeResult, type StoreProduct } from "@/lib/recipe";

const AMOUNT = String.raw`(\d+(?:\.\d+)?)\s*(kg|g|ml|l|pcs|x)?`;
const BEFORE = new RegExp(String.raw`^${AMOUNT}\s+(.+)$`, "i");
const AFTER = new RegExp(String.raw`^(.+?)\s+(?:x\s*)?${AMOUNT}$`, "i");

// "Tomatoes" and "tomato" should match, so plurals are dropped on both sides.
const words = (text: string) =>
  text
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter(Boolean)
    .map((word) => word.replace(/oes$/, "o").replace(/([^s])s$/, "$1"));

function readLine(line: string) {
  const before = BEFORE.exec(line);
  if (before) return { name: before[3], amount: Number(before[1]), unit: before[2]?.toLowerCase() };
  const after = AFTER.exec(line);
  if (after) return { name: after[1], amount: Number(after[2]), unit: after[3]?.toLowerCase() };
  return { name: line, amount: 1, unit: "x" };
}

/** The product with exactly this name, or else the cheapest one in stock that has every word. */
function find(name: string, products: StoreProduct[]) {
  const wanted = words(name);
  if (!wanted.length) return;
  const exact = products.find((p) => words(p.name).join(" ") === wanted.join(" "));
  if (exact) return exact;
  const fits = products.filter((p) => {
    const has = words(p.name);
    return wanted.every((word) => has.includes(word));
  });
  return fits.sort((a, b) => Number(!a.stock) - Number(!b.stock) || a.price - b.price)[0];
}

export function matchLines(text: string, products: StoreProduct[]): RecipeResult {
  const matched = new Map<number, { product: StoreProduct; packs: number; need: string[] }>();
  const notSold = new Set<string>();
  const lines = text
    .split(/[\n,;]+/)
    // Bullets and list numbers are not quantities.
    .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)](?=\s))/, "").trim())
    .filter(Boolean)
    .slice(0, 50);

  for (const line of lines) {
    const { name, amount, unit } = readLine(line);
    const product = find(name, products);
    if (!product) {
      notSold.add(line);
      continue;
    }
    // A bare number counts pieces for things sold in pieces ("6 bananas"), and packs otherwise.
    const pieces = !unit && product.unit.endsWith(" pcs");
    const measure = pieces ? "pcs" : unit === "l" ? "L" : unit;
    const inPacks = !measure || measure === "x";
    const packs = inPacks ? Math.min(20, Math.max(1, Math.ceil(amount))) : packCount(amount, measure, product.unit);
    const need = inPacks ? `${packs} ${packs === 1 ? "pack" : "packs"}` : `${amount} ${measure}`;

    const seen = matched.get(product.id);
    if (seen) {
      seen.packs = Math.min(20, seen.packs + packs);
      seen.need.push(need);
    } else matched.set(product.id, { product, packs, need: [need] });
  }

  const result: RecipeResult = { inStore: [], outOfStock: [], notSold: [...notSold] };
  for (const { product, packs, need } of matched.values()) {
    if (product.stock === 0) result.outOfStock.push(product.name);
    else result.inStore.push(toItem(product, need.join(" + "), packs));
  }
  return result;
}
