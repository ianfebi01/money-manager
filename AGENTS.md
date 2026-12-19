# AGENTS.md

Rules and conventions for AI agents (and humans) working on **Money Manager**, a self-hosted personal finance tracker.

## Stack at a glance

- **Next.js 14** (App Router), **React 18**, **TypeScript 5.2** (`strict: true`)
- **PostgreSQL 16** with raw SQL through `pg` (`lib/db.ts`). There is no ORM.
- **NextAuth v4** (Google OAuth): `lib/authOptions.ts`, `middleware.ts`
- **next-intl v4**: locales `en` (default) and `id`
- **TanStack React Query v5** + **axios** for client data fetching
- **Formik + Yup** for forms and API validation, **Zod** for AI structured output
- **Tailwind CSS 3** + SCSS (`assets/scss`) + Headless UI
- **Vercel AI SDK** with Google Gemini (`@ai-sdk/google`)
- **pino** for logging, **next-pwa** for PWA
- Package manager: **pnpm** (`packageManager: pnpm@9.15.2`). Don't use npm or yarn, and don't commit other lockfiles.

## Commands

| Task | Command |
|---|---|
| Dev server | `pnpm dev` |
| Dev over HTTPS (speech recognition, PWA on device) | `pnpm dev:https` |
| Build | `pnpm build` |
| Lint | `pnpm lint` |
| Init DB schema | `pnpm init:db` (runs `scripts/init-db.ts`) |
| Bundle analysis | `ANALYZE=true pnpm build` |

There is no test suite. Check changes with `pnpm lint` and `pnpm build` (type check).

## Project layout

```
app/[locale]/        Localized pages (dashboard, cash-flow, login, privacy-policy)
app/api/             Route handlers (NOT localized)
components/          UI, grouped by kind: Buttons/, Inputs/, Modal/, Pages/<Feature>/, Context/, Chart/, ...
lib/                 Server and shared logic: db, authOptions, rateLimit, logger/, hooks/, validation/
lib/hooks/api/       React Query hooks per domain (cashFlow.ts, dashboard.ts, ...)
utils/               Small pure helpers
types/               Shared types; types/api/*.d.ts for API shapes
i18n/                next-intl routing, navigation, request config
messages/            Translation files: en.json, id.json
assets/scss/         Global SCSS (abstracts/base/components/layouts)
scripts/             init-db.ts, load-env.ts
```

- Import with the `@/` alias (`@/lib/db`, `@/components/...`), not long relative paths.
- Component files use PascalCase (`TransactionForm.tsx`). Utility files use kebab-case (`format-curency.ts`). Hooks use `useXxx.ts`.

## Code style (enforced by `.eslintrc.json`)

The style is unusual, so follow it exactly. ESLint fixes on save in VS Code; Prettier format-on-save is **off**.

- **2-space indent**, no semicolons (match the surrounding file), single quotes.
- **Spaces inside parentheses**: `foo( a, b )`, `if ( x ) {`, `useState( 0 )`. (`space-in-parens: always`)
- **Spaces inside braces**: `{ a, b }`.
- **Aligned colons in object literals**, with a space before and after the colon:
  ```ts
  const config = {
    limit         : 100,
    windowSeconds : 60,
  }
  ```
- **Blank line before every `return`** (`newline-before-return`).
- At most 1 consecutive empty line, and no empty line at EOF.
- `brace-style`: 1tbs.
- **JSX: one prop per line** when there are several props, closing bracket aligned with the opening tag.
- **No `console.*`** (`no-console: error`). Use the pino logger (see below).
- No unused vars (error). Avoid `any` (it warns). Use proper types or `unknown`.
- `react/react-in-jsx-scope` is off, so don't import React just for JSX.

## Routing, auth and i18n

- Every page lives under `app/[locale]/`. API routes live under `app/api/` and are excluded from the i18n middleware.
- Public pages are listed in `middleware.ts` (`publicPages = ['/', '/login', '/privacy-policy']`). Everything else requires a NextAuth token. Add a page to that list **only** if it must be public.
- For locale-aware navigation, use `Link`, `redirect`, `useRouter`, `usePathname` from `@/i18n/navigation`, not from `next/link` or `next/navigation`.
- **All user-facing text goes through next-intl** (`useTranslations` / `getTranslations`). When you add a key, add it to **both** `messages/en.json` and `messages/id.json` with the same structure.

## API route rules (`app/api/**/route.ts`)

Every handler follows this pattern. Copy it from an existing route such as `app/api/transactions/route.ts`.

1. **Write it as a named function and export it wrapped in `withLogger`:**
   ```ts
   async function handleGET( req: NextRequest ) { ... }
   export const GET = withLogger( handleGET )            // { slowMs : 5000 } for heavy routes like export
   ```
