import type { OpenAPIHono } from "@hono/zod-openapi";
import { rateLimits } from "#/middlewares/rate-limit/rate-limit.middleware";

export function registerRouteGuards(app: OpenAPIHono) {
  app.use("/api/v1/health", rateLimits.relaxed);
}
