import { SORTS, type Filters, type Sort } from "./catalogue-types";

type Params = Record<string, string | string[] | undefined>;

const text = (value: string | string[] | undefined) => (typeof value === "string" ? value.trim() : "");
const price = (value: string) => (/^\d{1,6}$/.test(value) ? Number(value) : null);

/** Reads the address query. Anything unknown is ignored, so a bad link still shows the whole list. */
export function parseFilters(params: Params, categories: { slug: string }[]): Filters {
  const sort = text(params.sort);
  return {
    q: text(params.q).slice(0, 80),
    category: categories.find((c) => c.slug === text(params.category))?.slug ?? "",
    sort: (sort in SORTS ? sort : "name") as Sort,
    inStock: text(params.stock) === "1",
    min: price(text(params.min)),
    max: price(text(params.max)),
  };
}

/** The address query for these filters, leaving out anything at its default. */
export function filterQuery(f: Filters): Record<string, string> {
  return {
    ...(f.q && { q: f.q }),
    ...(f.category && { category: f.category }),
    ...(f.sort !== "name" && { sort: f.sort }),
    ...(f.inStock && { stock: "1" }),
    ...(f.min !== null && { min: String(f.min) }),
    ...(f.max !== null && { max: String(f.max) }),
  };
}
