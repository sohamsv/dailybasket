# DailyBasket: Architecture

How the parts fit together. Details are in [api_spec.md](api_spec.md), [data_model.md](data_model.md) and [17-project-structure.md](17-project-structure.md).

## 1. System

```text
┌─────────────────────────── Browser ───────────────────────────┐
│ React pages (Next.js)                                         │
└──────┬──────────────────────────────────┬─────────────────────┘
       │ pages, server actions            │ coordinates (Use my location)
       ▼                                  ▼
┌──────────── Vercel ────────────┐   ┌──────────────┐
│ Next.js App Router             │   │ BigDataCloud │
│  proxy: session and redirects  │   └──────────────┘
│  server components: reads      │
│  server actions: changes       ├──────────────► ┌──────────────┐
└──────┬─────────────────────────┘  dish, product │ Gemini Flash │
       │ user's session              list         └──────────────┘
       ▼
┌─────────────────────────── Supabase ──────────────────────────┐
│ Auth          Postgres                      Storage           │
│ email and     tables, row-level security,   product images    │
│ password      database functions                              │
└───────────────────────────────────────────────────────────────┘
```

## 2. Responsibilities

| Layer | Does | Must not |
| --- | --- | --- |
| Browser | Shows pages, collects input | Decide prices, permissions or slot availability |
| Next.js server | Validates input, checks the user, calls the database and Gemini | Send secret keys to the browser |
| Database | Holds the data and enforces access, stock, capacity and totals | Trust a user id sent by the page |
| Gemini | Suggests ingredients | Add anything to a cart |

## 3. Trust boundaries

- Everything from the browser is untrusted and is checked again on the server.
- The browser holds only the public Supabase key; row-level security limits what it can reach.
- The Gemini key stays on the server. The service key is used only by the seed script.
- Gemini's answer is validated like user input.
- Coordinates go from the browser to BigDataCloud and are not stored.

## 4. Key flows

### Placing an order

```text
Pay → placeOrder action → place_order()
        validate input       lock profile and cart, then slot
                             check slot and capacity
                             lock products; check stock, total, coupon
                             save order, reduce stock, empty cart
      ← order id, or one error code (nothing saved)
→ /orders/[id]
```

### Recipe to cart

```text
Dish → findIngredients → use_ai_request() → Gemini → validate → pack counts
     ← in store / out of stock / not sold
Review → addItems → cart
```

## 5. Data freshness

Store pages read current data; a product save refreshes the affected pages, so changes show at once (F8). Slot places are read each time checkout loads.

## 6. Environments and deployment

| Item | Where |
| --- | --- |
| Local development | `.env.local`, Supabase project |
| Live site | Vercel, with variables set in its settings |
| Database changes | Migration files in `supabase/migrations/` |
| Tests | Playwright, in `tests/` |

Version 1 uses one Supabase project for development and the live site, so tests must use their own accounts.

**Hosting region:** the Vercel functions run in Mumbai (bom1), the same region as the Supabase database, set in the Vercel project settings (see decision D61).
