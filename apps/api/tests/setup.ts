import { db } from "@repo/db";
import { afterAll } from "vitest";

afterAll(async () => {
  await db.$client.end();
});
