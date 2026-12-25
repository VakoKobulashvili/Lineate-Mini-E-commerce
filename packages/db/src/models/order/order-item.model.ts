import { sql } from "drizzle-orm";
import { check, integer, numeric, pgTable, unique } from "drizzle-orm/pg-core";
import { orders } from "#/models/order/order.model";
import { products } from "#/models/product/product.model";
import { foreignKey, primaryKey } from "#/utils";

export const orderItems = pgTable(
  "order_items",
  {
    id: primaryKey(),

    orderId: foreignKey("order_id", orders, { onDelete: "cascade" }),
    productId: foreignKey("product_id", products, { onDelete: "restrict" }),

    quantity: integer("quantity").notNull(),
    unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
    lineTotal: numeric("line_total", { precision: 10, scale: 2 }).notNull(),
  },
  (table) => [
    unique("order_items_order_id_product_id_unique").on(
      table.orderId,
      table.productId,
    ),
    check("order_items_quantity_positive", sql`${table.quantity} > 0`),
    check("order_items_unit_price_non_negative", sql`${table.unitPrice} >= 0`),
    check("order_items_line_total_non_negative", sql`${table.lineTotal} >= 0`),
  ],
);
