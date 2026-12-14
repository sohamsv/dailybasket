import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BuyAgainButton } from "@/components/checkout/buy-again-button";
import { EmptyState } from "@/components/store/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/auth";
import { dayLabel, money, slotLabel, STATUS_LABELS, type Status } from "@/lib/format";

export const metadata: Metadata = { title: "Your orders" };

export default function OrdersPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Your orders</h1>
      <Suspense fallback={<Skeleton className="h-64" />}>
        <Orders />
      </Suspense>
    </div>
  );
}

async function Orders() {
  const { db, user } = await requireUser("/orders");
  // Filtered by user: an admin can read every order, but this page is for their own.
  const { data, error } = await db
    .from("orders")
    .select("id, number, total, status, slot:delivery_slots(date, start_time, end_time), order_items(name, quantity)")
    .eq("user_id", user.id)
    .order("id", { ascending: false });
  if (error) throw new Error(error.message);
  const orders = data as unknown as {
    id: number;
    number: number;
    total: number;
    status: Status;
    slot: { date: string; start_time: string; end_time: string };
    order_items: { name: string; quantity: number }[];
  }[];
  if (!orders.length) return <EmptyState message="You haven't placed an order yet." actionLabel="Browse products" href="/products" />;

  return (
    <ul className="flex flex-col gap-3">
      {orders.map((order) => {
        const count = order.order_items.reduce((sum, item) => sum + item.quantity, 0);
        const names = order.order_items.slice(0, 2).map((item) => item.name);
        return (
          <li key={order.id} className="flex flex-col gap-1 rounded-lg border bg-card p-4">
            <div className="flex justify-between">
              <h2 className="font-bold">Order #{order.number}</h2>
              <Badge variant="secondary">{STATUS_LABELS[order.status]}</Badge>
            </div>
            <p>
              Slot: {dayLabel(order.slot.date)}, {slotLabel(order.slot.start_time, order.slot.end_time)}
            </p>
            <p className="text-muted-foreground">
              {names.join(", ")}
              {order.order_items.length > 2 && ` +${order.order_items.length - 2} more`}
            </p>
            <p>
              {count} {count === 1 ? "item" : "items"} · {money(order.total)}
            </p>
            <div className="flex gap-2">
              <Button asChild variant="outline">
                <Link href={`/orders/${order.id}`} aria-label={`View order ${order.number}`}>
                  View
                </Link>
              </Button>
              <BuyAgainButton orderId={order.id} number={order.number} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
