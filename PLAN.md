# DailyBasket: build plan

**How this plan was made.** My first prompt to Claude Code asked for a to-do list built from the requirements, starting with design. That list is [TODO.md](TODO.md), and it was committed with the requirements and design documents before any application code. Before each phase was built, Claude wrote a plan for it, I reviewed it, and building began only after I approved it. This file was put together near the end: the steps below summarise the to-do list, and the appendix holds the approved plans copied from the session record.

## Steps, in order

| Step | What | Requirements | Done when |
| --- | --- | --- | --- |
| 0 | Design: journeys, wireframes, data model, security rules, order rules | All | The design documents are written |
| 1 | Foundation: repository, Next.js app, database, first deployment, sample data | | The empty app is live |
| 2 | Accounts, catalogue and admin products | F1–F4, F8, F13 | Works on the live site |
| 3 | Cart, checkout and delivery slots | F5–F7, F9–F12 | A new account completes an order on the live site |
| 4 | Buy again, substitutes, coupons, recipe to cart, location | F14–F18 | All work on the live site |
| 5 | Progress bar, order status, cancel, shopping list, saved addresses, testing, README | F19–F23 | All tests pass on the live site |
| 6 | Submission: product photos, this file, CLAUDE.md, logs, test list | | Everything the brief asks for is in the repository |
| 7 | New look (quick delivery colours and layout), chosen from five mockups | | Contrast checks and all tests pass on the live site |
| 8 | More features: sort and filters, saved items, reviews, order timeline and invoice, usual items, admin sales and low stock, dark mode | Own ideas | Tests pass on the live site, in both colour modes |

## Appendix: the approved plans

Personal email addresses have been removed. Plan 1 covers the design phase; later plans are one for each set of documents or phase.

---

### Approved plan 1, 14 Dec, 16:45 IST

#### Phase 0: Design, one to-do at a time

##### Context
TODO.md Phase 0 has 18 design to-dos. You want them done one by one. **Yes, this phase produces only Markdown documents**: no app code, accounts or database. Any SQL or folder layout appears inside the documents and is built in Phase 1.

##### How each to-do will run
1. Write that to-do's document in `docs/design/`, based on `PRD (export).md`.
2. Add an entry to `AUDIT_LOG.md`.
3. Stop and summarise it, including any decision you need to make.
4. After you approve it, tick its box in `TODO.md` (only the checkbox changes) and start the next.

##### Documents, in TODO.md order

| # | To-do | File in docs/design/ | Decision needed from you |
| --- | --- | --- | --- |
| 1 | Five journeys with failure paths | 01-user-journeys.md | |
| 2 | Pages, access, redirects | 02-pages-and-access.md | |
| 3 | Design tokens | 03-design-tokens.md | Brand guidelines |
| 4 | Wireframes: header, home, products, detail | 04-wireframes-store.md | |
| 5 | Wireframes: auth, cart, checkout, confirmation | 05-wireframes-checkout.md | |
| 6 | Wireframes: orders, recipe | 06-wireframes-orders-recipe.md | |
| 7 | Wireframes: admin | 07-wireframes-admin.md | |
| 8 | Loading, empty, error states and order messages | 08-ui-states.md | |
| 9 | Keyboard access and form labels | 09-accessibility.md | |
| 10 | Database schema | 10-database-schema.md | AI request limit |
| 11 | Row-level security | 11-security-policies.md | |
| 12 | `place_order` function, including both locking sub-items | 12-place-order.md | Coupon expiry and rules |
| 13 | Slot rules | 13-slot-rules.md | Slot times and closing rule |
| 14 | Server actions and permissions | 14-server-actions.md | Cancel rule |
| 15 | Image storage | 15-image-storage.md | Image source |
| 16 | Recipe-to-cart contract | 16-recipe-to-cart.md | |
| 17 | Folders and environment variables | 17-project-structure.md | |
| 18 | Summary of tables and important clicks | 18-overview.md | |

Wireframes will be text diagrams (phone and laptop) inside the Markdown.

