# DailyBasket: Data model

Covers PRD §7. The nine PRD tables plus `ai_requests`, which the AI request limit needs. This SQL becomes a migration in Phase 1 (Foundation); it has been run on a local Supabase.

## 1. Relationships

```text
auth.users ─1:1─ profiles ─┬─< cart_items >── products >── categories
                           ├─< addresses          │
                           ├─< ai_requests        │
                           └─< orders ─< order_items
                                 │  │
                    delivery_slots  coupons
```

## 2. Fields

PK is the primary key, FK a reference to another table. Money is in rupees with two decimals.

| Table | Field | Type | Rules and meaning |
| --- | --- | --- | --- |
| profiles | id | uuid | PK, same as the login account |
| profiles | name | text | 1 to 80 characters |
| profiles | role | text | `user` or `admin` |
| profiles | created_at | timestamptz | Set automatically |
| categories | id | bigint | PK |
| categories | name, slug | text | Unique |
| products | id | bigint | PK |
| products | category_id | bigint | FK categories |
| products | name | text | 1 to 120 characters |
| products | unit | text | Pack size, such as `1 kg` |
| products | price | numeric | 0 or more |
| products | stock | integer | 0 or more |
| products | image | text | Storage path; may be empty |
| products | active | boolean | False hides the product |
| products | created_at | timestamptz | Set automatically |
| cart_items | user_id, product_id | uuid, bigint | PK together: one row per user and product |
| cart_items | quantity | integer | Above 0, not above stock |
| addresses | id | bigint | PK |
| addresses | user_id | uuid | FK profiles |
| addresses | line, city, pincode | text | Pincode is 6 digits |
| addresses | created_at | timestamptz | Set automatically |
| delivery_slots | id | bigint | PK |
| delivery_slots | date, start_time, end_time | date, time | India time; date and start are unique together |
| delivery_slots | capacity | integer | Default 10 |
| coupons | id | bigint | PK |
| coupons | code | text | Unique, upper case |
| coupons | percent | integer | 1 to 100 |
| coupons | minimum | numeric | Subtotal must be above this |
| coupons | expiry | date | Last valid day |
| coupons | active | boolean | |
| orders | id | bigint | PK |
| orders | number | bigint | Short order number shown to people |
| orders | user_id, slot_id | uuid, bigint | FK profiles, delivery_slots |
| orders | coupon_id | bigint | FK coupons; empty if none |
| orders | address_line, city, pincode | text | Copy of the address used |
| orders | subtotal, discount, total | numeric | total = subtotal − discount |
| orders | status | text | `placed`, `packed`, `out_for_delivery`, `delivered`, `cancelled` |
| orders | created_at | timestamptz | When the order was placed |
| order_items | id | bigint | PK |
| order_items | order_id, product_id | bigint | FK; unique together |
| order_items | name, unit, price | text, text, numeric | Copied at the time of order |
| order_items | quantity | integer | Above 0 |
| ai_requests | id | bigint | PK |
| ai_requests | user_id | uuid | FK profiles |
| ai_requests | created_at | timestamptz | Used for the daily limit |

## 3. Tables (SQL)

