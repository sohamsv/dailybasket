import "server-only";
import { cache } from "react";
import { getSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Filters } from "@/lib/catalogue-types";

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

export { SORTS } from "@/lib/catalogue-types";
export type { Filters, Sort } from "@/lib/catalogue-types";

// Store queries filter `active` themselves: admins and cart holders can also read hidden products.
export async function listProducts({ q, category, sort, inStock, min, max, limit }: Filters & { limit: number }) {
  const db = await createClient();
  let query = db.from("products").select(COLUMNS, { count: "exact" }).eq("active", true);
  if (q) query = query.ilike("name", `%${q.replace(/[\\%_]/g, "\\$&")}%`);
  if (category) query = query.eq("categories.slug", category);
  if (inStock) query = query.gt("stock", 0);
  if (min !== null) query = query.gte("price", min);
  if (max !== null) query = query.lte("price", max);
  if (sort === "price-asc") query = query.order("price", { ascending: true });
  else if (sort === "price-desc") query = query.order("price", { ascending: false });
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

/** Ids of the signed-in user's saved products. Null for visitors. */
export const getWishlist = cache(async () => {
  const { db, user } = await getSession();
  if (!user) return null;
  const rows = check(await db.from("wishlist_items").select("product_id").eq("user_id", user.id)) ?? [];
  return new Set<number>(rows.map((row) => row.product_id));
});

export type Rating = { average: number; total: number };

/** Average stars and number of reviews, by product id; products without reviews are missing. */
export async function getRatings(ids: number[]) {
  const ratings = new Map<number, Rating>();
  if (!ids.length) return ratings;
  const db = await createClient();
  const rows = check(await db.rpc("get_ratings", { p_ids: ids })) as { product_id: number; average: number; total: number }[] | null;
  for (const row of rows ?? []) ratings.set(row.product_id, { average: Number(row.average), total: Number(row.total) });
  return ratings;
}

export type Review = { rating: number; body: string; name: string; created_at: string; mine: boolean };

export async function getReviews(productId: number) {
  const db = await createClient();
  return (check(await db.rpc("get_reviews", { p_product: productId })) ?? []) as Review[];
}

/** Whether the signed-in shopper has had this product delivered, so may review it. */
export async function canReview(productId: number) {
  const { db, user } = await getSession();
  if (!user) return false;
  const { data } = await db.rpc("can_review", { p_product: productId });
  return data === true;
}

/** The products this shopper has ordered most, in stock. Only their own orders count, even for an admin. */
export async function usualProducts(userId: string) {
  const { db } = await getSession();
  const rows = check(
    await db.from("order_items").select("product_id, quantity, order:orders!inner(user_id, status)").eq("order.user_id", userId).neq("order.status", "cancelled"),
  ) as unknown as { product_id: number; quantity: number }[] | null;
  const bought = new Map<number, number>();
  for (const row of rows ?? []) bought.set(row.product_id, (bought.get(row.product_id) ?? 0) + row.quantity);
  const ids = [...bought.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(([id]) => id);
  if (!ids.length) return [];
  const result = await db.from("products").select(COLUMNS).eq("active", true).gt("stock", 0).in("id", ids);
  const products = (check(result) ?? []) as unknown as Product[];
  return products.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)).slice(0, 6);
}
