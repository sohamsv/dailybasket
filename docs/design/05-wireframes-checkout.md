# DailyBasket design 05: Sign up to confirmation

Sign up, log in, cart, checkout and confirmation, for phone and laptop. Covers F1, F5–F7, F9–F11, F16, F18, F19 and F23. Header and tokens are as in documents [04](04-wireframes-store.md) and [design_tokens.md](design_tokens.md). All names and amounts are sample data.

`[ Button ]` is a button, `[______]` a field, `●` a selected option.

## 1. Sign up and log in (`/signup`, `/login`)

The same centred card on phone and laptop (400px wide on laptop).

```text
┌──────────────────────────────────┐   ┌──────────────────────────────────┐
│ Create your account              │   │ Log in                           │
│                                  │   │                                  │
│ Name                             │   │ Email                            │
│ [______________________________] │   │ [______________________________] │
│ Email                            │   │ Password                         │
│ [______________________________] │   │ [_______________________] (show) │
│ Password                         │   │                                  │
│ [_______________________] (show) │   │ [           Log in             ] │
│ At least 8 characters            │   │                                  │
│ [       Create account         ] │   │ New here? Sign up                │
│ Have an account? Log in          │   └──────────────────────────────────┘
└──────────────────────────────────┘

Errors
  Under a field:    Enter a valid email address.
  Above the form:   Email or password is incorrect.
  Above the form:   An account with this email already exists. Log in
```

The 8-character minimum is a **design default**. Password reset is not in version 1, because no email is sent.

## 2. Cart (`/cart`)

### Phone

```text
┌──────────────────────────────────┐
│ Your basket (2 items)            │
│ Add Rs 39 more to check out.     │
│ ▓▓▓▓▓▓▓▓░░                       │
├──────────────────────────────────┤
│ [img] Toor Dal · 1 kg      Rs 160│
│       [ − 1 + ]          Remove  │
│ ──────────────────────────────── │
│ [img] Brown Bread · 400 g        │
│       ✕ Out of stock     Remove  │
│       Try: [card] [card]         │
├──────────────────────────────────┤
│ Item total                Rs 160 │
│ [ Checkout ]  (disabled)         │
│ Remove out-of-stock items first. │
└──────────────────────────────────┘

Empty
┌──────────────────────────────────┐
│      Your basket is empty.       │
│       [ Browse products ]        │
└──────────────────────────────────┘
```

### Laptop

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Your basket (2 items)                                                      │
├────────────────────────────────────────────────┬───────────────────────────┤
│ [img] Toor Dal · 1 kg   [ − 1 + ]      Rs 160  │ Item total        Rs 250  │
│                                        Remove  │ ▓▓▓▓▓▓▓▓▓▓               │
│ [img] Paneer · 200 g    [ − 1 + ]       Rs 90  │ You can check out.        │
│                         Only 3 left    Remove  │ [       Checkout        ] │
└────────────────────────────────────────────────┴───────────────────────────┘
```

Unavailable items are not counted in the item total. When quantity reaches stock, `+` is disabled.

## 3. Checkout (`/checkout`)

One page with three numbered sections and a summary.

### Phone

```text
┌──────────────────────────────────┐
│ Checkout                         │
├──────────────────────────────────┤
│ 1. Delivery address              │
│ ○ 12 MG Road, Pune 411001        │  saved address (F23)
│ ● New address                    │
│ [ ⌖ Use my location ]            │
│ Address line                     │
│ [______________________________] │
│ City            Pincode          │
│ [_____________] [______]         │
├──────────────────────────────────┤
│ 2. Delivery slot                 │
│ [● Today ] [ Tomorrow ]          │
│ ○ 8–10 AM        Closed          │
│ ○ 10 AM–12 PM    Full            │
│ ● 12–2 PM        4 places left   │
│ ○ 2–4 PM         10 places left  │
│ ○ 4–6 PM         10 places left  │
│ ○ 6–8 PM         10 places left  │
├──────────────────────────────────┤
│ 3. Coupon                        │
│ [______________]      [ Apply ]  │
├──────────────────────────────────┤
│ Summary                 2 items ▼│
│ Item total                Rs 540 │
│ FIRST10                   −Rs 54 │
│ Delivery                    Free │
│ To pay                    Rs 486 │
│ Demo payment: no card details    │
│ needed.                          │
│ [        Pay Rs 486            ] │
└──────────────────────────────────┘
```

### Laptop

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Checkout                                                                   │
├────────────────────────────────────────────────┬───────────────────────────┤
│ 1. Delivery address                            │ Summary                   │
│    ○ 12 MG Road, Pune 411001   ● New address   │ Toor Dal × 1      Rs 160  │
│    [ ⌖ Use my location ]                       │ Basmati Rice × 1  Rs 380  │
│    Address line [____________________________]  │ ───────────────────────   │
│    City [______________]   Pincode [______]    │ Item total        Rs 540  │
│                                                │ FIRST10           −Rs 54  │
│ 2. Delivery slot      [● Today ] [ Tomorrow ]  │ Delivery            Free  │
│    [8–10 Closed] [10–12 Full] [●12–2 · 4 left] │ To pay            Rs 486  │
│    [2–4 · 10 left] [4–6 · 10 left] [6–8 · 10]  │                           │
│                                                │ Demo payment: no card     │
│ 3. Coupon  [______________] [ Apply ]          │ details needed.           │
│                                                │ [      Pay Rs 486       ] │
└────────────────────────────────────────────────┴───────────────────────────┘
```

### Checkout states

| State | Shown |
| --- | --- |
| Pay not ready | Button disabled, with a highlighted notice above it: "Add an address to pay" or "Pick a slot to pay" |
| Placing the order | Button shows a spinner and "Placing order..." and cannot be pressed again |
| Slot just filled or started | Banner: "That slot is no longer available. Please pick another." Slots reload |
| Stock changed | Banner naming the items, with a link to the cart |
| Price changed | Banner: "Prices have changed. Your new total is Rs X." Pay again to confirm |
| Coupon applied | "✓ FIRST10 applied" with Remove |
| Coupon refused | "This code has expired." (or the matching reason) under the field |
| Location denied | "We couldn't get your location. Please type your address." |
| No open slots | "No slots are open for today or tomorrow." |

Closed and full slots cannot be selected. "Use my location" fills only city and pincode.

## 4. Confirmation (`/orders/[id]`)

Shown after payment. The same page serves later as order detail, without the success banner.

```text
Phone and laptop (laptop: centred, 640px wide)
┌──────────────────────────────────┐
│ ✓ Order placed. We'll deliver in │
│   your chosen slot.              │
├──────────────────────────────────┤
│ Order #1042            (Placed)  │
│ Today, 14 Dec · 12–2 PM          │
│ 12 MG Road, Pune 411001          │
├──────────────────────────────────┤
│ Toor Dal · 1 kg × 1       Rs 160 │
│ Basmati Rice · 5 kg × 1   Rs 380 │
│ Item total                Rs 540 │
│ FIRST10                   −Rs 54 │
│ Paid                      Rs 486 │
├──────────────────────────────────┤
│ [ Continue shopping ] [ Orders ] │
└──────────────────────────────────┘
```

A short order number such as `#1042` needs its own column in the `orders` table **(design default)**.
