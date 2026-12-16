"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { submitReview, type ReviewState } from "@/actions/reviews";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { MESSAGES } from "@/lib/errors";

/** Shown only to shoppers who have had this product delivered. Sending again replaces their review. */
export function ReviewForm({ productId, name }: { productId: number; name: string }) {
  const [state, action, pending] = useActionState<ReviewState, FormData>(submitReview, {});
  useEffect(() => {
    if (state.done) toast.success("Thanks for your review");
  }, [state]);

  return (
    <form action={action} className="flex max-w-md flex-col gap-3 rounded-2xl border bg-card p-4">
      <input type="hidden" name="product" value={productId} />
      <fieldset className="flex flex-col gap-2">
        <legend className="font-bold">Rate {name}</legend>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="flex min-h-11 items-center gap-1 rounded-lg border px-3 has-checked:border-primary has-checked:bg-secondary">
              <input type="radio" name="rating" value={n} required className="size-4 accent-primary" />
              {n} {n === 1 ? "star" : "stars"}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="review-body" className="text-sm font-semibold">
          Your note (optional)
        </label>
        <textarea id="review-body" name="body" maxLength={300} rows={3} className="rounded-lg border border-input bg-card p-2.5 text-base md:text-sm" />
      </div>
      {state.code && (
        <Alert variant="destructive">
          <AlertDescription>{MESSAGES[state.code]}</AlertDescription>
        </Alert>
      )}
      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Saving..." : "Post review"}
      </Button>
    </form>
  );
}
