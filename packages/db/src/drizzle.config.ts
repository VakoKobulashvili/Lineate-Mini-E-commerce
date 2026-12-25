import path from "node:path";
import { config } from "@repo/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: path.resolve(__dirname, "models/index.ts"),
  out: "./migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: config.DATABASE_URL,
  },
});
