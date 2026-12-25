import { OpenAPIHono } from "@hono/zod-openapi";
import { publicHealthRouter } from "#/modules/health/health.routes";
import { publicProductRouter } from "#/modules/product/product.routes";

export const publicRouter = new OpenAPIHono()
  .route("/health", publicHealthRouter)
  .route("/products", publicProductRouter);
