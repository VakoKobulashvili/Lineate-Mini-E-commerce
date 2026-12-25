# Lineate architecture

Human map of the monorepo. Agents also follow [`CLAUDE.md`](../CLAUDE.md).

## Big picture

| Folder | Meaning |
|---|---|
| `apps/*` | Things you run (API, browser client) |
| `packages/*` | Shared libraries (no servers, no screens) |

```
apps/api                 HTTP server (@app/api)
apps/client              Vite React UI (@app/client)
packages/contracts       Zod DTOs, Hono env types (@repo/contracts)
packages/db              Drizzle tables + db client (@repo/db)
packages/config          Env + CORS (@repo/config)
packages/time            Durations if rate limits need them (@repo/time)
packages/tsconfig        Shared TS configs (@repo/tsconfig)
```

No catch-all packages (`utils`, `common`, `core`, `lib`).

## Where new code goes

| Need | Location |
|---|---|
| HTTP endpoint | `apps/api/src/modules/<feature>/` |
| Shared request/response Zod | `packages/contracts/src/dto/` |
| Table | `packages/db/src/models/` + migration |
| Env variable | `packages/config` |
| Client screen UI | `apps/client/src/app/` |
| Client HTTP / Zustand | `apps/client/src/modules/<feature>/` (no JSX) |
| Shared UI primitives | `apps/client/src/shared/components/` |

## Dependency direction

```
apps/client  → @repo/contracts, @repo/config/client, hono/client
               ONLY type import: `import type { AppType } from "@app/api/rpc"`

apps/api     → @repo/contracts, @repo/db, @repo/config, @repo/time

@repo/db     → @repo/config
```

The client never imports `@repo/db`, API runtime, or secrets. Root `@repo/config` contains `DATABASE_URL`. The browser uses `@repo/config/client`.

## API shape

```
apps/api/src/main.ts
apps/api/src/routes/index.ts, _public.ts, _protected.ts, route-guards.ts
apps/api/src/middlewares/<name>/<name>.middleware.ts
apps/api/src/modules/<feature>/
  <feature>.routes.ts
  <feature>.controller.ts
  <feature>.service.ts
  <feature>.model.ts
```

- Thin controllers. Logic in services. DB access in models.
- `HTTPException` at the HTTP edge.
- Rate limits registered in `route-guards.ts`.
- OpenAPI handlers: `.openapi(route, (c) => Controller.method(c))`.
- Public mounts in `_public.ts`. Protected mounts in `_protected.ts` (empty while checkout is guest-only).
- Mount public routes before protected routes.

v1 endpoints, all public:

```
GET  /api/v1/products
GET  /api/v1/products/:id
POST /api/v1/orders     body: { items: [{ productId, quantity }] }
GET  /api/v1/orders/:id
```

## Domain

Guest checkout. No login in v1. Cart lives in the client (`Zustand` + `localStorage`). Only orders persist in Postgres.

Money is stored as `numeric(10, 2)` values named `price`, `subtotal`, `total`, `unitPrice`, and `lineTotal`.

Order status in v1 is `placed`.

### Tables

```
products
  id, name, description, price, stock, created_at, updated_at

orders
  id, status, subtotal, total, created_at

order_items
  id, order_id, product_id, quantity, unit_price, line_total
```

- Plural `snake_case` tables. Drizzle fields are camelCase.
- UUID v7 primary keys. Timestamps with time zone.
- `order_items.unit_price` is a purchase-time snapshot. Later catalog price changes do not rewrite old orders.
- `stock` is optional in the assignment; it is here so checkout can refuse oversells.

## Checkout

The client sends product ids and quantities. It does not send prices.

1. Validate the body with Zod.
2. `BEGIN`.
3. `SELECT` products `FOR UPDATE`, locked in stable product-id order.
4. Reject a missing product or `quantity > stock` with `409`.
5. Compute prices and totals on the server.
6. Insert `orders` + `order_items` with price snapshots.
7. Decrement `stock`.
8. `COMMIT`.

The cart may show a preview total from catalog prices. The confirmation screen shows the server totals.

Two concurrent checkouts for the last unit: one succeeds, one gets `409`.

## Imports and naming

- Cross-package imports use `package.json` `exports` only.
- Inside a package or app, imports use `#/` only.
- Feature modules use named exports (`ProductService`). UI components use default exports.
- Zustand store export is `CartStore`.

## Current status

Present: workspace tooling, `@repo/tsconfig`, `@repo/config`, `@repo/db` client/helpers.

Upcoming: tables, seed, contracts, API, tests, browser client.
