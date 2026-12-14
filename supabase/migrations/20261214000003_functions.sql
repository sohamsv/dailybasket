-- Database functions. Source: docs/design 12, 13, 16 and api_spec.md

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

create function public.get_slots()
returns table (id bigint, date date, start_time time, end_time time,
               capacity integer, booked bigint, status text)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare v_now timestamp := now() at time zone 'Asia/Kolkata';
begin
  if auth.uid() is null then raise exception 'NOT_LOGGED_IN'; end if;

  insert into public.delivery_slots (date, start_time, end_time)
  select v_now::date + d, make_time(h, 0, 0), make_time(h + 2, 0, 0)
  from generate_series(0, 1) d, generate_series(8, 18, 2) h
  on conflict (date, start_time) do nothing;

  return query
  select s.id, s.date, s.start_time, s.end_time, s.capacity, count(o.id),
         case when s.date + s.start_time <= v_now then 'closed'
              when count(o.id) >= s.capacity then 'full'
              else 'open' end
  from public.delivery_slots s
  left join public.orders o on o.slot_id = s.id and o.status <> 'cancelled'
  where s.date between v_now::date and v_now::date + 1
  group by s.id
  order by s.date, s.start_time;
end $$;
revoke execute on function public.get_slots from public, anon;
grant execute on function public.get_slots to authenticated;

create function public.use_ai_request() returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return false; end if;
  perform 1 from public.profiles where id = auth.uid() for update;
  if (select count(*) from public.ai_requests
      where user_id = auth.uid()
        and (created_at at time zone 'Asia/Kolkata')::date
            = (now() at time zone 'Asia/Kolkata')::date) >= 10 then
    return false;
  end if;
  insert into public.ai_requests (user_id) values (auth.uid());
  return true;
end $$;
revoke execute on function public.use_ai_request from public, anon;
grant execute on function public.use_ai_request to authenticated;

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

-- Only logged-in users may call these; everything else is closed.
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.is_admin(), public.check_coupon(text),
  public.place_order(text, text, text, bigint, text, numeric),
  public.get_slots(), public.use_ai_request(),
  public.cancel_order(bigint), public.set_order_status(bigint, text, text)
to authenticated;
