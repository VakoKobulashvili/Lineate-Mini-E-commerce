import { sql } from "drizzle-orm";
import { check, numeric, pgTable, varchar } from "drizzle-orm/pg-core";
import { createdAt, primaryKey } from "#/utils";

export const orders = pgTable(
  "orders",
  {
    id: primaryKey(),

    status: varchar("status").notNull().default("placed"),
    subtotal: numeric("subtotal", { precision: 10, scale: 2 }).notNull(),
    total: numeric("total", { precision: 10, scale: 2 }).notNull(),

    createdAt: createdAt(),
  },
  (table) => [
    check("orders_subtotal_non_negative", sql`${table.subtotal} >= 0`),
    check("orders_total_non_negative", sql`${table.total} >= 0`),
  ],
);
