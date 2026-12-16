-- Phase 6: wishlist, reviews, order timeline and admin sales figures.
-- Only adds tables and functions. Same rules as before: row-level security on every table,
-- and changes only through functions where a check is needed.

-- ---------------------------------------------------------------- wishlist
create table public.wishlist_items (
  user_id    uuid   not null references public.profiles (id) on delete cascade,
  product_id bigint not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);
alter table public.wishlist_items enable row level security;
create policy wishlist_own on public.wishlist_items for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke all on public.wishlist_items from anon, authenticated;
grant select, insert, delete on public.wishlist_items to authenticated;
grant all on public.wishlist_items to service_role;

-- ----------------------------------------------------------------- reviews
create table public.reviews (
  id         bigint generated always as identity primary key,
  user_id    uuid   not null references public.profiles (id) on delete cascade,
  product_id bigint not null references public.products (id) on delete cascade,
  rating     integer not null check (rating between 1 and 5),
  body       text not null default '' check (char_length(body) <= 300),
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);
create index on public.reviews (product_id, created_at desc);
alter table public.reviews enable row level security;
-- No policies and no grants: reviews are written and read only through the functions below.
revoke all on public.reviews from anon, authenticated;
grant all on public.reviews to service_role;

-- Whether this shopper has had the product delivered, so may review it.
create function public.can_review(p_product bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and exists (
    select 1 from public.orders o join public.order_items i on i.order_id = o.id
    where o.user_id = auth.uid() and o.status = 'delivered' and i.product_id = p_product)
$$;

create function public.submit_review(p_product bigint, p_rating integer, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'NOT_LOGGED_IN'; end if;
  if p_rating is null or p_rating not between 1 and 5 or char_length(coalesce(p_body, '')) > 300 then
    raise exception 'REVIEW_INVALID';
  end if;
  if not public.can_review(p_product) then raise exception 'CANNOT_REVIEW'; end if;
  insert into public.reviews (user_id, product_id, rating, body)
  values (auth.uid(), p_product, p_rating, trim(coalesce(p_body, '')))
  on conflict (user_id, product_id)
  do update set rating = excluded.rating, body = excluded.body, created_at = now();
end $$;

-- Open to visitors. Shows a first name only: no ids or emails leave the database.
create function public.get_reviews(p_product bigint)
returns table (rating integer, body text, name text, created_at timestamptz, mine boolean)
language sql stable security definer set search_path = '' as $$
  select r.rating, r.body, split_part(coalesce(p.name, 'Shopper'), ' ', 1), r.created_at,
         r.user_id = auth.uid()
  from public.reviews r left join public.profiles p on p.id = r.user_id
  where r.product_id = p_product
  order by r.created_at desc limit 20
$$;

create function public.get_ratings(p_ids bigint[])
returns table (product_id bigint, average numeric, total bigint)
language sql stable security definer set search_path = '' as $$
  select product_id, round(avg(rating), 1), count(*)
  from public.reviews where product_id = any (p_ids) group by product_id
$$;

-- ------------------------------------------------------------ order events
create table public.order_events (
  id       bigint generated always as identity primary key,
  order_id bigint not null references public.orders (id) on delete cascade,
  status   text not null,
  at       timestamptz not null default now()
);
create index on public.order_events (order_id, at);
alter table public.order_events enable row level security;
create policy order_events_read on public.order_events for select to authenticated
  using (exists (select 1 from public.orders o
                 where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));
revoke all on public.order_events from anon, authenticated;
grant select on public.order_events to authenticated;
grant all on public.order_events to service_role;

create function public.log_order_event() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.order_events (order_id, status) values (new.id, new.status);
  end if;
  return new;
end $$;
create trigger orders_events after insert or update of status on public.orders
  for each row execute function public.log_order_event();

insert into public.order_events (order_id, status, at)
select id, 'placed', created_at from public.orders;

-- ------------------------------------------------------------- admin sales
create function public.admin_sales(p_days integer default 7)
returns table (kind text, label text, order_count bigint, amount numeric)
language plpgsql stable security definer set search_path = '' as $$
declare v_today date := (now() at time zone 'Asia/Kolkata')::date;
begin
  if not public.is_admin() then raise exception 'FORBIDDEN'; end if;
  p_days := least(greatest(coalesce(p_days, 7), 1), 31);

  return query
  select 'day'::text, g.d::text, count(o.id), coalesce(sum(o.total), 0)
  from (select v_today - n as d from generate_series(0, p_days - 1) n) g
  left join public.orders o
    on (o.created_at at time zone 'Asia/Kolkata')::date = g.d and o.status <> 'cancelled'
  group by g.d order by g.d;

  return query
  select 'product'::text, i.name, sum(i.quantity)::bigint, sum(i.price * i.quantity)
  from public.order_items i join public.orders o on o.id = i.order_id
  where o.status <> 'cancelled'
  group by i.name order by sum(i.quantity) desc, i.name limit 5;
end $$;

-- ------------------------------------------------------------------ grants
revoke execute on function public.can_review, public.submit_review, public.get_reviews,
  public.get_ratings, public.log_order_event, public.admin_sales from public, anon, authenticated;
grant execute on function public.get_reviews(bigint), public.get_ratings(bigint[]) to anon, authenticated;
grant execute on function public.can_review(bigint), public.submit_review(bigint, integer, text),
  public.admin_sales(integer) to authenticated;
