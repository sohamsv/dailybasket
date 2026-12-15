// Slot dates and times come from the database as India dates, so they are formatted without time zone conversion.

export const money = (amount: number) => `Rs ${amount}`;

export const todayInIndia = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

/** "2026-12-14" becomes "14 Dec", with "Today, " or "Tomorrow, " in front where it applies. */
export function dayLabel(date: string) {
  const day = new Date(`${date}T00:00:00Z`);
  const text = day.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  const days = Math.round((day.getTime() - new Date(`${todayInIndia()}T00:00:00Z`).getTime()) / 86_400_000);
  return days === 0 ? `Today, ${text}` : days === 1 ? `Tomorrow, ${text}` : text;
}

/** "12:00:00" and "14:00:00" become "12–2 PM". */
export function slotLabel(start: string, end: string) {
  const part = (time: string) => {
    const hour = Number(time.slice(0, 2));
    return { hour: hour % 12 || 12, half: hour < 12 ? "AM" : "PM" };
  };
  const [a, b] = [part(start), part(end)];
  return a.half === b.half ? `${a.hour}–${b.hour} ${b.half}` : `${a.hour} ${a.half}–${b.hour} ${b.half}`;
}

export const placedAt = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });

export const STATUS_LABELS = {
  placed: "Placed",
  packed: "Packed",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
} as const;

export type Status = keyof typeof STATUS_LABELS;

/** The one step an admin can move an order on to; the database enforces the same order. */
export const NEXT_STATUS: Partial<Record<Status, Status>> = { placed: "packed", packed: "out_for_delivery", out_for_delivery: "delivered" };

/** Whether a slot, given as an India date and time, has already begun. */
export const slotStarted = (date: string, start: string) => new Date(`${date}T${start}+05:30`) <= new Date();
