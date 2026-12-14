# DailyBasket design 07: Admin wireframes

Dashboard, products, product form, slots and orders, for phone and laptop. Covers F8, F10, F12 and F20. Tokens are as in [design_tokens.md](design_tokens.md). All names and numbers are sample data.

## 1. Admin navigation

```text
Laptop: side menu                    Phone: tabs under the header
┌───────────────┬──────────────┐     ┌──────────────────────────────────┐
│ Dashboard     │              │     │ Admin                            │
│ Products      │ Page content │     │ (Dashboard)(Products)(Slots)(Ord)│
│ Slots         │              │     ├──────────────────────────────────┤
│ Orders        │              │     │ Page content                     │
│ ───────────── │              │     └──────────────────────────────────┘
│ View store →  │              │
└───────────────┴──────────────┘
```

## 2. Dashboard (`/admin`)

```text
Laptop
┌────────────────────────────────────────────────────────────────────────────┐
│ Dashboard                                                                  │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐        │
│ │ Orders today │ │ Sales today  │ │ To pack      │ │ Out of stock │        │
│ │      14      │ │   Rs 6,240   │ │       5      │ │       1      │        │
│ └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘        │
│ Today's slots                                                              │
│ 8–10 AM    ▓▓▓▓▓▓▓▓▓▓  10 / 10  Full                                      │
│ 12–2 PM    ▓▓▓▓▓▓░░░░   6 / 10                                            │
└────────────────────────────────────────────────────────────────────────────┘

Phone: the four cards in a 2 × 2 grid, then the slot list.
```

Orders today and sales today count orders **placed** today, excluding cancelled ones. "To pack" counts orders still in Placed **(design default)**.

## 3. Products (`/admin/products`)

```text
Laptop
┌────────────────────────────────────────────────────────────────────────────┐
│ Products   [ 🔍 Search... ]   [ All categories ▼ ]       [ + Add product ] │
├───────┬──────────────┬──────────┬───────┬────────┬───────┬──────────┬──────┤
│ Image │ Name         │ Category │ Unit  │  Price │ Stock │ Active   │      │
├───────┼──────────────┼──────────┼───────┼────────┼───────┼──────────┼──────┤
│ [img] │ Toor Dal     │ Staples  │ 1 kg  │ Rs 160 │    40 │ Yes      │ Edit │
│ [img] │ Brown Bread  │ Snacks   │ 400 g │  Rs 45 │     0 │ Yes      │ Edit │
└───────┴──────────────┴──────────┴───────┴────────┴───────┴──────────┴──────┘

Phone
┌──────────────────────────────────┐
│ Products           [ + Add ]     │
│ [ 🔍 Search...                 ] │
├──────────────────────────────────┤
│ [img] Toor Dal · 1 kg            │
│       Rs 160 · Stock 40   Edit › │
└──────────────────────────────────┘
```

## 4. Product form (`/admin/products/new`, `/admin/products/[id]`)

The same single column on phone and laptop (laptop: 640px wide).

```text
┌──────────────────────────────────┐
│ ← Products                       │
│ Add product                      │
│ Image                            │
│ [img]  [ Choose file ]           │
│ JPG, PNG or WebP, up to 2 MB     │
│ Name                             │
│ [______________________________] │
│ Category                         │
│ [ Select ▼                     ] │
│ Unit (e.g. 1 kg)                 │
│ [______________________________] │
│ Price (Rs)        Stock          │
│ [__________]      [__________]   │
│ [✓] Active (visible in store)    │
│ [ Cancel ]            [ Save ]   │
└──────────────────────────────────┘
```

- Errors appear under the field they belong to.
- After saving, the list shows "Product saved".
- Products are not deleted; unticking **Active** hides them, so past orders stay intact **(design default)**.

## 5. Slots (`/admin/slots`)

```text
┌──────────────────────────────────────────────┐
│ Slots              [● Today ] [ Tomorrow ]   │
├───────────────┬────────┬──────────┬──────────┤
│ Time          │ Booked │ Limit    │          │
├───────────────┼────────┼──────────┼──────────┤
│ 8–10 AM       │     10 │ [ 10 ]   │ [ Save ] │
│ 10 AM–12 PM   │      3 │ [ 10 ]   │ [ Save ] │
│ 12–2 PM       │      6 │ [  4 ]   │ [ Save ] │
│               │        │ Full: 6 orders kept │
└───────────────┴────────┴──────────┴──────────┘
```

The same table fits on a phone. The limit is a whole number from 0 upwards; 0 closes the slot **(design default)**.

## 6. Orders (`/admin/orders`)

Grouped by date, then by slot time.

```text
Laptop
┌────────────────────────────────────────────────────────────────────────────┐
│ Orders      Date [ Today ▼ ]    Status [ All ▼ ]                           │
├────────────────────────────────────────────────────────────────────────────┤
│ 14 Dec · 8–10 AM                                               2 orders    │
│  #1040  Asha   3 items  Rs 420   (Packed)    [ Mark out for delivery ]  ▼  │
│  #1041  Ravi   6 items  Rs 910   (Placed)    [ Mark packed ]            ▼  │
├────────────────────────────────────────────────────────────────────────────┤
│ 14 Dec · 12–2 PM                                               1 order     │
│  #1042  Meera  2 items  Rs 486   (Placed)    [ Mark packed ]            ▼  │
└────────────────────────────────────────────────────────────────────────────┘

Phone
┌──────────────────────────────────┐
│ 14 Dec · 8–10 AM       2 orders  │
│ #1041  Ravi            (Placed)  │
│ 6 items · Rs 910              ▼  │
│ [ Mark packed ]                  │
└──────────────────────────────────┘

Opened with ▼
│  Toor Dal · 1 kg × 1                                                       │
│  Milk · 1 L × 2                                                            │
│  Address: 12 MG Road, Pune 411001                                          │
```

- Each order shows one button, for the next status only. Delivered and cancelled orders have none.
- The date filter offers Today, Tomorrow and All dates.
- With no orders, the page says "No orders for this date."
- Status changes are built at F20; grouping and viewing come first, at F12.