**Brand:** the guidelines are not in the project. At to-do 3, share them if you have them; otherwise I will propose a palette and fonts, clearly marked as placeholders.

##### First step after approval
Create `docs/design/01-user-journeys.md`: shop, order, reorder, cook and admin, each with numbered steps, pages used and what happens on failure (logged out, out of stock, slot full, below Rs 199, bad coupon, AI failure, location denied). Source: PRD §3, §4, §6, §8 and §9.

##### Verification
For each document, check it against the PRD sections and requirement IDs it covers, and report any gap. At the end of the phase, confirm that F1–F23 and every page in PRD §4 appear in the designs.

---

### Approved plan 2, 14 Dec, 17:00 IST

#### Add named design documents and decisions.md

##### Context
Phase 0 is done, with 18 numbered documents in `docs/design/`. You want specific named files in the design folder, plus `decisions.md` outside it, skipping any the project doesn't need. All of them are useful. Four cover ground an existing document already covers, so I will **rename that document** instead of writing a second copy that would drift out of step.

##### Files in docs/design/

| File | How | Content |
| --- | --- | --- |
| `architecture.md` | New | System diagram (browser, Next.js on Vercel, Supabase, Gemini, BigDataCloud), trust boundaries, order and recipe request flows, deployment |
| `components.md` | New | UI component list: name, folder, server or client, main props, pages using it, shadcn/ui base. Drawn from wireframes 04–07 and accessibility 09 |
| `design-tokens.css` | New | The theme variables from 03 (colours, radius, fonts) as a real CSS file, ready to import in Phase 1 |
| `design_tokens.md` | Rename `03-design-tokens.md` | Token tables, contrast, fonts, copy; its CSS block becomes a link to `design-tokens.css` |
| `data_model.md` | Rename `10-database-schema.md` | Add an entity diagram and a field-by-field table above the SQL |
| `api_spec.md` | Rename `14-server-actions.md` | Add inputs, success result and error codes for each action and database function, taken from 08, 12, 13 and 16 |
| `sitemap_urls.md` | Rename `02-pages-and-access.md` | Add a URL tree with query parameters (`?q=`, `?category=`, `?next=`) |

The name is `data_model.md`, with an underscore in place of the space, to match your other names.

##### Root folder
`decisions.md`, next to `PRD (export).md`: one row per decision with what was chosen, why, status (**confirmed by you** or **default, awaiting you**) and the document it affects. It is filled from the PRD's proposed items, the defaults in documents 01–18, and your choices in this session. `AUDIT_LOG.md` stays separate: it records actions, not decisions.

##### Follow-up edits
- Update links to the four renamed files in documents 04–07, 09, 11, 16 and 18, and list the new files in `18-overview.md`.
- Add `AUDIT_LOG.md` entries for every change. Earlier entries keep the old file names.
- `TODO.md` and the PRD are not changed.

##### Verification
- A script checks that every relative Markdown link in `docs/design/` and `decisions.md` points to an existing file.
- Check that `design-tokens.css` values match the colour table.
- Check that `api_spec.md` error codes match `08-ui-states.md` and `12-place-order.md`.

---

### Approved plan 3, 14 Dec, 18:12 IST

#### Phase 1: Foundation

##### Context
The design is done; no app code exists. Phase 1 (TODO.md) ends with an empty app live on Vercel, a Supabase database with tables, policies and functions, and seed data.

**Checked on this machine:** Node 25.8.1, npm, Git and Docker are installed; Docker is not running. GitHub CLI is logged in as `sohamsv`, with no DailyBasket repository yet. Vercel and Supabase are not logged in.

##### What only you can do

| When | Task |
| --- | --- |
| Before step 3 | Start Docker Desktop |
| Any time before step 5 | Delete the Gemini key you pasted in chat and create a new one |
| Before step 5 | Sign up at supabase.com ("Continue with GitHub"), create a free project `dailybasket` in an India region, save the database password |
| Step 5 | Run `npx supabase login` and `npx supabase link --project-ref <ref>` in your terminal; put the Supabase keys and new Gemini key into `.env.local` yourself; turn off "Confirm email" in Supabase |
| Step 6 | Run `npx vercel login` (sign up with GitHub if needed) |

