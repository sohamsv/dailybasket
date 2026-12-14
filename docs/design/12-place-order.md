# DailyBasket design 12: Placing an order

Covers PRD §6 and §8, F6, F9–F11 and F16. Error messages are in [08-ui-states.md](08-ui-states.md). This SQL has been run and is covered by the database tests (local Supabase).

## 1. Order of locks and checks

| Step | Action | Code if it fails |
| --- | --- | --- |
| 1 | Take the user from the session | `NOT_LOGGED_IN` |
| 2 | Validate the address | `ADDRESS_INVALID` |
| 3 | Lock the profile row, then the cart rows | `CART_EMPTY` |
| 4 | Lock the slot; check it is open | `SLOT_CLOSED` |
| 5 | Count orders that are not cancelled | `SLOT_FULL` |
| 6 | Lock the products in id order; check they are sold | `ITEM_UNAVAILABLE` |
| 7 | Check stock | `OUT_OF_STOCK` |
| 8 | Total the cart at current prices; check Rs 199 | `BELOW_MINIMUM` |
| 9 | Check the coupon | `COUPON_*` |
| 10 | Compare with the total the shopper saw | `PRICE_CHANGED` |
| 11 | Save the order and lines, reduce stock, empty the cart | |

Any error cancels the whole transaction.

- **Profile lock:** two tabs or a double click run one after the other, so a first-order coupon cannot be used twice.
- **Slot lock:** two shoppers cannot take the last place. The count runs after the lock, so it sees the other order (default "read committed" isolation).
- **Product lock order:** every function locks products by ascending id, which avoids deadlocks.
- The cart is checked before the slot, so a repeated Pay reports an empty basket even if the first order filled the slot.

## 2. Coupon rules (shared by Apply and Pay)

```sql
create function public.coupon_discount(p_user uuid, p_code text, p_subtotal numeric,
                                       out coupon_id bigint, out discount numeric)
language plpgsql security definer set search_path = '' as $$
declare c public.coupons%rowtype;
begin
  select * into c from public.coupons where code = upper(trim(p_code));
  if not found or not c.active then raise exception 'COUPON_INVALID'; end if;
  if c.expiry < (now() at time zone 'Asia/Kolkata')::date then
    raise exception 'COUPON_EXPIRED';
  end if;
  if exists (select 1 from public.orders where user_id = p_user and status <> 'cancelled') then
    raise exception 'COUPON_NOT_FIRST';
  end if;
  if p_subtotal <= c.minimum then raise exception 'COUPON_MINIMUM'; end if;
  coupon_id := c.id;
  discount  := round(p_subtotal * c.percent / 100.0, 2);
end $$;
revoke execute on function public.coupon_discount from public, anon, authenticated;

create function public.check_coupon(p_code text) returns numeric
language plpgsql security definer set search_path = '' as $$
declare v_subtotal numeric;
begin
  if auth.uid() is null then raise exception 'NOT_LOGGED_IN'; end if;
  select coalesce(sum(p.price * c.quantity), 0) into v_subtotal
  from public.cart_items c join public.products p on p.id = c.product_id
  where c.user_id = auth.uid() and p.active;
  return (public.coupon_discount(auth.uid(), p_code, v_subtotal)).discount;
end $$;
```

## 3. `place_order`

