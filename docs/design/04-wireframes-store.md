# DailyBasket design 04: Store wireframes

Header and navigation, home, products and product detail, for phone and laptop. Covers F2–F4, F15 and F19. Colours, fonts and spacing follow [design_tokens.md](design_tokens.md). Product names and prices are sample data.

`[ Button ]` is a button, `( chip )` a filter chip, `[img]` a product image and `▼` a menu.

## Look: quick delivery

Chosen from five mockups. The wireframes below give the order of content; this is how it is styled.

- White header with a two-tone logo, a rounded search box and a green cart button.
- Home: a yellow banner with the heading, a dark "Shop now" button and two round photos (laptop only); categories as round photos, 3 across on phone and 6 on laptop.
- Product cards: rounded, with the price above a full-width outlined "Add" button. A stock label shows only when stock is low or gone; the product page always shows it.
- White footer with the logo, tagline and photo credits.

## 1. Header and navigation

### Phone

```text
┌──────────────────────────────────┐
│ ☰   DailyBasket          Cart (3)│
│ [ 🔍 Search groceries...       ] │
└──────────────────────────────────┘

Menu, opened from ☰
┌─────────────────────┐
│ ✕                   │
│ Home                │
│ Products            │
│ Recipe to cart      │  logged in
│ My orders           │  logged in
│ Admin               │  admin only
│ ─────────────────── │
│ Log out             │  visitor: Log in / Sign up
└─────────────────────┘
```

### Laptop

```text
Visitor
┌────────────────────────────────────────────────────────────────────────────┐
│ DailyBasket   Products   [ 🔍 Search groceries...    ]   Log in [ Sign up ]│
└────────────────────────────────────────────────────────────────────────────┘

Logged in ("Admin" shows for admins only)
┌────────────────────────────────────────────────────────────────────────────┐
│ DailyBasket  Products Recipe  [ 🔍 Search... ]  Orders Admin Cart(3) Name ▼│
└────────────────────────────────────────────────────────────────────────────┘
```

## 2. Product card

Used on home, products and substitutes.

```text
In stock              Low stock             Out of stock
┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│    [img]     │      │    [img]     │      │ [img, faded] │
│ Toor Dal     │      │ Paneer       │      │ Brown Bread  │
│ 1 kg         │      │ 200 g        │      │ 400 g        │
│ Rs 160       │      │ Rs 90        │      │ Rs 45        │
│              │      │ Only 3 left  │      │ Out of stock │
│ [   Add    ] │      │ [   Add    ] │      │ [ View ]     │
└──────────────┘      └──────────────┘      └──────────────┘

Already in cart: the Add button becomes  [ −   2   + ]
```

"Low stock" means 5 or fewer **(design default)**. The image and name open the product page.

## 3. Home (`/`)

### Phone

```text
┌──────────────────────────────────┐
│ Header                           │
├──────────────────────────────────┤
│ Fill your basket.                │
│ Pick your slot.                  │
│ Fresh groceries, at the time you │
│ choose.          [ Shop now ]    │
├──────────────────────────────────┤
│ Shop by category                 │
│ ┌──────────────┐┌──────────────┐ │
│ │ Fruits & veg ││ Dairy        │ │
│ ├──────────────┤├──────────────┤ │
│ │ Staples      ││ Snacks       │ │
│ ├──────────────┤├──────────────┤ │
│ │ Beverages    ││ Household    │ │
│ └──────────────┘└──────────────┘ │
├──────────────────────────────────┤
│ Popular picks       See all →    │
│ [card]           [card]          │
│ [card]           [card]          │
└──────────────────────────────────┘
```

