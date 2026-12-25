import { z } from "zod";

export const configSchema = z.object({
  NODE_ENV: z.string(),
  DATABASE_URL: z.url(),
  API_URL: z.url(),
  CLIENT_URL: z.url(),
});
