-- Tables, indexes and triggers. Source: docs/design/data_model.md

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
