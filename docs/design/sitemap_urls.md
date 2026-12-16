# DailyBasket: Sitemap and URLs

Covers PRD §2 and §4 and requirement F13. Items marked **(design default)** fill a point the PRD does not specify.

## URL tree

```text
/
├─ products                    ?q={text}  ?category={slug}
│  └─ {id}
├─ signup                      ?next={path}
├─ login                       ?next={path}
├─ cart
├─ checkout
├─ orders
│  └─ {id}
├─ recipe                      ?tab=dish | list
└─ admin
   ├─ products
   │  ├─ new
   │  └─ {id}
   ├─ slots                    ?day=today | tomorrow
   └─ orders                   ?date=today | tomorrow | all  ?status={status}
```

`{id}` is the database id. Query values are optional and are validated; unknown values are ignored.

## 1. Pages

"Shopper" means any logged-in user, including an admin.

| Page | Path | Access | Visitor | Shopper | Admin |
| --- | --- | --- | --- | --- | --- |
| Home with categories | `/` | Everyone | View | View | View |
| Products with search and filter | `/products` | Everyone | View | View | View |
| Product detail | `/products/[id]` | Everyone | View | View | View |
| Sign up | `/signup` | Visitor | View | Go to `/` | Go to `/` |
| Log in | `/login` | Visitor | View | Go to `/` | Go to `/` |
| Cart | `/cart` | Logged in | Go to login | View | View |
| Checkout | `/checkout` | Logged in | Go to login | View | View |
| Order history | `/orders` | Logged in | Go to login | Own orders | Own orders |
| Order detail and confirmation | `/orders/[id]` | Owner | Go to login | Own order only | Own order only |
| Recipe to cart | `/recipe` | Logged in | Go to login | View | View |
| Admin dashboard | `/admin` | Admin | Go to login | Not found | View |
| Admin product list | `/admin/products` | Admin | Go to login | Not found | View |
| Add product | `/admin/products/new` | Admin | Go to login | Not found | View |
| Edit product | `/admin/products/[id]` | Admin | Go to login | Not found | View |
| Admin slots | `/admin/slots` | Admin | Go to login | Not found | View |
| Admin orders | `/admin/orders` | Admin | Go to login | Not found | View |

The four product and order sub-paths under `/admin` expand the PRD's "/admin and sub-pages" **(design default)**.

## 2. Redirect rules

- **Login required:** send to `/login?next=<path>`. After login or sign-up, return to that path.
- **Safe return:** accept `next` only if it is a path on this site; otherwise go to `/` **(design default)**.
- **After login without `next`:** go to `/` **(design default)**.
- **After sign-up:** the user is logged in at once (email confirmation off, proposed in the PRD).
- **After logout:** go to `/` **(design default)**.
- **Expired session:** treat as a visitor; an action returns the user to login and keeps the `next` path.
- **Refused pages:** another user's order, an admin page opened by a shopper, and a missing record all show the same "not found" page, so nothing reveals that they exist **(design default)**.
- **Admin viewing other orders:** done in `/admin/orders`, not `/orders/[id]` **(design default)**.

## 3. Empty cart at checkout

Opening `/checkout` with an empty cart goes to `/cart` **(design default)**. A cart below Rs 199 can open checkout from a direct link, but cannot place an order.

## 4. Where access is enforced

Hiding a link is never the protection. Each rule is checked in three places:

| Layer | Check |
| --- | --- |
| Request proxy (Next.js middleware) | Refreshes the session and redirects visitors away from private pages |
| Server page, action or route | Confirms the user, and the admin role for admin work, on every request |
| Database row-level security | Limits each user to their own rows; only admins can write products and slots |

## 5. Navigation by role

| Visitor | Shopper | Admin |
| --- | --- | --- |
| Home, Products, Log in, Sign up | Home, Products, Recipe, Cart, Orders, Log out | Shopper links plus Admin |

## 6. Checks for later testing

- A visitor opening each private path lands on login and returns after logging in.
- A shopper opening any `/admin` path sees "not found".
- A shopper opening another user's order ID sees "not found".
- A shopper calling an admin action directly is refused.
- `next` pointing to another website is ignored.

## Phase 6 pages

| Page | Path | Access | Visitor | Shopper | Admin |
| --- | --- | --- | --- | --- | --- |
| Saved items | `/wishlist` | Logged in | Go to login | View | View |
| Invoice | `/orders/[id]/invoice` | Owner | Go to login | Own order, else not found | Own order, else not found |

`/products` also accepts `sort`, `stock`, `min` and `max`. The admin dashboard `/admin` gains the sales chart, top products and a low-stock list with restock.