```sql
create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  name       text not null check (length(trim(name)) between 1 and 80),
  role       text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create table public.categories (
  id   bigint generated always as identity primary key,
  name text not null unique,
  slug text not null unique
);

create table public.products (
  id          bigint generated always as identity primary key,
  category_id bigint not null references public.categories (id),
  name        text not null check (length(trim(name)) between 1 and 120),
  unit        text not null check (unit ~ '^[0-9]+(\.[0-9]+)? (g|kg|ml|L|pcs)$'),
  price       numeric(10,2) not null check (price >= 0),
  stock       integer not null check (stock >= 0),
  image       text,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

create table public.cart_items (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  product_id bigint not null references public.products (id),
  quantity   integer not null check (quantity > 0),
  primary key (user_id, product_id)
);

create table public.addresses (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  line       text not null check (length(trim(line)) between 3 and 200),
  city       text not null check (length(trim(city)) between 2 and 80),
  pincode    text not null check (pincode ~ '^[0-9]{6}$'),
  created_at timestamptz not null default now()
);

create table public.delivery_slots (
  id         bigint generated always as identity primary key,
  date       date not null,
  start_time time not null,
  end_time   time not null,
  capacity   integer not null default 10 check (capacity >= 0),
  unique (date, start_time),
  check (end_time > start_time)
);

create table public.coupons (
  id      bigint generated always as identity primary key,
  code    text not null unique check (code = upper(code)),
  percent integer not null check (percent between 1 and 100),
  minimum numeric(10,2) not null default 0,   -- subtotal must be above this
  expiry  date not null,                      -- last valid day, India time
  active  boolean not null default true
);

create table public.orders (
  id           bigint generated always as identity primary key,
  number       bigint generated always as identity (start with 1001) unique,
  user_id      uuid not null references public.profiles (id),
  slot_id      bigint not null references public.delivery_slots (id),
  coupon_id    bigint references public.coupons (id),
  address_line text not null,
  city         text not null,
  pincode      text not null,
  subtotal     numeric(10,2) not null check (subtotal >= 0),
  discount     numeric(10,2) not null default 0 check (discount >= 0),
  total        numeric(10,2) not null,
  status       text not null default 'placed'
    check (status in ('placed', 'packed', 'out_for_delivery', 'delivered', 'cancelled')),
  created_at   timestamptz not null default now(),
  check (total = subtotal - discount)
);

create table public.order_items (
  id         bigint generated always as identity primary key,
  order_id   bigint not null references public.orders (id) on delete cascade,
  product_id bigint not null references public.products (id),
  name       text not null,
  unit       text not null,
  price      numeric(10,2) not null,
  quantity   integer not null check (quantity > 0),
  unique (order_id, product_id)
);

create table public.ai_requests (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index on public.products (category_id);
create index on public.orders (user_id, created_at desc);
create index on public.orders (slot_id) where status <> 'cancelled';
create index on public.ai_requests (user_id, created_at);
```

## 4. Triggers

```sql
-- Every new login account gets a profile. The role is never read from sign-up data.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(nullif(left(trim(new.raw_user_meta_data ->> 'name'), 80), ''), 'Shopper'));
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Cart quantity cannot exceed stock.
create function public.check_cart_stock() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_stock integer;
begin
  select stock into v_stock from public.products where id = new.product_id and active;
  if not found then raise exception 'ITEM_UNAVAILABLE'; end if;
  if new.quantity > v_stock then
    raise exception 'OUT_OF_STOCK' using detail = v_stock::text;
  end if;
  return new;
end $$;

create trigger cart_stock before insert or update on public.cart_items
for each row execute function public.check_cart_stock();
```

## 5. Notes

- Order lines and the order address are copies, so later edits never change past orders.
- Products are deactivated, not deleted.
- The `unit` format is fixed so that recipe amounts can be turned into pack counts.
- Admin accounts are made by setting `role = 'admin'` in the Supabase SQL editor or the seed script.

## 6. Seed data

6 categories, at least 40 products (one with stock 0), one admin, one shopper, and coupon `FIRST10` (10%, minimum 499, expiry 2027-03-31, a proposed date).

## 7. Phase 6 tables

All have row-level security. SQL: [20261216000001_extras.sql](../../supabase/migrations/20261216000001_extras.sql).

| Table | Columns | Access |
| --- | --- | --- |
| `wishlist_items` | user_id, product_id (together the key), created_at | Own rows: read, add, remove |
| `reviews` | id, user_id, product_id, rating 1 to 5, body up to 300, created_at; one per user and product | No direct access; only the functions in [api_spec](api_spec.md) |
| `order_events` | id, order_id, status, at | Read: the order's owner or an admin. Written only by a trigger on `orders` when an order is placed or its status changes. Orders that existed before got a "placed" row from their creation time |
