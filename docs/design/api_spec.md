# DailyBasket: API specification

There is no public REST API. Covers PRD §2, §4 and §10. Pages read data in server components; changes go through server actions. Every action validates its input and checks the user again, whatever the page showed.

## 1. Actions

"User" is any logged-in user.

| Action | Input | Permission | Does | Requirement |
| --- | --- | --- | --- | --- |
| `signUp` | name, email, password | Visitor | Creates the account and session | F1 |
| `logIn`, `logOut` | email, password | Visitor / User | Starts or ends the session | F1 |
| `setCartQuantity` | product, quantity | User | Adds, changes or removes (0) | F5 |
| `addItems` | products and quantities | User | Adds up to stock; reports what was skipped | F17, F22 |
| `checkCoupon` | code | User | Calls `check_coupon` | F16 |
| `placeOrder` | address, slot, coupon, expected total | User | Calls `place_order` | F6, F9, F11 |
| `buyAgain` | order | Owner | Adds past items through `addItems` | F14 |
| `cancelOrder` | order | Owner | Calls `cancel_order` | F21 |
| `findIngredients` | dish | User | Recipe to cart, see [16](16-recipe-to-cart.md) | F17 |
| `matchList` | text | User | Matches lines to product names, without AI | F22 |
| `saveProduct` | product fields, image | Admin | Adds or edits, then refreshes store pages | F8 |
| `setSlotLimit` | slot, limit | Admin | Updates capacity | F10 |
| `setOrderStatus` | order, status | Admin | Calls `set_order_status` | F20 |

A new address is saved by `placeOrder` after a successful order (F23).

`buyAgain` reads the order through row-level security and also checks that the user owns it, so an admin cannot reorder someone else's.

"Use my location" runs in the browser and calls BigDataCloud directly, so it needs no action.

## 2. Page reads

| Page | Data |
| --- | --- |
| Home, products, detail | Active products and categories; substitutes (same category, in stock, closest price, limit 2) |
| Cart, checkout | Own cart, saved addresses, `get_slots()` |
| Orders | Own orders, filtered by user even for admins |
| Admin pages | All orders, products and slots, after an admin check |

## 3. Order changes

```sql
create function public.cancel_order(p_order_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare o public.orders%rowtype;
begin
  select * into o from public.orders
  where id = p_order_id and user_id = auth.uid() for update;
  if not found then raise exception 'NOT_FOUND'; end if;

  if o.status <> 'placed' or exists (
       select 1 from public.delivery_slots s
       where s.id = o.slot_id
         and s.date + s.start_time <= now() at time zone 'Asia/Kolkata') then
    raise exception 'CANNOT_CANCEL';
  end if;

  perform 1 from public.products p
  where p.id in (select product_id from public.order_items where order_id = o.id)
  order by p.id for update;

  update public.products p set stock = p.stock + i.quantity
  from public.order_items i where i.order_id = o.id and i.product_id = p.id;

  update public.orders set status = 'cancelled' where id = o.id;
end $$;

-- p_from is the status the admin saw, so two admins cannot skip a step.
create function public.set_order_status(p_order_id bigint, p_from text, p_to text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'FORBIDDEN'; end if;
  if (p_from, p_to) not in (('placed', 'packed'),
                            ('packed', 'out_for_delivery'),
                            ('out_for_delivery', 'delivered')) then
    raise exception 'BAD_STATUS';
  end if;
  update public.orders set status = p_to where id = p_order_id and status = p_from;
  if not found then raise exception 'STATUS_CHANGED'; end if;
end $$;

revoke execute on function public.cancel_order, public.set_order_status from public, anon;
grant execute on function public.cancel_order, public.set_order_status to authenticated;
```

## 4. Results and errors

Actions return `{ ok: true, data }` or `{ ok: false, code, details }`. Unknown errors are logged on the server without keys or personal data, and return `UNKNOWN`. Messages are in [08-ui-states.md](08-ui-states.md). Any action needing a user can return `NOT_LOGGED_IN`; admin actions can return `FORBIDDEN`.

