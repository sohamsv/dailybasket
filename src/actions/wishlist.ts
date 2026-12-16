"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import type { ErrorCode } from "@/lib/errors";

const id = z.number().int().positive();

/** Saves a product, or takes it off the list if it is already saved. Returns whether it is now saved. */
export async function toggleWishlist(productId: number): Promise<{ ok: true; saved: boolean } | { ok: false; code: ErrorCode }> {
  if (!id.safeParse(productId).success) return { ok: false, code: "UNKNOWN" };
  const { db, user } = await getSession();
  if (!user) return { ok: false, code: "NOT_LOGGED_IN" };

  const row = { user_id: user.id, product_id: productId };
  const existing = await db.from("wishlist_items").select("product_id").match(row).maybeSingle();
  if (existing.error) {
    console.error("toggleWishlist failed:", existing.error.code);
    return { ok: false, code: "UNKNOWN" };
  }
  const saved = !existing.data;
  const { error } = saved ? await db.from("wishlist_items").insert(row) : await db.from("wishlist_items").delete().match(row);
  // A double click can insert twice; the second one failing means it is saved already.
  if (error && error.code !== "23505") {
    console.error("toggleWishlist failed:", error.code);
    return { ok: false, code: "UNKNOWN" };
  }
  refresh();
  return { ok: true, saved };
}
