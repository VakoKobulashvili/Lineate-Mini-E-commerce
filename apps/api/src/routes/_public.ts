import { OpenAPIHono } from "@hono/zod-openapi";
import { publicHealthRouter } from "#/modules/health/health.routes";
import { publicOrderRouter } from "#/modules/order/order.routes";
import { publicProductRouter } from "#/modules/product/product.routes";

export const publicRouter = new OpenAPIHono()
  .route("/health", publicHealthRouter)
  .route("/products", publicProductRouter)
  .route("/orders", publicOrderRouter);
