import { serve } from "@hono/node-server";
import { swaggerUI } from "@hono/swagger-ui";
import { OpenAPIHono } from "@hono/zod-openapi";
import { config } from "@repo/config";
import { allowedOrigins } from "@repo/config/cors";
import { cors } from "hono/cors";
import { rateLimits } from "#/middlewares/rate-limit/rate-limit.middleware";
import { appRouter } from "#/routes/index";
import { registerRouteGuards } from "#/routes/route-guards";

const app = new OpenAPIHono();

app.use("/api/v1/*", rateLimits.global);

app.use(
  "/api/v1/*",
  cors({
    origin: allowedOrigins,
    allowHeaders: ["Content-Type"],
    allowMethods: ["GET", "POST", "OPTIONS"],
    credentials: false,
  }),
);

registerRouteGuards(app);

app.route("/api/v1", appRouter);

if (config.NODE_ENV !== "production") {
  app.doc("/doc", {
    openapi: "3.1.0",
    info: { title: "Lineate", version: "1.0.0" },
  });
  app.get("/api", swaggerUI({ url: "/doc" }));
}

serve({ fetch: app.fetch, port: 3000 }, (info) => {
  console.log(`Api started successfully on port ${info.port}`);
});
