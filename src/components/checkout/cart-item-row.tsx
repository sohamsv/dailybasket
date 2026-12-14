"use client";

import Image from "next/image";
import Link from "next/link";
import { useTransition } from "react";
import { toast } from "sonner";
import { setCartQuantity } from "@/actions/cart";
import { Button } from "@/components/ui/button";
import type { CartLine } from "@/lib/cart";
import { MESSAGES } from "@/lib/errors";
import { money } from "@/lib/format";
import { imageUrl } from "@/lib/images";

export function CartItemRow({ line: { quantity, product } }: { line: CartLine }) {
  const [pending, startTransition] = useTransition();
  const unavailable = !product.active || product.stock === 0;
  const set = (next: number) =>
    startTransition(async () => {
      const result = await setCartQuantity(product.id, next);
      if (!result.ok) toast.error(MESSAGES[result.code]);
    });
  const title = `${product.name} · ${product.unit}`;

  return (
    <li className="flex gap-3 border-b py-3">
      {product.image ? (
        <Image src={imageUrl(product.image)} alt="" width={64} height={64} className="size-16 rounded-md" />
      ) : (
        <div className="size-16 rounded-md bg-muted" />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex justify-between gap-2">
          {product.active ? (
            <Link href={`/products/${product.id}`} className="font-medium">
              {title}
            </Link>
          ) : (
            <span className="font-medium">{title}</span>
          )}
          {!unavailable && <span className="font-bold whitespace-nowrap">{money(Math.round(product.price * quantity * 100) / 100)}</span>}
        </div>
        {!product.active && <p className="text-sm text-destructive">No longer sold. Remove it to check out.</p>}
        {product.active && product.stock === 0 && <p className="text-sm text-destructive">Out of stock. Remove it to check out.</p>}
        {!unavailable && quantity > product.stock && (
          <p className="text-sm text-destructive">Only {product.stock} available. Lower the quantity to check out.</p>
        )}
        <div className="flex items-center gap-2">
          {!unavailable && (
            <>
              <Button
                variant="outline"
                size="icon"
                aria-label={`Decrease quantity of ${product.name}`}
                disabled={pending || quantity <= 1}
                onClick={() => set(Math.min(quantity - 1, product.stock))}
              >
                −
              </Button>
              <span aria-live="polite" className="w-8 text-center">
                {quantity}
              </span>
              <Button
                variant="outline"
                size="icon"
                aria-label={`Increase quantity of ${product.name}`}
                disabled={pending || quantity >= product.stock}
                onClick={() => set(quantity + 1)}
              >
                +
              </Button>
            </>
          )}
          <Button variant="ghost" className="ml-auto" aria-label={`Remove ${product.name}`} disabled={pending} onClick={() => set(0)}>
            Remove
          </Button>
        </div>
      </div>
    </li>
  );
}
