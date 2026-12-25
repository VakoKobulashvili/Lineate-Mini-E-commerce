import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import { healthSchema } from "@repo/contracts/dto";
import { HealthController } from "#/modules/health/health.controller";

const getHealthRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Health"],
  responses: {
    200: {
      description: "API is running",
      content: {
        "application/json": {
          schema: healthSchema,
        },
      },
    },
  },
});

export const publicHealthRouter = new OpenAPIHono().openapi(
  getHealthRoute,
  (c) => HealthController.getHealth(c),
);
