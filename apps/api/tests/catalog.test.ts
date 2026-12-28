import { describe, expect, it } from "vitest";
import { app } from "#/app";

describe("catalog", () => {
  it("lists products", async () => {
    const response = await app.request("/api/v1/products");
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
    expect(body[0]).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        name: expect.any(String),
        price: expect.any(Number),
        stock: expect.any(Number),
      }),
    );
  });

  it("gets a product by id", async () => {
    const listResponse = await app.request("/api/v1/products");
    const products = await listResponse.json();
    const product = products[0];

    const response = await app.request(`/api/v1/products/${product.id}`);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.id).toBe(product.id);
    expect(body.price).toBe(product.price);
  });
});
