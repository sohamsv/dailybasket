import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { StatusButton } from "@/components/admin/status-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/auth";
import { dayLabel, money, NEXT_STATUS, slotLabel, STATUS_LABELS, todayInIndia, type Status } from "@/lib/format";

export const metadata: Metadata = { title: "Admin orders" };

const DATES = [
  ["today", "Today"],
  ["tomorrow", "Tomorrow"],
  ["all", "All dates"],
] as const;

type Order = {
  id: number;
  number: number;
  total: number;
  status: Status;
  address_line: string;
  city: string;
  pincode: string;
  customer: { name: string };
  delivery_slots: { date: string; start_time: string; end_time: string };
  order_items: { name: string; unit: string; quantity: number }[];
};

export default function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Orders</h1>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Orders({ searchParams }: Pick<PageProps<"/admin/orders">, "searchParams">) {
  const { db } = await requireAdmin("/admin/orders");
  const params = await searchParams;
  const date = DATES.find(([key]) => key === params.date)?.[0] ?? "today";
  const statuses = Object.keys(STATUS_LABELS) as Status[];
  const status = statuses.find((key) => key === params.status);

  let query = db
    .from("orders")
    .select("id, number, total, status, address_line, city, pincode, customer:profiles(name), delivery_slots!inner(date, start_time, end_time), order_items(name, unit, quantity)")
    .order("id");
  if (date !== "all") {
    const day = new Date(`${todayInIndia()}T00:00:00Z`);
    if (date === "tomorrow") day.setUTCDate(day.getUTCDate() + 1);
    query = query.eq("delivery_slots.date", day.toISOString().slice(0, 10));
  }
  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) throw new Error(error.message);

  // Grouped by date, then slot time. The key sorts in that order.
  const groups = new Map<string, Order[]>();
  for (const order of data as unknown as Order[]) {
    const key = `${order.delivery_slots.date} ${order.delivery_slots.start_time}`;
    groups.set(key, [...(groups.get(key) ?? []), order]);
  }

  return (
    <>
      <nav aria-label="Date" className="flex flex-wrap gap-2">
        {DATES.map(([key, label]) => (
          <Button asChild key={key} variant={key === date ? "default" : "outline"}>
            <Link href={`/admin/orders?date=${key}${status ? `&status=${status}` : ""}`} aria-current={key === date ? "true" : undefined}>
              {label}
            </Link>
          </Button>
        ))}
      </nav>
      <nav aria-label="Status" className="flex flex-wrap gap-2">
        {[undefined, ...statuses].map((key) => (
          <Button asChild key={key ?? "all"} variant={key === status ? "default" : "outline"}>
            <Link href={`/admin/orders?date=${date}${key ? `&status=${key}` : ""}`} aria-current={key === status ? "true" : undefined}>
              {key ? STATUS_LABELS[key] : "All statuses"}
            </Link>
          </Button>
        ))}
      </nav>
      {!groups.size && <p className="py-8 text-center">No orders for this date.</p>}
      {[...groups.keys()].sort().map((key) => {
        const orders = groups.get(key)!;
        const slot = orders[0].delivery_slots;
        const title = `${dayLabel(slot.date)} · ${slotLabel(slot.start_time, slot.end_time)}`;
        return (
          <section key={key} aria-label={title} className="rounded-lg border bg-card p-4">
            <div className="flex justify-between gap-3">
              <h2 className="font-bold">{title}</h2>
              <span className="text-sm text-muted-foreground">
                {orders.length} {orders.length === 1 ? "order" : "orders"}
              </span>
            </div>
            {orders.map((order) => (
              <div key={order.id} className="border-t py-2">
                <details>
                  <summary className="flex min-h-11 cursor-pointer flex-wrap items-center gap-2">
                    <span className="font-medium">#{order.number}</span>
                    <span>{order.customer.name}</span>
                    <span>
                      {order.order_items.length} {order.order_items.length === 1 ? "item" : "items"} · {money(order.total)}
                    </span>
                    <Badge variant="secondary">{STATUS_LABELS[order.status]}</Badge>
                  </summary>
                  <ul className="pl-4 text-sm">
                    {order.order_items.map((item) => (
                      <li key={item.name}>
                        {item.name} · {item.unit} × {item.quantity}
                      </li>
                    ))}
                    <li className="mt-1 text-muted-foreground">
                      Address: {order.address_line}, {order.city} {order.pincode}
                    </li>
                  </ul>
                </details>
                {NEXT_STATUS[order.status] && <StatusButton orderId={order.id} number={order.number} from={order.status} to={NEXT_STATUS[order.status]!} />}
              </div>
            ))}
          </section>
        );
      })}
    </>
  );
}
