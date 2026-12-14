# DailyBasket

Online grocery store with limited 2-hour delivery slots.

- Requirements: [PRD (export).md](PRD%20%28export%29.md)
- Design: [docs/design/18-overview.md](docs/design/18-overview.md)
- Decisions: [decisions.md](decisions.md)
- Plan: [TODO.md](TODO.md)

## Run locally

Needs Node 20.9 or later and Docker.

```bash
npm install
cp .env.example .env.local   # then fill in the values
npx supabase start           # local database
npm run seed                 # sample data and test accounts
npm run dev
```

## Checks

```bash
npm run lint
npm run build
npm run test:db
```
