import type { ProductDto } from "@repo/contracts/dto";
import type { CartItem } from "#/modules/cart/cart.store";
import { fromMinorUnits, toMinorUnits } from "#/shared/helpers/money";

export type CartLine = {
  productId: string;
  quantity: number;
  product: ProductDto | null;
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
    const lineTotal = product
      ? fromMinorUnits(toMinorUnits(product.price) * item.quantity)
      : 0;

    return {
      productId: item.productId,
      quantity: item.quantity,
      product,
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

  return { subtotal, total: subtotal };
}
