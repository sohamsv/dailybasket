# DailyBasket design 13: Delivery slot rules

Covers PRD §6, F9, F10 and F19. This SQL has been run and is covered by the database tests (local Supabase).

## 1. Rules

| Rule | Detail |
| --- | --- |
| Times (proposed) | 8–10, 10–12, 12–2, 2–4, 4–6, 6–8 |
| Time zone | All dates and times are India time (`Asia/Kolkata`), decided in the database, never by the browser or server clock |
| Days offered | Today and tomorrow |
| Closing | A slot closes at its start time |
| Capacity | 10 by default; the admin changes each slot separately |
| Counting | Every order except cancelled ones |
| Status | `closed` if started, otherwise `full` if booked ≥ limit, otherwise `open` |
| Limit below bookings | Existing orders stay; the slot shows Full |

## 2. Creating slots

Slots are created when first needed, so no scheduled job is required. Running this twice is harmless.

```sql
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
```

The function returns only counts, so shoppers never see other people's orders.

## 3. Screens

- Checkout and admin slots both call `get_slots()`.
- Open slots show `capacity − booked` places left (F19).
- Slots reload after any slot error. The final check is always in `place_order`.

## 4. Tests

- At 11:59 the 12–2 slot is open; at 12:00 it is closed.
- Just after midnight India time, "today" is the new date.
- With a limit of 1, one order makes the slot Full; cancelling it reopens the slot.
