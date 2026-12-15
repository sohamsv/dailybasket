import type { Metadata } from "next";
import { Suspense } from "react";
import { Progress } from "@/components/store/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/auth";
import { money, slotLabel, todayInIndia } from "@/lib/format";
import { getSlots } from "@/lib/slots";

export const metadata: Metadata = { title: "Dashboard" };

export default function AdminHome() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Dashboard />
      </Suspense>
    </div>
  );
}

async function Dashboard() {
  const { db } = await requireAdmin("/admin");
  const { slots, dates } = await getSlots(db);
  const [placed, toPack, soldOut] = await Promise.all([
    db.from("orders").select("total").neq("status", "cancelled").gte("created_at", `${todayInIndia()}T00:00:00+05:30`),
    db.from("orders").select("*", { count: "exact", head: true }).eq("status", "placed"),
    db.from("products").select("*", { count: "exact", head: true }).eq("active", true).eq("stock", 0),
  ]);
  const error = placed.error ?? toPack.error ?? soldOut.error;
  if (error) throw new Error(error.message);
  const sales = Math.round(placed.data!.reduce((sum, order) => sum + order.total, 0) * 100) / 100;

  const cards = [
    ["Orders today", placed.data!.length],
    ["Sales today", money(sales)],
    ["To pack", toPack.count ?? 0],
    ["Out of stock", soldOut.count ?? 0],
  ] as const;

  return (
    <>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(([label, value]) => (
          <div key={label} className="rounded-lg border bg-card p-4">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-2xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      {!placed.data!.length && <p>No orders today.</p>}
      <section aria-label="Today's slots" className="flex flex-col gap-2 rounded-lg border bg-card p-4">
        <h2 className="font-bold">Today&apos;s slots</h2>
        <ul className="flex flex-col gap-2">
          {slots
            .filter((slot) => slot.date === dates[0])
            .map((slot) => {
              const time = slotLabel(slot.start_time, slot.end_time);
              return (
                <li key={slot.id} className="flex items-center gap-3 text-sm">
                  <span className="w-28 shrink-0">{time}</span>
                  <Progress max={slot.capacity || 1} value={slot.booked} aria-label={`${time} bookings`} className="min-w-0 flex-1" />
                  <span className="w-28 shrink-0 text-right">
                    {slot.booked} / {slot.capacity}
                    {slot.booked >= slot.capacity && " · Full"}
                  </span>
                </li>
              );
            })}
        </ul>
      </section>
    </>
  );
}