### Laptop

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Header                                                                     │
├────────────────────────────────────────────────────────────────────────────┤
│  Fill your basket. Pick your slot.                                         │
│  Fresh groceries, at the time you choose.              [ Shop now ]        │
├────────────────────────────────────────────────────────────────────────────┤
│  Shop by category                                                          │
│  [Fruits & veg] [Dairy] [Staples] [Snacks] [Beverages] [Household]         │
├────────────────────────────────────────────────────────────────────────────┤
│  Popular picks                                                  See all →  │
│  [card]          [card]          [card]          [card]                    │
└────────────────────────────────────────────────────────────────────────────┘
```

The six category names are suggested seed data. "Popular picks" is a fixed selection of in-stock products, not a sales ranking **(design default)**.

## 4. Products (`/products`)

### Phone

```text
┌──────────────────────────────────┐
│ Header with search: "dal"        │
├──────────────────────────────────┤
│ (All) (Fruits) (Dairy) (Staples)→│  scrolls sideways
│ 12 products                      │
│ [card]           [card]          │
│ [card]           [card]          │
│          [ Load more ]           │
└──────────────────────────────────┘

No results
┌──────────────────────────────────┐
│   No products match "dragon".    │
│   Check the spelling or try      │
│   another category.              │
│   [ Clear search and filter ]    │
└──────────────────────────────────┘
```

### Laptop

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Header with search: "dal"                                                  │
├──────────────────┬─────────────────────────────────────────────────────────┤
│ Categories       │ 12 products                                             │
│ ● All            │ [card]       [card]       [card]       [card]           │
│ ○ Fruits & veg   │ [card]       [card]       [card]       [card]           │
│ ○ Dairy          │ [card]       [card]       [card]       [card]           │
│ ○ Staples        │                                                         │
│ ○ Snacks         │                     [ Load more ]                       │
│ ○ Beverages      │                                                         │
│ ○ Household      │                                                         │
└──────────────────┴─────────────────────────────────────────────────────────┘
```

Search and category are kept in the address (`/products?q=dal&category=staples`), so refresh and back work.

## 5. Product detail (`/products/[id]`)

### Phone

```text
┌──────────────────────────────────┐
│ Header                           │
├──────────────────────────────────┤
│ ← Staples                        │
│ ┌──────────────────────────────┐ │
│ │            [img]             │ │
│ └──────────────────────────────┘ │
│ Toor Dal                         │
│ 1 kg                             │
│ Rs 160                           │
│ ✓ In stock                       │
│ [        Add to cart           ] │
└──────────────────────────────────┘
```

### Laptop

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Header                                                                     │
├────────────────────────────────────────────────────────────────────────────┤
│ ← Staples                                                                  │
│ ┌──────────────────────────┐    Toor Dal                                   │
│ │                          │    1 kg                                       │
│ │          [img]           │    Rs 160                                     │
│ │                          │    ✓ In stock                                 │
│ │                          │    [ Add to cart ]                            │
│ └──────────────────────────┘                                               │
└────────────────────────────────────────────────────────────────────────────┘
```

### Out of stock, with substitutes (F15)

```text
│ Brown Bread · 400 g · Rs 45      │
│ ✕ Out of stock                   │
│ [ Add to cart ]   (disabled)     │
│                                  │
│ You could try                    │
│ [card]           [card]          │
```

If the category has no other product in stock, "You could try" is hidden.

## 6. Minimum-order bar (F19)

For logged-in shoppers with items in the cart, on home, products and product pages. Fixed to the bottom on phone, below the header on laptop.

```text
Below minimum: ▓▓▓▓▓▓░░░░  Add Rs 71 more to check out.     [ View cart ]
Reached:       ▓▓▓▓▓▓▓▓▓▓  Rs 245 · You can check out.      [ View cart ]
```

## Phase 6 additions

- **Product list:** a sort and filter bar above the grid (Sort by, Min price, Max price, In stock only, Apply, Reset), above the product count.
- **Cards:** a round heart at the top right of the photo (Save for later) and stars with the review count under the unit, only when a product has reviews.
- **Product page:** heart beside Add to cart, stars, then a Reviews section: the latest reviews, and the form for shoppers whose order with the product has been delivered; other signed-in shoppers see one line saying when they can review.
- **Home:** "Your usual items" above the categories for shoppers who have ordered.
- **Header:** a Saved link and a light/dark button.
- **Order page:** the time beside each status step, and an Invoice button.

**Photo rings:** the two banner circles have a white ring, and the round category photos a green ring (the primary colour). They are fixed colours, so the rings show in light and dark mode.
