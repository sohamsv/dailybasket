import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CartItemRow } from "@/components/checkout/cart-item-row";
import { ReorderNotice } from "@/components/checkout/reorder-notice";
import { Substitutes } from "@/components/store/substitutes";
import { EmptyState } from "@/components/store/empty-state";
import { Progress } from "@/components/store/progress";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCartLines, MINIMUM } from "@/lib/cart";
import { money } from "@/lib/format";

export const metadata: Metadata = { title: "Your basket" };

export default function CartPage({ searchParams }: PageProps<"/cart">) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Your basket</h1>
      <Suspense fallback={<Skeleton className="h-64" />}>
        <Notice searchParams={searchParams} />
        <Cart />
      </Suspense>
    </div>
  );
}

async function Notice({ searchParams }: Pick<PageProps<"/cart">, "searchParams">) {
  return <ReorderNotice params={await searchParams} />;
}

async function Cart() {
  const { lines, total, blocked } = await getCartLines("/cart");
  if (!lines.length) return <EmptyState message="Your basket is empty." actionLabel="Browse products" href="/products" />;

  const short = Math.round((MINIMUM - total) * 100) / 100;
  const reason = blocked ? "Fix the marked items first." : short > 0 ? `Add ${money(short)} more to check out.` : "";
  const soldOut = lines.filter((line) => !line.product.active || line.product.stock === 0);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-6 md:flex-row md:items-start">
        <ul className="flex-1">
          {lines.map((line) => (
            <CartItemRow key={line.product.id} line={line} />
          ))}
        </ul>
        <section aria-label="Summary" className="flex flex-col gap-3 rounded-lg border bg-card p-4 md:w-72">
          <p className="flex justify-between font-bold">
            <span>Item total</span>
            <span>{money(total)}</span>
          </p>
          <Progress
            max={MINIMUM}
            value={Math.min(total, MINIMUM)}
            aria-label={`Progress to the ${money(MINIMUM)} minimum`}
            className="w-full"
          />
          <p role="status" className="text-sm">
            {reason || "You can check out."}
          </p>
          {reason ? (
            <Button disabled>Checkout</Button>
          ) : (
            <Button asChild>
              <Link href="/checkout">Checkout</Link>
            </Button>
          )}
        </section>
      </div>
      {soldOut.map(({ product }) => (
        <Substitutes key={product.id} productId={product.id} title={`Instead of ${product.name}`} />
      ))}
    </div>
  );
}
