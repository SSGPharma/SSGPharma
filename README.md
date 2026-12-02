<div align="center">
  <img src="./public/ssglogo.svg" alt="SSG Pharma" width="220" />

  <h1>SSG Pharma</h1>

  <p><strong>Specialty pharmaceutical supply, made easier to navigate.</strong></p>
  <p>A product catalogue and business website for hospitals, clinics, distributors, and pharmacies across India.</p>

  <p>
    <a href="https://github.com/SSGPharma/SSGPharma/actions/workflows/deploy-lightsail.yml"><img src="https://img.shields.io/github/actions/workflow/status/SSGPharma/SSGPharma/deploy-lightsail.yml?branch=main&style=flat-square&label=deploy" alt="Deployment workflow status" /></a>
    <a href="https://github.com/SSGPharma/SSGPharma/stargazers"><img src="https://img.shields.io/github/stars/SSGPharma/SSGPharma?style=flat-square&logo=github&label=stars" alt="GitHub stars" /></a>
    <a href="https://github.com/SSGPharma/SSGPharma/forks"><img src="https://img.shields.io/github/forks/SSGPharma/SSGPharma?style=flat-square&logo=github&label=forks" alt="GitHub forks" /></a>
    <a href="https://github.com/SSGPharma/SSGPharma/issues"><img src="https://img.shields.io/github/issues/SSGPharma/SSGPharma?style=flat-square&logo=github&label=issues" alt="Open issues" /></a>
    <a href="https://github.com/SSGPharma/SSGPharma/commits/main"><img src="https://img.shields.io/github/last-commit/SSGPharma/SSGPharma?style=flat-square&logo=git&label=last%20commit" alt="Last commit" /></a>
    <img src="https://img.shields.io/badge/Next.js-16.2.2-black?style=flat-square&logo=next.js" alt="Next.js 16.2.2" />
    <img src="https://img.shields.io/badge/React-19.2.4-149eca?style=flat-square&logo=react" alt="React 19.2.4" />
    <img src="https://img.shields.io/badge/TypeScript-5.x-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5" />
    <img src="https://img.shields.io/badge/Prisma-5.x-2d3748?style=flat-square&logo=prisma" alt="Prisma 5" />
    <img src="https://img.shields.io/badge/SQLite-database-003b57?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite" />
  </p>

  <p>
    <a href="#getting-started">Get started</a> ·
    <a href="#whats-inside">Features</a> ·
    <a href="#deployment">Deployment</a> ·
    <a href="deploy/README.md">Deployment guide</a>
  </p>
</div>

<br />

<div align="center">
  <img src="./public/marketing/hero-lab.svg" alt="SSG Pharma healthcare and laboratory illustration" width="780" />
</div>

## What's inside

SSG Pharma brings a specialty-medicine catalogue and the supporting business workflows together in one web app.

- **Explore the catalogue** by product, molecule, therapy area, and specialty division.
- **Browse specialty divisions** including oncology, rheumatology, diabetes, nephrology, antibiotics, and vaccines.
- **Learn about medicines** with product details, molecule information, related conditions, and FAQs.
- **Manage catalogue content** through the protected `/admin` area.
- **Receive business enquiries** through the site's contact and partnership journeys.
- **Choose image storage** with local uploads by default and optional S3-compatible storage and CDN delivery.
- **Deploy as a standalone Next.js app** with Prisma migrations and operational scripts for releases, backups, and rollback.

<div align="center">
  <table>
    <tr>
      <td align="center"><img src="./public/marketing/catalog.svg" alt="Medicine catalogue illustration" width="220" /><br /><strong>Discover the catalogue</strong></td>
      <td align="center"><img src="./public/marketing/molecule.svg" alt="Molecule information illustration" width="220" /><br /><strong>Explore molecule details</strong></td>
      <td align="center"><img src="./public/marketing/warehouse.svg" alt="Pharmaceutical distribution illustration" width="220" /><br /><strong>Support supply workflows</strong></td>
    </tr>
  </table>
</div>

## Built with

| Layer | Technologies |
| --- | --- |
| Web | Next.js 16, React 19, TypeScript |
| UI | Tailwind CSS 4, Radix UI, Framer Motion |
| Data | Prisma ORM, SQLite |
| Validation | Zod |
| Optional media storage | Amazon S3-compatible storage |

## Getting started

### Prerequisites

- Node.js 20.9 or later
- pnpm

### Install and run locally

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Create your local environment file:

   ```bash
   cp .env.example .env
   ```

   For local development, confirm these values in `.env`:

   ```dotenv
   NODE_ENV=development
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   DATABASE_URL="file:./dev.db"
   ADMIN_SESSION_SECRET=replace-with-at-least-32-random-characters
   ADMIN_PASSWORD=change-me-before-use
   ```

   `DATABASE_URL` is resolved relative to `prisma/schema.prisma`. Use `file:./dev.db` for the local database; `file:./prisma/dev.db` would resolve to `prisma/prisma/dev.db`.

3. Apply the database migrations:

   ```bash
   pnpm prisma migrate dev
   ```

4. Start the development server:

   ```bash
   pnpm dev
   ```

Open [http://localhost:3000](http://localhost:3000). The admin area is available at [http://localhost:3000/admin](http://localhost:3000/admin).

`ADMIN_PASSWORD` is only used as a bootstrap login when no admin user exists yet. To create or reset an admin password after setup, use:

```bash
bash deploy/reset-admin-password.sh
```

## Build

Create and run the production standalone build:

```bash
pnpm build
pnpm start
```

The app listens on `PORT` (default `3000`). Run ESLint with:

```bash
pnpm lint
```

## Deployment

The repository includes deployment tooling for a single-instance AWS Lightsail setup, including PM2, Caddy/HTTPS, automated releases, health checks, backups, and rollback.

- **Lightsail setup, release workflow, and operations:** [deploy/README.md](deploy/README.md)
- **Render migration and cutover notes:** [deploy/render.md](deploy/render.md) (legacy reference)
- **Migration audit and risks:** [docs/lightsail-migration-audit.md](docs/lightsail-migration-audit.md)

The app currently uses SQLite. For a single server, configure a persistent disk and keep the database and uploaded files outside the release directory. Serverless platforms generally do not provide the persistent writable filesystem this setup expects; for those deployments, move the database to a managed service such as PostgreSQL first.

## Project map

```text
app/          Next.js routes, pages, API handlers, and layouts
components/   Shared UI, marketing, admin, and motion components
data/         Site and catalogue data
lib/          Database, auth, storage, validation, and domain helpers
prisma/       Database schema, migrations, and seed script
public/       Brand marks, illustrations, and static assets
deploy/       Server setup, releases, backups, restore, and rollback
docs/         Operational audits and project documentation
```

## Configuration notes

- Keep secrets in `.env` or your deployment platform's secret store—never commit them.
- Set a unique `ADMIN_SESSION_SECRET` with at least 32 characters in production. `SESSION_SECRET` is accepted only as a legacy fallback.
- Local disk is the default upload storage. S3 storage is opt-in and requires the related bucket, region, and public CDN configuration; see [.env.example](.env.example).
- For production deployment variables and persistent storage paths, follow the [deployment guide](deploy/README.md).

## License

No license is currently declared in this repository. Contact the project maintainers before reusing or distributing the code.

<div align="center">
  <sub>Built for better access to specialty pharmaceutical supply.</sub>
</div>
