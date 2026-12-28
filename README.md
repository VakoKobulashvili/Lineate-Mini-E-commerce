# Lineate

Mini e-commerce checkout. A guest browses products, edits a cart, and places an order. Orders persist in Postgres. The API owns prices, stock, and totals.

## Setup

Need [Docker](https://docs.docker.com/get-docker/).

```bash
docker compose -f docker/docker-compose.yml up --build
```

Compose starts Postgres, runs migrations, seeds the catalog, then starts the API and the UI.

- App: [http://localhost:5173](http://localhost:5173)
- API: [http://localhost:3000](http://localhost:3000)
- OpenAPI: [http://localhost:3000/api](http://localhost:3000/api)

Stop:

```bash
docker compose -f docker/docker-compose.yml down
```

`docker compose -f docker/docker-compose.yml down -v` also deletes the database volume.

## Tests

```bash
docker compose -f docker/docker-compose.yml --profile test run --rm --build test
```

They cover catalog reads, server totals, oversell rejection, and two concurrent buys of the last unit.

## API

```
GET  /api/v1/products
GET  /api/v1/products/:id
POST /api/v1/orders     { "items": [{ "productId": "<uuid>", "quantity": 1 }] }
GET  /api/v1/orders/:id
```

Checkout accepts product ids and quantities only.

## Design

### Monorepo

`apps/*` are runnable products. `packages/*` are shared libraries.

```
apps/client  → contracts, config/client, Hono RPC types
apps/api     → contracts, db, config, time
```

The browser never imports `@repo/db` or root `@repo/config`. Those packages contain the database URL. The client uses `@repo/config/client`, which exposes `API_URL` only.

This split keeps HTTP, persistence, and UI in separate places. A route change stays in the API. A table change stays in `@repo/db`. Shared request and response shapes stay in `@repo/contracts`.

### Typed RPC

The client talks to the API with Hono's typed client:

```ts
import type { AppType } from "@app/api/rpc";
import { hc } from "hono/client";

export const api = hc<AppType>(`${config.API_URL}/api/v1`);
```

`AppType` is inferred from the real Hono router. If a path, param, or JSON body changes, TypeScript fails in the client. The import is type-only, so the browser bundle does not include API runtime code.

That is the one allowed `@app/api` import. Everything else stays behind HTTP.

### Contracts

`@repo/contracts` holds the Zod schemas for products and orders. The API validates with them. The client parses responses with the same schemas and builds the checkout body from `createOrderSchema`.

One schema means the UI and the server agree on field names and types. Extra client fields, including a fake price, are stripped before checkout runs.

### Checkout

The cart is a preview. The order is the source of truth.

1. Validate `{ items: [{ productId, quantity }] }`.
2. Open a transaction.
3. Lock the products with `SELECT … FOR UPDATE`, ordered by id.
4. Reject a missing product or `quantity > stock` with `409`.
5. Read prices from the locked rows and compute totals in hundredths.
6. Insert `orders` and `order_items`, snapshotting `unit_price`.
7. Decrement stock and commit.

The id order makes two concurrent checkouts lock rows in the same sequence, which avoids deadlocks. The row lock makes the last unit sell once.

`order_items.unit_price` is stored at purchase time, so a later catalog price change does not rewrite history.

Money uses Postgres `numeric(10, 2)`. The API converts values to integer hundredths for arithmetic, then writes `numeric` strings back. Cart preview totals use the same hundredths math.

### Cart

The cart lives in Zustand and `localStorage`. It stores `{ productId, quantity }` only. Names, prices, and stock come from the catalog when the page renders. After checkout, confirmation loads `GET /api/v1/orders/:id` and shows the server totals.

Guest checkout is enough for this assignment, so there is no login and no server-side cart.

## Docs

- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — folder map and checkout rules
