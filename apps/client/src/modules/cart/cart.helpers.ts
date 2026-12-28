import type { ProductDto } from "@repo/contracts/dto";
import type { CartItem } from "#/modules/cart/cart.store";
import { fromMinorUnits, toMinorUnits } from "#/shared/helpers/money";

export type CartLine = {
  productId: string;
  quantity: number;
  product: ProductDto | null;
  unitPrice: number;
  lineTotal: number;
};

export function getCartCount(items: CartItem[]) {
  return items.reduce((count, item) => count + item.quantity, 0);
}

export function toCartLines(
  items: CartItem[],
  products: ProductDto[],
): CartLine[] {
  const productsById = new Map(
    products.map((product) => [product.id, product]),
  );

  return items.map((item) => {
    const product = productsById.get(item.productId) ?? null;
    const unitPrice = product?.price ?? 0;
    // Line subtotal is unit price times quantity, kept in hundredths.
    const lineTotal = product
      ? fromMinorUnits(toMinorUnits(unitPrice) * item.quantity)
      : 0;

    return {
      productId: item.productId,
      quantity: item.quantity,
      product,
      unitPrice,
      lineTotal,
    };
  });
}

export function getCartPreview(lines: CartLine[]) {
  const subtotalMinor = lines.reduce(
    (sum, line) => sum + toMinorUnits(line.lineTotal),
    0,
  );
  const subtotal = fromMinorUnits(subtotalMinor);

  // Order subtotal is the sum of the line subtotals.
  return { subtotal, total: subtotal };
}
