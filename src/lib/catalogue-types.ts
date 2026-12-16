export const SORTS = {
  name: "Name",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
} as const;
export type Sort = keyof typeof SORTS;

export type Filters = { q: string; category: string; sort: Sort; inStock: boolean; min: number | null; max: number | null };
