# DailyBasket: Product Requirements Document

DailyBasket is an online grocery store in which shoppers choose a 2-hour delivery slot, and each slot accepts a limited number of orders.

Items marked (proposed) are default decisions pending confirmation.

## 1. Goals and scope

**Problem:** Shoppers need to know when their groceries will arrive, and the business must not accept more orders than it can deliver.

**Success criteria:**

- A new shopper can sign up, fill a basket, choose a slot and place an order on the live site.
- No slot ever holds more orders than its limit.
- A product added by an administrator appears on the store immediately.
- The data model and all critical user actions are documented.

**Out of scope:** real payments, a delivery-partner app, live tracking maps, SMS or email notifications, and multiple cities or warehouses.

**Priorities:** P0 is the core release, P1 covers enhanced features and P2 covers additional features. Work on a priority level begins only when the previous level works on the live site.

## 2. Users and permissions

| Action | Visitor | Shopper | Admin |
| --- | --- | --- | --- |
| Browse, search and view products | Yes | Yes | Yes |
| Cart, checkout and own orders | No (redirected to login) | Yes | Yes |
| Manage products and slots | No | No | Yes |
| View all orders and change status | No | No | Yes |

## 3. Main journeys

1. **Shop:** browse or search, open a product, add it to the cart and change the quantity.
2. **Order:** open checkout, enter an address, choose a slot, apply a coupon, complete a simulated payment and view the confirmation.
3. **Reorder:** open order history, select Buy again and review the cart.
4. **Cook:** enter a dish, review the matched ingredients and add them in one click.
5. **Administer:** add or edit a product, set a slot limit, view orders by slot and update order status.

## 4. Pages

| Page | Path | Access |
| --- | --- | --- |
| Home with categories | / | Everyone |
| Products with search and filter | /products | Everyone |
| Product detail | /products/\[id\] | Everyone |
| Sign up and log in | /signup, /login | Visitor |
| Cart | /cart | Logged-in users |
| Checkout | /checkout | Logged-in users |
| Orders and order detail | /orders, /orders/\[id\] | Order owner |
| Recipe to cart | /recipe | Logged-in users |
| Admin dashboard, products, slots and orders | /admin and sub-pages | Admin |

## 5. Functional requirements

### P0: Core

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| F1 | Sign up, log in and log out with email and password | The session survives a page refresh |
| F2 | Product list from the database | Each card shows image, name, unit and price |
| F3 | Search by name and filter by category | A search with no results shows a helpful message |
| F4 | Product page | Shows stock status and an add-to-cart control |
| F5 | Cart saved per user | The cart is still there after logging in again |
| F6 | Checkout with simulated payment | No real card details are collected |
| F7 | Order history | Lists items, total, slot and status |
| F8 | Admin adds and edits products | A new product appears on the store |
| F9 | Delivery slots for today and tomorrow | The chosen slot is saved with the order |
| F10 | Limit of 10 orders per slot, editable by admin | With a limit of 1, the slot shows Full after one order |
| F11 | Minimum order of Rs 199 | Smaller carts cannot be ordered, even by direct request |
| F12 | Admin view of orders by slot | Orders are grouped by date and time |

### P1: Enhanced features

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| F13 | Roles and private pages | Access to admin URLs and other users' order IDs is refused |
| F14 | Buy again | Out-of-stock items are skipped and named |
| F15 | Substitutes | Offers 2 in-stock items from the same category, closest in price |
| F16 | Coupons | Wrong or expired codes are explained; the discount is saved |
| F17 | AI recipe to cart | Store items are added in one click; other items are listed separately |
| F18 | Use my location | City and pincode are filled in; manual entry works if permission is denied |

### P2: Additional features, in priority order

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| F19 | Minimum-order progress bar and remaining places per slot | Both update as the cart and orders change |
| F20 | Order status and admin dashboard | The shopper sees the status set by the admin |
| F21 | Cancel order | The slot place and stock are restored |
| F22 | Paste a shopping list | Matched items can be added to the cart |
| F23 | Saved addresses | A previous address can be selected at checkout |

