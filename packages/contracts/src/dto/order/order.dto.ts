import z from "zod";
import { ORDER_STATUSES } from "#/dto/order/order.constants";
import { moneySchema } from "#/dto/product/product.dto";

export const orderItemInputSchema = z.object({
  productId: z.uuidv7(),
  quantity: z.number().int().positive(),
});

export const createOrderSchema = z.object({
  items: z.array(orderItemInputSchema).min(1),
});

export const orderItemSchema = z.object({
  id: z.uuidv7(),
  productId: z.uuidv7(),
  quantity: z.number().int().positive(),
  unitPrice: moneySchema,
  lineTotal: moneySchema,
});

export const orderSchema = z.object({
  id: z.uuidv7(),
  status: z.enum(ORDER_STATUSES),
  subtotal: moneySchema,
  total: moneySchema,
  createdAt: z.iso.datetime(),
  items: z.array(orderItemSchema).min(1),
});

export const orderIdParamSchema = z.object({
  id: z.uuidv7(),
});

export type OrderItemInputDto = z.infer<typeof orderItemInputSchema>;
export type CreateOrderDto = z.infer<typeof createOrderSchema>;
export type OrderItemDto = z.infer<typeof orderItemSchema>;
export type OrderDto = z.infer<typeof orderSchema>;
export type OrderIdParamDto = z.infer<typeof orderIdParamSchema>;
