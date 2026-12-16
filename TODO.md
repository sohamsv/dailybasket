# DailyBasket: build to-do list

Source: [PRD (export).md](PRD%20%28export%29.md).

**Priority rule:** start P1 only when P0 works on the live URL, and P2 only when P1 does.

## Open questions (settle during design)

- [x] **Brand:** PRD §10 points to a "Brand section of the first tab", which is not in the export. Get the colours, fonts and on-screen lines.
- [x] Confirm the **(proposed)** defaults: slot times and closing rule, minimum counted before discount, FIRST10, no delivery fee, cancel rule, email confirmation off.
- [x] FIRST10: choose the expiry date. The PRD says "above Rs 499", so exactly Rs 499 does not qualify.
- [x] F13 is P1 but scheduled with P0 in Phase 2. Suggested: keep it there, because admin checks are needed as soon as F8 exists.
- [x] AI request limit: choose the number per user. It needs a table the data model does not list (`ai_requests`).

## Phase 0: Design

### User experience
- [x] Map the five journeys (shop, order, reorder, cook, admin), including failure paths
- [x] List every page from PRD §4 with its access level and redirect behaviour
- [x] Set design tokens: colours, fonts, spacing, readable contrast (Tailwind and shadcn/ui theme)
- [x] Wireframe for phone and laptop: header and navigation, home, products, product detail
- [x] Wireframe: sign up, log in, cart, checkout (address, slot picker, coupon, fake pay), confirmation
- [x] Wireframe: order history, order detail, recipe to cart
- [x] Wireframe: admin dashboard, product form, slots, orders grouped by date and time
- [x] Define loading, empty and error states, plus the message for each failed order rule
- [x] Plan keyboard access and form labels

### Data and backend
- [x] Schema for all nine tables in PRD §7: types, keys, constraints (stock ≥ 0, one cart row per user and product, unique slot date and start)
- [x] Row-level security policy for each table and each role; block users from changing their own role
- [x] Design the `place_order` function (PRD §8): lock order, checks, error codes, user taken from the session
  - [x] Lock the user's profile row too, so a double click or two tabs cannot reuse a first-order coupon
  - [x] Lock products in a fixed order to avoid deadlocks
- [x] Slot rules: how today's and tomorrow's slots get created, India time, closing at start, cancelled orders not counted
- [x] List server actions and routes, each with its permission check
- [x] Image storage: bucket, upload rules, source of images you have the right to use
- [x] Recipe to cart contract: input, structured output, id validation, pack-count conversion, failure message
- [x] Folder structure and environment variables (which are server-only)
- [x] Write the plan files, with a short note explaining each table and important click

## Phase 1: Foundation

- [x] Create accounts and keys: GitHub, Supabase, Vercel, Gemini (BigDataCloud if a key is needed)
- [x] Initialise git; add `.gitignore` covering all env files before the first commit
- [x] Create the Next.js (TypeScript) app with Tailwind and shadcn/ui
- [x] Create the Supabase project and write migrations for tables and security policies
- [x] Turn email confirmation off (if confirmed)
- [x] Deploy the empty app to Vercel and set environment variables
- [x] Seed 6+ categories, 40+ products with images, one out of stock, one admin and one shopper

## Phase 2: Accounts, catalogue, admin

- [x] F1: sign up, log in, log out; session survives refresh
- [x] F2: product list from the database (image, name, unit, price)
- [x] F3: search by name, filter by category, helpful no-result message
- [x] F4: product page with stock status and add-to-cart button
- [x] F8: admin adds and edits products; changes show on the store at once
- [x] F13: private pages and server-side admin checks
- [x] Check on the live URL

## Phase 3: Cart, checkout, slots

- [x] F5: cart saved per user; quantity capped at stock
- [x] F9: slots for today and tomorrow, saved with the order
- [x] F10: capacity of 10 per slot, editable by admin, shows Full
- [x] `place_order` database function
- [x] F6: checkout with address and fake payment (no card details)
- [x] F11: Rs 199 minimum, enforced on the server
- [x] F7: order history and detail (items, total, slot, status)
- [x] F12: admin orders grouped by date and time
- [x] F13: confirm another user's order id is refused
- [x] Test: limit 1 shows Full after one order
- [x] Test: two simultaneous orders for the last place, only one succeeds
- [x] Test: direct request below Rs 199 is refused
- [x] **P0 gate:** full journey works on the live URL with a new account

## Phase 4: Brief ideas, P1

- [x] F14: Buy again; skip and name out-of-stock items
- [x] F15: 2 in-stock substitutes, same category, closest price
- [x] F16: coupons; explain wrong or expired codes, save the discount
- [x] F17: recipe to cart with Gemini, review step, per-user limit, friendly failure
- [x] F18: use my location; fields stay editable, manual entry works if denied
- [x] **P1 gate:** all of the above work on the live URL

## Phase 5: Extras, testing, submission

### P2, in order
- [x] F19: minimum-order progress bar and places left per slot
- [x] F20: admin changes order status; shopper sees it; admin dashboard
- [x] F21: cancel order; slot place and stock return
- [x] F22: paste a shopping list
- [x] F23: saved addresses

### Testing and submission
- [x] Playwright tests for sign up to order, slot limit, minimum and access control
- [x] Check phone and laptop layouts, keyboard access, contrast
- [x] Check no keys are in GitHub or logs
- [x] Write the README (setup, test accounts, tables, important clicks)
- [ ] Submit

## Phase 6: More features (own ideas)

- [x] Sort and filters on the product list
- [x] Wishlist (hearts) and a Saved page
- [x] Reviews and ratings, after a delivered order
- [x] Order timeline with times, and a printable invoice
- [x] "Your usual items" on the home page
- [x] Admin sales chart and top products
- [x] Admin low-stock list with restock
- [x] Dark mode
- [x] Browser tests on phone and laptop, including contrast in both modes
- [x] README, design documents and logs updated

## Demo preparation

- [ ] Open the live site the day before the demo so the free database is not paused
- [ ] Test one recipe dish to use in the demo
- [ ] Check there are open slots and stock for the demo
- [ ] Rehearse explaining every table and important click

**If time runs short:** drop P2 first.
