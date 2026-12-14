# DailyBasket: Design tokens

Covers PRD §10. No brand guidelines were available, so **everything here is a proposed placeholder** until replaced.

**Direction:** fresh and calm. Green for actions, marigold for highlights, warm off-white backgrounds so product photos stand out. Version 1 is light mode only.

## 1. Colours

| Token | Hex | Use |
| --- | --- | --- |
| `background` | `#FAFAF7` | Page background |
| `card`, `popover` | `#FFFFFF` | Cards, menus, dialogs |
| `foreground` | `#1C2321` | Main text |
| `muted` | `#F1F3EE` | Quiet panels, image placeholders |
| `muted-foreground` | `#55605A` | Secondary text |
| `primary` | `#1F6B45` | Main buttons, links, selected slot |
| `primary-hover` | `#185637` | Hover and pressed state |
| `secondary` | `#E4F0E8` | Secondary buttons, category chips |
| `secondary-foreground` | `#14472E` | Text on `secondary` |
| `accent` | `#F4B740` | Offers, coupon and progress highlights |
| `destructive` | `#B3261E` | Errors, remove and cancel |
| `warning` | `#FFF4D6` | Low stock and nearly full slots |
| `warning-foreground` | `#7A4D00` | Text on `warning` |
| `border` | `#D9DED6` | Dividers and card edges (decorative) |
| `input` | `#7C877F` | Form field outlines |
| `ring` | `#1F6B45` | Keyboard focus ring |

Text on `primary` and `destructive` is `#FFFFFF`. Text on `accent` is `#1C2321`.

## 2. Contrast

Calculated with the WCAG formula. Text needs 4.5:1; field outlines and focus rings need 3:1.

| Pair | Ratio |
| --- | --- |
| `foreground` on `background` | 15.31 |
| `muted-foreground` on `muted` | 5.86 |
| White on `primary` | 6.47 |
| White on `primary-hover` | 8.66 |
| `secondary-foreground` on `secondary` | 9.10 |
| `foreground` on `accent` | 8.91 |
| White on `destructive` | 6.54 |
| `warning-foreground` on `warning` | 6.63 |
| `primary` on `background` | 6.18 |
| `input` outline on `background` | 3.57 |

`accent` is a fill colour only; never use it for text on a light background. Never show state by colour alone: add a label such as "Full" or "Out of stock".

## 3. Fonts

Both are free Google Fonts, loaded with `next/font`.

| Role | Font | Weights |
| --- | --- | --- |
| Headings and logo | Plus Jakarta Sans | 600, 700 |
| Body and controls | Inter | 400, 500, 600 |

| Style | Phone | Laptop | Line height |
| --- | --- | --- | --- |
| Page title (`h1`) | 24px | 32px | 1.25 |
| Section title (`h2`) | 20px | 24px | 1.3 |
| Card title (`h3`) | 16px | 18px | 1.4 |
| Body and inputs | 16px | 16px | 1.5 |
| Small text | 14px | 14px | 1.45 |

Prices and totals use tabular numbers so that columns line up.

## 4. Spacing, shape and layout

- **Spacing:** steps of 4px (4, 8, 12, 16, 24, 32, 48).
- **Corners:** 10px base radius; chips are fully rounded.
- **Shadows:** light shadow on menus and dialogs only; cards use a border.
- **Touch targets:** at least 44 × 44px.
- **Page width:** 1200px maximum; side padding 16px on phone, 24px on laptop.
- **Product grid:** 2 columns on phone, 3 from 768px, 4 from 1024px.
- **Focus:** 2px `ring` outline with 2px offset.

## 5. On-screen copy

| Place | Line |
| --- | --- |
| Tagline | Fresh groceries, at the time you choose. |
| Home heading | Fill your basket. Pick your slot. |
| Empty cart | Your basket is empty. |
| Below minimum | Add Rs {amount} more to check out. |
| Full slot | Full |
| Order placed | Order placed. We'll deliver in your chosen slot. |
| Payment note | Demo payment: no card details needed. |

Money is written as `Rs 199`, matching the PRD.

## 6. Theme variables

The variables are in [design-tokens.css](design-tokens.css), to be imported from `globals.css` in Phase 1.

shadcn/ui uses `accent` for hover backgrounds in menus and ghost buttons. In Phase 1, point those components to `muted` so that marigold stays a highlight.
