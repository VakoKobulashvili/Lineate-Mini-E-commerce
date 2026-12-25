import type { Context } from "hono";

export const HealthController = {
  getHealth(c: Context) {
    return c.json({ status: "ok" as const }, 200);
  },
};
