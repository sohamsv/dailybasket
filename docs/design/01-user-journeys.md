# DailyBasket design 01: User journeys

Covers PRD §3, with rules from §2, §4, §6, §8 and §9. Items marked **(design default)** fill a point the PRD does not specify.

## 1. Shop

**Who:** visitor or shopper. **Requirements:** F2–F5, F15.

1. Open home (`/`) and pick a category, or open `/products`.
2. Search by name or filter by category.
3. Open a product (`/products/[id]`) and check its price, unit and stock status.
4. Add it to the cart.
5. Open `/cart` and change quantities or remove items. The cart is saved to the account.

| If | Then |
| --- | --- |
| Search has no results | Say so, and offer to clear the search and filter |
| A visitor adds to the cart or opens `/cart` | Send to `/login`, then return them to the same page **(design default)** |
| The product is out of stock | Disable Add to cart and show up to 2 substitutes **(design default: on the product page and in the cart)** |
| Quantity would exceed stock | Cap it at the stock level and say how many are available |
| A cart item has since sold out or been deactivated | Mark it in the cart and block checkout until it is removed **(design default)** |
| The product does not exist or is inactive | Show a "not found" page with a link to `/products` |

## 2. Order

**Who:** shopper. **Requirements:** F6, F9–F11, F16, F18, F19, F23.

1. From `/cart`, open `/checkout`.
2. Enter the address, pick a saved one, or use the current location.
3. Pick a slot for today or tomorrow.
4. Optionally apply a coupon.
5. Review the total, then complete the simulated payment.
6. The server places the order in one transaction.
7. See the confirmation on `/orders/[id]` **(design default: no separate confirmation page)**.

| If | Then |
| --- | --- |
| Item total is below Rs 199 | Disable checkout and show the amount still needed; the server also refuses |
| Location is denied or the lookup fails | Keep manual entry, with a short message |
| An address field is missing or the pincode is not 6 digits | Show the error beside the field |
| A slot is full or has started | Show it as unavailable |
| The chosen slot fills or starts before the order is placed | Refuse, refresh the slots and ask for another |
| No slot is open today or tomorrow | Say so and disable payment |
| The coupon is wrong, expired or not eligible | Explain which; the order can continue without it |
| Stock is no longer enough | Name the items and send the shopper back to the cart |
| A price changed after the page loaded | Refuse, show the new total and ask the shopper to confirm **(design default)** |
| Pay is pressed twice | Place only one order |

Any failed check saves nothing: the cart is unchanged.

## 3. Reorder

**Who:** shopper. **Requirements:** F7, F14, F21.

1. Open `/orders`.
2. Open an order, or press Buy again in the list.
3. Available items are added to the cart at current prices.
4. Review the cart, then follow the Order journey.

| If | Then |
| --- | --- |
| There are no past orders | Show an empty state with a link to `/products` |
| Some items are out of stock or inactive | Skip them and name them; offer substitutes |
| Stock is lower than the past quantity | Add what is available and say so |
| All items are unavailable | Add nothing and explain why |
| The item is already in the cart | Add to the quantity, up to stock **(design default)** |
| The order belongs to another user | Refuse, showing "not found" |

## 4. Cook

**Who:** shopper. **Requirements:** F17.

1. Open `/recipe` and type a dish.
2. The server sends the dish and product list to Gemini.
3. Review matched items and pack counts; unmatched and out-of-stock items are listed separately.
4. Untick or adjust items, then add them all in one click.

| If | Then |
| --- | --- |
| The input is empty or not a dish | Ask for a dish name |
| Nothing matches the store | Show the ingredient list only, with no add button |
| The AI returns an unknown product ID | Discard it |
| The AI fails or times out | Show a friendly message and allow a retry |
| The request limit is reached | Say when to try again and link to `/products` |

## 5. Administer

**Who:** admin. **Requirements:** F8, F10, F12, F13, F20.

1. Log in and open `/admin`.
2. **Products:** add or edit name, category, unit, price, stock, image and active flag. Changes show on the store at once.
3. **Slots:** view today's and tomorrow's slots and set each limit.
4. **Orders:** view orders grouped by date and time.
5. **Status:** move an order from Placed to Packed, Out for delivery, then Delivered.

| If | Then |
| --- | --- |
| A visitor or shopper opens an admin URL or calls an admin action | Refuse on the server |
| Price or stock is negative, or a required field is empty | Refuse and show the error beside the field |
| The image upload fails | Keep the form contents and allow a retry |
| A limit is set below the orders already booked | Keep those orders and show the slot as Full **(design default)** |
| A status change skips a step or goes backwards | Refuse **(design default)** |
| A cancelled order is selected | No status change is allowed |

## Related shopper action: cancel an order (F21)

On `/orders/[id]`, the shopper can cancel while the order is Placed and its slot has not started. The slot place and stock are restored. Otherwise the cancel button is not shown, and the server refuses the request.
