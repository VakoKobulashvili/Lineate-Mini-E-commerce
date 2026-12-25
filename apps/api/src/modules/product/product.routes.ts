import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import {
  productIdParamSchema,
  productListSchema,
  productSchema,
} from "@repo/contracts/dto";
import { ProductController } from "#/modules/product/product.controller";

const getProductsRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Product"],
  responses: {
    200: {
      description: "Product list",
      content: {
        "application/json": {
          schema: productListSchema,
        },
      },
    },
  },
});

const getProductByIdRoute = createRoute({
  method: "get",
  path: "/{id}",
  tags: ["Product"],
  request: {
    params: productIdParamSchema,
  },
  responses: {
    200: {
      description: "Product detail",
      content: {
        "application/json": {
          schema: productSchema,
        },
      },
    },
    404: { description: "Product not found" },
  },
});

export const publicProductRouter = new OpenAPIHono()
  .openapi(getProductsRoute, (c) => ProductController.getProducts(c))
  .openapi(getProductByIdRoute, (c) => ProductController.getProductById(c));
