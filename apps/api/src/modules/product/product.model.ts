import { db } from "@repo/db";
import { products } from "@repo/db/models";
import { asc, eq } from "drizzle-orm";

export const ProductModel = {
  getProducts() {
    return db.select().from(products).orderBy(asc(products.name));
  },

  async getProductById(id: string) {
    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    return product ?? null;
  },
};
