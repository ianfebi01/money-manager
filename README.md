<p align="center">
  <img alt="Money Manager" src="https://raw.githubusercontent.com/ianfebi01/money-manager/main/public/images/logo.svg" height="64">
</p>

<h1 align="center">Money Manager</h1>

<p align="center">
  A modern, self-hosted personal finance tracker. Track income, expenses, and financial goals with a clean, intuitive interface.
</p>

<p align="center">
  <a href="https://moneymanager.id"><strong>moneymanager.id</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js 16">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-5-blue?logo=typescript" alt="TypeScript">
  <img src="https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql" alt="PostgreSQL 16">
  <img src="https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss" alt="Tailwind CSS 3">
  <img src="https://img.shields.io/badge/license-MIT-green" alt="License MIT">
</p>

---

## Features

- **Transaction Tracking** -- Add, edit, and categorize income and expenses with rich metadata.
- **Visual Reports** -- Monthly breakdowns and interactive charts powered by D3.js and ApexCharts.
- **Financial Goals** -- Set targets and monitor progress over time.
- **Google Authentication** -- Secure sign-in via NextAuth.js with Google OAuth.
- **Multi-Language** -- Full English and Bahasa Indonesia support via next-intl.
- **Dark Mode** -- Automatic theme detection with manual toggle.
- **PWA Support** -- Installable on mobile and desktop with offline fallback via Serwist.
- **AI-Powered Insights** -- Summaries and suggestions via Vercel AI SDK.
- **Full-Text Search** -- Instant transaction search with Meilisearch.
- **Data Export** -- Export reports to Excel (ExcelJS).

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router) - [React 19](https://react.dev/) |
| **Language** | [TypeScript](https://www.typescriptlang.org/) |
| **Database** | [PostgreSQL 16](https://www.postgresql.org/) (raw SQL via `pg`) |
| **Authentication** | [NextAuth.js](https://next-auth.js.org/) (Google OAuth) |
| **Styling** | [Tailwind CSS 3](https://tailwindcss.com/) - [Headless UI](https://headlessui.com/) - SCSS Modules |
| **State & Data** | [TanStack React Query](https://tanstack.com/query) - [TanStack Table](https://tanstack.com/table) |
| **Forms & Validation** | [Formik](https://formik.org/) - [Yup](https://github.com/jquense/yup) - [Zod](https://zod.dev/) |
| **Charts** | [D3.js](https://d3js.org/) - [ApexCharts](https://apexcharts.com/) |
| **Animations** | [GSAP](https://gsap.com/) - [Framer Motion](https://www.framer.com/motion/) |
| **Search** | [Meilisearch](https://www.meilisearch.com/) (via react-instantsearch) |
| **AI** | [Vercel AI SDK](https://sdk.vercel.ai/) |
| **i18n** | [next-intl](https://next-intl-docs.vercel.app/) |
| **PWA** | [Serwist](https://serwist.pages.dev/) (`@serwist/turbopack`) |
| **Rich Text** | [Marked](https://marked.js.org/) - [highlight.js](https://highlightjs.org/) |
| **Testing** | [Vitest](https://vitest.dev/) - [Testing Library](https://testing-library.com/) - jsdom |
| **Containerization** | [Docker](https://www.docker.com/) - Docker Compose |
| **Package Manager** | [pnpm](https://pnpm.io/) |

## Architecture

```
┌──────────────────────────────────────────────┐
│                 Reverse Proxy                 │
│                 (Nginx/Traefik)               │
└──────────────────┬───────────────────────────┘
                   │
       ┌───────────┴────────────┐
       │                        │
┌──────▼──────┐        ┌───────▼────────┐
│   Next.js   │        │  PostgreSQL 16 │
│  (Docker)   │◄──────►│   (Docker)     │
│   :3000      │  net   │   :5432        │
└─────────────┘        └────────────────┘
```

The application is containerized and deployed behind a reverse proxy on a VPS. The Next.js server handles both the frontend and API routes. PostgreSQL runs as a separate container on a shared Docker bridge network.

## Getting Started

### Prerequisites

- **Node.js** 22+ (20.9+ minimum for Next.js 16)
- **pnpm** 9+
- **Docker** & Docker Compose (for production-like environment)
- **PostgreSQL** 16 (local or via Docker)

### Environment Variables

Copy the example file and edit with your credentials:

```bash
cp .env.example .env.local
```

Required variables:

| Variable | Description |
|---|---|
| `POSTGRES_URL` | PostgreSQL connection string (or set `POSTGRES_USER`, `POSTGRES_HOST`, `POSTGRES_PASSWORD`, `POSTGRES_DATABASE`, `POSTGRES_PORT`) |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `NEXTAUTH_SECRET` | NextAuth secret (generate with `openssl rand -base64 32`) |
| `NEXTAUTH_URL` | Canonical URL of the site (e.g. `http://localhost:3000`) |
| `GEMINI_SECRET` | Google Gemini API key for AI features |

Optional variables include `LOG_LEVEL`, `LOG_DIR`, `LOG_TO_FILE`, `SLOW_REQUEST_MS` and `ANALYZE`.

### Development

```bash
# Start a local PostgreSQL database
docker compose -f docker-compose.dev.yml up -d

# Install dependencies
pnpm install

# Initialize the database schema
pnpm init:db

# Start the dev server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Testing

Unit tests use Vitest, Testing Library and jsdom, and live in `__tests__/`.

```bash
# Run tests once
pnpm test

# Run tests in watch mode
pnpm test:watch

# Lint (ESLint 9 flat config)
pnpm lint

# Production build (includes type-checking)
pnpm build
```

### Production (Docker)

```bash
# Build and start all services
docker compose up -d --build
```

The app runs on port `3000` behind your configured reverse proxy.

### Database Management

```bash
# Dump the database
./dump-database.sh

# Import a database dump into Docker
./import-database-docker.sh

# Restore from backup
./backup_database.sh
```

### Automated Backups

The `db_backup` service in `docker-compose.yml` ([postgres-backup-s3](https://github.com/eeshugerman/postgres-backup-s3)) runs `pg_dump` every night at 18:00 UTC (01:00 WIB). It uploads the dump to S3-compatible storage under `money_manager_db/` and deletes dumps older than 30 days.

Set these in `.env.production` on the VPS: `BACKUP_S3_ACCESS_KEY_ID`, `BACKUP_S3_SECRET_ACCESS_KEY`, `BACKUP_S3_BUCKET`, `BACKUP_S3_REGION`. Set `BACKUP_S3_ENDPOINT` too for R2, Backblaze or MinIO. `BACKUP_PASSPHRASE` is optional and GPG-encrypts the dumps.

```bash
# Run a backup now (on the VPS, in ~/app/money-manager)
docker compose --env-file .env.production exec db_backup sh backup.sh

# Restore the latest backup (overwrites the current database!)
docker compose --env-file .env.production exec db_backup sh restore.sh

# Restore a specific backup
docker compose --env-file .env.production exec db_backup sh restore.sh <timestamp>
```

## Project Structure

```
money-manager/
├── app/                    # Next.js 16 App Router pages & API routes
│   ├── [locale]/           # Localized routes (en / id)
│   ├── api/                # API handlers (auth, transactions, categories, AI)
│   ├── serwist/[path]/     # Serwist service worker route
│   ├── sw.ts               # Service worker source
│   └── ~offline/           # PWA offline fallback page
├── components/             # Reusable UI components
│   ├── Buttons/
│   ├── Cards/
│   ├── Chart/
│   ├── Form/
│   ├── Icons/
│   ├── Inputs/
│   ├── Layouts/
│   ├── Modal/
│   └── Sections/
├── lib/                    # Core utilities & database client
├── i18n/                   # Internationalization config
├── messages/               # Translation JSON files (en.json, id.json)
├── public/                 # Static assets & PWA manifest
├── __tests__/              # Vitest unit tests
├── types/                  # TypeScript type definitions
├── utils/                  # Helper functions
├── scripts/                # DB init & env loader scripts
├── proxy.ts                # Next 16 auth + i18n request proxy
├── eslint.config.mjs       # ESLint 9 flat config
├── next.config.js          # Next.js + Serwist + next-intl config
├── vitest.config.ts        # Vitest configuration
├── docker-compose.yml      # Production Docker Compose
├── docker-compose.dev.yml  # Development database only
└── Dockerfile              # Multi-stage production build
```

## License

MIT © [Ian Febi](https://github.com/ianfebi01)
