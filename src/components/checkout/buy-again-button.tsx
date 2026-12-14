"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { buyAgain } from "@/actions/cart";
import { Button } from "@/components/ui/button";
import { MESSAGES } from "@/lib/errors";

export function BuyAgainButton({ orderId, number }: { orderId: number; number: number }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      disabled={pending}
      aria-label={`Buy order ${number} again`}
      onClick={() =>
        startTransition(async () => {
          // On success the action opens the cart, so only failures come back.
          const failed = await buyAgain(orderId);
          if (failed) toast.error(MESSAGES[failed.code]);
        })
      }
    >
      {pending ? "Adding..." : "Buy again"}
    </Button>
  );
}
