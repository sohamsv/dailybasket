# DailyBasket design 08: Loading, empty and error states

Covers PRD §8 and §10. Wireframes are in documents [04](04-wireframes-store.md) to [07](07-wireframes-admin.md).

## 1. General rules

- **Loading:** show placeholders shaped like the content, not a full-page spinner.
- **Buttons:** while saving, show a spinner and a verb ("Saving...") and disable the button.
- **Empty:** say what is missing and offer one next step.
- **Errors:** say what happened and what to do, in plain words. Never show codes or technical details.
- **Placement:** field errors go under the field; errors about the whole action go in a banner above it; short successes use a toast.
- **Keep input:** a failed save never clears what the user typed.

## 2. Loading and empty states

| Page or area | Loading | Empty |
| --- | --- | --- |
| Home | Category and card placeholders | "No products yet." |
| Products | 8 card placeholders | No match: "No products match "{query}"." with Clear search and filter |
| Product detail | Image and text placeholders | Not found, with Browse products |
| Cart | Row placeholders | "Your basket is empty." with Browse products |
| Checkout slots | Slot placeholders | "No slots are open for today or tomorrow." |
| Saved addresses | Row placeholders | Show only the new address form |
| Orders | Row placeholders | "You haven't placed an order yet." with Browse products |
| Recipe | "Finding ingredients..." | Before searching: a short example dish |
| Admin dashboard | Card placeholders | Zeros, and "No orders today." |
| Admin products | Table placeholders | "No products found." with Add product |
| Admin slots | Table placeholders | "No slots for this day." |
| Admin orders | Group placeholders | "No orders for this date." |

## 3. Failed order rules

`place_order` returns one code for the first rule that fails, and saves nothing. The page turns the code into a message.

| Order of check | Code | Message | What the page does |
| --- | --- | --- | --- |
| 1 | `NOT_LOGGED_IN` | Please log in to place your order. | Go to login, then back to checkout |
| 2 | `ADDRESS_INVALID` | Please enter a full address and a 6-digit pincode. | Mark the fields |
| 3 | `CART_EMPTY` | Your basket is empty. | Link to cart and orders |
| 4 | `SLOT_CLOSED` | That slot has closed. Please pick another. | Reload slots |
| 5 | `SLOT_FULL` | That slot has just filled up. Please pick another. | Reload slots |
| 6 | `ITEM_UNAVAILABLE` | {items} is no longer sold. Please remove it. | Link to cart |
| 7 | `OUT_OF_STOCK` | Only {n} of {item} left. Please update your basket. | Link to cart |
| 8 | `BELOW_MINIMUM` | Add Rs {amount} more to check out. | Link to products |
| 9 | `COUPON_INVALID` | We don't recognise that code. | Show under the coupon field |
| 9 | `COUPON_EXPIRED` | This code has expired. | Show under the coupon field |
| 9 | `COUPON_NOT_FIRST` | This code is only for your first order. | Show under the coupon field |
| 9 | `COUPON_MINIMUM` | This code needs a basket above Rs 499. | Show under the coupon field |
| 10 | `PRICE_CHANGED` | Prices have changed. Your new total is Rs {total}. | Update the summary; pay again |
| Any | `UNKNOWN` | Something went wrong and no order was placed. Please try again. | Keep the form; allow retry |

If Pay is sent twice, the second request finds an empty basket. The `CART_EMPTY` message therefore links to Orders, where the first order appears.

## 4. Other errors

| Where | Cause | Message |
| --- | --- | --- |
| Sign up | Email already used | An account with this email already exists. |
| Log in | Wrong email or password | Email or password is incorrect. |
| Any private action | Session expired | Please log in again. |
| Cart | Quantity above stock | Only {n} available. |
| Cancel order | Slot started or status changed | This order can no longer be cancelled. |
| Location | Permission denied or lookup failed | We couldn't get your location. Please type your address. |
| Recipe | Not a dish | Please enter the name of a dish. |
| Recipe | AI failure or timeout | We couldn't fetch the ingredients. Please try again. |
| Recipe | Request limit reached | You've reached the recipe limit. Please try again later. |
| Admin form | Invalid value | Enter a number of 0 or more. / This field is required. |
| Admin form | Image too large or wrong type | Use a JPG, PNG or WebP image up to 2 MB. |
| Admin status | Status already changed elsewhere | This order was updated. The list has been refreshed. |
| Any page | Server or network failure | We couldn't load this page. Try again. |
| Any page | Missing or refused | Page not found. |
