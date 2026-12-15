# DailyBasket: rules and context for Claude Code

Claude Code reads this file at the start of a session. These are the rules I gave during the build, collected here near the end of it.

@AGENTS.md

## The project

An online grocery store where shoppers pick a 2-hour delivery slot and each slot takes a limited number of orders.

- Requirements: `PRD (export).md`. Plan: `PLAN.md`. Progress: `TODO.md`. Design: `docs/design/`.
- Stack: Next.js (TypeScript, App Router), Tailwind and shadcn/ui, Supabase, Vercel, Gemini Flash, BigDataCloud, Playwright.

## How to work

- Work through one phase at a time, in the order in `TODO.md`. Show a plan for the phase and wait for approval before building.
- Start a priority level (P0, P1, P2) only when the one before it works on the live site.
- Finish the whole phase, then test once. Spend the time on code rather than on repeated test runs.
- Record every decision and change in `AUDIT_LOG.md`, and the reasons for decisions in `decisions.md`.
- Tick a box in `TODO.md` only when the work is complete and checked.
- Keep project documents professional.

## Rules that must not break

- Keys and passwords stay out of chat, Git, logs and documents. The Gemini key and Supabase service key are used only on the server.
- The database decides what is allowed: row-level security on every table, and orders change only through database functions.
- Every admin page and action checks the role on the server.
