import { sql } from "drizzle-orm";
import { check, integer, numeric, pgTable, varchar } from "drizzle-orm/pg-core";
import { createdAt, primaryKey, updatedAt } from "#/utils";

export const products = pgTable(
  "products",
  {
    id: primaryKey(),

    name: varchar("name").notNull(),
    description: varchar("description").notNull(),
    price: numeric("price", { precision: 10, scale: 2 }).notNull(),
    stock: integer("stock").notNull(),

    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    check("products_price_non_negative", sql`${table.price} >= 0`),
    check("products_stock_non_negative", sql`${table.stock} >= 0`),
  ],
);
