import { afterEach, describe, expect, it } from "vitest";
import { app } from "#/app";
import { deleteProducts, getProductStock, insertProduct } from "./helpers";

const createdProductIds: string[] = [];

afterEach(async () => {
  await deleteProducts(createdProductIds);
  createdProductIds.length = 0;
});

async function createTestProduct(stock: number, price = "19.99") {
  const product = await insertProduct({
    name: `Test product ${crypto.randomUUID()}`,
    description: "Temporary product for checkout tests.",
    price,
    stock,
  });
  createdProductIds.push(product.id);
  return product;
}

describe("checkout", () => {
  it("ignores a client-sent price and uses catalog totals", async () => {
    const product = await createTestProduct(5, "19.99");

    const response = await app.request("/api/v1/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [{ productId: product.id, quantity: 2, price: 0.01 }],
        total: 0.01,
      }),
    });
    const order = await response.json();

    expect(response.status).toBe(201);
    expect(order.subtotal).toBe(39.98);
    expect(order.total).toBe(39.98);
    expect(order.items[0].unitPrice).toBe(19.99);
    expect(order.items[0].lineTotal).toBe(39.98);
  });

  it("rejects quantity above stock and leaves stock unchanged", async () => {
    const product = await createTestProduct(2);

    const response = await app.request("/api/v1/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [{ productId: product.id, quantity: 3 }],
      }),
    });

    expect(response.status).toBe(409);
    expect(await getProductStock(product.id)).toBe(2);
  });

  it("lets only one of two parallel buys take the last unit", async () => {
    const product = await createTestProduct(1, "79.00");
    const payload = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [{ productId: product.id, quantity: 1 }],
      }),
    };

    const [first, second] = await Promise.all([
      app.request("/api/v1/orders", payload),
      app.request("/api/v1/orders", payload),
    ]);
    const statuses = [first.status, second.status].sort();

    expect(statuses).toEqual([201, 409]);
    expect(await getProductStock(product.id)).toBe(0);
  });
});
