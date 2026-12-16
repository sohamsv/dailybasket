# DailyBasket: Components

UI components drawn from the wireframes (documents [04](04-wireframes-store.md) to [07](07-wireframes-admin.md)) and [09-accessibility.md](09-accessibility.md). **S** is a server component, **C** a client component. Folders are under `src/components/`.

## 1. Base (shadcn/ui, in `ui/`)

`button`, `input`, `label`, `textarea`, `select`, `checkbox`, `radio-group`, `tabs`, `card`, `badge`, `dialog`, `sheet`, `dropdown-menu`, `table`, `skeleton`, `alert`, `progress`, `sonner` (toasts).

## 2. Shared and store (`store/`)

| Component | Type | Main props | Used on | Built on |
| --- | --- | --- | --- | --- |
| `Header` | S | user, cartCount | All pages | |
| `MobileMenu` | C | user | All pages (phone) | sheet |
| `SearchBox` | C | initialQuery | Header | input |
| Footer (in `app/layout.tsx`) | S | | All pages | |
| `CategoryFilter` | C | categories, selected | Products | radio-group |
| `ProductCard` | S | product, cartQuantity | Home, products, substitutes | card |
| `ProductGrid` | S | products | Home, products | |
| `QuantityStepper` | C | productId, quantity, stock | Card, cart | button |
| `AddToCartButton` | C | productId, disabled | Card, product detail | button |
| `StockBadge` | S | stock | Card, product detail | badge |
| `Substitutes` | S | productId | Product detail, cart | |
| `MinimumOrderBar` | C | subtotal | Home, products, detail, cart | progress |
| `EmptyState` | S | message, actionLabel, href | Many | |
| `ErrorBanner` | S | message, action | Many | alert |

## 3. Account and checkout (`checkout/`)

| Component | Type | Main props | Used on | Built on |
| --- | --- | --- | --- | --- |
| `AuthForm` | C | mode (`login`, `signup`), next | Log in, sign up | input, label |
| `CartItemRow` | C | item | Cart | |
| `AddressForm` | C | savedAddresses, value | Checkout | radio-group, input |
| `LocationButton` | C | onResult | Checkout | button |
| `SlotPicker` | C | slots, selected | Checkout | tabs, radio-group |
| `CouponField` | C | applied, error | Checkout | input, button |
| `OrderSummary` | S | items, discount, total | Checkout, order detail | |
| `PayButton` | C | total, disabledReason, pending | Checkout | button |
| `OrderList` | S | orders | Orders | table, card |
| `StatusSteps` | S | status | Order detail | |
| `CancelOrderDialog` | C | orderId | Order detail | dialog |
| `BuyAgainButton` | C | orderId | Orders, order detail | button |
| `ReorderNotice` | C | added, skipped | Cart | alert |
| `RecipeForm` | C | mode (`dish`, `list`) | Recipe | tabs, input, textarea |
| `IngredientResults` | C | inStore, outOfStock, notSold | Recipe | checkbox |

## 4. Admin (`admin/`)

| Component | Type | Main props | Used on | Built on |
| --- | --- | --- | --- | --- |
| `AdminNav` | S | current | All admin pages | tabs |
| `StatCard` | S | label, value | Dashboard | card |
| `SlotFillList` | S | slots | Dashboard | progress |
| `ProductTable` | S | products | Admin products | table |
| `ProductForm` | C | product, categories | Add and edit product | input, select, checkbox |
| `SlotLimitTable` | C | slots | Admin slots | table, input |
| `OrderGroups` | S | orders grouped by slot | Admin orders | card |
| `StatusButton` | C | orderId, status | Admin orders | button |

## 5. Rules

- Server components by default; client components only where there is interaction.
- Components receive data as props and call server actions; they never decide permissions.
- Every component that loads or saves has the states in [08-ui-states.md](08-ui-states.md).

## 6. Phase 6 components

- `store/`: `wishlist-button` (heart, with a login link for visitors), `rating-stars`, `sort-bar` (a plain form that fills the address), `review-form`, `theme-toggle` (and the head script that avoids a flash).
- `checkout/`: `print-button` for the invoice.
- `admin/`: `sales-chart` (CSS bars with a hidden table for screen readers), `restock-form`.
- Pure helpers: `lib/filters.ts` reads and writes the sort and filter address, tested in `tests/filters.test.ts`.
