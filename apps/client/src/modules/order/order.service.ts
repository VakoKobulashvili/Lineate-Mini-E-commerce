import type { CreateOrderDto, OrderDto } from "@repo/contracts/dto";
import { createOrderSchema, orderSchema } from "@repo/contracts/dto";
import { api } from "#/shared/helpers/api";

async function readErrorMessage(response: Response, fallback: string) {
  const message = (await response.text()).trim();
  return message || fallback;
}

export const OrderService = {
  async create(input: CreateOrderDto): Promise<OrderDto> {
    const body = createOrderSchema.parse(input);
    const response = await api.orders.$post({ json: body });

    if (response.status === 409) {
      throw new Error(
        await readErrorMessage(response, "Unable to place this order"),
      );
    }

    if (!response.ok) {
      throw new Error("Unable to place this order");
    }

    return orderSchema.parse(await response.json());
  },

  async getById(id: string): Promise<OrderDto> {
    const response = await api.orders[":id"].$get({
      param: { id },
    });

    if (!response.ok) {
      throw new Error("Unable to load order");
    }

    return orderSchema.parse(await response.json());
  },
};
