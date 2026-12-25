import { OpenAPIHono } from "@hono/zod-openapi";
import { protectedRouter } from "#/routes/_protected";
import { publicRouter } from "#/routes/_public";

export const appRouter = new OpenAPIHono()
  .route("/", publicRouter)
  .route("/", protectedRouter);

export type AppType = typeof appRouter;
