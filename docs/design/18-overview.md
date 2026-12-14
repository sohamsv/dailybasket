# DailyBasket design 18: Overview

The short guide to the design: what each table is for, what happens on each important click, and where every requirement is designed.

## 1. Tables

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

## 2. Important clicks

| Click | What happens |
| --- | --- |
| Create account | Supabase creates the login; a trigger creates the profile; the session starts |
| Add to cart | The row is saved for this user; the database refuses more than the stock |
| Apply coupon | The database checks the code against the cart and returns the discount |
| Pay | `place_order` locks, checks, saves the order, reduces stock and empties the cart in one transaction |
| Buy again | Past items are added at today's prices; unavailable ones are named |
| Cancel order | If still Placed and before the slot, stock returns and the place is freed |
| Find ingredients | The limit is checked, Gemini is asked, the answer is validated, the shopper reviews |
| Use my location | The browser asks permission and fills city and pincode from BigDataCloud |
| Save product (admin) | The role is checked, the image uploaded, the row saved and store pages refreshed |
| Save limit (admin) | The slot's capacity changes; existing orders stay |
| Mark packed (admin) | Status moves one step, only if it has not already changed |

## 3. Requirement coverage

Numbers refer to the documents in this folder. 02 is now [sitemap_urls.md](sitemap_urls.md), 03 [design_tokens.md](design_tokens.md), 10 [data_model.md](data_model.md) and 14 [api_spec.md](api_spec.md).

| Requirement | Designed in |
| --- | --- |
| F1 Accounts | 02, 05, 14 |
| F2–F4 Products, search, detail | 04, 14 |
| F5 Saved cart | 05, 10, 11 |
| F6 Fake payment | 05, 12 |
| F7 Order history | 06, 14 |
| F8 Admin products | 07, 14, 15 |
| F9–F10 Slots and limits | 05, 07, 12, 13 |
| F11 Minimum order | 05, 12 |
| F12 Admin orders by slot | 07 |
| F13 Private pages | 02, 11 |
| F14 Buy again | 06, 14 |
| F15 Substitutes | 04, 14 |
| F16 Coupons | 05, 12 |
| F17 Recipe to cart | 06, 16 |
| F18 Location | 05, 14 |
| F19 Progress bar and places left | 04, 13 |
| F20 Status and dashboard | 06, 07, 14 |
| F21 Cancel order | 06, 14 |
| F22 Shopping list | 06, 14 |
| F23 Saved addresses | 05, 10, 14 |

## 4. Defaults awaiting your confirmation

| Decision | Current default |
| --- | --- |
| Slot times and closing | Six 2-hour slots, 8 AM–8 PM; close at start |
| Minimum order | Rs 199 before discount |
| FIRST10 | 10% above Rs 499, first order, until 31 March 2027 |
| Delivery fee | None |
| Cancellation | While Placed and before the slot starts |
| Email confirmation | Off |
| AI limit | 10 per user per day |
| Image source | Own, Unsplash or Pexels photos |
| Brand | Placeholder palette and fonts in [design_tokens.md](design_tokens.md) |

## 5. Not yet verified

The SQL in documents 10–16 has not been run against a database. Run and test it when the Supabase project is created.

## 6. Other documents

| Document | Content |
| --- | --- |
| [architecture.md](architecture.md) | System parts, trust boundaries and key flows |
| [components.md](components.md) | UI components and where they are used |
| [design-tokens.css](design-tokens.css) | Theme variables as code |
| [decisions.md](../../decisions.md) | What was decided, why, and what awaits confirmation |
