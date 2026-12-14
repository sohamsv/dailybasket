"use server";

import { redirect } from "next/navigation";
import type { FormState } from "@/lib/errors";
import { safeNext } from "@/lib/safe-next";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors, logInSchema, signUpSchema } from "@/lib/validation";

export async function signUp(_state: FormState, form: FormData): Promise<FormState> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const db = await createClient();
  const { name, email, password } = parsed.data;
  const { error } = await db.auth.signUp({ email, password, options: { data: { name } } });
  if (error) {
    if (error.code === "user_already_exists") return { code: "EMAIL_IN_USE" };
    console.error("signUp failed:", error.code);
    return { code: "UNKNOWN" };
  }
  redirect(safeNext(form.get("next")));
}

export async function logIn(_state: FormState, form: FormData): Promise<FormState> {
  const parsed = logInSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const db = await createClient();
  const { error } = await db.auth.signInWithPassword(parsed.data);
  if (error) {
    if (error.code === "invalid_credentials") return { code: "BAD_CREDENTIALS" };
    console.error("logIn failed:", error.code);
    return { code: "UNKNOWN" };
  }
  redirect(safeNext(form.get("next")));
}

export async function logOut() {
  const db = await createClient();
  await db.auth.signOut();
  redirect("/");
}
