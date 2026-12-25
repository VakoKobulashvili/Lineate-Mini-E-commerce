import type { CreateOrderDto, OrderDto } from "@repo/contracts/dto";
import {
  fromMinorUnits,
  mergeOrderItems,
  toMinorUnits,
  toMoneyNumber,
} from "#/modules/order/order.helpers";
import { OrderModel } from "#/modules/order/order.model";
import {
  OrderError,
  type OrderItemRow,
  type OrderRow,
} from "#/modules/order/order.types";

function toOrderDto(order: OrderRow, items: OrderItemRow[]): OrderDto {
  return {
    id: order.id,
    status: "placed",
    subtotal: toMoneyNumber(order.subtotal),
    total: toMoneyNumber(order.total),
    createdAt: order.createdAt.toISOString(),
    items: items.map((item) => ({
      id: item.id,
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: toMoneyNumber(item.unitPrice),
      lineTotal: toMoneyNumber(item.lineTotal),
    })),
  };
}

export const OrderService = {
  async createOrder(input: CreateOrderDto) {
    const requestedItems = mergeOrderItems(input.items);
    const productIds = requestedItems.map((item) => item.productId);

    return OrderModel.withTransaction(async (tx) => {
      const lockedProducts = await OrderModel.lockProductsByIds(productIds, tx);
      const productsById = new Map(
        lockedProducts.map((product) => [product.id, product]),
      );

      const lines = requestedItems.map((item) => {
        const product = productsById.get(item.productId);

        if (!product) {
          throw new OrderError(409, "Product is unavailable");
        }

        if (item.quantity > product.stock) {
          throw new OrderError(409, "Insufficient stock");
        }

        // Ignore any client money; catalog price is the source of truth.
        const unitPriceMinor = toMinorUnits(product.price);
        const lineTotalMinor = unitPriceMinor * item.quantity;

        return {
          product,
          quantity: item.quantity,
          unitPrice: fromMinorUnits(unitPriceMinor),
          lineTotal: fromMinorUnits(lineTotalMinor),
          lineTotalMinor,
        };
      });

      const subtotalMinor = lines.reduce(
        (sum, line) => sum + line.lineTotalMinor,
        0,
      );
      const subtotal = fromMinorUnits(subtotalMinor);

      const order = await OrderModel.insertOrder(
        {
          subtotal,
          // v1 has no tax or shipping.
          total: subtotal,
        },
        tx,
      );

      if (!order) {
        throw new OrderError(409, "Unable to create order");
      }

      const items = await OrderModel.insertOrderItems(
        lines.map((line) => ({
          orderId: order.id,
          productId: line.product.id,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          lineTotal: line.lineTotal,
        })),
        tx,
      );

      for (const line of lines) {
        await OrderModel.setStock(
          line.product.id,
          line.product.stock - line.quantity,
          tx,
        );
      }

      return toOrderDto(order, items);
    });
  },

  async getOrderById(id: string) {
    const order = await OrderModel.getOrderById(id);

    if (!order) {
      return null;
    }

    const items = await OrderModel.getOrderItems(order.id);
    return toOrderDto(order, items);
  },
};
