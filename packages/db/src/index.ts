import { config } from "@repo/config";
import { drizzle } from "drizzle-orm/node-postgres";

export const db = drizzle(config.DATABASE_URL);

/** `db` or a client from `db.transaction`. */
export type DbClient =
  | typeof db
  | Parameters<Parameters<typeof db.transaction>[0]>[0];
