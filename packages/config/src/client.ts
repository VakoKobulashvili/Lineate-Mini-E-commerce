import { z } from "zod";

const clientConfigSchema = z.object({
  API_URL: z.url(),
});

const viteEnv = (
  import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }
).env;

export const config = clientConfigSchema.parse({
  API_URL: viteEnv?.VITE_API_URL ?? process.env.VITE_API_URL,
});
