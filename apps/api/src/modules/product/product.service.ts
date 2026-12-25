import type { ProductDto } from "@repo/contracts/dto";
import type { products } from "@repo/db/models";
import { ProductModel } from "#/modules/product/product.model";

type ProductRow = typeof products.$inferSelect;

function toProductDto(product: ProductRow): ProductDto {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    price: Number(product.price),
    stock: product.stock,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
}

export const ProductService = {
  async getProducts() {
    const products = await ProductModel.getProducts();
    return products.map(toProductDto);
  },

  async getProductById(id: string) {
    const product = await ProductModel.getProductById(id);

    if (!product) {
      return null;
    }

    return toProductDto(product);
  },
};
