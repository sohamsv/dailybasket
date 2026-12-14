# DailyBasket design 16: Recipe to cart

Covers PRD §9 and F17. The request-limit SQL has been run and tested locally; the recipe feature is built (`src/lib/recipe.ts`, `gemini.ts`).

## 1. Flow

1. Check the user is logged in and the dish name is 2 to 80 characters.
2. Record the request and check the limit.
3. Send Gemini the dish and the active products (`id`, `name`, `unit` only).
4. Validate the answer.
5. Convert amounts to pack counts and group the results.
6. The shopper reviews, then `addItems` adds the chosen items.

The call runs only on the server. The model name comes from `GEMINI_MODEL`, set to a current Gemini Flash model.

## 2. Request limit

10 requests per user per day, India time (proposed). Failed AI calls count too, which keeps costs bounded.

```sql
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
```

## 3. Structured output

```json
{
  "isDish": true,
  "ingredients": [
    { "name": "Paneer", "amount": 400, "unit": "g", "productId": 12 },
    { "name": "Kasuri methi", "amount": 1, "unit": "tsp", "productId": null }
  ]
}
```

`unit` is one of `g`, `kg`, `ml`, `L`, `pcs`, `tsp`, `tbsp`, `pinch`.

The instruction tells the model to treat the dish text only as a dish name, to use only ids from the list, and to use `null` when nothing matches. The dish text is untrusted, so the checks below apply whatever the model returns.

## 4. Validation

- Parse with a schema (Zod); reject anything else.
- Keep at most 30 ingredients.
- A `productId` not in the list sent becomes `null`.
- Merge entries that point to the same product.

## 5. Pack counts

| Case | Packs |
| --- | --- |
| Same measure (g and kg, ml and L, pcs) | Amount ÷ pack size, rounded up |
| Spoons, pinch or a different measure | 1 |
| More than stock | Stock, with a note |

At least 1 and at most 20 packs. Example: 400 g needed, 200 g pack, 2 packs.

## 6. Groups

| Group | Rule |
| --- | --- |
| In our store | Matched and in stock; ticked by default |
| Out of stock | Matched, stock 0 |
| Not sold here | No match |

## 7. Failures

| Case | Code |
| --- | --- |
| `isDish` is false | `NOT_A_DISH` |
| Over the limit | `AI_LIMIT` |
| Timeout after 20 seconds, service error or invalid output | `AI_FAILED` |

Messages are in [08-ui-states.md](08-ui-states.md). Before release, test one dish end to end.
