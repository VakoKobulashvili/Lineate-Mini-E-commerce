import { type DbClient, db } from "@repo/db";
import { orderItems, orders, products } from "@repo/db/models";
import { asc, eq, inArray } from "drizzle-orm";

export const OrderModel = {
  withTransaction<T>(callback: (tx: DbClient) => Promise<T>) {
    return db.transaction(callback);
  },

  lockProductsByIds(ids: string[], client: DbClient) {
    // FOR UPDATE + id order avoids oversell races and deadlocks.
    return client
      .select()
      .from(products)
      .where(inArray(products.id, ids))
      .orderBy(asc(products.id))
      .for("update");
  },

  async insertOrder(
    values: {
      subtotal: string;
      total: string;
    },
    client: DbClient,
  ) {
    const [order] = await client
      .insert(orders)
      .values({
        status: "placed",
        subtotal: values.subtotal,
        total: values.total,
      })
      .returning();

    return order ?? null;
  },

  insertOrderItems(
    values: Array<{
      orderId: string;
      productId: string;
      quantity: number;
      unitPrice: string;
      lineTotal: string;
    }>,
    client: DbClient,
  ) {
    return client.insert(orderItems).values(values).returning();
  },

  setStock(productId: string, stock: number, client: DbClient) {
    return client
      .update(products)
      .set({ stock })
      .where(eq(products.id, productId));
  },

  async getOrderById(id: string, client: DbClient = db) {
    const [order] = await client
      .select()
      .from(orders)
      .where(eq(orders.id, id))
      .limit(1);

    return order ?? null;
  },

  getOrderItems(orderId: string, client: DbClient = db) {
    return client
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, orderId))
      .orderBy(asc(orderItems.productId));
  },
};
