"use server";

import { refresh } from "next/cache";
import { getSession } from "@/lib/auth";
import { MESSAGES, type ErrorCode } from "@/lib/errors";
import { reviewSchema } from "@/lib/validation";

export type ReviewState = { code?: ErrorCode; done?: boolean };

/** Saves a review. The database checks that an order with this product was delivered. */
export async function submitReview(_state: ReviewState, form: FormData): Promise<ReviewState> {
  const parsed = reviewSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { code: "REVIEW_INVALID" };
  const { db, user } = await getSession();
  if (!user) return { code: "NOT_LOGGED_IN" };

  const { product, rating, body } = parsed.data;
  const { error } = await db.rpc("submit_review", { p_product: product, p_rating: rating, p_body: body });
  if (error) {
    if (error.message in MESSAGES) return { code: error.message as ErrorCode };
    console.error("submitReview failed:", error.code);
    return { code: "UNKNOWN" };
  }
  refresh();
  return { done: true };
}
