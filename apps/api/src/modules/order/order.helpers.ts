import type { OrderItemInputDto } from "@repo/contracts/dto";

export function mergeOrderItems(items: OrderItemInputDto[]) {
  const quantities = new Map<string, number>();

  for (const item of items) {
    quantities.set(
      item.productId,
      (quantities.get(item.productId) ?? 0) + item.quantity,
    );
  }

  // Sort by id so every checkout locks rows in the same order.
  return [...quantities.entries()]
    .map(([productId, quantity]) => ({ productId, quantity }))
    .sort((a, b) => a.productId.localeCompare(b.productId));
}

export function toMinorUnits(price: string | number) {
  // Postgres numeric arrives as a string; hundredths keep money math exact.
  return Math.round(Number(price) * 100);
}

export function fromMinorUnits(minorUnits: number) {
  return (minorUnits / 100).toFixed(2);
}

export function toMoneyNumber(price: string | number) {
  return Number(fromMinorUnits(toMinorUnits(price)));
}
