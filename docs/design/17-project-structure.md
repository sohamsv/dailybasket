# DailyBasket design 17: Folders and environment variables

Covers PRD §10 and §11. Next.js App Router with TypeScript.

## 1. Folders

```text
/
├─ docs/design/            design documents
├─ supabase/
│  ├─ migrations/          tables, policies, functions
│  └─ seed.ts              sample data and test accounts
├─ src/
│  ├─ app/
│  │  ├─ (store)/          /, /products, /products/[id]
│  │  ├─ (auth)/           /login, /signup
│  │  ├─ (account)/        /cart, /checkout, /orders, /orders/[id], /recipe
│  │  └─ admin/            dashboard, products, slots, orders
│  ├─ actions/             server actions, one file per area
│  ├─ components/          ui/ (shadcn), store/, checkout/, admin/
│  ├─ lib/
│  │  ├─ supabase/         browser and server clients
│  │  ├─ auth.ts           requireUser(), requireAdmin()
│  │  ├─ gemini.ts         server only
│  │  ├─ validation.ts     Zod schemas
│  │  └─ errors.ts         codes and messages
│  └─ proxy.ts             session refresh and redirects (middleware)
├─ tests/                  Playwright
├─ .env.example
└─ README.md
```

## 2. Environment variables

| Variable | Visible to browser | Used for |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase address |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes (safe with row-level security) | Public key |
| `SUPABASE_SERVICE_ROLE_KEY` | **No** | Seed script only; bypasses security |
| `GEMINI_API_KEY` | **No** | Recipe to cart |
| `GEMINI_MODEL` | **No** | Model name |

- Real values go in `.env.local` and in Vercel settings. Only `.env.example`, with empty values, is committed.
- `gemini.ts` imports `server-only`, so a browser import fails the build.
- The BigDataCloud browser lookup is expected to need no key; confirm during setup.

## 3. Setup note

`create-next-app` expects an empty folder, and this one already holds documents. Create the app in a temporary folder and move it here, keeping the existing files.
