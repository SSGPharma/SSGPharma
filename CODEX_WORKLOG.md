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
