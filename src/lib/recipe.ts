// Turns Gemini's answer into shopping items. The answer is untrusted, so everything is checked here.
import { z } from "zod";

export const UNITS = ["g", "kg", "ml", "L", "pcs", "tsp", "tbsp", "pinch"] as const;
type Unit = (typeof UNITS)[number];

export const answerSchema = z.object({
  isDish: z.boolean(),
  ingredients: z.array(
    z.object({
      name: z.string().trim().min(1).max(80),
      amount: z.number().min(0),
      unit: z.enum(UNITS),
      productId: z.number().int().nullable().optional(),
    }),
  ),
});

export type StoreProduct = { id: number; name: string; unit: string; price: number; stock: number };

export type RecipeItem = {
  productId: number;
  name: string;
  unit: string;
  price: number;
  need: string;
  packs: number;
  max: number;
  limited: boolean;
};

export type RecipeResult = { inStore: RecipeItem[]; outOfStock: string[]; notSold: string[] };

// Weight, volume and count cannot be converted into each other; spoons and pinches are not measured.
const MEASURES: Partial<Record<string, [measure: string, factor: number]>> = {
  g: ["weight", 1],
  kg: ["weight", 1000],
  ml: ["volume", 1],
  L: ["volume", 1000],
  pcs: ["count", 1],
};

/** How many packs cover the amount: at least 1, at most 20. `productUnit` is like "500 g". */
export function packCount(amount: number, unit: string, productUnit: string): number {
  const [size, packUnit] = productUnit.split(" ");
  const need = MEASURES[unit];
  const pack = MEASURES[packUnit];
  if (!need || !pack || need[0] !== pack[0] || !Number(size)) return 1;
  return Math.min(20, Math.max(1, Math.ceil((amount * need[1]) / (Number(size) * pack[1]) - 1e-9)));
}

/** A line of the results list: the packs wanted, held to what is in stock. */
export function toItem(product: StoreProduct, need: string, wanted: number): RecipeItem {
  return {
    productId: product.id,
    name: product.name,
    unit: product.unit,
    price: product.price,
    need,
    packs: Math.min(wanted, product.stock),
    max: Math.min(20, product.stock),
    limited: wanted > product.stock,
  };
}

export function groupIngredients(answer: z.infer<typeof answerSchema>, products: StoreProduct[]): RecipeResult {
  const byId = new Map(products.map((p) => [p.id, p]));
  const matched = new Map<number, { amount: number; unit: Unit }>();
  const notSold = new Set<string>();

  for (const item of answer.ingredients.slice(0, 30)) {
    // An id that was not in the list we sent is treated as no match.
    if (item.productId == null || !byId.has(item.productId)) {
      notSold.add(item.name);
      continue;
    }
    const seen = matched.get(item.productId);
    if (!seen) {
      matched.set(item.productId, { amount: item.amount, unit: item.unit });
      continue;
    }
    // Merge two entries for one product when their units can be added.
    const [a, b] = [MEASURES[seen.unit], MEASURES[item.unit]];
    if (a && b && a[0] === b[0]) seen.amount += (item.amount * b[1]) / a[1];
  }

  const result: RecipeResult = { inStore: [], outOfStock: [], notSold: [...notSold] };
  for (const [id, { amount, unit }] of matched) {
    const product = byId.get(id)!;
    if (product.stock === 0) {
      result.outOfStock.push(product.name);
      continue;
    }
    result.inStore.push(toItem(product, `${Math.round(amount * 100) / 100} ${unit}`, packCount(amount, unit, product.unit)));
  }
  return result;
}
