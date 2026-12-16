# DailyBasket: Design tokens

Covers PRD §10. No brand guidelines were available, so **everything here is a proposed placeholder** until replaced.

**Direction:** quick delivery. Bright green for actions, a yellow banner for offers, and a white header over a near-white page so product photos stand out. Version 1 is light mode only.

## 1. Colours

| Token | Hex | Use |
| --- | --- | --- |
| `background` | `#FBFCF9` | Page background |
| `card`, `popover` | `#FFFFFF` | Header, cards, menus, dialogs |
| `foreground` | `#14210F` | Main text |
| `muted` | `#F3F5F1` | Quiet panels, image placeholders |
| `muted-foreground` | `#55605A` | Secondary text |
| `primary` | `#0B7A34` | Main buttons, links, selected slot |
| `primary-hover` | `#09652B` | Hover and pressed state |
| `secondary` | `#E3F4E7` | Secondary buttons, category chips |
| `secondary-foreground` | `#0A5C28` | Text on `secondary` |
| `accent` | `#FFD21F` | Home banner and offers |
| `destructive` | `#B3261E` | Errors, remove and cancel |
| `warning` | `#FFF4D6` | Low stock and nearly full slots |
| `warning-foreground` | `#7A4D00` | Text on `warning` |
| `border` | `#E6EBE3` | Dividers and card edges (decorative) |
| `input` | `#7C877F` | Form field outlines |
| `ring` | `#0B7A34` | Keyboard focus ring |

Text on `primary` and `destructive` is `#FFFFFF`. Text on `accent` is `#14210F`.

## 2. Contrast

Calculated with the WCAG formula. Text needs 4.5:1; field outlines and focus rings need 3:1.

| Pair | Ratio |
| --- | --- |
| `foreground` on `background` | 16.26 |
| `muted-foreground` on `muted` | 5.97 |
| White on `primary` | 5.46 |
| White on `primary-hover` | 7.22 |
| `secondary-foreground` on `secondary` | 7.13 |
| `foreground` on `accent` | 11.55 |
| White on `destructive` | 6.54 |
| `warning-foreground` on `warning` | 6.63 |
| `primary` on `background` | 5.30 |
| `input` outline on `background` | 3.62 |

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
- **Corners:** 12px base radius; product cards 16px, the home banner 24px; category photos and chips are fully rounded.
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

shadcn/ui uses `accent` for hover backgrounds in menus and ghost buttons. In Phase 1, point those components to `muted` so that yellow stays a highlight.

## 7. Dark mode (Phase 6)

The same variable names with night values, in `.dark` in [design-tokens.css](design-tokens.css). The header toggle adds or removes the `dark` class on `<html>` and keeps the choice in this browser (`localStorage` key `theme`). Before a choice is made the device setting decides. A small script in the page head sets the class before the first paint, so there is no flash. Tailwind's `dark:` utilities follow the same class (`@custom-variant dark` in `globals.css`).

| Name | Value | Use |
| --- | --- | --- |
| background / foreground | #0e130f / #eef3ec | Page and text |
| card | #161d17 | Cards, header, footer |
| primary / primary-foreground | #4bd27a / #06200f | Buttons and links |
| secondary / secondary-foreground | #17301f / #a9efc3 | Chips and hover |
| muted / muted-foreground | #1b231c / #a3b0a6 | Quiet areas and text |
| destructive | #ff8f86 | Errors |
| warning / warning-foreground | #3a2c08 / #ffd98a | Notices and stars |
| border / input | #2a362c / #7f8c82 | Lines and field borders |

The yellow banner stays yellow with dark text in both modes.

| Pair | Ratio | Needed |
| --- | --- | --- |
| Text on page / on card | 16.7 / 15.3 | 4.5 |
| Primary on page / on card | 9.7 / 8.8 | 4.5 |
| Primary-foreground on primary | 8.8 | 4.5 |
| Secondary-foreground on secondary | 10.7 | 4.5 |
| Muted text on page / card / muted | 8.3 / 7.6 / 7.1 | 4.5 |
| Error text on card | 7.8 | 4.5 |
| Warning-foreground on warning | 10.1 | 4.5 |
| Field border on page / card | 5.3 / 4.9 | 3 |

The browser tests also run the contrast check on every new page in both modes.