2. **Rate limit first** with `checkRateLimit( req, RATE_LIMITS.standard )`. AI endpoints use `RATE_LIMITS.strict`. Return `rateLimitResponse( result )` when it fails, and wrap responses with `addRateLimitHeaders( ... )`.
3. **Authenticate** with `getServerSession( authOptions )` and read `session.user.id`. Return `401 { error: 'Unauthorized' }` if it is missing.
4. **Validate the body** with a Yup schema (`abortEarly: false`). Return `400 { message: 'Validation failed', errors }`.
5. **Scope every query to the user**: `WHERE user_id = $1`. Never return or modify another user's rows.
6. **Use parameterized SQL only** (`$1, $2, ...`). Never interpolate user input into SQL. For dynamic `ORDER BY`, map input through an allowlist (see `sortFieldMap`).
7. **Response shape**: success is `{ data: ... }`. Errors are `{ message }` (or `{ error }` for auth) with the right status code.
8. **Catch DB errors**: `logger.error( { err }, '[METHOD /route]' )`, then return `500 { message: 'Internal Server Error' }`. Don't leak error details to the client.
9. Date and month queries need the client `timezone` param. Convert with `date-fns-tz` (`fromZonedTime` / `toZonedTime`).

## Database

- Use the shared pool: `import connectionPool from '@/lib/db'`. Don't create new `Pool`s.
- The schema is defined in `scripts/init-db.ts` and `lib/initDb.sql`. Both are idempotent (`CREATE ... IF NOT EXISTS`, `DO $$ ... duplicate_object`). If you change the schema, update **both** files and keep them idempotent.
- Tables: `users`, `categories`, `transactions`. The `"TransactionType"` enum is `'income' | 'expense'`.
- Don't run schema changes or scripts against a non-local `POSTGRES_URL` (production) without explicit approval. Treat `database_*.sql` dumps and the `*-database*.sh` scripts as sensitive. Don't edit, commit or share them.

## Logging

- Server code: `import { logger } from '@/lib/logger/logger'`, then `logger.error( { err }, 'message' )`.
- The logger redacts secrets (password, token, cookie, authorization, ...). Never log query strings, tokens or raw request bodies that contain credentials.
- `pino` must stay in `experimental.serverComponentsExternalPackages` in `next.config.js`.

## Client data fetching

- Put React Query hooks in `lib/hooks/api/<domain>.ts`. Call the API with the axios instance from `useAxiosAuth()`.
- Build query strings with `qs.stringify( query, { addQueryPrefix : true } )`.
- Query keys are arrays that start with a kebab-case resource name, e.g. `['transactions-monthly', month, year]`. Invalidate the related keys after mutations.
- Show user feedback with `react-hot-toast` (through `components/Toast.tsx`), with translated messages.

## UI and components

- Mark client components with `'use client'`. Keep pages and layouts as server components where possible.
- Merge classes with `cn()` from `@/lib/utils` (clsx + tailwind-merge).
- Use the Tailwind theme colors from `tailwind.config.ts` (`dark`, `dark-secondary`, `orange`, `green`, `white`, ...) instead of hard-coded hex values.
- **Code-split heavy or client-only modules** with `next/dynamic`. Examples: ApexCharts (`{ ssr: false }`) and the transaction modals.
- Forms use Formik with the field wrappers in `components/Inputs/` (`FormikField`, `WithFormik/*`).
- Sanitize any rendered HTML or Markdown with `utils/sanitize.ts` / `components/Parsers/Markdown.tsx`.

## AI features

- Use the Vercel AI SDK (`generateObject` with a Zod schema) and the Google provider configured with `process.env.GEMINI_SECRET`.
- AI routes are authenticated and use `RATE_LIMITS.strict`.
- Amounts are in IDR. Category suggestions must use the existing category keys listed in the parse-transaction schema.

## Environment and secrets

- Copy `.env.example` to set up. Required: `POSTGRES_*`, `GOOGLE_CLIENT_ID/SECRET`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `GEMINI_SECRET`. Optional: `LOG_LEVEL`, `LOG_DIR`, `LOG_TO_FILE`, `SLOW_REQUEST_MS`, `ANALYZE`.
- **Never commit** `.env.local`, `.env.production`, `certificates/` or database dumps. Never print secret values.
- When you add an env var, add it to `.env.example` (empty value).

## Deployment

- A push to `main` triggers `.github/workflows/deploy.yml`. It builds a Docker image (`output: 'standalone'`, Node 22 alpine) and pushes it to GHCR, then deploys to the VPS with `docker compose`. **Pushing to `main` deploys to production.**
- The `db_backup` service in `docker-compose.yml` backs up Postgres to S3 every night. If you upgrade the `postgres` major version, change the `eeshugerman/postgres-backup-s3:<major>` tag to match. Never run its `restore.sh` without explicit approval.
- Keep `Dockerfile`, `docker-compose.yml` and `next.config.js` (`output: 'standalone'`) consistent with each other.
- If you add a third-party domain (scripts, images, iframes, API calls), update the CSP in `vercel.json` and, for images, `images.remotePatterns` in `next.config.js`.

## Git conventions

- **Conventional Commits**: `feat: ...`, `fix: ...`, `chore: ...`, optional scope `fix(seo): ...`. Lowercase, imperative, short.
- Work on a branch (`feat/<name>`, `fix/<name>`) and merge into `main` through a PR.
- File names are case-sensitive on the Linux production server. Match the import path's case exactly.

## Before you finish

- [ ] `pnpm lint` passes (no `console`, spacing and alignment rules followed)
- [ ] `pnpm build` passes (types OK)
- [ ] New UI strings are in both `messages/en.json` and `messages/id.json`
- [ ] New API routes: `withLogger`, rate limit, session check, user scoping, parameterized SQL
- [ ] No secrets, `.env*` files or DB dumps staged
