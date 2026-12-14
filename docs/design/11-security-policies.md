# DailyBasket design 11: Row-level security

Covers PRD §2, §10 and F13. Tables are in [data_model.md](data_model.md). This SQL has been run and is covered by the database tests (local Supabase).

## 1. Summary

"Function" means the change happens only through a checked database function.

| Table | Visitor | Shopper | Admin |
| --- | --- | --- | --- |
| profiles | None | Read own; change own name | Read all |
| categories | Read | Read | Read, add, edit |
| products | Read active | Read active and items in own cart | Read all, add, edit |
| cart_items | None | Own rows | Own rows |
| addresses | None | Own rows | Own rows |
| delivery_slots | None | Read | Read; change limit |
| coupons | None | None (checked by function) | Read, add, edit |
| orders | None | Read own; place and cancel by function | Read all; status by function |
| order_items | None | Read own | Read all |
| ai_requests | None | Function | Function |

## 2. Policies

```sql
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

alter table public.profiles       enable row level security;
alter table public.categories     enable row level security;
alter table public.products       enable row level security;
alter table public.cart_items     enable row level security;
alter table public.addresses      enable row level security;
alter table public.delivery_slots enable row level security;
alter table public.coupons        enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;
alter table public.ai_requests    enable row level security;

-- profiles: only the name column can be changed, so nobody can change a role
create policy profiles_read on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy categories_read on public.categories for select using (true);
create policy categories_add on public.categories for insert to authenticated
  with check (public.is_admin());
create policy categories_edit on public.categories for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Separate policies: visitors must not need access to cart_items or is_admin().
create policy products_read_active on public.products for select using (active);
create policy products_read_admin on public.products for select to authenticated
  using (public.is_admin());
-- A shopper still sees a deactivated product that is in their cart, so it can be named.
create policy products_read_in_cart on public.products for select to authenticated
  using (exists (select 1 from public.cart_items c
                 where c.product_id = products.id and c.user_id = auth.uid()));
create policy products_add on public.products for insert to authenticated
  with check (public.is_admin());
create policy products_edit on public.products for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy cart_own on public.cart_items for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy addresses_own on public.addresses for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy slots_read on public.delivery_slots for select to authenticated using (true);
create policy slots_edit on public.delivery_slots for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy coupons_admin on public.coupons for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- No insert, update or delete policies: orders change only through functions.
create policy orders_read on public.orders for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

create policy order_items_read on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o
                 where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));

-- ai_requests has no policies: only functions can reach it.

-- Explicit table grants, so access does not depend on project defaults.
revoke all on all tables in schema public from anon, authenticated;
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;

grant select on public.categories, public.products to anon;
grant select, insert, update on public.categories, public.products, public.coupons to authenticated;
grant select, insert, update, delete on public.cart_items, public.addresses to authenticated;
grant select on public.profiles, public.delivery_slots, public.orders, public.order_items to authenticated;
grant update (name) on public.profiles to authenticated;
grant update (capacity) on public.delivery_slots to authenticated;
```

## 3. Function permissions

Every `security definer` function sets an empty `search_path` and reads the user from `auth.uid()`. Visitors can run none of them. After all functions are created, run permission is removed from everyone and given back to signed-in users only for the functions the app calls:

```sql
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function <name> to authenticated;
```

Internal helpers such as `coupon_discount` stay closed.

## 4. Tests

- A shopper cannot set their own role to `admin`.
- A shopper reading another user's order, cart or address gets no rows.
- A shopper cannot insert into `orders`, or change a price, stock or slot limit.
- A visitor can read active products and nothing about any user.
