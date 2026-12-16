import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BuyAgainButton } from "@/components/checkout/buy-again-button";
import { CancelOrderButton } from "@/components/checkout/cancel-order-button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/auth";
import { dayLabel, money, placedAt, slotLabel, slotStarted, STATUS_LABELS, type Status } from "@/lib/format";

export const metadata: Metadata = { title: "Order" };

const STEPS: Status[] = ["placed", "packed", "out_for_delivery", "delivered"];

export default function OrderPage(props: PageProps<"/orders/[id]">) {
  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4">
      <Link href="/orders" className="self-start text-primary underline">
        ← Your orders
      </Link>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Order {...props} />
      </Suspense>
    </div>
  );
}

async function Order({ params, searchParams }: PageProps<"/orders/[id]">) {
  const { id } = await params;
  const { db, user } = await requireUser(`/orders/${encodeURIComponent(id)}`);
  if (!/^\d{1,18}$/.test(id)) notFound();
  // Only the owner: another user's order looks the same as a missing one.
  const { data, error } = await db
    .from("orders")
    .select("number, subtotal, discount, total, status, created_at, address_line, city, pincode, slot:delivery_slots(date, start_time, end_time), order_items(name, unit, price, quantity)")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) notFound();
  const order = data as unknown as {
    number: number;
    subtotal: number;
    discount: number;
    total: number;
    status: Status;
    created_at: string;
    address_line: string;
    city: string;
    pincode: string;
    slot: { date: string; start_time: string; end_time: string };
    order_items: { name: string; unit: string; price: number; quantity: number }[];
  };
  const row = "flex justify-between gap-3";
  const events = await db.from("order_events").select("status, at").eq("order_id", id).order("at");
  if (events.error) throw new Error(events.error.message);
  // The first time each status was reached.
  const reached = new Map<string, string>();
  for (const event of events.data) if (!reached.has(event.status)) reached.set(event.status, event.at);

  return (
    <>
      {(await searchParams).placed && (
        <Alert role="status">
          <AlertDescription>Order placed. We&apos;ll deliver in your chosen slot.</AlertDescription>
        </Alert>
      )}
      <div>
        <h1 className="text-2xl font-bold">Order #{order.number}</h1>
        <p className="text-muted-foreground">Placed {placedAt(order.created_at)}</p>
      </div>
      {order.status === "cancelled" ? (
        <p className="flex items-center gap-2">
          <Badge variant="destructive">{STATUS_LABELS.cancelled}</Badge>
          {reached.has("cancelled") && <span className="text-sm text-muted-foreground">{placedAt(reached.get("cancelled")!)}</span>}
        </p>
      ) : (
        <ol aria-label="Order status" className="flex flex-col gap-1">
          {STEPS.map((step) => (
            <li key={step} aria-current={step === order.status ? "step" : undefined} className={step === order.status ? "font-bold text-primary" : "text-muted-foreground"}>
              {step === order.status ? "●" : "○"} {STATUS_LABELS[step]}
              {reached.has(step) && <span className="font-normal text-muted-foreground"> · {placedAt(reached.get(step)!)}</span>}
            </li>
          ))}
        </ol>
      )}
      <dl className="grid grid-cols-[5rem_1fr] gap-1">
        <dt className="text-muted-foreground">Slot</dt>
        <dd>
          {dayLabel(order.slot.date)}, {slotLabel(order.slot.start_time, order.slot.end_time)}
        </dd>
        <dt className="text-muted-foreground">Address</dt>
        <dd>
          {order.address_line}, {order.city} {order.pincode}
        </dd>
      </dl>
      <section aria-label="Items" className="flex flex-col gap-1 rounded-lg border bg-card p-4">
        {order.order_items.map((item) => (
          <p key={item.name} className={row}>
            <span>
              {item.name} · {item.unit} × {item.quantity}
            </span>
            <span className="whitespace-nowrap">{money(Math.round(item.price * item.quantity * 100) / 100)}</span>
          </p>
        ))}
        <p className={`${row} border-t pt-2`}>
          <span>Item total</span>
          <span>{money(order.subtotal)}</span>
        </p>
        {order.discount > 0 && (
          <p className={row}>
            <span>Discount</span>
            <span>−{money(order.discount)}</span>
          </p>
        )}
        <p className={`${row} font-bold`}>
          <span>Paid</span>
          <span>{money(order.total)}</span>
        </p>
      </section>
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <Link href="/products">Continue shopping</Link>
        </Button>
        <BuyAgainButton orderId={Number(id)} number={order.number} />
        <Button asChild variant="outline">
          <Link href={`/orders/${id}/invoice`}>Invoice</Link>
        </Button>
        {order.status === "placed" && !slotStarted(order.slot.date, order.slot.start_time) && <CancelOrderButton orderId={Number(id)} number={order.number} />}
      </div>
    </>
  );
}
