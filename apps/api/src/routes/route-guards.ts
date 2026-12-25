import type { OpenAPIHono } from "@hono/zod-openapi";
import { rateLimits } from "#/middlewares/rate-limit/rate-limit.middleware";

export function registerRouteGuards(app: OpenAPIHono) {
  app.use("/api/v1/health", rateLimits.relaxed);
  app.use("/api/v1/products", rateLimits.standard);
  app.use("/api/v1/products/*", rateLimits.standard);
  app.use("/api/v1/orders", rateLimits.sensitive);
  app.use("/api/v1/orders/*", rateLimits.standard);
}
