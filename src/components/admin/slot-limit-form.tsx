"use client";

import { startTransition, useActionState } from "react";
import { setSlotLimit } from "@/actions/orders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MESSAGES, type FormState } from "@/lib/errors";

export function SlotLimitForm({ id, capacity, time }: { id: number; capacity: number; time: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(setSlotLimit, {});
  const message = state.fieldErrors?.capacity ?? (state.code && MESSAGES[state.code]);

  return (
    <form
      action={action}
      noValidate
      className="flex flex-wrap items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Input type="number" name="capacity" min={0} defaultValue={capacity} aria-label={`Limit for ${time}`} aria-invalid={message ? true : undefined} className="w-20" />
      <Button type="submit" variant="outline" disabled={pending} aria-label={`Save limit for ${time}`}>
        {pending ? "Saving..." : "Save"}
      </Button>
      {message && (
        <p role="alert" className="text-sm text-destructive">
          {message}
        </p>
      )}
    </form>
  );
}
