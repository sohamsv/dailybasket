"use client";

import Link from "next/link";
import { startTransition, useActionState, useState, useTransition } from "react";
import { addItems } from "@/actions/cart";
import { findIngredients, matchList, type RecipeState } from "@/actions/recipe";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { MESSAGES } from "@/lib/errors";
import { money } from "@/lib/format";
import type { RecipeResult } from "@/lib/recipe";

export function RecipeTabs() {
  const [tab, setTab] = useState<"dish" | "list">("dish");
  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        {(["dish", "list"] as const).map((key) => (
          <Button key={key} type="button" variant={key === tab ? "default" : "outline"} aria-pressed={key === tab} onClick={() => setTab(key)}>
            {key === "dish" ? "Dish" : "Shopping list"}
          </Button>
        ))}
      </div>
      {/* Both stay on the page, so switching tabs keeps what was typed and found. */}
      <div hidden={tab !== "dish"}>
        <DishForm />
      </div>
      <div hidden={tab !== "list"}>
        <ListForm />
      </div>
    </div>
  );
}

function ListForm() {
  const [state, action, pending] = useActionState<RecipeState, FormData>(matchList, {});
  return (
    <div className="flex flex-col gap-4">
      <form
        action={action}
        className="flex flex-col items-start gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          startTransition(() => action(data));
        }}
      >
        <Label htmlFor="list">Shopping list, one item on each line</Label>
        <textarea
          id="list"
          name="list"
          required
          maxLength={2000}
          rows={6}
          placeholder={"2 kg rice\nmilk\n6 bananas"}
          className="w-full rounded-lg border border-input bg-card p-3 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        <Button type="submit" disabled={pending}>
          {pending ? "Finding items..." : "Find items"}
        </Button>
      </form>
      <div aria-live="polite">
        {state.code ? (
          <Alert variant="destructive">
            <AlertDescription>{MESSAGES[state.code]}</AlertDescription>
          </Alert>
        ) : (
          !pending && state.result && <Results key={JSON.stringify(state.result)} result={state.result} />
        )}
      </div>
    </div>
  );
}

function DishForm() {
  const [state, action, pending] = useActionState<RecipeState, FormData>(findIngredients, {});

  return (
    <div className="flex flex-col gap-4">
      <form
        action={action}
        className="flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          startTransition(() => action(data));
        }}
      >
        <div className="flex min-w-60 flex-1 flex-col gap-1.5">
          <Label htmlFor="dish">Dish name</Label>
          <Input id="dish" name="dish" required minLength={2} maxLength={80} placeholder="e.g. paneer butter masala" />
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? "Finding ingredients..." : "Find ingredients"}
        </Button>
      </form>
      <div aria-live="polite">
        {pending ? (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
        ) : state.code ? (
          <Alert variant="destructive">
            <AlertDescription>{MESSAGES[state.code]}</AlertDescription>
          </Alert>
        ) : (
          // A new key for each answer, so ticks and pack counts start fresh.
          state.result && <Results key={JSON.stringify(state.result)} result={state.result} />
        )}
      </div>
    </div>
  );
}

function Results({ result }: { result: RecipeResult }) {
  const [chosen, setChosen] = useState(() => new Set(result.inStore.map((item) => item.productId)));
  const [packs, setPacks] = useState(() => new Map(result.inStore.map((item) => [item.productId, item.packs])));
  const [status, setStatus] = useState<"added" | "failed">();
  const [pending, startAdding] = useTransition();

  const selected = result.inStore.filter((item) => chosen.has(item.productId));
  const total = Math.round(selected.reduce((sum, item) => sum + item.price * packs.get(item.productId)!, 0) * 100) / 100;

  const toggle = (id: number) => {
    const next = new Set(chosen);
    if (!next.delete(id)) next.add(id);
    setChosen(next);
  };

  const add = () =>
    startAdding(async () => {
      const added = await addItems(selected.map((item) => ({ productId: item.productId, quantity: packs.get(item.productId)! })));
      setStatus(added.ok ? "added" : "failed");
    });

  const list = (title: string, names: string[]) =>
    names.length > 0 && (
      <section>
        <h2 className="text-lg font-bold">{title}</h2>
        <ul className="list-disc pl-5">
          {names.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </section>
    );

  return (
    <div className="flex flex-col gap-4">
      {result.inStore.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-bold">In our store</h2>
          <p className="text-sm text-muted-foreground">Amounts are estimates. Change the packs if you need to.</p>
          <ul className="flex flex-col gap-2">
            {result.inStore.map((item) => {
              const count = packs.get(item.productId)!;
              const set = (next: number) => setPacks(new Map(packs).set(item.productId, next));
              return (
                <li key={item.productId} className="flex flex-wrap items-center gap-3 rounded-lg border bg-card p-3">
                  <label className="flex min-h-11 flex-1 items-center gap-2">
                    <input type="checkbox" checked={chosen.has(item.productId)} onChange={() => toggle(item.productId)} className="size-5 accent-primary" />
                    <span>
                      <span className="font-medium">
                        {item.name} · {item.unit}
                      </span>
                      <span className="block text-sm text-muted-foreground">
                        Need {item.need}
                        {item.limited && ` · only ${item.max} in stock`}
                      </span>
                    </span>
                  </label>
                  <div className="flex items-center gap-2">
                    <Button type="button" variant="outline" size="icon" aria-label={`Fewer packs of ${item.name}`} disabled={count <= 1} onClick={() => set(count - 1)}>
                      −
                    </Button>
                    <span className="w-6 text-center">{count}</span>
                    <Button type="button" variant="outline" size="icon" aria-label={`More packs of ${item.name}`} disabled={count >= item.max} onClick={() => set(count + 1)}>
                      +
                    </Button>
                  </div>
                  <span className="w-20 text-right font-bold">{money(Math.round(item.price * count * 100) / 100)}</span>
                </li>
              );
            })}
          </ul>
          <Button className="self-start" disabled={pending || !selected.length} onClick={add}>
            {pending ? "Adding..." : `Add ${selected.length} ${selected.length === 1 ? "item" : "items"} · ${money(total)}`}
          </Button>
          {status === "added" && (
            <p role="status">
              Added to your basket.{" "}
              <Link href="/cart" className="text-primary underline">
                View cart
              </Link>
            </p>
          )}
          {status === "failed" && <p role="alert">{MESSAGES.UNKNOWN}</p>}
        </section>
      )}
      {list("Out of stock", result.outOfStock)}
      {list("Not sold here", result.notSold)}
    </div>
  );
}
