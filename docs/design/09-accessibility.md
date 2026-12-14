# DailyBasket design 09: Keyboard access and form labels

Covers PRD §10. Target: WCAG 2.2 level AA. Colour contrast is in [design_tokens.md](design_tokens.md).

## 1. General rules

- Use native elements: `button` for actions, `a` for navigation, `input`, `select` and `table`. Never a clickable `div`.
- Everything that works with a mouse works with a keyboard, in the order it appears on screen.
- The focus ring is always visible and never hidden behind the header or the minimum-order bar.
- The first Tab press shows a "Skip to content" link.
- Each page has one `h1`, a unique title, and `header`, `nav` and `main` regions.
- After moving to a new page, focus goes to the main heading.
- Touch targets are at least 44 × 44px, and pages work at 200% zoom.
- Motion is reduced when the device asks for it.

## 2. Keyboard behaviour

| Component | Keys | Behaviour |
| --- | --- | --- |
| Phone menu | Enter, Esc | Opens with focus inside; Esc closes it and returns focus to the menu button |
| Search | Enter | Runs the search |
| Category filter and tabs | Tab or arrows, Enter or Space | Arrows move within radio groups and tabs; chips are toggle buttons |
| Product card | Tab | Product link first, then Add |
| Quantity stepper | Tab, Enter or Space | Two buttons; focus stays put after a change. At 1, Remove is a separate control |
| Slot picker | Tab, arrows, Space | One radio group per day; closed and full slots are disabled and their status is read out |
| Dialog (cancel order) | Tab, Esc | Focus stays inside, starts on "Keep order", and returns to the trigger on close |
| Admin order details | Enter or Space | Expands and collapses, announcing which |

## 3. Form labels

Every field has a visible label. A placeholder is only an example, never the label.

| Form | Label | Type and autocomplete | Required |
| --- | --- | --- | --- |
| Sign up | Name | `text`, `name` | Yes |
| Sign up, log in | Email | `email`, `email` | Yes |
| Sign up | Password | `password`, `new-password` | Yes |
| Log in | Password | `password`, `current-password` | Yes |
| Header | Search groceries (hidden label) | `search` | No |
| Checkout | Address line | `text`, `street-address` | Yes |
| Checkout | City | `text`, `address-level2` | Yes |
| Checkout | Pincode | `text`, `postal-code`, numeric keypad | Yes |
| Checkout | Delivery slot (group) | radio buttons | Yes |
| Checkout | Coupon code | `text` | No |
| Recipe | Dish name | `text` | Yes |
| Recipe | Shopping list, one item per line | `textarea` | Yes |
| Product form | Product image | `file` | New products only |
| Product form | Name, Unit | `text` | Yes |
| Product form | Category | `select` | Yes |
| Product form | Price (Rs), Stock | `number`, minimum 0 | Yes |
| Product form | Active (visible in store) | checkbox | No |
| Admin slots | Limit for {time} | `number`, minimum 0 | Yes |
| Admin orders | Date, Status | `select` | No |

## 4. Errors and announcements

- A field error is linked with `aria-describedby`, and the field is marked `aria-invalid`.
- On a failed submit, focus moves to the first invalid field, or to the banner if no field is at fault.
- Error banners use `role="alert"`.
- Toasts, cart count changes, search result counts and loading messages use a polite live region.
- Password "show" is a button that announces whether the password is visible.

## 5. Names for icons and repeated controls

| Control | Accessible name |
| --- | --- |
| Menu button | Open menu |
| Cart link | Cart, 3 items |
| Stepper | Decrease quantity of Toor Dal / Increase quantity of Toor Dal |
| Add button | Add Toor Dal to cart |
| Remove, Edit, View | Include the product or order: Remove Toor Dal, View order 1042 |
| Product image | The product name; empty `alt` where the name sits beside it |
| Progress bar | Progress to minimum order, with "Rs 71 more needed" |

## 6. Checks before release

- Complete sign up, shopping and checkout using only the keyboard.
- Run an automated check (axe) on each page.
- Test the checkout once with a screen reader (NVDA on Windows).
- Check every page at 200% zoom and at 360px width.
