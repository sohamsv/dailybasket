"use client";

import { useRef, useTransition } from "react";
import { toast } from "sonner";
import { cancelOrder } from "@/actions/orders";
import { Button } from "@/components/ui/button";
import { MESSAGES } from "@/lib/errors";

export function CancelOrderButton({ orderId, number }: { orderId: number; number: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, startTransition] = useTransition();
  return (
    <>
      <Button variant="destructive" disabled={pending} onClick={() => dialog.current?.showModal()}>
        {pending ? "Cancelling..." : "Cancel order"}
      </Button>
      <dialog ref={dialog} aria-labelledby="cancel-title" className="m-auto w-[min(24rem,calc(100vw-2rem))] rounded-lg border bg-card p-4 text-foreground backdrop:bg-black/50">
        <h2 id="cancel-title" className="text-lg font-bold">
          Cancel order #{number}?
        </h2>
        <p className="py-2">This cannot be undone.</p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => dialog.current?.close()}>
            Keep order
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              dialog.current?.close();
              startTransition(async () => {
                const failed = await cancelOrder(orderId);
                if (failed) toast.error(MESSAGES[failed.code]);
              });
            }}
          >
            Cancel it
          </Button>
        </div>
      </dialog>
    </>
  );
}
