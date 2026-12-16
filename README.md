# DailyBasket

An online grocery store where shoppers choose a 2-hour delivery slot, and each slot accepts a limited number of orders.

**Live site:** https://dailybasket-tau.vercel.app

Payment is simulated and no card details are collected.

## Tech stack

- **App:** Next.js (TypeScript), Tailwind and shadcn/ui
- **Database:** Supabase (Postgres), which also handles sign-in and product images
- **Hosting:** Vercel
- **AI:** Gemini Flash, for recipe to cart
- **Location:** BigDataCloud
- **Tests:** Playwright and Node's test runner

## Test accounts

| Role | Email |
| --- | --- |
| Admin | admin@example.com |
| Shopper | shopper@example.com |

Passwords are not kept in this repository and are shared separately. You can also create your own shopper account on the sign-up page.

## What it does

| Shopper | Admin |
| --- | --- |
| Browse, search, sort and filter products; save favourites; read and write reviews | Dashboard with today's orders, sales, a 7-day chart and top products |
| Cart with a progress bar to the Rs 199 minimum | Add and edit products with images |
| Checkout with a delivery slot, saved addresses, location and coupon FIRST10 | Set the order limit of each slot |
| Order history with a timeline and invoice, buy again and cancel | View orders by slot and move their status on |
| Add a dish's ingredients, or a pasted shopping list, to the cart; dark mode | Restock low items from the dashboard |

## What I added beyond the minimum

The minimum is the eight core features with units, 2-hour slots, 10 orders per slot and the Rs 199 minimum. On top of that:

**The suggested ideas, all six**

- Roles and private pages, checked on the server and by database rules
- "Use my location" to fill the city and pincode
- AI recipe to cart, including "for 8" style serving sizes, with items not sold listed separately
- Buy again, naming anything out of stock
- Two substitutes for an out-of-stock product
- Coupon codes (FIRST10), with a clear reason when a code is refused

**Further features**

- Paste a shopping list and get matching products, without AI
- Cancel an order, which returns the stock and frees the slot place
- Order status that the admin moves on and the shopper sees
- Admin dashboard: orders and sales today, orders to pack, out of stock, slot bookings
- Saved addresses at checkout
- A progress bar to the minimum order, and places left on every slot
- Real product photos, [credited](docs/image-credits.md)
- Sort and filter products by price, and show in-stock items only
- Saved items (hearts) with their own page
- Reviews and star ratings, only from shoppers whose order has been delivered
- An order timeline with the time of each step, and a printable invoice
- "Your usual items" on the home page for returning shoppers
- Admin sales chart for the last 7 days, top products, and a low-stock list with one-click restock
- Dark mode, remembered in the browser, with contrast checked in both modes

**Behind the screen**

- One database function places an order, locking the slot and products so two shoppers cannot take the last place
- Prices and discounts are worked out in the database, never taken from the page
- Browser tests on phone and laptop sizes, with contrast, label, width and keyboard checks

## Test list

Run against the live site by the browser tests in [tests/e2e/](tests/e2e/).

| # | What was checked | Result |
| --- | --- | --- |
| 1 | A cart below Rs 199 cannot check out, on the page or by direct request | Pass |
| 2 | With a slot limit of 1, the slot shows Full after one order; two orders at once for the last place give only one success | Pass |
| 3 | A new account fills a basket, picks a slot and orders; the slot is saved with the order | Pass |
| 4 | A product added by the admin appears on the store | Pass |
| 5 | Checkout with an empty cart is blocked | Pass |
| 6 | A logged-out visitor who opens a private page is sent to log in | Pass |
| 7 | A shopper who types an admin address gets "Page not found" | Pass |
| 8 | A user cannot see or reorder another user's order by changing the id | Pass |
| 9 | A wrong, expired, too-small or second-order coupon is refused with a reason | Pass |
| 10 | Buy again skips an out-of-stock item and names it | Pass |

"Use my location" is tested with a stand-in for the location service, not a real device.

## Tables

| Table | Why it exists |
| --- | --- |
| profiles | Name and role for each login account |
| categories | Groups products for browsing and substitutes |
| products | What is sold, its price and how many are left |
| cart_items | Each shopper's basket, saved between visits |
| addresses | Past addresses to pick again |
| delivery_slots | Each day's time windows and their limits |
| orders | Who ordered, when it arrives, the totals and status |
| order_items | What was bought, at the price paid |
| coupons | Discount codes and their rules |
| ai_requests | Counts recipe requests to enforce the daily limit |
| wishlist_items | Products a shopper has saved with the heart |
| reviews | Star ratings and notes, written only through a function that checks a delivered order |
| order_events | The time each order reached each status, written by a trigger |

Columns and constraints are in [data_model.md](docs/design/data_model.md).

## Important clicks

| Click | What happens |
| --- | --- |
| Create account | Supabase creates the login; a trigger creates the profile; the session starts |
| Add to cart | The row is saved for this user; the database refuses more than the stock |
| Apply coupon | The database checks the code against the cart and returns the discount |
| Pay | `place_order` locks the cart, slot and products, checks every rule, saves the order, reduces stock and empties the cart in one transaction; the address is then saved |
| Buy again | Past items are added at today's prices; unavailable ones are named and substitutes offered |
| Cancel order | Allowed while Placed and before the slot starts; stock returns and the place is freed |
| Find ingredients | The daily limit is checked, Gemini is asked, the answer is validated, and the shopper reviews it |
| Find items | Each line of the list is matched to a product name, without AI |
| Use my location | The browser asks permission and fills city and pincode from BigDataCloud |
| Save product (admin) | The role is checked, the image uploaded and the row saved |
| Save limit (admin) | The slot's capacity changes; existing orders stay |
| Mark packed (admin) | The status moves one step, only if nobody else has moved it; the time is recorded for the shopper's timeline |
| Heart a product | The product is saved to your list; only you can read it |
| Post review | Allowed only if an order with the product was delivered; sending again replaces your review |
| Restock (admin) | The role is checked and the product's stock is set |

## Security

- Row-level security is on every table. Users cannot change their own role.
- Orders are created and changed only through database functions, so the rules hold even for direct requests.
- Every admin page and action checks the role on the server.
- The Gemini key and Supabase service key are used only on the server and are not in this repository.

## Run locally

Needs Node 20.9 or later and Docker.

```bash
npm install
cp .env.example .env.local   # then fill in the values
npx supabase start           # local database
npm run seed                 # sample data and test accounts
npm run dev
```

## Checks

```bash
npm run lint
npm run build
npm test                     # unit tests
npm run test:db              # database rules, needs the local database
npm run test:e2e             # browser tests; set BASE_URL to test a deployed site
```

The browser tests read `.env.local`, create their own accounts, products and orders in that database, and remove them afterwards.

## Documents

- Rules given to Claude Code: [CLAUDE.md](CLAUDE.md)
- Build plan: [PLAN.md](PLAN.md)
- Claude Code session logs: [logs/](logs/)
- Requirements: [PRD (export).md](PRD%20%28export%29.md)
- Design: [docs/design/18-overview.md](docs/design/18-overview.md)
- Decisions: [decisions.md](decisions.md)
- Progress: [TODO.md](TODO.md)
- Work log: [AUDIT_LOG.md](AUDIT_LOG.md)
