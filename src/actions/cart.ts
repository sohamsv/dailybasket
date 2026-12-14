"use server";

import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import type { ErrorCode } from "@/lib/errors";

const input = z.object({ productId: z.number().int().positive(), quantity: z.number().int().min(0).max(999) });

export type CartResult = { ok: true } | { ok: false; code: ErrorCode };

/** Sets how many of a product are in the cart; 0 removes it. The database caps it at stock. */
export async function setCartQuantity(productId: number, quantity: number): Promise<CartResult> {
  const parsed = input.safeParse({ productId, quantity });
  if (!parsed.success) return { ok: false, code: "UNKNOWN" };
  const { db, user } = await getSession();
  if (!user) return { ok: false, code: "NOT_LOGGED_IN" };

  const row = { user_id: user.id, product_id: parsed.data.productId };
  const { error } = parsed.data.quantity
    ? await db.from("cart_items").upsert({ ...row, quantity: parsed.data.quantity }, { onConflict: "user_id,product_id" })
    : await db.from("cart_items").delete().match(row);
  if (error) {
    if (error.message === "OUT_OF_STOCK" || error.message === "ITEM_UNAVAILABLE") return { ok: false, code: error.message };
    console.error("setCartQuantity failed:", error.code);
    return { ok: false, code: "UNKNOWN" };
  }
  refresh();
  return { ok: true };
}

const items = z.array(z.object({ productId: z.number().int().positive(), quantity: z.number().int().min(1).max(999) })).max(100);

export type AddResult = { ok: true; added: number[]; partial: number[]; skipped: number[] } | { ok: false; code: ErrorCode };

/** Adds several products at once, up to stock, and reports what could not be added in full. */
export async function addItems(wanted: { productId: number; quantity: number }[]): Promise<AddResult> {
  const parsed = items.safeParse(wanted);
  if (!parsed.success) return { ok: false, code: "UNKNOWN" };
  const { db, user } = await getSession();
  if (!user) return { ok: false, code: "NOT_LOGGED_IN" };

  const ids = parsed.data.map((item) => item.productId);
  const [products, cart] = await Promise.all([
    db.from("products").select("id, stock").eq("active", true).in("id", ids),
    db.from("cart_items").select("product_id, quantity").eq("user_id", user.id).in("product_id", ids),
  ]);
  if (products.error || cart.error) return { ok: false, code: "UNKNOWN" };
  const stock = new Map(products.data.map((p) => [p.id, p.stock]));
  const inCart = new Map(cart.data.map((row) => [row.product_id, row.quantity]));

  const result = { added: [] as number[], partial: [] as number[], skipped: [] as number[] };
  const rows: { user_id: string; product_id: number; quantity: number }[] = [];
  for (const { productId, quantity } of parsed.data) {
    const available: number = stock.get(productId) ?? 0;
    const before: number = inCart.get(productId) ?? 0;
    const target = Math.min(available, before + quantity);
    if (available === 0) result.skipped.push(productId);
    else {
      if (target > before) {
        rows.push({ user_id: user.id, product_id: productId, quantity: target });
        result.added.push(productId);
      }
      if (target < before + quantity) result.partial.push(productId);
    }
  }
  if (rows.length) {
    const { error } = await db.from("cart_items").upsert(rows, { onConflict: "user_id,product_id" });
    if (error) {
      console.error("addItems failed:", error.code);
      return { ok: false, code: "UNKNOWN" };
    }
  }
  refresh();
  return { ok: true, ...result };
}

/** Puts a past order's items back in the cart and opens it. Only the owner's order is read. */
export async function buyAgain(orderId: number): Promise<{ code: ErrorCode } | undefined> {
  const { db, user } = await getSession();
  if (!user) return { code: "NOT_LOGGED_IN" };
  if (!Number.isInteger(orderId) || orderId < 1) return { code: "NOT_FOUND" };
  const order = await db.from("orders").select("order_items(product_id, quantity)").eq("id", orderId).eq("user_id", user.id).maybeSingle();
  if (!order.data) return { code: "NOT_FOUND" };

  const result = await addItems(order.data.order_items.map((item) => ({ productId: item.product_id, quantity: item.quantity })));
  if (!result.ok) return { code: result.code };
  revalidatePath("/", "layout");
  const query = new URLSearchParams({ from: String(orderId), added: String(result.added.length) });
  if (result.skipped.length) query.set("skipped", result.skipped.join(","));
  if (result.partial.length) query.set("partial", result.partial.join(","));
  redirect(`/cart?${query}`);
}
