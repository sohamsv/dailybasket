"use client";

import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import { placeOrder, type OrderState } from "@/actions/orders";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { money } from "@/lib/format";

export type SlotChoice = { id: number; day: string; time: string; status: string; left: number };
type Props = {
  days: { date: string; label: string }[];
  slots: SlotChoice[];
  lines: { id: number; name: string; quantity: number; amount: number }[];
  total: number;
};

export function CheckoutForm({ days, slots, lines, total }: Props) {
  const [state, action, pending] = useActionState<OrderState, FormData>(placeOrder, {});
  const [address, setAddress] = useState({ line: "", city: "", pincode: "" });
  const [day, setDay] = useState(() => (days.find((d) => slots.some((s) => s.day === d.date && s.status === "open")) ?? days[0]).date);
  const [picked, setPicked] = useState<number | null>(null);
  // A slot that filled up or closed since it was picked no longer counts.
  const slot = slots.find((s) => s.id === picked && s.status === "open");

  const addressReady = address.line.trim().length >= 3 && address.city.trim().length >= 2 && /^[0-9]{6}$/.test(address.pincode.trim());
  const reason = !addressReady ? "Add an address" : !slot ? "Pick a slot" : "";

  const field = (name: keyof typeof address, label: string, autoComplete: string) => (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        value={address[name]}
        onChange={(event) => setAddress({ ...address, [name]: event.target.value })}
        autoComplete={autoComplete}
        inputMode={name === "pincode" ? "numeric" : undefined}
        aria-invalid={state.fieldErrors?.[name] ? true : undefined}
        aria-describedby={state.fieldErrors?.[name] ? `${name}-error` : undefined}
      />
      {state.fieldErrors?.[name] && (
        <p id={`${name}-error`} className="text-sm text-destructive">
          {state.fieldErrors[name]}
        </p>
      )}
    </div>
  );

  return (
    <form
      action={action}
      noValidate
      className="flex flex-col gap-6 md:flex-row md:items-start"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <div className="flex flex-1 flex-col gap-6">
        {state.message && (
          <Alert variant="destructive">
            <AlertDescription>
              {state.message}{" "}
              {state.code === "CART_EMPTY" && (
                <Link href="/orders" className="underline">
                  See your orders
                </Link>
              )}
              {(state.code === "OUT_OF_STOCK" || state.code === "ITEM_UNAVAILABLE") && (
                <Link href="/cart" className="underline">
                  Go to your basket
                </Link>
              )}
            </AlertDescription>
          </Alert>
        )}
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-lg font-bold">1. Delivery address</legend>
          {field("line", "Address line", "street-address")}
          <div className="grid grid-cols-2 gap-3">
            {field("city", "City", "address-level2")}
            {field("pincode", "Pincode", "postal-code")}
          </div>
        </fieldset>
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-lg font-bold">2. Delivery slot</legend>
          <div className="flex gap-2">
            {days.map((d) => (
              <Button key={d.date} type="button" variant={d.date === day ? "default" : "outline"} aria-pressed={d.date === day} onClick={() => setDay(d.date)}>
                {d.label}
              </Button>
            ))}
          </div>
          {slots.every((s) => s.status !== "open") && <p>No slots are open for today or tomorrow.</p>}
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {slots
              .filter((s) => s.day === day)
              .map((s) => (
                <label key={s.id} className="flex min-h-11 items-center gap-2 rounded-lg border bg-card p-3 has-checked:border-primary has-disabled:opacity-50">
                  <input
                    type="radio"
                    name="slot"
                    value={s.id}
                    checked={slot?.id === s.id}
                    disabled={s.status !== "open"}
                    onChange={() => setPicked(s.id)}
                    className="size-4 accent-primary"
                  />
                  <span className="font-medium">{s.time}</span>
                  <span className="ml-auto text-sm text-muted-foreground">
                    {s.status === "closed" ? "Closed" : s.status === "full" ? "Full" : `${s.left} ${s.left === 1 ? "place" : "places"} left`}
                  </span>
                </label>
              ))}
          </div>
        </fieldset>
      </div>
      <section aria-label="Summary" className="flex flex-col gap-2 rounded-lg border bg-card p-4 md:w-72">
        <h2 className="text-lg font-bold">Summary</h2>
        <ul className="text-sm">
          {lines.map((line) => (
            <li key={line.id} className="flex justify-between gap-2">
              <span>
                {line.name} × {line.quantity}
              </span>
              <span>{money(line.amount)}</span>
            </li>
          ))}
        </ul>
        <p className="flex justify-between border-t pt-2 text-sm">
          <span>Delivery</span>
          <span>Free</span>
        </p>
        <p className="flex justify-between font-bold">
          <span>To pay</span>
          <span>{money(total)}</span>
        </p>
        <p className="text-sm text-muted-foreground">Demo payment: no card details needed.</p>
        <input type="hidden" name="total" value={total} />
        <Button type="submit" disabled={pending || !!reason}>
          {pending ? "Placing order..." : `Pay ${money(total)}`}
        </Button>
        {reason && <p className="text-sm text-muted-foreground">{reason}</p>}
      </section>
    </form>
  );
}
