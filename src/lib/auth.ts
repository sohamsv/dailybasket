import "server-only";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/** The signed-in user, read once per request. */
export const getSession = cache(async () => {
  const db = await createClient();
  const { data } = await db.auth.getUser();
  if (!data.user) return { db, user: null };
  const profile = await db.from("profiles").select("name, role").eq("id", data.user.id).single();
  return {
    db,
    user: { id: data.user.id, name: profile.data?.name ?? "Shopper", isAdmin: profile.data?.role === "admin" },
  };
});

export async function requireUser(next: string) {
  const { db, user } = await getSession();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return { db, user };
}

/** Shoppers see "not found", so admin pages do not reveal that they exist. */
export async function requireAdmin(next = "/admin") {
  const session = await requireUser(next);
  if (!session.user.isAdmin) notFound();
  return session;
}
