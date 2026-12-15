import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { getCartLines } from "@/lib/cart";
import { dayLabel, slotLabel } from "@/lib/format";
import { getSlots } from "@/lib/slots";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Checkout</h1>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Checkout />
      </Suspense>
    </div>
  );
}

async function Checkout() {
  const { db, lines, total, blocked } = await getCartLines("/checkout");
  if (!lines.length) redirect("/cart");
  const { slots, dates } = await getSlots(db);
  // The security rules limit this to the shopper's own addresses.
  const addresses = await db.from("addresses").select("id, line, city, pincode").order("id", { ascending: false }).limit(5);
  if (addresses.error) throw new Error(addresses.error.message);

  return (
    <>
      {blocked && (
        <Alert variant="destructive">
          <AlertDescription>
            Some items are not available.{" "}
            <Link href="/cart" className="underline">
              Update your basket
            </Link>
          </AlertDescription>
        </Alert>
      )}
      <CheckoutForm
        days={dates.map((date) => ({ date, label: dayLabel(date).split(",")[0] }))}
        slots={slots.map((s) => ({
          id: s.id,
          day: s.date,
          time: slotLabel(s.start_time, s.end_time),
          status: s.status,
          left: s.capacity - s.booked,
        }))}
        lines={lines.map((l) => ({
          id: l.product.id,
          name: l.product.name,
          quantity: l.quantity,
          amount: Math.round(l.product.price * l.quantity * 100) / 100,
        }))}
        total={total}
        addresses={addresses.data}
      />
    </>
  );
}
