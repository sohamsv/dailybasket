"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { setOrderStatus } from "@/actions/orders";
import { Button } from "@/components/ui/button";
import { MESSAGES } from "@/lib/errors";
import { STATUS_LABELS, type Status } from "@/lib/format";

export function StatusButton({ orderId, number, from, to }: { orderId: number; number: number; from: Status; to: Status }) {
  const [pending, startTransition] = useTransition();
  const label = `Mark ${STATUS_LABELS[to].toLowerCase()}`;
  return (
    <Button
      variant="outline"
      disabled={pending}
      aria-label={`${label}: order ${number}`}
      onClick={() =>
        startTransition(async () => {
          const failed = await setOrderStatus(orderId, from, to);
          if (failed) toast.error(MESSAGES[failed.code]);
        })
      }
    >
      {pending ? "Saving..." : label}
    </Button>
  );
}
