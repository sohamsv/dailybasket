"use client";

import { useActionState } from "react";
import { restockProduct } from "@/actions/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MESSAGES } from "@/lib/errors";

export function RestockForm({ id, name, stock }: { id: number; name: string; stock: number }) {
  const [state, action, pending] = useActionState(restockProduct, {});
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <label htmlFor={`stock-${id}`} className="sr-only">
        New stock for {name}
      </label>
      <Input id={`stock-${id}`} name="stock" inputMode="numeric" defaultValue={stock} className="w-24" aria-invalid={state.code ? true : undefined} />
      <Button type="submit" variant="outline" disabled={pending} aria-label={`Restock ${name}`}>
        {pending ? "Saving..." : "Restock"}
      </Button>
      {state.code && <span className="text-sm text-destructive">{MESSAGES[state.code]}</span>}
    </form>
  );
}
