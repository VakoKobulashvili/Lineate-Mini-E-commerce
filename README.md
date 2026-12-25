# Lineate

Take-home mini e-commerce checkout. A guest can browse a catalog, edit a cart, and place an order. Orders persist in Postgres. The server owns prices, stock, and totals.

This repository is being built in steps. The monorepo, shared packages, and local env contract exist. Catalog, checkout, and the browser UI are not runnable yet.

## Stack

- pnpm + Turborepo
- TypeScript (strict)
- Hono API (`@app/api`)
- Vite + React client (`@app/client`)
- Drizzle + Postgres
- Zod contracts
- Biome

Shared packages use the `@repo/*` prefix.

## Prerequisites

- Node.js `>= 24`
- pnpm `12.18.0` (see `packageManager` in the root `package.json`)
- A local Postgres server. This repo does not ship Docker.

## Local setup

```bash
pnpm install
cp .env.example .env
```

Create a database that matches `DATABASE_URL` in `.env`:

```sql
CREATE USER lineate WITH PASSWORD 'lineate_password';
CREATE DATABASE lineate OWNER lineate;
```

Then build the shared packages:

```bash
pnpm exec turbo run build
pnpm lint
```

Copying `.env.example` is enough for package builds. Migrations and seed land in later steps.

## Environment

| Variable | Used by | Purpose |
|---|---|---|
| `NODE_ENV` | API / packages | `development` loads the root `.env` |
| `DATABASE_URL` | API / `@repo/db` | Postgres connection string |
| `API_URL` | API | Public API origin |
| `CLIENT_URL` | API | Browser origin for CORS |
| `VITE_API_URL` | Client | API origin exposed to Vite |

Never commit `.env`. The client must import `@repo/config/client`, which exposes `API_URL` only.

## Workspace

```
apps/api              @app/api          Hono server (upcoming)
apps/client           @app/client       Vite React UI (upcoming)
packages/tsconfig     @repo/tsconfig    Shared TS configs
packages/config       @repo/config      Env + CORS
packages/db           @repo/db          Drizzle client + tables
packages/contracts    @repo/contracts   Zod DTOs (upcoming)
packages/time         @repo/time        Durations, if rate limits need them
```

`apps/*` are runnable products. `packages/*` are libraries only.

## Scripts

| Command | What it does |
|---|---|
| `pnpm install` | Install workspace dependencies |
| `pnpm exec turbo run build` | Build packages that emit `dist/` |
| `pnpm lint` | Biome check |
| `pnpm format` | Biome check + write |

API, client, migrate, seed, and test scripts will be added with those features.

## Docs

- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — layout, checkout rules, data model
- [`CLAUDE.md`](./CLAUDE.md) — agent / contributor rules
