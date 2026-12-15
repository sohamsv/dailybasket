# DailyBasket

An online grocery store where shoppers choose a 2-hour delivery slot, and each slot accepts a limited number of orders.

**Live site:** https://dailybasket-tau.vercel.app

Built with Next.js (TypeScript), Tailwind and shadcn/ui, Supabase (database, sign-in and images), Vercel, Gemini Flash, BigDataCloud and Playwright. Payment is simulated and no card details are collected.

## Test accounts

| Role | Email |
| --- | --- |
| Admin | admin@example.com |
| Shopper | shopper@example.com |

Passwords are not kept in this repository and are shared separately. You can also create your own shopper account on the sign-up page.

## What it does

| Shopper | Admin |
| --- | --- |
| Browse, search and filter products | Dashboard with today's orders, sales and slots |
| Cart with a progress bar to the Rs 199 minimum | Add and edit products with images |
| Checkout with a delivery slot, saved addresses, location and coupon FIRST10 | Set the order limit of each slot |
| Order history, buy again and cancel | View orders by slot and move their status on |
| Add a dish's ingredients, or a pasted shopping list, to the cart | |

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
| Mark packed (admin) | The status moves one step, only if nobody else has moved it |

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

- Requirements: [PRD (export).md](PRD%20%28export%29.md)
- Design: [docs/design/18-overview.md](docs/design/18-overview.md)
- Decisions: [decisions.md](decisions.md)
- Plan: [TODO.md](TODO.md)
- Work log: [AUDIT_LOG.md](AUDIT_LOG.md)
