"use server";

import { getSession } from "@/lib/auth";
import type { ErrorCode } from "@/lib/errors";
import { askIngredients } from "@/lib/gemini";
import { answerSchema, groupIngredients, type RecipeResult } from "@/lib/recipe";

export type RecipeState = { code?: ErrorCode; result?: RecipeResult };

export async function findIngredients(_state: RecipeState, form: FormData): Promise<RecipeState> {
  const dish = String(form.get("dish") ?? "").trim();
  if (dish.length < 2 || dish.length > 80) return { code: "NOT_A_DISH" };
  const { db, user } = await getSession();
  if (!user) return { code: "NOT_LOGGED_IN" };

  // Counted before the call, so failed calls count too and costs stay bounded.
  const allowed = await db.rpc("use_ai_request");
  if (allowed.error) return { code: "UNKNOWN" };
  if (!allowed.data) return { code: "AI_LIMIT" };

  const products = await db.from("products").select("id, name, unit, price, stock").eq("active", true).order("id");
  if (products.error) return { code: "UNKNOWN" };

  try {
    const answer = answerSchema.parse(await askIngredients(dish, products.data));
    if (!answer.isDish) return { code: "NOT_A_DISH" };
    return { result: groupIngredients(answer, products.data) };
  } catch (error) {
    // The message holds no key and no personal data.
    console.error("findIngredients failed:", error instanceof Error ? error.message : "unknown");
    return { code: "AI_FAILED" };
  }
}