Keys and passwords stay out of chat, Git, the logs and these documents.

##### Steps
Steps 1–4 need no new accounts.

1. **Git and GitHub:** `git init`, `.gitignore` covering all env files (keeping `.env.example`), first commit of the documents, **private** repository `sohamsv/dailybasket`, push.
2. **App:** create a Next.js 16 app (TypeScript, Tailwind, App Router, `src/`) in a temporary folder and move it here without overwriting documents. Add shadcn/ui, import `docs/design/design-tokens.css` (copied into `src/app/`), set the two fonts, folders from `17-project-structure.md`, `.env.example`, a simple home page.
3. **Database, tested locally:** `npx supabase init` and `start`; migrations in `supabase/migrations/` from `data_model.md`, documents 11–13, 15, 16 and `api_spec.md`. Add explicit table grants to `anon`/`authenticated`, so access does not depend on project defaults.
4. **Seed and tests:** `supabase/seed.ts` with 6 categories, 40+ products (one out of stock), one admin, one shopper and `FIRST10`. Product images are simple illustrations generated by a script, so we own the rights. Account passwords are random and stored only in `.env.local`. A test script checks the cases in documents 11–13 (role change refused, other users' rows hidden, last slot place, minimum, coupon reuse).
5. **Cloud database:** `npx supabase db push`, then run the seed against it.
6. **Deploy:** link to Vercel, set environment variables from `.env.local` without printing them, deploy, and connect the GitHub repository for later deploys.

Fixes found while running the SQL are copied back into the design documents.

##### Records
After each step: add to `AUDIT_LOG.md`, add new choices to `decisions.md`, commit and push, and tick the matching Phase 1 boxes in `TODO.md` only once verified.

##### Verification
- `npm run lint` and `npm run build` pass.
- The database tests pass locally after a clean `supabase db reset`.
- The live URL loads the home page; cloud tables hold the seed data; both test accounts can sign in (script check).
- `git ls-files` and a search of tracked files show no keys or `.env.local`.

If Supabase or Vercel is not ready, I finish steps 1–4 and stop with the exact commands you need.

---

### Approved plan 4, 14 Dec, 19:29 IST

#### Phase 2: Accounts, catalogue, admin

##### Context
Phase 1 is done: the empty app is live at https://dailybasket-tau.vercel.app, and the cloud Supabase has tables, policies, functions, 42 products and two test accounts. Phase 2 (TODO.md) adds the first real screens: F1 sign up and log in, F2 product list, F3 search and filter, F4 product page, F8 admin add and edit, F13 private pages. Screens follow `docs/design/04`, `07`, `08`, `09`, `sitemap_urls.md` and `components.md`.

##### Approach
- **No page caching.** Pages that read data do so per request inside `<Suspense>`, so an admin change shows at once (F8). Session reads also sit inside `<Suspense>`, as `cacheComponents` requires. Read the guides in `node_modules/next/dist/docs/app/` before writing code (AGENTS.md).
- **New packages:** `@supabase/ssr`, `zod`, `server-only`, `@playwright/test`, and the shadcn components the screens need (input, label, select, checkbox, card, badge, sheet, table, skeleton, alert, sonner).
- **Existing database work is reused:** row-level security, `is_admin()`, the `cart_stock` trigger (returns `OUT_OF_STOCK` / `ITEM_UNAVAILABLE`), and the sign-up trigger that creates the profile.

##### Steps
Each step ends with lint, build, audit log entry, commit and push (a push deploys to the live site).

1. **Accounts and access (F1, F13)**
   - `src/lib/supabase/{server,client}.ts`, `src/proxy.ts` (refresh session, send visitors from private paths to `/login?next=`).
   - `src/lib/auth.ts`: `requireUser()`, `requireAdmin()` (a shopper gets "not found"). `src/lib/validation.ts`, `errors.ts`, safe `next` check.
   - `src/actions/auth.ts`: `signUp`, `logIn`, `logOut`. Pages `(auth)/login`, `(auth)/signup` with one `AuthForm`.
   - Header with phone menu, skip link, `not-found.tsx`, `error.tsx`. It links only to pages that exist.
2. **Catalogue (F2, F3, F4)**
   - Home: category tiles and popular picks. `(store)/products` with `?q=`, `?category=`, "Load more". `products/[id]`.
   - `ProductCard`, `ProductGrid`, `StockBadge`, `SearchBox`, `CategoryFilter`, `EmptyState`, loading placeholders.
   - Store queries filter `active = true` themselves, because admins and cart holders can also read hidden products.
   - `AddToCartButton` really saves to the cart (`setCartQuantity` in `src/actions/cart.ts`) and the header shows the count. A visitor is sent to log in. The cart page and quantity stepper are Phase 3.
3. **Admin products (F8)**
   - `admin/` layout with `requireAdmin()`; `/admin` goes to `/admin/products` until the dashboard is built.
   - Product list, add and edit forms; `saveProduct` checks the role, fields, image type and size (2 MB), then uploads.
   - `next.config.ts`: allow Supabase images; raise the server action size limit to 3 MB.
   - **New migration:** an admin read policy on `storage.objects`. Without it, removing a replaced image is likely to fail silently. Update `docs/design/15-image-storage.md` to match.
4. **Check on the live URL** (below), fix what fails, then tick the Phase 2 boxes.

##### Database and Docker
The app is built and run against the cloud project, so Docker is not needed for that. Only for the new migration do I start the local Supabase, run `npm run test:db` (with a new upload and remove case), stop it, then `supabase db push` to the cloud.

##### Test data on the live database
Browser tests create their own throwaway accounts and one test product, and delete them afterwards. They do not change the seeded products. The admin test account from `.env.local` is used for admin steps.

##### Verification
- `npm run lint`, `npm run build` and `npm run test:db` pass.
- Playwright tests (`tests/e2e/`) against the live URL, at phone and laptop widths:
  - Sign up, refresh stays logged in, log out, log in.
  - List, search, category filter and the no-result message; product page; add to cart; out-of-stock button disabled.
  - Visitor on `/admin` goes to login; shopper sees "not found"; `next` pointing to another site is ignored.
  - Admin adds a product with an image, sees it on the store, edits it, hides it.
- Screenshots of the main pages compared with the wireframes.
- No keys or passwords in tracked files.

##### What you need to do
Nothing while I build. At the end, try the site yourself with a new account.

##### Not in this phase
Cart page, checkout, orders, recipe, coupons, substitutes, minimum-order bar, admin dashboard, slots and orders.

---

### Approved plan 5, 14 Dec, 23:56 IST

#### Phase 3: Cart, checkout, slots

##### Context
Phases 1 and 2 are done and live: accounts, catalogue, add to cart, admin products. Shoppers cannot yet see their cart or order. Phase 3 (TODO.md) adds F5 cart, F6 checkout, F7 order history, F9/F10 delivery slots, F11 minimum order, F12 admin orders, and ends at the P0 gate: the whole journey works on the live URL with a new account. Screens follow `docs/design/05`, `06`, `07`, `08` and `09`.

**No database changes are expected.** `place_order`, `get_slots`, row-level security and the cart stock trigger are already live and tested, so Docker is not needed.

##### Build (all of it first)

1. **Cart (F5)** `(account)/cart`
   - `CartItemRow` with − / + and Remove, using `setCartQuantity` (`src/actions/cart.ts`). `+` stops at stock. A hidden or sold-out item is named, not counted, and blocks Checkout.
   - Item total, "Add Rs X more" below Rs 199, empty state. Header "Cart (n)" becomes a link.
2. **Checkout (F6, F9, F11)** `(account)/checkout`
   - Address fields, `SlotPicker` (Today / Tomorrow, showing Closed, Full or places left), summary, "Demo payment: no card details needed", Pay button.
   - `src/actions/orders.ts` `placeOrder` calls `place_order` with the total the shopper saw. Each error code gets its message from document 08; slots and totals reload after an error. An empty cart goes to `/cart`.
3. **Orders (F7, F13)** `(account)/orders` and `orders/[id]`
   - History newest first; detail with slot, address, saved item names and prices, status. The detail page is also the confirmation.
   - Both filter by the signed-in user, because an admin can read every order at database level. Another user's order shows "not found".
4. **Admin (F10, F12)**
   - `admin/slots`: today and tomorrow, booked count, editable limit (`setSlotLimit`).
   - `admin/orders`: grouped by date, then slot, with items and address; date filter.
   - Admin navigation and header links for Orders.

Shared: date and slot formatting in one file, `src/lib/format.ts` (slot dates are India dates from the database).

##### Then test once
- `npm run lint`, `npm run build`.
- New browser tests (`tests/e2e/checkout.spec.ts`), with the existing ones, first on the local build, then on the live URL:
  - New account: add, change quantity, log out and in (cart kept), check out, see confirmation and history.
  - Slot limit 1 shows Full after one order.
  - Two shoppers ordering the last place at once: exactly one succeeds.
  - A direct request below Rs 199 is refused.
  - Another user's order ID shows "not found"; admin sees the order grouped under its slot.
- Tick TODO boxes only after the live run.

**Test data on the live database:** tests use their own accounts and test product, then delete their orders, products and accounts. The slot-limit tests briefly change one of tomorrow's slot limits and set it back to 10.

##### Records
`AUDIT_LOG.md` and `decisions.md` updated; commit and push (which deploys) when the build passes, and after the final check.

##### Not in this phase
Coupons, use my location, saved addresses, buy again, substitutes, recipe, cancel order, status changes, minimum-order bar, admin dashboard.

##### What you need to do
Nothing while I build.

---

### Approved plan 6, 15 Dec, 03:48 IST

#### Phase 4: Brief ideas (P1)

##### Context
Phases 1–3 are done and live, and the P0 gate has passed, so P1 may start. Phase 4 (TODO.md) adds F14 buy again, F15 substitutes, F16 coupons, F17 recipe to cart with Gemini and F18 use my location, and ends when all work on the live URL. Designs: `docs/design/05`, `06`, `08`, `16` and `api_spec.md`.

**No database changes are expected:** `check_coupon`, `place_order` (takes a coupon code), `use_ai_request` and the FIRST10 coupon are already live. Docker is not needed.

##### Build (all of it first)

1. **Coupons (F16):** coupon field with Apply and Remove at checkout. `checkCoupon` calls `check_coupon`; `placeOrder` (`src/actions/orders.ts`) sends the code and the discounted total. Each refusal gets its message in `src/lib/errors.ts`. A changed basket drops the applied discount. The order page already shows a saved discount.
2. **Buy again (F14):** `addItems` and `buyAgain` in `src/actions/cart.ts`; button on the order list and order page (owner only). Adds up to stock, then opens the cart with a notice naming what was skipped or reduced.
3. **Substitutes (F15):** up to 2 in-stock products from the same category, closest in price. Shown on an out-of-stock product page, under out-of-stock cart items and in the buy-again notice.
4. **Recipe to cart (F17):** `/recipe` page and header link.
   - `src/lib/gemini.ts` (server only): one `fetch` to Gemini with structured output and a 20-second limit; no extra package.
   - `src/lib/recipe.ts`: validate the answer, drop unknown product ids, turn amounts into pack counts, group into in store / out of stock / not sold.
   - `findIngredients` records the request first (10 a day). The shopper ticks items and adjusts packs before adding.
   - `GEMINI_MODEL` is blank. I pick a current Gemini Flash model from your key's model list and set it in `.env.local` and Vercel.
5. **Use my location (F18):** button on the checkout address. The browser asks permission, then calls BigDataCloud directly (no key). It fills city and pincode only; fields stay editable, and a refusal shows a message.

##### Then test once
- `npm run lint`, `npm run build`, unit tests for the pack-count and validation rules.
- New browser tests (`tests/e2e/extras.spec.ts`) with the existing ones, on the local build, then on the live URL:
  - Wrong, expired and too-small coupon messages; FIRST10 saved on a first order and refused on the second.
  - Buy again with one item out of stock names it and offers substitutes; another user cannot reorder it.
  - Location filled when allowed, message when refused. BigDataCloud is faked here, because its free service is meant for real device locations.
  - One real dish through Gemini, end to end, on the live site.
- Tick TODO boxes only after the live run.

Test data: own accounts, products and an expired test coupon, all deleted afterwards.

##### Records
`AUDIT_LOG.md` and `decisions.md` updated; commit and push when the build passes and after the final check.

##### Not in this phase
Paste a shopping list, saved addresses, minimum-order bar, order status changes, cancel order, admin dashboard (Phase 5).

##### What you need to do
Nothing while I build. Afterwards, try "Use my location" on your phone, since a test cannot use a real location.

---

### Approved plan 7, 15 Dec, 07:33 IST

#### Phase 5: Extras, testing, submission

##### Context
Phases 1–4 are live and tested. Phase 5 (TODO.md) adds the P2 features F19–F23, finishes testing and documentation, and gets the project ready for you to submit. You chose: **account passwords stay out of Git**, you submit, and **the repository becomes public**.

**No database changes are expected:** `cancel_order`, `set_order_status` and the `addresses` table are already live.

##### Build (all of it first, in PRD order)

1. **F19, minimum-order bar:** a progress bar on the cart towards Rs 199. Places left per slot already show at checkout.
2. **F20, order status and dashboard:**
   - One "next status" button per order on `/admin/orders` (`setOrderStatus` in `src/actions/orders.ts`), plus the status filter from design 07. The shopper's order page already shows the status.
   - `/admin` becomes the dashboard: orders today, sales today, to pack, out of stock, today's slots. Add "Dashboard" to the admin menu.
3. **F21, cancel order:** `cancelOrder` action and a button with a confirm dialog (native `<dialog>`) on the order page, shown only while Placed and before the slot starts.
4. **F22, paste a shopping list:** a second tab on `/recipe`, no AI. `matchList` reads lines like "2 kg rice" or "milk" and matches product names; if several fit, it picks the cheapest one in stock. It reuses `packCount` (`src/lib/recipe.ts`) and the results list in `recipe-form.tsx`, so you review before adding.
5. **F23, saved addresses:** `placeOrder` saves a new address after a successful order (no duplicates). Checkout offers saved addresses or "New address".

##### Test once
- `npm run lint`, `npm run build`, unit tests (including list matching).
- New browser tests for F19–F23 with all existing ones (which cover sign up to order, slot limit, minimum and access control), locally and then on the live URL.
- Phone and laptop: screenshots of each page, which I look at; a keyboard-only run of signup to order; an automated contrast and label check (adds the dev package `@axe-core/playwright`). Fix what these find.
- Test data is my own and deleted afterwards.

##### Release
1. **README:** setup, test account emails (no passwords), tables, important clicks, live URL.
2. **Secrets check:** tracked files and full Git history, the browser bundle, and Vercel logs. The history check so far found no keys or passwords.
3. **Records:** `AUDIT_LOG.md`, `decisions.md` (D39 changes to public), TODO ticks after the live run. TODO "Open questions" are ticked and D01–D08 marked confirmed, as built: approving this plan confirms them.
4. Commit and push.
5. **Make `sohamsv/dailybasket` public**, only if step 2 is clean. Anyone will be able to read the code, documents, audit log and full history, including your commit email `[email removed]`.

##### Left for you
- Submit the live URL and repository link; send the account passwords (the `SEED_` lines in `.env.local`) to the reviewer privately.
- TODO "Demo preparation" (open the site the day before, rehearse).
- Removing everything from your PC comes after submission, when you ask. Save the passwords first.
