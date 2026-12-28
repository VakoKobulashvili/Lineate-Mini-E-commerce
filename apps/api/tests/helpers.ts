import { db } from "@repo/db";
import { orderItems, orders, products } from "@repo/db/models";
import { eq, inArray } from "drizzle-orm";

export async function insertProduct(values: {
  name: string;
  description: string;
  price: string;
  stock: number;
}) {
  const [product] = await db.insert(products).values(values).returning();

  if (!product) {
    throw new Error("Failed to insert test product");
  }

  return product;
}

export async function getProductStock(productId: string) {
  const [product] = await db
    .select({ stock: products.stock })
    .from(products)
    .where(eq(products.id, productId))
    .limit(1);

  return product?.stock ?? null;
}

export async function deleteProducts(productIds: string[]) {
  if (productIds.length === 0) {
    return;
  }

  const items = await db
    .select({ orderId: orderItems.orderId })
    .from(orderItems)
    .where(inArray(orderItems.productId, productIds));
  const orderIds = [...new Set(items.map((item) => item.orderId))];

  if (orderIds.length > 0) {
    await db.delete(orderItems).where(inArray(orderItems.orderId, orderIds));
    await db.delete(orders).where(inArray(orders.id, orderIds));
  }

  await db.delete(products).where(inArray(products.id, productIds));
}
