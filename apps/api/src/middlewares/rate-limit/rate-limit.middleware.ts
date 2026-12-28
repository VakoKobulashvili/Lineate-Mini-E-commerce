import { getConnInfo } from "@hono/node-server/conninfo";
import { type Duration, toMilliseconds } from "@repo/time";
import type { Context } from "hono";
import { rateLimiter } from "hono-rate-limiter";

export function rateLimit(limit: number, window: Duration) {
  return rateLimiter({
    windowMs: toMilliseconds(window),
    limit: limit,
    keyGenerator: (c: Context) => {
      try {
        // app.request() in tests has no Node socket.
        return getConnInfo(c).remote.address ?? "unknown";
      } catch {
        return "unknown";
      }
    },
  });
}

export const rateLimits = {
  strict: rateLimit(10, { minutes: 15 }),
  sensitive: rateLimit(20, { minutes: 15 }),
  standard: rateLimit(60, { minutes: 15 }),
  relaxed: rateLimit(120, { minutes: 15 }),
  global: rateLimit(200, { minutes: 15 }),
};