| Action | Success data | Error codes |
| --- | --- | --- |
| `signUp` | none | `INVALID_INPUT`, `EMAIL_IN_USE` |
| `logIn` | none | `INVALID_INPUT`, `BAD_CREDENTIALS` |
| `logOut` | none | |
| `setCartQuantity` | `{ quantity, cartCount }` | `ITEM_UNAVAILABLE`, `OUT_OF_STOCK` |
| `addItems` | `{ added[], skipped[] }` | `INVALID_INPUT` |
| `checkCoupon` | `{ discount }` | `COUPON_INVALID`, `COUPON_EXPIRED`, `COUPON_NOT_FIRST`, `COUPON_MINIMUM` |
| `placeOrder` | `{ orderId }` | `ADDRESS_INVALID`, `CART_EMPTY`, `SLOT_CLOSED`, `SLOT_FULL`, `ITEM_UNAVAILABLE`, `OUT_OF_STOCK`, `BELOW_MINIMUM`, the four coupon codes, `PRICE_CHANGED` |
| `buyAgain` | `{ added[], skipped[] }` | `NOT_FOUND` |
| `cancelOrder` | none | `NOT_FOUND`, `CANNOT_CANCEL` |
| `findIngredients` | `{ inStore[], outOfStock[], notSold[] }` | `INVALID_INPUT`, `NOT_A_DISH`, `AI_LIMIT`, `AI_FAILED` |
| `matchList` | `{ inStore[], outOfStock[], notSold[] }` | `INVALID_INPUT` |
| `saveProduct` | `{ productId }` | `INVALID_INPUT`, `IMAGE_INVALID` |
| `setSlotLimit` | `{ capacity }` | `INVALID_INPUT` |
| `setOrderStatus` | `{ status }` | `BAD_STATUS`, `STATUS_CHANGED` |

## 5. Database functions

| Function | Arguments | Returns | Defined in |
| --- | --- | --- | --- |
| `place_order` | address line, city, pincode, slot id, coupon code, expected total | order id | [12-place-order.md](12-place-order.md) |
| `check_coupon` | code | discount | [12-place-order.md](12-place-order.md) |
| `get_slots` | none | slots with capacity, booked and status | [13-slot-rules.md](13-slot-rules.md) |
| `use_ai_request` | none | true or false | [16-recipe-to-cart.md](16-recipe-to-cart.md) |
| `cancel_order` | order id | nothing | Section 3 |
| `set_order_status` | order id, from, to | nothing | Section 3 |

## 6. External services

| Service | Called from | Sent | Received |
| --- | --- | --- | --- |
| Gemini | Server | Dish, active product ids, names and units | Structured ingredients, see [16](16-recipe-to-cart.md) |
| BigDataCloud | Browser | Latitude and longitude | City and pincode |

## 7. Phase 6 additions

**Server actions**

| Action | Who | Does |
| --- | --- | --- |
| `toggleWishlist(productId)` | Logged in | Saves or removes a product; own rows only (row-level security) |
| `submitReview` | Logged in | Calls `submit_review`; the database checks a delivered order |
| `restockProduct` | Admin | Sets a product's stock from the dashboard; `requireAdmin` first |

**Database functions** (migration `20261216000001_extras.sql`)

| Function | Open to | Does |
| --- | --- | --- |
| `can_review(product)` | Logged in | True if the caller has a delivered order containing the product |
| `submit_review(product, rating, body)` | Logged in | Adds or replaces the caller's review; rating 1 to 5, note up to 300 characters; errors `CANNOT_REVIEW`, `REVIEW_INVALID` |
| `get_reviews(product)` | Everyone | Latest 20 reviews with a first name only, no ids or emails |
| `get_ratings(ids)` | Everyone | Average and count per product |
| `admin_sales(days)` | Admin | Orders and sales per day, and the top 5 products by units; cancelled orders left out |

**Page reads:** `/products` also reads `sort` (`name`, `price-asc`, `price-desc`), `stock=1`, `min` and `max`; unknown values are ignored. `/wishlist`, `/orders/[id]/invoice` and the home page's usual items read only the caller's own rows. The order page also reads `order_events` for the time of each step.