```sql
create function public.place_order(
  p_address_line text, p_city text, p_pincode text,
  p_slot_id bigint, p_coupon_code text, p_expected_total numeric
) returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  v_user      uuid := auth.uid();
  v_now       timestamp := now() at time zone 'Asia/Kolkata';
  v_ids       bigint[];
  v_slot      public.delivery_slots%rowtype;
  v_names     text;
  v_short     record;
  v_subtotal  numeric(10,2);
  v_discount  numeric(10,2) := 0;
  v_coupon_id bigint;
  v_order_id  bigint;
begin
  if v_user is null then raise exception 'NOT_LOGGED_IN'; end if;

  if coalesce(length(trim(p_address_line)), 0) < 3
     or coalesce(length(trim(p_city)), 0) < 2
     or coalesce(p_pincode, '') !~ '^[0-9]{6}$' then
    raise exception 'ADDRESS_INVALID';
  end if;

  perform 1 from public.profiles where id = v_user for update;
  perform 1 from public.cart_items where user_id = v_user for update;

  -- Fixed list of what is being ordered; items added meanwhile stay in the cart.
  select array_agg(product_id order by product_id) into v_ids
  from public.cart_items where user_id = v_user;
  if v_ids is null then raise exception 'CART_EMPTY'; end if;

  select * into v_slot from public.delivery_slots where id = p_slot_id for update;
  if not found
     or v_slot.date not between v_now::date and v_now::date + 1
     or v_slot.date + v_slot.start_time <= v_now then
    raise exception 'SLOT_CLOSED';
  end if;

  if (select count(*) from public.orders
      where slot_id = p_slot_id and status <> 'cancelled') >= v_slot.capacity then
    raise exception 'SLOT_FULL';
  end if;

  perform 1 from public.products where id = any (v_ids) order by id for update;

  select string_agg(name, ', ') into v_names
  from public.products where id = any (v_ids) and not active;
  if v_names is not null then
    raise exception 'ITEM_UNAVAILABLE' using detail = v_names;
  end if;

  select p.name, p.stock into v_short
  from public.cart_items c join public.products p on p.id = c.product_id
  where c.user_id = v_user and c.product_id = any (v_ids) and c.quantity > p.stock
  order by p.id limit 1;
  if found then
    raise exception 'OUT_OF_STOCK'
      using detail = json_build_object('item', v_short.name, 'left', v_short.stock)::text;
  end if;

  select sum(p.price * c.quantity) into v_subtotal
  from public.cart_items c join public.products p on p.id = c.product_id
  where c.user_id = v_user and c.product_id = any (v_ids);
  if v_subtotal < 199 then
    raise exception 'BELOW_MINIMUM' using detail = (199 - v_subtotal)::text;
  end if;

  if coalesce(trim(p_coupon_code), '') <> '' then
    select d.coupon_id, d.discount into v_coupon_id, v_discount
    from public.coupon_discount(v_user, p_coupon_code, v_subtotal) d;
  end if;

  if p_expected_total is distinct from v_subtotal - v_discount then
    raise exception 'PRICE_CHANGED' using detail = (v_subtotal - v_discount)::text;
  end if;

  insert into public.orders
    (user_id, slot_id, coupon_id, address_line, city, pincode, subtotal, discount, total)
  values
    (v_user, p_slot_id, v_coupon_id, trim(p_address_line), trim(p_city), p_pincode,
     v_subtotal, v_discount, v_subtotal - v_discount)
  returning id into v_order_id;

  insert into public.order_items (order_id, product_id, name, unit, price, quantity)
  select v_order_id, p.id, p.name, p.unit, p.price, c.quantity
  from public.cart_items c join public.products p on p.id = c.product_id
  where c.user_id = v_user and c.product_id = any (v_ids);

  update public.products p set stock = p.stock - c.quantity
  from public.cart_items c
  where c.user_id = v_user and c.product_id = p.id and p.id = any (v_ids);

  delete from public.cart_items where user_id = v_user and product_id = any (v_ids);

  return v_order_id;
end $$;
revoke execute on function public.place_order from public, anon;
grant execute on function public.place_order to authenticated;
```

## 4. Tests

- Two simultaneous orders for a slot with one place: one succeeds, one gets `SLOT_FULL`.
- Two simultaneous orders for the last unit of a product: one succeeds, one gets `OUT_OF_STOCK`.
- Two tabs using FIRST10 at once: only one order gets the discount.
- A direct call with a cart below Rs 199 gets `BELOW_MINIMUM`.
- A failed call leaves stock, cart and orders unchanged.
