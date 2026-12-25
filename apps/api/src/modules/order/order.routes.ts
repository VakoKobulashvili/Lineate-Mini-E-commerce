import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import {
  createOrderSchema,
  orderIdParamSchema,
  orderSchema,
} from "@repo/contracts/dto";
import { OrderController } from "#/modules/order/order.controller";

const createOrderRoute = createRoute({
  method: "post",
  path: "/",
  tags: ["Order"],
  request: {
    body: {
      content: {
        "application/json": {
          schema: createOrderSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: "Order created",
      content: {
        "application/json": {
          schema: orderSchema,
        },
      },
    },
    409: { description: "Product unavailable or insufficient stock" },
  },
});

const getOrderByIdRoute = createRoute({
  method: "get",
  path: "/{id}",
  tags: ["Order"],
  request: {
    params: orderIdParamSchema,
  },
  responses: {
    200: {
      description: "Order detail",
      content: {
        "application/json": {
          schema: orderSchema,
        },
      },
    },
    404: { description: "Order not found" },
  },
});

export const publicOrderRouter = new OpenAPIHono()
  .openapi(createOrderRoute, (c) => OrderController.createOrder(c))
  .openapi(getOrderByIdRoute, (c) => OrderController.getOrderById(c));
