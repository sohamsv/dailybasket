"use client";

import Link from "next/link";
import { useTransition } from "react";
import { toast } from "sonner";
import { setCartQuantity } from "@/actions/cart";
import { Button } from "@/components/ui/button";
import { MESSAGES } from "@/lib/errors";

type Props = { productId: number; name: string; stock: number; inCart: number | null; label?: string; outlined?: boolean };

/** `inCart` is null for visitors, who are sent to log in and back. */
export function AddToCartButton({ productId, name, stock, inCart, label = "Add", outlined }: Props) {
  const [pending, startTransition] = useTransition();
  const look = outlined
    ? ({ variant: "outline", className: "w-full rounded-xl border-primary bg-card font-bold text-primary hover:bg-secondary hover:text-secondary-foreground" } as const)
    : ({ className: "rounded-xl font-bold" } as const);

  if (stock === 0) {
    return (
      <Button {...look} disabled aria-label={`${name} is out of stock`}>
        {label}
      </Button>
    );
  }
  if (inCart === null) {
    return (
      <Button {...look} asChild>
        <Link href={`/login?next=/products/${productId}`} aria-label={`Add ${name} to cart`}>
          {label}
        </Link>
      </Button>
    );
  }
  return (
    <Button
      {...look}
      disabled={pending || inCart >= stock}
      aria-label={`Add ${name} to cart`}
      onClick={() =>
        startTransition(async () => {
          const result = await setCartQuantity(productId, inCart + 1);
          if (result.ok) toast.success(`Added ${name} to your cart`);
          else toast.error(MESSAGES[result.code]);
        })
      }
    >
      {pending ? "Adding..." : inCart ? `${label} (${inCart} in cart)` : label}
    </Button>
  );
}
