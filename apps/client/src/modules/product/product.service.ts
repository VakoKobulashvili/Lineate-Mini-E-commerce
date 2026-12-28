import type { ProductDto } from "@repo/contracts/dto";
import { productListSchema, productSchema } from "@repo/contracts/dto";
import { api } from "#/shared/helpers/api";

export const ProductService = {
  async list(): Promise<ProductDto[]> {
    const response = await api.products.$get();

    if (!response.ok) {
      throw new Error("Unable to load products");
    }

    return productListSchema.parse(await response.json());
  },

  async getById(id: string): Promise<ProductDto> {
    const response = await api.products[":id"].$get({
      param: { id },
    });

    if (!response.ok) {
      throw new Error("Unable to load product");
    }

    return productSchema.parse(await response.json());
  },
};
