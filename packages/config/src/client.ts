import { z } from "zod";

const clientConfigSchema = z.object({
  API_URL: z.url(),
});

export const config = clientConfigSchema.parse({
  API_URL: process.env.VITE_API_URL,
});
