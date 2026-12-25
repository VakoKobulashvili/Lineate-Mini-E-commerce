# Lineate — agent rules

Humans: prefer `docs/ARCHITECTURE.md` and `README.md`. This file is the detailed rulebook for agents.

## Layout

```
apps/*        → runnable products
packages/*    → shared libraries only
```

| Path | Package | Role |
|---|---|---|
| `apps/api` | `@app/api` | Hono server |
| `apps/client` | `@app/client` | Vite React UI |
| `packages/contracts` | `@repo/contracts` | Zod DTOs, Hono env types |
| `packages/db` | `@repo/db` | Drizzle tables + db client |
| `packages/config` | `@repo/config` | Env + CORS (`.` API, `./client` browser, `./cors`) |
| `packages/time` | `@repo/time` | Durations if rate limits need them |
| `packages/tsconfig` | `@repo/tsconfig` | Shared TS configs |

No catch-all folders (`lib`, `utils`, `common`, `core`).

## Where to put a file

1. Deployable / HTTP / UI wiring → `apps/<name>/`
2. Needed by multiple apps with the same implementation → `packages/<topic>/`
3. Otherwise stay inside the one app

| Kind | Location |
|---|---|
| Zod request/response + DTO types | `@repo/contracts` `dto/` |
| Hono env / context types | `@repo/contracts` `hono/` |
| Drizzle tables, `db` | `@repo/db` |
| Env, CORS allowlist | `@repo/config` |
| Duration / TTL constants | `@repo/time` |
| Routes, controllers, services, app models, middlewares | `@app/api` |

Contracts are shared shapes. They are not DB queries, services, React, or fetch clients.

## Dependency direction

```
apps/client  → @repo/contracts, @repo/config/client, hono/client
               ✗ @repo/db  ✗ root @repo/config  ✗ API runtime
               ✓ ONLY: `import type { AppType } from "@app/api/rpc"` for `hc<AppType>`

apps/api     → contracts, db, config, time
contracts    → config/time only if needed
db           → config
```

No circular package deps. Apps never import another app’s runtime.

## Exports

- Public API = `package.json` `exports` only. No deep imports into another package `src/`.
- Internal imports use `#/` only (no `./` or `../`).
- Area barrel serves that subpath. Root `src/index.ts` only if `"."` is exported.

## `apps/api` structure

```
src/main.ts
src/routes/           index, _public, _protected, route-guards
src/middlewares/<name>/<name>.middleware.ts
src/modules/<feature>/
  <feature>.routes.ts
  <feature>.controller.ts
  <feature>.service.ts
  <feature>.model.ts
```

| Layer | May use | Avoid |
|---|---|---|
| routes | controllers, middlewares | DB, business rules |
| controller | services | raw `db` |
| service | models, other services | Hono `Context` when possible |
| model | `@repo/db` | HTTP wiring |

- Public mounts → `_public.ts`. Protected → `_protected.ts`.
- Rate limits (and future auth) register in `route-guards.ts`, not `.use()` on the typed router.
- OpenAPI: `.openapi(route, (c) => Controller.method(c))`.
- Thin controllers. `HTTPException` at the HTTP edge.

### Add an endpoint

1. DTO in `@repo/contracts/dto` if the client shares it
2. Table in `@repo/db` + migrate if needed
3. Module files in `apps/api`
4. Mount public/protected
5. Add path guard(s) in `routes/route-guards.ts`

## `apps/client` structure

```
src/app/                           # routes + page UI
src/modules/<feature>/             # HTTP, Zustand — no JSX
src/shared/components/             # reusable primitives
```

Screens call module hooks/services. Modules never import `app/` and never render JSX.

## Domain rules

- Guest checkout. No JWT unless explicitly requested.
- Cart is client Zustand + `localStorage`. Orders persist in Postgres.
- Money uses `numeric(10, 2)` columns named `price`, `subtotal`, `total`, `unitPrice`, `lineTotal`. Do not use float.
- Checkout body sends no prices. Server calculates and validates totals.
- Lock products `FOR UPDATE` in stable product-id order.
- `order_items.unit_price` snapshots purchase price.
- v1 order status is `placed`.

## Naming

- `<feature>.<role>.ts` — `product.service.ts`
- Multi-word folders/files: kebab-case
- Named exports for features (`ProductService`). Default export for UI components.
- Prefer `function` declarations for components/hooks
- Zustand store export: `CartStore`
- DB tables: plural `snake_case` (`products`, `orders`, `order_items`)

## Coding norms

- ESM, Biome, double quotes, 2 spaces
- TypeScript strict
- Env only via `@repo/config` — no ad hoc `process.env` in features
- Client forms that hit API bodies reuse `@repo/contracts` schemas
- Change only files required for the current step
- No premature abstractions

## Don’t

- Drizzle tables in `apps/api`
- Route handlers in `packages/*`
- Duplicate Zod in the server instead of contracts
- Import `@repo/db` or root `@repo/config` from the client
- Import anything from `@app/api` except `import type { AppType } from "@app/api/rpc"`
- Add login, mobile, or a server-persisted cart unless asked

