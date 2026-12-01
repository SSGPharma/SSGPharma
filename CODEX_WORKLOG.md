# Codex Worklog

## Status

- [x] Repository structure reviewed
- [x] Local Next app-router docs reviewed
- [x] Prisma/auth/admin API flow reviewed
- [x] Division page/server fixes applied
- [x] Admin dashboard rebuilt
- [x] Unsplash references replaced
- [x] Change-password route aligned with live auth
- [x] Build verified

## Notes

### 2026-12-01 — Part A: conditions feature
- Synced `main` and created `feature/conditions-ui-revamp`.
- Raised molecule name and synonyms validation limits to 512 characters and added matching molecule-form `maxLength` values.
- Added the `Condition` and explicit `ConditionProduct` Prisma models, migration, idempotent starter seed, condition admin CRUD and medicine assignments.
- Added condition assignment support to product create/edit APIs and the admin product form.
- Added public `/conditions` and `/conditions/[slug]` pages, navigation, homepage browse section, sitemap entries, footer condition links, and product detail condition chips.
- Verified `pnpm lint`, `pnpm tsc --noEmit`, and `DATABASE_URL='file:./dev.db' pnpm build`.
- Applied the migration and seed to local SQLite and tested the migration against a database copy.

- `lib/prisma.ts` already exists and is the shared Prisma singleton.
- The live auth flow used a session cookie plus `ADMIN_PASSWORD` in `.env`, while `AdminUser` existed in Prisma but was not wired into login.
- Public catalog pages still referenced a removed `Medicine` Prisma model and old `imageUrl` / `inStock` fields.
- Added `app/api/admin/contacts/route.ts` so the rebuilt Contacts tab can show inquiry submissions.
- Added `bcryptjs` and connected login plus password change to the database-backed admin flow with an env-password bootstrap fallback.
- Final verification checks passed and `pnpm build` completed successfully.
- Seeded and verified the 6 starter product categories in SQLite: Oncology, Rheumatology, Diabetes, Nephrology, Antibiotics, Vaccines.
- Wired the frontend contact page, footer, floating inquiry widget, and quote form to the shared contact config source instead of hardcoded strings.
- Added admin contact editing for company info, address, hours, phone numbers, and emails, and cleaned duplicate seeded contact rows from the local database.

### 2026-12-01 — Part B: public-site design revamp
- Refreshed shared public color tokens, typography, rounded buttons and surfaces; added a reusable page heading and updated the public navigation, contact strip, and shared content wrappers. Admin behavior remains unchanged.
- Reworked the homepage into a full-bleed hero using `/homepage-top.png`, a four-point value strip, commitment section using `/homepage-mid.png`, and restyled the existing catalogue search, supply metrics, divisions, testimonials, and CTA using repository assets.
- Restyled the conditions index and detail pages with image-led cards and medicine listings. The detail page provides quote/contact actions only; no add-to-cart behavior was introduced.
- Replaced unsupported homepage claims/metrics about 24/7 support, worldwide delivery, hospital counts, and fulfilment times with current catalogue/service counts and India-wide delivery, consistent with the site's contact hours and shipping policy.
- Rebuilt the footer with a trust strip, company/division/service/support links, cached published conditions, configured contact information, a quote CTA, and the existing ByteTwo Studios credit. No social links or external image assets were added.
- Verified with `pnpm lint`, `pnpm exec tsc --noEmit`, and `pnpm build`.
- No database schema/migration changes, staging, or commits were made for Part B.
- Follow-up polish: removed the capsule-shaped hero eyebrow called out as AI-looking, tightened shared public page and homepage spacing, and removed a duplicate standalone asset-copy step from `deploy/deploy.sh`. The local `.next` cache had grown to 723 MB (226 MB of Turbopack cache); after stopping the dev process and clearing this generated directory, free disk increased from 130 MB to 4.7 GB. Public assets total 6.6 MB and the standalone runtime is 108 MB. `pnpm lint`, `pnpm exec tsc --noEmit`, `bash -n deploy/deploy.sh`, and `pnpm build` pass.

### 2026-12-01 — Conditions admin and public experience
- Reworked condition editing to remove description fields, separate assigned medicines from the searchable catalog, and support per-item removal, clearing assignments, category filtering, and adding all visible medicines.
- Improved category management with search, product counts, active status editing, and clearer deletion behavior; category deletion leaves products in the catalog.
- Updated public condition cards to display high-contrast condition names and removed description text from condition listing and detail pages.
- Reduced public condition queries to only the fields needed by the updated pages.
- Verified with targeted ESLint, `pnpm exec tsc --noEmit`, `pnpm build`, and `git diff --check`. The local database has no published conditions, so populated-condition visual verification was not possible.
- Changes remain unstaged and uncommitted on `feat/condition-admin-experience`.
