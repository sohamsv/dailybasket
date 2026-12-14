import "server-only";
import type { getSession } from "@/lib/auth";

export type Slot = { id: number; date: string; start_time: string; end_time: string; capacity: number; booked: number; status: string };

/** Today's and tomorrow's slots; the database creates them when first asked. */
export async function getSlots(db: Awaited<ReturnType<typeof getSession>>["db"]) {
  const { data, error } = await db.rpc("get_slots");
  if (error) throw new Error(error.message);
  const slots = data as Slot[];
  return { slots, dates: [...new Set(slots.map((s) => s.date))] };
}
