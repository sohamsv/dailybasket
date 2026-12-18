# DailyBasket: Decisions

What was decided and why. Actions taken on files are recorded separately in [AUDIT_LOG.md](AUDIT_LOG.md).

**Status**

- **Confirmed:** you approved it explicitly, or asked for it.
- **Accepted:** you moved on to the next item without objecting.
- **Awaiting:** a default that you have not yet reviewed.

## Product rules

| ID | Decision | Why | Status | Document |
| --- | --- | --- | --- | --- |
| D01 | Six 2-hour slots, 8 AM–8 PM, India time; a slot closes when it starts | PRD proposal | Confirmed | [13](docs/design/13-slot-rules.md) |
| D02 | Minimum order of Rs 199, counted before discount | PRD proposal | Confirmed | [12](docs/design/12-place-order.md) |
| D03 | FIRST10: 10% off a first order above Rs 499 | PRD proposal | Confirmed | [12](docs/design/12-place-order.md) |
| D04 | FIRST10 valid until 31 March 2027 | The PRD gives no date | Confirmed | [data model](docs/design/data_model.md) |
| D05 | No delivery fee | PRD proposal | Confirmed | [PRD](PRD%20%28export%29.md) |
| D06 | Cancel only while Placed and before the slot starts | PRD proposal | Confirmed | [API](docs/design/api_spec.md) |
| D07 | Email confirmation off | Sign-up works without waiting for an email | Confirmed | [sitemap](docs/design/sitemap_urls.md) |
| D08 | 10 recipe requests per user per day | Keeps AI cost bounded | Confirmed | [16](docs/design/16-recipe-to-cart.md) |

## User experience

| ID | Decision | Why | Status | Document |
| --- | --- | --- | --- | --- |
| D09 | Visitors are sent to login, then returned to the same page | They do not lose their place | Confirmed | [01](docs/design/01-user-journeys.md) |
| D10 | Substitutes appear on the product page and in the cart | Where an unavailable item is noticed | Confirmed | [01](docs/design/01-user-journeys.md) |
| D11 | A sold-out cart item blocks checkout until removed | No surprise at payment | Confirmed | [01](docs/design/01-user-journeys.md) |
| D12 | A price change refuses the order and asks the shopper to confirm | Nobody pays an unseen total | Confirmed | [01](docs/design/01-user-journeys.md) |
| D13 | The order detail page is also the confirmation page | One page to build and keep | Confirmed | [01](docs/design/01-user-journeys.md) |
| D14 | Buy again adds to the existing cart, up to stock | Nothing in the cart is lost | Confirmed | [01](docs/design/01-user-journeys.md) |
| D15 | A slot limit below bookings keeps those orders; status moves one step forward | Accepted orders are honoured | Confirmed | [01](docs/design/01-user-journeys.md) |
| D16 | Refused and missing pages both show "not found" | Does not reveal what exists | Confirmed | [sitemap](docs/design/sitemap_urls.md) |
| D17 | Admins see other people's orders only under `/admin/orders` | Keeps shopper pages private to the owner | Confirmed | [sitemap](docs/design/sitemap_urls.md) |
| D18 | Green and marigold palette; Plus Jakarta Sans and Inter; placeholder brand | No brand guidelines were available | Confirmed | [tokens](docs/design/design_tokens.md) |
| D19 | "Low stock" at 5 or fewer; popular picks are a fixed selection; six categories | Simple to run without sales data | Confirmed | [04](docs/design/04-wireframes-store.md) |
| D20 | One-page checkout | Fewer steps | Accepted | [05](docs/design/05-wireframes-checkout.md) |
| D21 | Passwords of at least 8 characters; no password reset | No email is sent in version 1 | Accepted | [05](docs/design/05-wireframes-checkout.md) |
| D22 | Orders have a short number such as #1042 | Easy to read and quote | Accepted | [data model](docs/design/data_model.md) |
| D23 | Buy again opens the cart with a summary; cancelling asks first | Shopper reviews before acting | Accepted | [06](docs/design/06-wireframes-orders-recipe.md) |
| D24 | Shopping-list paste is a tab on `/recipe` | Reuses the same results screen | Accepted | [06](docs/design/06-wireframes-orders-recipe.md) |
| D25 | Products are deactivated, not deleted | Past orders stay intact | Accepted | [07](docs/design/07-wireframes-admin.md) |
| D26 | A slot limit of 0 closes the slot | No extra control needed | Accepted | [07](docs/design/07-wireframes-admin.md) |
| D27 | One error at a time, for the first rule that fails | Clear next step | Accepted | [08](docs/design/08-ui-states.md) |
| D28 | Target WCAG 2.2 AA | Meets the PRD's accessibility needs | Awaiting | [09](docs/design/09-accessibility.md) |

## Technical

| ID | Decision | Why | Status | Document |
| --- | --- | --- | --- | --- |
| D29 | Orders change only through database functions | Rules cannot be bypassed from the browser | Awaiting | [11](docs/design/11-security-policies.md) |
| D30 | Lock profile and cart, then slot, then products by id | Prevents overselling, coupon reuse and deadlocks | Awaiting | [12](docs/design/12-place-order.md) |
| D31 | Check for an empty cart before the slot | A repeated Pay is not reported as a full slot | Awaiting | [12](docs/design/12-place-order.md) |
| D32 | Create slots when first read, with no scheduled job | One less moving part | Awaiting | [13](docs/design/13-slot-rules.md) |
| D33 | Server actions, no public REST API | The only client is this site | Awaiting | [API](docs/design/api_spec.md) |
| D34 | Fixed product unit format | Recipe amounts can become pack counts | Awaiting | [data model](docs/design/data_model.md) |
| D35 | Images up to 2 MB, own or licensed photos | PRD requires rights to use them | Awaiting | [15](docs/design/15-image-storage.md) |
| D36 | One Supabase project for development and live | Simplest setup for version 1 | Awaiting | [architecture](docs/design/architecture.md) |

