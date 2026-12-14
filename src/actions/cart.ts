"use server";

import { refresh } from "next/cache";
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
