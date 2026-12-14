"use server";

import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getSession, requireAdmin } from "@/lib/auth";
import { MESSAGES, orderMessage, type FormState } from "@/lib/errors";
import { checkoutSchema, fieldErrors } from "@/lib/validation";

export type OrderState = { code?: string; message?: string; fieldErrors?: Record<string, string> };

export async function placeOrder(_state: OrderState, form: FormData): Promise<OrderState> {
  const parsed = checkoutSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const { db, user } = await getSession();
  if (!user) redirect("/login?next=/checkout");

  const { line, city, pincode, slot, total, coupon } = parsed.data;
  // The database checks everything again and works out the total itself.
  const { data, error } = await db.rpc("place_order", {
    p_address_line: line,
    p_city: city,
    p_pincode: pincode,
    p_slot_id: slot,
    p_coupon_code: coupon,
    p_expected_total: total,
  });
  if (error) {
    const message = orderMessage(error.message, error.details);
    if (message === MESSAGES.UNKNOWN) console.error("placeOrder failed:", error.code);
    // Reload slots, prices and stock. Not for an empty cart, which would leave the page before the message is read.
    else if (error.message !== "CART_EMPTY") refresh();
    return { code: error.message, message };
  }
  revalidatePath("/", "layout");
  redirect(`/orders/${data}?placed=1`);
}

/** The discount this code would give on the basket as it is now. `placeOrder` checks it again. */
export async function checkCoupon(code: string): Promise<{ ok: true; discount: number } | { ok: false; message: string }> {
  const { db, user } = await getSession();
  if (!user) return { ok: false, message: MESSAGES.NOT_LOGGED_IN };
  const { data, error } = await db.rpc("check_coupon", { p_code: code.slice(0, 40) });
  if (error) return { ok: false, message: orderMessage(error.message, error.details) };
  return { ok: true, discount: Number(data) };
}

const limit = z.object({
  id: z.string().transform(Number).pipe(z.number().int().positive()),
  capacity: z.string().trim().min(1).transform(Number).pipe(z.number().int().min(0).max(1000)),
});

export async function setSlotLimit(_state: FormState, form: FormData): Promise<FormState> {
  const { db } = await requireAdmin("/admin/slots");
  const parsed = limit.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { fieldErrors: { capacity: "Enter a number of 0 or more." } };
  const { id, capacity } = parsed.data;
  const { data, error } = await db.from("delivery_slots").update({ capacity }).eq("id", id).select("id");
  if (error || !data.length) {
    console.error("setSlotLimit failed:", error?.code);
    return { code: "UNKNOWN" };
  }
  refresh();
  return {};
}
