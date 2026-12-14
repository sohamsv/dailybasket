# DailyBasket design 06: Orders and recipe to cart

Order history, order detail and recipe to cart, for phone and laptop. Covers F7, F14, F15, F17, F20, F21 and F22. Header and tokens are as in documents [04](04-wireframes-store.md) and [design_tokens.md](design_tokens.md). All names and amounts are sample data.

## 1. Order history (`/orders`)

Newest first.

### Phone

```text
┌──────────────────────────────────┐
│ Your orders                      │
├──────────────────────────────────┤
│ #1042                  (Placed)  │
│ Slot: 14 Dec, 12–2 PM            │
│ Toor Dal, Basmati Rice           │
│ 2 items · Rs 486                 │
│ [ View ]          [ Buy again ]  │
├──────────────────────────────────┤
│ #1017               (Delivered)  │
│ Slot: 10 Dec, 6–8 PM             │
│ Milk, Paneer +3 more             │
│ 5 items · Rs 612                 │
│ [ View ]          [ Buy again ]  │
└──────────────────────────────────┘

Empty
┌──────────────────────────────────┐
│ You haven't placed an order yet. │
│       [ Browse products ]        │
└──────────────────────────────────┘
```

### Laptop

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Your orders                                                                │
├────────┬─────────────────┬───────┬────────┬─────────────┬──────────────────┤
│ Order  │ Slot            │ Items │  Total │ Status      │                  │
├────────┼─────────────────┼───────┼────────┼─────────────┼──────────────────┤
│ #1042  │ 14 Dec, 12–2 PM │   2   │ Rs 486 │ (Placed)    │ View · Buy again │
│ #1017  │ 10 Dec, 6–8 PM  │   5   │ Rs 612 │ (Delivered) │ View · Buy again │
└────────┴─────────────────┴───────┴────────┴─────────────┴──────────────────┘
```

## 2. Order detail (`/orders/[id]`)

The same content on phone and laptop (laptop: centred, 640px wide).

```text
┌──────────────────────────────────┐
│ ← Your orders                    │
│ Order #1042                      │
│ Placed 14 Dec, 9:05 AM           │
├──────────────────────────────────┤
│ ● Placed                         │
│ ○ Packed                         │
│ ○ Out for delivery               │
│ ○ Delivered                      │
├──────────────────────────────────┤
│ Slot     14 Dec, 12–2 PM         │
│ Address  12 MG Road, Pune 411001 │
├──────────────────────────────────┤
│ Toor Dal · 1 kg × 1       Rs 160 │
│ Basmati Rice · 5 kg × 1   Rs 380 │
│ Item total                Rs 540 │
│ FIRST10                   −Rs 54 │
│ Paid                      Rs 486 │
├──────────────────────────────────┤
│ [ Buy again ]   [ Cancel order ] │
└──────────────────────────────────┘

Cancel dialog
┌──────────────────────────────┐
│ Cancel order #1042?          │
│ This cannot be undone.       │
│ [ Keep order ] [ Cancel it ] │
└──────────────────────────────┘
```

- **Cancel order** shows only while the order is Placed and the slot has not started.
- A cancelled order shows a `(Cancelled)` label in place of the status steps.
- Item names and prices are those saved with the order.

## 3. Buy again result

Buy again opens the cart with a summary at the top.

```text
┌──────────────────────────────────┐
│ ✓ 3 items added to your basket.  │
│ Not added:                       │
│ • Brown Bread: out of stock      │
│   Try: [card] [card]             │
│ • Curd: only 1 of 2 added        │
│                          [ ✕ ]   │
├──────────────────────────────────┤
│ Cart, as in document 05          │
└──────────────────────────────────┘
```

## 4. Recipe to cart (`/recipe`)

### Phone

```text
┌──────────────────────────────────┐
│ What are you cooking?            │
│ [ e.g. paneer butter masala    ] │
│ [       Find ingredients       ] │
├──────────────────────────────────┤
│ In our store                     │
│ ☑ Paneer · 200 g                 │
│   Need 400 g  [ − 2 + ]   Rs 180 │
│ ☑ Butter · 100 g                 │
│   Need 50 g   [ − 1 + ]    Rs 60 │
│ ☑ Tomato · 500 g                 │
│   Need 500 g  [ − 1 + ]    Rs 35 │
├──────────────────────────────────┤
│ Out of stock                     │
│ • Fresh Cream                    │
├──────────────────────────────────┤
│ Not sold here                    │
│ • Kasuri methi                   │
├──────────────────────────────────┤
│ [ Add 3 items · Rs 275 ]         │
└──────────────────────────────────┘
```

### Laptop

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ What are you cooking?  [ paneer butter masala        ] [ Find ingredients ]│
├────────────────────────────────────────────────┬───────────────────────────┤
│ In our store                                   │ Out of stock              │
│ ☑ Paneer · 200 g   Need 400 g  [− 2 +]  Rs 180 │ • Fresh Cream             │
│ ☑ Butter · 100 g   Need 50 g   [− 1 +]   Rs 60 │                           │
│ ☑ Tomato · 500 g   Need 500 g  [− 1 +]   Rs 35 │ Not sold here             │
│                                                │ • Kasuri methi            │
│ [ Add 3 items · Rs 275 ]                       │                           │
└────────────────────────────────────────────────┴───────────────────────────┘
```

### Recipe states

| State | Shown |
| --- | --- |
| Loading | "Finding ingredients..." with placeholder rows; the button is disabled |
| Added | "Added to your basket." with a View cart link |
| Not a dish | "Please enter the name of a dish." |
| Nothing matches | The ingredients under "Not sold here", with no add button |
| AI failure | "We couldn't fetch the ingredients. Please try again." with Retry |
| Limit reached | "You've reached the recipe limit. Please try again later." |

The ingredient amounts come from the AI and are estimates, so shoppers can change pack counts before adding.

## 5. Paste a shopping list (F22)

A second tab on `/recipe` **(design default)**.

```text
┌──────────────────────────────────┐
│ ( Dish )  (● Shopping list )     │
│ [ 2 kg rice                    ] │
│ [ milk                         ] │
│ [ eggs                         ] │
│ [         Find items           ] │
└──────────────────────────────────┘
```

Results use the same layout as for a dish.
