import "server-only";
import { cache } from "react";
import { getSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type Product = {
  id: number;
  name: string;
  unit: string;
  price: number;
  stock: number;
  image: string | null;
  category: { name: string; slug: string };
};

// `!inner` lets a query filter by the category's slug.
const COLUMNS = "id, name, unit, price, stock, image, category:categories!inner(name, slug)";

function check<T>(result: { data: T; error: { message: string } | null }) {
  if (result.error) throw new Error(result.error.message);
  return result.data;
}

export const getCategories = cache(async () => {
  const db = await createClient();
  return check(await db.from("categories").select("id, name, slug").order("id")) ?? [];
});

// Store queries filter `active` themselves: admins and cart holders can also read hidden products.
export async function listProducts({ q, category, limit }: { q: string; category: string; limit: number }) {
  const db = await createClient();
  let query = db.from("products").select(COLUMNS, { count: "exact" }).eq("active", true);
  if (q) query = query.ilike("name", `%${q.replace(/[\\%_]/g, "\\$&")}%`);
  if (category) query = query.eq("categories.slug", category);
  const result = await query.order("name").order("id").range(0, limit - 1);
  const products = (check(result) ?? []) as unknown as Product[];
  return { products, total: result.count ?? products.length };
}

/** A fixed pick, not a sales ranking: the first in-stock product of four categories. */
export async function popularProducts() {
  const db = await createClient();
  const result = await db.from("products").select(COLUMNS).eq("active", true).gt("stock", 0).order("id");
  const products = (check(result) ?? []) as unknown as Product[];
  const first = new Map<string, Product>();
  for (const product of products) if (!first.has(product.category.slug)) first.set(product.category.slug, product);
  return [...first.values()].slice(0, 4);
}

export const getProduct = cache(async (id: string) => {
  if (!/^\d{1,18}$/.test(id)) return null;
  const db = await createClient();
  const result = await db.from("products").select(COLUMNS).eq("active", true).eq("id", id).maybeSingle();
  return check(result) as unknown as Product | null;
});

/** Up to two in-stock products from the same category, closest in price. */
export async function getSubstitutes(productId: number) {
  const db = await createClient();
  const source = check(await db.from("products").select("category_id, price").eq("id", productId).maybeSingle());
  if (!source) return [];
  const result = await db.from("products").select(COLUMNS).eq("active", true).gt("stock", 0).eq("category_id", source.category_id).neq("id", productId);
  const products = (check(result) ?? []) as unknown as Product[];
  const gap = (p: Product) => Math.abs(p.price - source.price);
  return products.sort((a, b) => gap(a) - gap(b) || a.name.localeCompare(b.name)).slice(0, 2);
}

/** Quantities in the signed-in user's cart, by product id. Null for visitors. */
export const getCart = cache(async () => {
  const { db, user } = await getSession();
  if (!user) return null;
  const rows = check(await db.from("cart_items").select("product_id, quantity").eq("user_id", user.id)) ?? [];
  return new Map<number, number>(rows.map((row) => [row.product_id, row.quantity]));
});
