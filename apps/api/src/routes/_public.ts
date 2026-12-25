import { OpenAPIHono } from "@hono/zod-openapi";
import { publicHealthRouter } from "#/modules/health/health.routes";

export const publicRouter = new OpenAPIHono().route(
  "/health",
  publicHealthRouter,
);
