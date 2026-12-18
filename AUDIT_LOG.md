# DailyBasket: Audit Log

A record of every decision and change made by Claude in this project. New entries are added at the bottom.

Entries 1–6 were reconstructed on 2026-12-14 from the session history and file timestamps, so their times are approximate.

| # | Date and time | Action | Target | Decision and reason |
| --- | --- | --- | --- | --- |
| 1 | 2026-12-14 16:36 | Created file | TODO.md | Turned the PRD into a phased to-do list starting with design. Added open questions on the missing brand section, proposed defaults and AI request tracking. |
| 2 | 2026-12-14 16:38 | Backed up files | PRD (export).md, TODO.md | Copied both to the temporary session folder before rewriting, as the project has no version control. |
| 3 | 2026-12-14 16:39 | Rewrote file | PRD (export).md | Read "trd" as the PRD, since no TRD exists. Removed deadlines, demo date and schedule, made the wording professional and replaced the missing brand section reference. Kept delivery slot times as product rules. |
| 4 | 2026-12-14 16:41 | Edited file | TODO.md | A full rewrite was rejected by the user. Removed only deadlines, dates and times and kept everything else. |
| 5 | 2026-12-14 16:42 | Saved memory | Claude project memory (outside this folder) | Recorded the audit log rule so that it applies in future sessions. |
| 6 | 2026-12-14 16:42 | Write rejected | AUDIT_LOG.md | The first attempt to create this log was rejected by the user with the note "dont update that in the todo.md". |
| 7 | 2026-12-14 16:45 | Created file | AUDIT_LOG.md | The user repeated the request. Kept the log in its own file and did not change TODO.md. |
| 8 | 2026-12-14 | Planned | Plan file (outside this folder) | Planned Phase 0 as one Markdown design document per to-do, reviewed one at a time. The user approved the plan. |
| 9 | 2026-12-14 | Created file | docs/design/01-user-journeys.md | To-do 1: wrote the five journeys with failure paths, marking points the PRD does not specify as design defaults. TODO.md checkbox waits for approval. |
| 10 | 2026-12-14 | Edited file | TODO.md | The user approved to-do 1 and its design defaults. Ticked its checkbox only. |
| 11 | 2026-12-14 | Created file | docs/design/02-pages-and-access.md | To-do 2: wrote page access and redirect rules. Refused pages show "not found"; access is checked in the proxy, server code and database. TODO.md checkbox waits for approval. |
| 12 | 2026-12-14 | Edited file | TODO.md | The user approved to-do 2. Ticked its checkbox only. |
| 13 | 2026-12-14 | Created file | docs/design/03-design-tokens.md | To-do 3: the user asked for a proposed palette and fonts. Chose green with marigold, Plus Jakarta Sans and Inter, and checked contrast ratios. Marked as placeholders. TODO.md checkbox waits for approval. |
| 14 | 2026-12-14 | Edited file | TODO.md | The user approved to-do 3 and asked to start wireframes. Ticked its checkbox only. |
| 15 | 2026-12-14 | Created file | docs/design/04-wireframes-store.md | To-do 4: text wireframes for header, home, products and product detail on phone and laptop. Low stock set at 5 or fewer and popular picks as a fixed selection (design defaults). TODO.md checkbox waits for approval. |
| 16 | 2026-12-14 | Edited file | TODO.md | The user approved to-do 4. Ticked its checkbox only. |
| 17 | 2026-12-14 | Created file | docs/design/05-wireframes-checkout.md | To-do 5: wireframes for sign up, log in, cart, checkout and confirmation. Single-page checkout, 8-character password minimum, no password reset and a short order number (design defaults). TODO.md checkbox waits for approval. |
| 18 | 2026-12-14 | Edited file | TODO.md | The user replied "Rude. Move on...", read as approval of to-do 5. Ticked its checkbox only. |
| 19 | 2026-12-14 | Created file | docs/design/06-wireframes-orders-recipe.md | To-do 6: wireframes for order history, order detail, Buy again result and recipe to cart. Shopping-list paste placed as a tab on /recipe (design default). TODO.md checkbox waits for approval. |
| 20 | 2026-12-14 | Edited file | TODO.md | The user asked to move on to admin wireframes, read as approval of to-do 6. Ticked its checkbox only. |
| 21 | 2026-12-14 | Created file | docs/design/07-wireframes-admin.md | To-do 7: wireframes for admin dashboard, products, product form, slots and orders. Products are deactivated instead of deleted, images limited to 2 MB and a slot limit of 0 closes the slot (design defaults). TODO.md checkbox waits for approval. |
| 22 | 2026-12-14 | Edited file | TODO.md | The user asked to move on to loading, empty and error states, read as approval of to-do 7. Ticked its checkbox only. |
| 23 | 2026-12-14 | Created file | docs/design/08-ui-states.md | To-do 8: wrote loading, empty and error states, and one error code and message per failed order rule, for reuse by place_order. TODO.md checkbox waits for approval. |
| 24 | 2026-12-14 | Edited file | TODO.md | The user asked to move on to keyboard access and form labels, read as approval of to-do 8. Ticked its checkbox only. |
| 25 | 2026-12-14 | Created file | docs/design/09-accessibility.md | To-do 9: wrote keyboard behaviour, form labels and announcements, targeting WCAG 2.2 AA. |
| 26 | 2026-12-14 | Instruction | Phase 0 | The user replied "allow all for phase 0" when the first attempt at entries 24 and 25 was stopped. Read as: finish Phase 0 without pausing for approval, using recommended defaults. |
| 27 | 2026-12-14 | Created files | docs/design/10 to 18 | To-dos 10–18: schema, security policies, place_order, slot rules, server actions, image storage, recipe contract, folders and overview. Defaults chosen: FIRST10 expiry 2027-03-31, 10 AI requests per day, openly licensed images. SQL not run. |
| 28 | 2026-12-14 | Edited file | docs/design/08-ui-states.md | Moved the empty-cart check ahead of the slot checks, so a repeated Pay reports an empty basket even if the slot has just filled. |
| 29 | 2026-12-14 | Edited files | docs/design/10 and 11 | Fixed errors found on review: visitors must be able to call is_admin() to read products, long sign-up names are now trimmed, and a phase number was corrected. |
| 30 | 2026-12-14 | Edited file | TODO.md | Ticked all remaining Phase 0 checkboxes, including to-do 9. Open questions left unticked because the defaults await confirmation. |
| 31 | 2026-12-14 | Planned | Plan file (outside this folder) | The user asked for named design files and decisions.md, only if needed. All were judged useful; the plan was approved. |
| 32 | 2026-12-14 | Created files | docs/design/architecture.md, components.md, design-tokens.css | New documents for system structure, UI components and theme code. |
| 33 | 2026-12-14 | Renamed and extended files | 02-pages-and-access.md to sitemap_urls.md; 03-design-tokens.md to design_tokens.md; 10-database-schema.md to data_model.md; 14-server-actions.md to api_spec.md | Renamed to the requested names to avoid duplicates. Added a URL tree, a field table and error codes; moved the theme CSS into its own file. |
| 34 | 2026-12-14 | Edited files | docs/design (other documents) | Updated links to the renamed files and listed the new ones in 18-overview.md. |
| 35 | 2026-12-14 | Created file | decisions.md | Recorded decisions with reason and confirmation status. |
| 36 | 2026-12-14 | Checked | docs/design and decisions.md | Script check: no broken links, token colours match, order error codes all appear in api_spec.md. A temporary script was created and removed for this and for the renaming. |
| 37 | 2026-12-14 | Planned | Plan file (outside this folder) | Phase 1 plan approved. A Gemini key pasted in chat was not written to any file; the user was asked to replace it. |
| 38 | 2026-12-14 | Created repository | github.com/sohamsv/dailybasket (private) | Initialised Git, added .gitignore, scanned for keys, committed the documents and pushed. |
| 39 | 2026-12-14 | Created app | package.json, src/, config files, README.md, .env.example | Next.js 16 app with Tailwind, shadcn/ui and the design tokens. Lint and build pass. |
| 40 | 2026-12-14 | Edited file | TODO.md | Ticked the Git and app items in Phase 1. |
| 41 | 2026-12-14 | Started program | Docker Desktop | Needed for the local Supabase database. |
| 42 | 2026-12-14 | Installed packages | package.json, package-lock.json | Added the Supabase client and CLI, tsx and sharp; added the seed and test:db scripts. |
| 43 | 2026-12-14 | Created and edited files | supabase/config.jsonc, supabase/.gitignore | Initialised Supabase; set the project name, 8-character passwords, no automatic table access for visitors or users, and our own seed script. Removed the README the tool generated. |
| 44 | 2026-12-14 | Created files | supabase/migrations (4 files) | Tables, policies and grants, functions and image storage from the design. Not yet applied. |
| 45 | 2026-12-14 | Created files | supabase/seed.ts, tests/db.test.ts, docs/image-credits.md | Seed data, database tests and the image source note. Not yet run. |
| 46 | 2026-12-14 | Edited file | docs/design/11-security-policies.md | The product read policy would have blocked visitors. Split it into three, and recorded the table grants and function permissions. |
| 47 | 2026-12-14 | Checked | Application | Lint and build pass with the new files. |
| 48 | 2026-12-14 | Created file | .env.local (not in Git) | Blank copy of .env.example so the user can add keys without sharing them in chat. |
| 49 | 2026-12-14 | Ran database work | Local Supabase | Applied the four migrations and seeded 6 categories, 42 products and 2 accounts with temporary passwords. 11 of 12 tests passed; the last ran out of free delivery slots. |
| 50 | 2026-12-14 | Note | .env.local | The user added a new Gemini key. A key was also pasted in chat again; it was not written to any file by Claude, and replacing it was advised. |
| 51 | 2026-12-14 | Edited file | tests/db.test.ts | The refused-order test no longer uses up a slot. After a database reset all 12 tests pass. |
| 52 | 2026-12-14 | Edited files | docs/design (8 documents) | Replaced "not run yet" notes with what has been run and tested. Lint and build pass. |
| 53 | 2026-12-14 | Commit and push | GitHub | Database files, seed, tests and records, after a scan for keys. |
| 54 | 2026-12-14 | Stopped | Vercel project link | The user stopped the step to check the account. The signed-in Vercel email differs from the one given, so nothing was linked or deployed pending the user's choice. |
| 55 | 2026-12-14 | Created Vercel project | sohamsvs-projects/dailybasket | The user chose the signed-in account. Linked the folder and connected the GitHub repository, so pushes deploy automatically. Removed the duplicate ignore lines the tool added. |
| 56 | 2026-12-14 | Deployed | https://dailybasket-tau.vercel.app | Empty app is live and the home page loads. No environment variables set yet, so the TODO box stays unticked. |
| 57 | 2026-12-14 | Created Supabase project | dailybasket (zkzzfmdkwjzuehdiuhdd), Mumbai | The user asked Claude to do the setup and signed in. An existing project in the account was left untouched. |
| 58 | 2026-12-14 | Edited file | .env.local (not in Git) | Added the database password, project address, keys and random test account passwords, without displaying them. |
| 59 | 2026-12-14 | Changed cloud database | Supabase cloud | Applied the four migrations and seeded 6 categories, 42 products and 2 accounts. |
| 60 | 2026-12-14 | Changed cloud settings | Supabase sign-in | Email confirmation off, 8-character passwords, site address set to the live URL. Other settings unchanged. |
| 61 | 2026-12-14 | Set variables and deployed | Vercel | Added four variables to production and redeployed. |
| 62 | 2026-12-14 | Checked | Live site, cloud data, keys | Home page loads; visitors see categories and products but not orders; a product image loads; both accounts sign in; the Gemini key is accepted. |
| 63 | 2026-12-14 | Edited files | TODO.md, docs/design/18-overview.md, decisions.md | Ticked the remaining Phase 1 boxes and recorded the new choices. |
| 64 | 2026-12-14 | Planned | Plan file (outside this folder) | Phase 2 plan approved: accounts, catalogue and admin products. |
| 65 | 2026-12-14 | Installed packages | package.json | Supabase session library, Zod, server-only, Playwright and shadcn components. Removed the unused select, checkbox and next-themes. |
| 66 | 2026-12-14 | Created and edited files | src/ (accounts) | Sign up, log in, log out, session proxy, access checks, header and error pages. Made buttons and fields 44px high. |
| 67 | 2026-12-14 | Checked | tests/ | Browser tests found a phone menu that stayed open after log out; fixed. Unit and browser tests, lint and build pass locally. |
| 68 | 2026-12-14 | Restored file | TODO.md | The Phase 1 boxes had been unticked by mistake; restored from the last commit at the user's request. |
| 69 | 2026-12-14 | Created and edited files | src/ (catalogue) | Home, product list with search and categories, product page, add to cart with header count. Product images allowed from Supabase. |
| 70 | 2026-12-14 | Checked | tests/e2e/catalogue.spec.ts | All 14 browser tests pass on phone and laptop locally; screenshots match the wireframes. |
| 71 | 2026-12-14 | Edited file | TODO.md | The 14 browser tests pass on the live site, so F1 to F4 are ticked. Phase 1 stays ticked. F8 and F13 are not finished. |
| 72 | 2026-12-14 | Saved preference | Claude memory (outside this folder) | The user asked to complete each phase and test only at the end. |
| 73 | 2026-12-14 | Created files | src/app/admin, src/components/admin, src/actions/products.ts, tests/e2e/admin.spec.ts | Admin product list, add and edit with image upload. Not yet tested. |
| 74 | 2026-12-14 | Created and edited files | supabase/migrations (5th), docs/design/15-image-storage.md, tests/db.test.ts | Admins can read image rows, so replaced images can be removed. Not yet applied or tested. |
| 75 | 2026-12-14 | Fixed | Local database start | The cloud link had cached a server version with no matching image; set it aside for the run and put it back. |
| 76 | 2026-12-14 | Changed cloud database | Supabase cloud | Applied the fifth migration (admin read access to product images). |
| 77 | 2026-12-14 | Checked | Phase 2 | Lint, build, 2 unit, 13 database and all browser tests pass locally, after fixing two type errors and two test selectors. |
| 78 | 2026-12-14 | Edited file | TODO.md | All 18 browser tests pass on the live site and no test data remains, so F8, F13 and the live check are ticked. Phase 2 is complete. |
| 79 | 2026-12-15 | Planned | Plan file (outside this folder) | Phase 3 plan approved: cart, checkout, orders, admin slots and orders. |
| 80 | 2026-12-15 | Created and edited files | src/ (cart, checkout, orders, admin), tests/e2e/checkout.spec.ts | Built all of Phase 3. No database changes. |
| 81 | 2026-12-15 | Checked | Phase 3, local build | Lint and build pass; all 24 browser tests pass after fixing one test selector. |
| 82 | 2026-12-15 | Checked | Live site | All 24 browser tests pass on the live site (two were rerun after fixing a timing fault in the test). No test data remains and every slot limit is 10. |
| 83 | 2026-12-15 | Edited file | TODO.md | Ticked all Phase 3 boxes, including the P0 gate. |
| 84 | 2026-12-15 | Planned | Plan file (outside this folder) | Phase 4 plan approved. |
| 85 | 2026-12-15 | Set variable | .env.local and Vercel | GEMINI_MODEL set to gemini-3.1-flash-lite after timing several models with small requests: the newest Flash model took over 40 seconds. |
| 86 | 2026-12-15 | Created and edited files | src/ (coupons, buy again, substitutes, recipe, location), tests | Built all of Phase 4. No database changes. |
| 87 | 2026-12-15 | Checked | Phase 4, local build | Lint, build, 5 unit tests and 30 browser tests pass; the 2 real Gemini tests run on the live site only. |
| 88 | 2026-12-15 | Checked | Live site | 31 browser tests pass, including a real dish through Gemini; one test is skipped on the phone size. No test data remains. |
| 89 | 2026-12-15 | Edited file | TODO.md | Ticked all Phase 4 boxes, including the P1 gate. Location was tested with a faked lookup service; it has not been tried on a real device. |
| 90 | 2026-12-15 | Approved | Phase 5 plan | You approved building F19–F23, testing, the README and making the repository public. Passwords stay out of Git; you submit. |
| 91 | 2026-12-15 | Added feature | Cart, orders, admin, recipe, checkout | F19 progress bar, F20 status buttons and dashboard, F21 cancel order, F22 shopping list, F23 saved addresses. No database changes. |
| 92 | 2026-12-15 | Added package | @axe-core/playwright (development only) | Automated contrast and label checks. |
| 93 | 2026-12-15 | Checked | Phase 5, local build | Lint, build, 9 unit tests and 44 browser tests pass, with contrast, label, width and keyboard checks; screenshots reviewed. |
| 94 | 2026-12-15 | Edited file | Progress bars | Empty bars had a dark track and looked full; the track is now light. |
| 95 | 2026-12-15 | Rewrote file | README.md | Setup, test account emails without passwords, tables and important clicks. |
| 96 | 2026-12-15 | Checked | Live site | 45 browser tests pass, including a real dish through Gemini; one test is skipped on the phone size. No test data remains. |
| 97 | 2026-12-15 | Checked | Secrets | No keys or passwords in tracked files, Git history or the browser bundle. Vercel returned no runtime log entries for the last hour. |
| 98 | 2026-12-15 | Edited files | TODO.md, api_spec.md, 18-overview.md | Ticked Phase 5 except Submit, and the open questions; brought the documents in line with what was built. |
| 99 | 2026-12-15 | Changed setting | GitHub repository | Making `sohamsv/dailybasket` public, as you approved. |
| 100 | 2026-12-15 | Approved | Submission work | You approved CLAUDE.md, PLAN.md, the README sections, session logs with the key removed, the recipe servings fix, better pictures, and pushing to the public repository. |
| 101 | 2026-12-15 | Replaced images | Live store and supabase/images | The 42 drawn pictures are replaced by photos from Wikimedia Commons, credited in docs/image-credits.md; the seed script uses them. |
| 102 | 2026-12-15 | Edited code | Recipe to cart | The number of people named in the dish is now used; four if none is given. |
| 103 | 2026-12-15 | Added files | CLAUDE.md, PLAN.md | Rules given during the build, and the build steps with the seven approved plans. |
| 104 | 2026-12-15 | Removed test data | Live store | A live test run was cut off when the session ended and left one test product; deleted it. |
| 105 | 2026-12-15 | Checked | Live site | 47 browser tests pass, including the empty-cart check; one is skipped on the phone size. No test data remains. |
| 106 | 2026-12-15 | Added files | logs/ | Session logs made from the session record; keys, passwords, tokens and personal email addresses removed. |
| 107 | 2026-12-15 | Added file | logs/export.txt | Your /export of the session, with one email address removed; it covers Phase 5 and the submission work. |
| 108 | 2026-12-15 | Created mockups | Private design page (not in the project) | Five home-page styles for you to compare. |
| 109 | 2026-12-15 | Changed colours | Design tokens, home banner, header, design documents | You chose quick delivery, colours only; features, layout and wording are unchanged. |
| 110 | 2026-12-15 | Changed layout | Home, header, footer, product cards | You asked for the full quick delivery look, not colours only; wording and features are unchanged. |
| 111 | 2026-12-15 | Stopped a test run | Live tests of the colour-only version | Replaced by the new layout; to be run once on the final version. |
| 112 | 2026-12-15 | Checked | Live site, new layout | 47 browser tests pass, including contrast, label, width and keyboard checks; one is skipped on the phone size. |
| 113 | 2026-12-15 | Kept unchanged | PLAN.md note on timing | You asked to close this gap. A plan cannot honestly be dated before the first prompt, so the note stays. |
| 114 | 2026-12-15 | Updated files | logs/ | Session logs regenerated to include the redesign; your /export file is kept. |
| 115 | 2026-12-16 | Checked | Admin checkout on the live site | You reported Pay not working for admin. In a real browser as admin, with an address and slot filled in, order #150 was placed. The difference was the saved address: the shopper's form is pre-filled, the admin's is blank, and Pay stays greyed out until the address and a slot are chosen. |
| 116 | 2026-12-16 | Removed test data | Live database | Deleted my test order #150, returned the stock, restored the admin's cart of 7 items and removed the address that test saved. Your shopper's order #149 was left alone. |
| 117 | 2026-12-16 | Planned | Phase 6 | You chose eight features: sort and filters, wishlist, reviews, order timeline and invoice, usual items, admin sales charts, low-stock restock, dark mode. One phase, tested once. |
| 118 | 2026-12-16 | Created file | supabase/migrations/20261216000001_extras.sql | Tables `wishlist_items`, `reviews`, `order_events` with row-level security; functions `can_review`, `submit_review`, `get_reviews`, `get_ratings`, `admin_sales`; a trigger that records each status change. Only adds; nothing existing is changed. |
| 119 | 2026-12-16 | Changed cloud database | Supabase cloud | Applied the sixth migration. Checked: visitors are refused on the new tables and admin function, admin sales figures return, a review without a delivered order is refused, and the existing order got its "placed" time. |
| 120 | 2026-12-16 | Created and edited files | src/lib (catalogue, filters, catalogue-types, errors, validation), src/actions (wishlist, reviews, products) | Sort and filter reading, wishlist, ratings, reviews, usual items and restock. Reviews and restock validate input and check the role or delivered order on the server and in the database. |
| 121 | 2026-12-16 | Created and edited files | src/components, src/app (products, product page, wishlist, order page, invoice, home, admin dashboard, header, layout, globals) | Sort bar, hearts and stars on cards, reviews on the product page, Saved page, order times and invoice, "Your usual items", sales chart, top products, low-stock list, dark mode toggle. Wording of existing pages is unchanged. |
| 122 | 2026-12-16 | Changed colours | src/app/design-tokens.css and docs/design/design-tokens.css | Added the dark set of colour variables. The light colours are unchanged. |
| 123 | 2026-12-16 | Edited file | src/proxy.ts | /wishlist added to the private paths. |
| 124 | 2026-12-16 | Edited test | tests/e2e/catalogue.spec.ts | The link check for Brown Bread now matches the exact name, because the product card has a heart link with the same name in it. |
| 125 | 2026-12-16 | Created tests | tests/filters.test.ts, tests/e2e/more.spec.ts | 4 unit tests (13 in all with the old ones) and 7 browser tests on phone and laptop. They cover sort and filters, saved items, reviews, order times and invoice, usual items, admin sales and restock, and light and dark contrast on 10 pages. |
| 126 | 2026-12-16 | Checked | Local build and tests | Lint and build pass, 13 unit tests pass, and the 14 new browser tests pass (four failed first because of two mistakes in my tests, fixed). The full old suite runs once on the live site. |
| 127 | 2026-12-16 | Updated documents | decisions.md (D53 to D58), TODO.md, README.md, PLAN.md, docs/design (tokens, API, data model, sitemap, components, store wireframes) | Phase 6 recorded; boxes in TODO.md stay unticked until the live run passes. |
| 128 | 2026-12-16 | Pushed | GitHub and Vercel | Phase 6 is live (commit 2f8f37b). |
| 129 | 2026-12-16 | Checked | Live site, full suite | 61 browser tests pass and 1 is skipped (the real-Gemini test, which runs on the phone size only). This includes the 14 new tests and the contrast, label and width checks on every new page in light and dark. |
| 130 | 2026-12-16 | Checked | Live database after the tests | No test accounts, products, orders, reviews or saved items were left. Only your order #149 and the admin's cart remain. |
| 131 | 2026-12-16 | Looked at | Screenshots of the live site | Dark and light home and products on phone and laptop, and the admin dashboard. Hearts, stars, chart and low-stock list display correctly. |
| 132 | 2026-12-16 | Ticked | TODO.md, Phase 6 | All ten boxes, after the live run passed. |
| 133 | 2026-12-16 | Updated files | logs/ | Session logs regenerated to include Phase 6; your /export file is kept. |
| 134 | 2026-12-16 | Edited file | README.md | Tables, "What it does" and "Important clicks" now include the Phase 6 tables and features, which had been left out. |
| 135 | 2026-12-18 | Edited file | src/components/checkout/checkout-form.tsx | The reason Pay is greyed out is now a highlighted notice above the button. The rules for Pay are unchanged. |
| 136 | 2026-12-18 | Audited | Brief against the live site and repository | Minimum met, all six ideas met, submission items present; the soft spots are the PLAN.md timing note, the unrotated Gemini key and the demo. |
| 137 | 2026-12-18 | Checked | Live site after the Pay notice | The checkout and release tests pass (22 of 22, phone and laptop). No test accounts, products, orders or reviews were left; 4 saved items belong to a real account and were left alone. |
| 138 | 2026-12-18 | Updated files | logs/ | Session logs regenerated as the last step before submission; your /export file is kept. |
| 139 | 2026-12-18 | Stopped a test run | CSV run of the full suite | I stopped the run I had started, so the fix below could deploy without disturbing it. The suite is run again on the final code. |
| 140 | 2026-12-18 | Removed test data | Live database | The interrupted run left 6 test accounts, 2 test products, 2 orders and 1 review. I deleted only those (by the e2e- email prefix and E2E product names). Real accounts, order #149, saved items and the admin cart were not touched. |
| 141 | 2026-12-18 | Edited file | src/app/page.tsx | The photo circles had a near-black ring in dark mode. The banner circles now have a white ring and the category circles a green ring. No database change. |
| 142 | 2026-12-18 | Checked | Live site, full suite on the final code | 57 passed, 1 skipped and 4 failed. The 4 failures were caused by the PC losing its network mid-run (one error was ERR_NETWORK_IO_SUSPENDED, one test ran 761 seconds, and the run took 31 minutes instead of 17). The same 4 tests, on both devices, passed when re-run alone: 8 of 8. |
| 143 | 2026-12-18 | Created file | tests/full-suite-results.csv | One row per test and device (62 rows) with Pass, Fail or Skipped. The 4 rows that failed on the network drop are marked "Pass (re-run)" with the reason. |
| 144 | 2026-12-18 | Diagnosed | Slow page loads | Vercel runs the site in Washington (iad1) while Supabase is in Mumbai, so each database question crosses the world. Not changed yet: the plan is to set the function region to Mumbai (bom1) after the submission deadline. |
| 145 | 2026-12-18 | Changed hosting setting | Vercel project dailybasket | Function region changed from Washington (iad1) to Mumbai (bom1) through the Vercel project settings, next to the Supabase database. No code or GitHub change. |
| 146 | 2026-12-18 | Redeployed | Vercel production | Redeployed the same build so the new region applies. Measured on the live site: warm page loads 0.25 to 0.6 seconds, down from 1.6 to 2.8 seconds. |
