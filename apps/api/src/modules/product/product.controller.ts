import type { ProductIdParamDto } from "@repo/contracts/dto";
import type { ParamContext } from "@repo/contracts/hono";
import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import { ProductService } from "#/modules/product/product.service";

export const ProductController = {
  async getProducts(c: Context) {
    const data = await ProductService.getProducts();
    return c.json(data, 200);
  },

  async getProductById(c: ParamContext<ProductIdParamDto>) {
    const { id } = c.req.valid("param");
    const data = await ProductService.getProductById(id);

    if (!data) {
      throw new HTTPException(404, { message: "Product not found" });
    }

    return c.json(data, 200);
  },
};
