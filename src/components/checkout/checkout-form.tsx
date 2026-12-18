"use client";

import Link from "next/link";
import { startTransition, useActionState, useState, useTransition } from "react";
import { checkCoupon, placeOrder, type OrderState } from "@/actions/orders";
import { LocationButton } from "@/components/checkout/location-button";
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
  addresses: { id: number; line: string; city: string; pincode: string }[];
};

export function CheckoutForm({ days, slots, lines, total, addresses }: Props) {
  const [state, action, pending] = useActionState<OrderState, FormData>(placeOrder, {});
  const [address, setAddress] = useState({ line: "", city: "", pincode: "" });
  const chosen = addresses.find((a) => a.line === address.line && a.city === address.city && a.pincode === address.pincode);
  const [day, setDay] = useState(() => (days.find((d) => slots.some((s) => s.day === d.date && s.status === "open")) ?? days[0]).date);
  const [picked, setPicked] = useState<number | null>(null);
  // A slot that filled up or closed since it was picked no longer counts.
  const slot = slots.find((s) => s.id === picked && s.status === "open");

  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number; subtotal: number } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [checking, startChecking] = useTransition();
  // A discount worked out for a different basket no longer counts.
  const applied = coupon?.subtotal === total ? coupon : null;
  const toPay = Math.round((total - (applied?.discount ?? 0)) * 100) / 100;

  // A code refused at payment is taken off, and its message shown under the field.
  const [seen, setSeen] = useState(state);
  if (state !== seen) {
    setSeen(state);
    if (state.code?.startsWith("COUPON_")) {
      setCoupon(null);
      setCouponError(state.message ?? "");
    }
  }

  const apply = () => {
    const entered = code.trim().toUpperCase();
    if (!entered) return;
    startChecking(async () => {
      const result = await checkCoupon(entered);
      setCoupon(result.ok ? { code: entered, discount: result.discount, subtotal: total } : null);
      setCouponError(result.ok ? "" : result.message);
    });
  };

  const addressReady = address.line.trim().length >= 3 && address.city.trim().length >= 2 && /^[0-9]{6}$/.test(address.pincode.trim());
  const reason = !addressReady ? "Add an address to pay" : !slot ? "Pick a slot to pay" : "";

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
        {state.message && !state.code?.startsWith("COUPON_") && (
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
          {addresses.length > 0 && (
            <div className="flex flex-col gap-2">
              {[...addresses, null].map((saved) => (
                <label key={saved?.id ?? "new"} className="flex min-h-11 items-center gap-2 rounded-lg border bg-card p-3 has-checked:border-primary">
                  <input
                    type="radio"
                    name="saved"
                    checked={chosen?.id === saved?.id}
                    onChange={() => setAddress(saved ? { line: saved.line, city: saved.city, pincode: saved.pincode } : { line: "", city: "", pincode: "" })}
                    className="size-4 accent-primary"
                  />
                  <span>{saved ? `${saved.line}, ${saved.city} ${saved.pincode}` : "New address"}</span>
                </label>
              ))}
            </div>
          )}
          <LocationButton onResult={(place) => setAddress((a) => ({ ...a, city: place.city ?? a.city, pincode: place.pincode ?? a.pincode }))} />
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
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-lg font-bold">3. Coupon</legend>
          {applied ? (
            <p role="status" className="flex items-center gap-3">
              ✓ {applied.code} applied
              <Button type="button" variant="ghost" onClick={() => setCoupon(null)}>
                Remove
              </Button>
            </p>
          ) : (
            <div className="flex gap-2">
              <Input
                value={code}
                onChange={(event) => setCode(event.target.value)}
                // Enter applies the code; without this it would press Pay.
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    apply();
                  }
                }}
                aria-label="Coupon code"
                aria-describedby={couponError ? "coupon-error" : undefined}
                className="max-w-60"
              />
              <Button type="button" variant="outline" disabled={checking || !code.trim()} onClick={apply}>
                {checking ? "Checking..." : "Apply"}
              </Button>
            </div>
          )}
          {couponError && (
            <p id="coupon-error" role="alert" className="text-sm text-destructive">
              {couponError}
            </p>
          )}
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
          <span>Item total</span>
          <span>{money(total)}</span>
        </p>
        {applied && (
          <p className="flex justify-between text-sm">
            <span>{applied.code}</span>
            <span>−{money(applied.discount)}</span>
          </p>
        )}
        <p className="flex justify-between text-sm">
          <span>Delivery</span>
          <span>Free</span>
        </p>
        <p className="flex justify-between font-bold">
          <span>To pay</span>
          <span>{money(toPay)}</span>
        </p>
        <p className="text-sm text-muted-foreground">Demo payment: no card details needed.</p>
        <input type="hidden" name="total" value={toPay} />
        <input type="hidden" name="coupon" value={applied?.code ?? ""} />
        {/* Pay stays greyed out until both are done, so say why where the eye is. */}
        {reason && (
          <p role="status" className="rounded-lg bg-warning px-3 py-2 text-sm font-semibold text-warning-foreground">
            {reason}
          </p>
        )}
        <Button type="submit" disabled={pending || !!reason}>
          {pending ? "Placing order..." : `Pay ${money(toPay)}`}
        </Button>
      </section>
    </form>
  );
}
