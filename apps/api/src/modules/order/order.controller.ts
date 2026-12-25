import type { CreateOrderDto, OrderIdParamDto } from "@repo/contracts/dto";
import type { JsonContext, ParamContext } from "@repo/contracts/hono";
import { HTTPException } from "hono/http-exception";
import { OrderService } from "#/modules/order/order.service";
import { OrderError } from "#/modules/order/order.types";

export const OrderController = {
  async createOrder(c: JsonContext<CreateOrderDto>) {
    try {
      const data = await OrderService.createOrder(c.req.valid("json"));
      return c.json(data, 201);
    } catch (error) {
      if (error instanceof OrderError) {
        throw new HTTPException(error.status, { message: error.message });
      }

      throw error;
    }
  },

  async getOrderById(c: ParamContext<OrderIdParamDto>) {
    const { id } = c.req.valid("param");
    const data = await OrderService.getOrderById(id);

    if (!data) {
      throw new HTTPException(404, { message: "Order not found" });
    }

    return c.json(data, 200);
  },
};
