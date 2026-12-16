import type { Metadata } from "next";
import { Suspense } from "react";
import { RestockForm } from "@/components/admin/restock-form";
import { SalesChart, type Day } from "@/components/admin/sales-chart";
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
  const [placed, toPack, soldOut, lowStock, low, sales7] = await Promise.all([
    db.from("orders").select("total").neq("status", "cancelled").gte("created_at", `${todayInIndia()}T00:00:00+05:30`),
    db.from("orders").select("*", { count: "exact", head: true }).eq("status", "placed"),
    db.from("products").select("*", { count: "exact", head: true }).eq("active", true).eq("stock", 0),
    db.from("products").select("*", { count: "exact", head: true }).eq("active", true).gt("stock", 0).lte("stock", 5),
    db.from("products").select("id, name, unit, stock").eq("active", true).lte("stock", 5).order("stock").order("name").limit(10),
    db.rpc("admin_sales", { p_days: 7 }),
  ]);
  const error = placed.error ?? toPack.error ?? soldOut.error ?? lowStock.error ?? low.error ?? sales7.error;
  if (error) throw new Error(error.message);
  const rows = sales7.data as { kind: string; label: string; order_count: number; amount: number }[];
  const days: Day[] = rows.filter((r) => r.kind === "day").map((r) => ({ label: r.label, orders: Number(r.order_count), amount: Number(r.amount) }));
  const top = rows.filter((r) => r.kind === "product");
  const sales = Math.round(placed.data!.reduce((sum, order) => sum + order.total, 0) * 100) / 100;

  const cards = [
    ["Orders today", placed.data!.length],
    ["Sales today", money(sales)],
    ["To pack", toPack.count ?? 0],
    ["Out of stock", soldOut.count ?? 0],
    ["Low stock", lowStock.count ?? 0],
  ] as const;

  return (
    <>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {cards.map(([label, value]) => (
          <div key={label} className="rounded-lg border bg-card p-4">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-2xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      {!placed.data!.length && <p>No orders today.</p>}
      <SalesChart days={days} />
      <div className="grid gap-4 lg:grid-cols-2">
        <section aria-label="Top products" className="flex flex-col gap-2 rounded-lg border bg-card p-4">
          <h2 className="font-bold">Top products</h2>
          {top.length ? (
            <ol className="flex flex-col gap-1">
              {top.map((product) => (
                <li key={product.label} className="flex justify-between gap-3">
                  <span>{product.label}</span>
                  <span className="whitespace-nowrap text-muted-foreground">
                    {Number(product.order_count)} sold · {money(Number(product.amount))}
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-muted-foreground">No sales yet.</p>
          )}
        </section>
        <section aria-label="Low stock" className="flex flex-col gap-2 rounded-lg border bg-card p-4">
          <h2 className="font-bold">Low or out of stock</h2>
          {low.data!.length ? (
            <ul className="flex flex-col gap-2">
              {low.data!.map((product) => (
                <li key={product.id} className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    {product.name} · {product.unit}
                    <span className="text-muted-foreground"> ({product.stock === 0 ? "out" : `${product.stock} left`})</span>
                  </span>
                  <RestockForm id={product.id} name={product.name} stock={product.stock} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">Every product has more than 5 in stock.</p>
          )}
        </section>
      </div>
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
