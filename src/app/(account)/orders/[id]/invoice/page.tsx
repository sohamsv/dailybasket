import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrintButton } from "@/components/checkout/print-button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/auth";
import { dayLabel, money, placedAt, slotLabel } from "@/lib/format";

export const metadata: Metadata = { title: "Invoice" };

export default function InvoicePage(props: PageProps<"/orders/[id]/invoice">) {
  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-4">
      <div className="flex items-center justify-between gap-3 print:hidden">
        <Link href={`/orders`} className="text-primary underline">
          ← Your orders
        </Link>
        <PrintButton />
      </div>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Invoice {...props} />
      </Suspense>
    </div>
  );
}

async function Invoice({ params }: PageProps<"/orders/[id]/invoice">) {
  const { id } = await params;
  const { db, user } = await requireUser(`/orders/${encodeURIComponent(id)}/invoice`);
  if (!/^\d{1,18}$/.test(id)) notFound();
  // Only the owner, as on the order page.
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
    status: string;
    created_at: string;
    address_line: string;
    city: string;
    pincode: string;
    slot: { date: string; start_time: string; end_time: string };
    order_items: { name: string; unit: string; price: number; quantity: number }[];
  };
  const cell = "px-2 py-1.5";

  return (
    <article aria-label={`Invoice for order ${order.number}`} className="flex flex-col gap-4 rounded-2xl border bg-card p-6 print:border-0 print:p-0">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-heading text-2xl font-extrabold">
            Daily<span className="text-primary">Basket</span>
          </p>
          <p className="text-muted-foreground">Invoice</p>
        </div>
        <div className="text-right">
          <h1 className="text-xl font-bold">Order #{order.number}</h1>
          <p className="text-muted-foreground">Placed {placedAt(order.created_at)}</p>
        </div>
      </div>
      <dl className="grid grid-cols-[6rem_1fr] gap-1">
        <dt className="text-muted-foreground">Deliver to</dt>
        <dd>
          {order.address_line}, {order.city} {order.pincode}
        </dd>
        <dt className="text-muted-foreground">Slot</dt>
        <dd>
          {dayLabel(order.slot.date)}, {slotLabel(order.slot.start_time, order.slot.end_time)}
        </dd>
        <dt className="text-muted-foreground">Payment</dt>
        <dd>Simulated payment, no money was taken</dd>
      </dl>
      <table className="w-full text-left">
        <thead>
          <tr className="border-b">
            <th className={cell}>Item</th>
            <th className={`${cell} text-right`}>Price</th>
            <th className={`${cell} text-right`}>Qty</th>
            <th className={`${cell} text-right`}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {order.order_items.map((item) => (
            <tr key={item.name} className="border-b">
              <td className={cell}>
                {item.name} · {item.unit}
              </td>
              <td className={`${cell} text-right`}>{money(item.price)}</td>
              <td className={`${cell} text-right`}>{item.quantity}</td>
              <td className={`${cell} text-right`}>{money(Math.round(item.price * item.quantity * 100) / 100)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="ml-auto grid min-w-56 grid-cols-2 gap-1 text-right">
        <dt>Item total</dt>
        <dd>{money(order.subtotal)}</dd>
        {order.discount > 0 && (
          <>
            <dt>Discount</dt>
            <dd>−{money(order.discount)}</dd>
          </>
        )}
        <dt className="font-bold">Total</dt>
        <dd className="font-bold">{money(order.total)}</dd>
      </dl>
    </article>
  );
}