## 6. Business rules

- **Slots (proposed):** 8–10 AM, 10 AM–12 PM, 12–2 PM, 2–4 PM, 4–6 PM and 6–8 PM, India Standard Time. A slot closes once it starts.
- **Capacity:** cancelled orders do not count towards the limit.
- **Minimum order (proposed):** the item total must be Rs 199 or more, before discount.
- **Coupon (proposed):** FIRST10 gives 10% off a first order above Rs 499, until an expiry date stored in the database.
- **Delivery fee (proposed):** none.
- **Stock:** cart quantity cannot exceed stock; stock is reduced when the order is placed.
- **Prices:** calculated by the server; each order line keeps the price paid.
- **Order status:** Placed, Packed, Out for delivery, Delivered.
- **Cancellation (proposed):** allowed only while the order is Placed and before the slot starts.

## 7. Data model

| Table | Key fields | Links to |
| --- | --- | --- |
| profiles | name, role (user or admin) | Login account |
| categories | name | |
| products | name, unit, price, stock, image, active | categories |
| cart\_items | quantity; one row per user and product | profiles, products |
| addresses | line, city, pincode | profiles |
| delivery\_slots | date, start, end, capacity | |
| orders | address copy, subtotal, discount, total, status, created time | profiles, delivery\_slots, coupons |
| order\_items | name, unit, price, quantity | orders, products |
| coupons | code, percent, minimum, expiry, active | |

## 8. Placing an order

A single database function performs all of the following in one transaction. It identifies the user from the login session, never from data sent by the page.

1. Lock the chosen slot row, so that two shoppers cannot both take the last place.
2. Check that the slot is open and below capacity.
3. Lock the products and check stock.
4. Recalculate the total and check the minimum order and coupon.
5. Save the order and its items.
6. Reduce stock and empty the cart.

If any check fails, nothing is saved and the shopper is told which rule failed.

## 9. AI and location services

**Recipe to cart:** The server sends the dish and the store's product list to Gemini and requests structured output. It accepts only product IDs that exist, converts amounts into pack counts, and lists missing or out-of-stock items separately. The shopper reviews the items before adding them. Requests are limited per user, and a clear message is shown if the AI service fails.

**Use my location:** The browser asks for permission, then sends the coordinates to BigDataCloud. City and pincode remain editable.

## 10. Quality and security

- Row-level security applies to every table containing user data; users cannot change their own role.
- Every admin action is authorised on the server.
- The Gemini key and Supabase service key remain on the server and are kept out of source control and logs.
- The site works on phones and laptops, with loading, empty and error states.
- Text has readable contrast, form fields are labelled and the site supports keyboard access.
- Colours, fonts and on-screen copy follow the DailyBasket brand guidelines (to be provided).

## 11. Technology and delivery

**Technology:** Next.js with TypeScript, Tailwind with shadcn/ui, Supabase (database, authentication and image storage), Vercel, Gemini Flash, BigDataCloud and Playwright.

**Delivery phases:**

| Phase | Scope |
| --- | --- |
| 1. Design and foundation | Design, database tables and an empty application deployed |
| 2. Accounts, catalogue and admin | F1–F4, F8 and F13 |
| 3. Cart, checkout and slots | F5–F7 and F9–F12 |
| 4. Enhanced features | F14–F18 |
| 5. Additional features and release | F19–F23, testing and README |

F13 is delivered in phase 2 because access control is required as soon as admin features exist.

**Seed data:** at least 40 products across 6 categories, with images licensed for use, at least one out-of-stock product, one admin account and one shopper account.

## 12. Risks

| Risk | Mitigation |
| --- | --- |
| Scope exceeds available capacity | Defer P2 features first |
| Email confirmation delays sign-up | Disable email confirmation in Supabase (proposed) |
| AI usage limit reached | Show a clear message and let shoppers add items manually |
| Location permission denied or pincode incorrect | Manual entry is always available |
| Database paused on the free tier | Check the live site regularly and resume the database when needed |