## Project

| ID | Decision | Why | Status | Document |
| --- | --- | --- | --- | --- |
| D37 | Record every change in an audit log | You asked for it | Confirmed | [log](AUDIT_LOG.md) |
| D38 | Rename existing documents to the requested names, not duplicate them | One source for each subject | Confirmed | [overview](docs/design/18-overview.md) |
| D39 | GitHub repository `sohamsv/dailybasket`, private while building, public for submission | A reviewer can open it; it holds no keys or passwords | Confirmed | [README](README.md) |
| D40 | The app keeps its own copy of the token file, `src/app/design-tokens.css` | The app does not depend on the documents folder | Awaiting | [tokens](docs/design/design_tokens.md) |
| D41 | Tables and functions are closed by default; each access is granted by name | Access does not depend on Supabase project settings | Accepted | [policies](docs/design/11-security-policies.md) |
| D42 | Supabase project in Mumbai (`ap-south-1`) | Closest region to shoppers in India | Accepted | [architecture](docs/design/architecture.md) |
| D43 | Email confirmation is off on the cloud project | A new shopper can sign in straight away; change before real use | Accepted | [journeys](docs/design/01-user-journeys.md) |
| D44 | Pages are not cached; data is read on each request | Admin changes show at once and there is nothing to invalidate | Accepted | [architecture](docs/design/architecture.md) |
| D45 | Use the browser's own select and checkbox, not custom ones | Better keyboard and screen reader support with less code | Accepted | [accessibility](docs/design/09-accessibility.md) |
| D46 | Checkout has no coupon field yet | Coupons are Phase 4 (F16); the database already supports them | Accepted | [wireframes](docs/design/05-wireframes-checkout.md) |
| D47 | Recipe to cart uses `gemini-3.1-flash-lite` | Answers in about 2 seconds; newer Flash models took 10 to 46 seconds or were overloaded | Accepted | [recipe](docs/design/16-recipe-to-cart.md) |
| D48 | Shopping lists are matched by name without AI; if several products fit, the cheapest in stock | No AI cost or limit; the shopper reviews before adding | Accepted | [API](docs/design/api_spec.md) |
| D49 | A new address is saved automatically after an order; checkout lists the last 5 | No extra step for the shopper | Accepted | [wireframes](docs/design/05-wireframes-checkout.md) |
| D50 | Test account passwords stay out of the repository | A public password would let anyone use the live admin account | Confirmed | [README](README.md) |
| D51 | Product photos from Wikimedia Commons (public domain, CC0, CC BY, CC BY-SA), stored in the repository and credited | A store that looks real, with the right to use every picture | Accepted | [credits](docs/image-credits.md) |
| D52 | Quick delivery look: bright green, yellow banner, white header and footer, round category photos, compact cards with stock shown only when low or gone. Wording and features unchanged. Replaces the colours in D18; fonts stay | You chose it from five mockups; the brief rewards a store that looks real | Confirmed | [wireframes](docs/design/04-wireframes-store.md) |
| D53 | Reviews only from shoppers with a delivered order, written through a database function; visitors see a first name only | Reviews can be trusted, nobody can write the table directly, and no ids or emails leave the database | Accepted | [API](docs/design/api_spec.md) |
| D54 | Order step times come from an `order_events` table filled by a trigger | Every status change is timed, whichever function made it, and the old order table is unchanged | Accepted | [data model](docs/design/data_model.md) |
| D55 | Sales chart drawn with CSS, no chart library | Nothing new to download or keep up to date; a hidden table gives screen readers the numbers | Accepted | [components](docs/design/components.md) |
| D56 | Dark mode follows the device until the shopper chooses, and the choice is kept in the browser | No account setting or flash needed; contrast is checked in both modes | Accepted | [tokens](docs/design/design_tokens.md) |
| D57 | Sort and filters live in the address, like the category | Links can be shared, Back works, and no script is needed | Accepted | [sitemap](docs/design/sitemap_urls.md) |
| D58 | Admin accounts can place orders, and checkout is unchanged for them | The PRD permissions table says checkout is allowed for the admin; one login can show the whole loop | Confirmed | [PRD](PRD%20(export).md) |
| D59 | When Pay is greyed out, a highlighted notice above it says what is missing ("Add an address to pay" or "Pick a slot to pay") | Pay stayed greyed out with only a small grey hint, and two people took it for a broken button | Accepted | [wireframes](docs/design/05-wireframes-checkout.md) |
| D60 | The photo circles on the home page have a fixed ring: white on the yellow banner, green on the category photos | The ring used the card colour, which is near-black in dark mode, so it blended into the page and the banner | Accepted | [wireframes](docs/design/04-wireframes-store.md) |
| D61 | Vercel functions run in Mumbai (`bom1`), set in the Vercel project settings, not in the code | The database is in Mumbai; with the functions in Washington every database question crossed the world and pages took 1.6 to 2.8 seconds. Now about 0.3 to 0.6 seconds | Accepted | [architecture](docs/design/architecture.md) |
