import { Link, useOutletContext } from "react-router";
import { getCartPreview, toCartLines } from "#/modules/cart/cart.helpers";
import { CartStore } from "#/modules/cart/cart.store";
import type { CatalogState } from "#/modules/product/product.hooks";
import { formatLineCalculation, formatPrice } from "#/shared/helpers/money";

export default function CartPage() {
  const { products, error, isLoading } = useOutletContext<CatalogState>();
  const items = CartStore((state) => state.items);
  const setQuantity = CartStore((state) => state.setQuantity);
  const removeItem = CartStore((state) => state.removeItem);
  const lines = toCartLines(items, products);
  const { subtotal, total } = getCartPreview(lines);

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold text-neutral-900">Cart</h1>
      </header>

      {isLoading ? <p className="text-neutral-600">Loading cart…</p> : null}
      {error ? <p className="text-red-700">{error}</p> : null}

      {!isLoading && !error && items.length === 0 ? (
        <p className="text-neutral-600">Your cart is empty.</p>
      ) : null}

      {!isLoading && !error && items.length > 0 ? (
        <div className="grid gap-8 lg:grid-cols-[1fr_16rem]">
          <ul className="grid gap-4">
            {lines.map((line) => {
              const product = line.product;
              const overStock =
                product !== null && line.quantity > product.stock;

              return (
                <li
                  key={line.productId}
                  className="rounded-xl border border-neutral-200 bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-medium text-neutral-900">
                        {product?.name ?? "Unavailable product"}
                      </h2>
                      <p className="mt-1 text-sm text-neutral-600">
                        {product
                          ? formatLineCalculation(line.unitPrice, line.quantity)
                          : "This product is no longer in the catalog."}
                      </p>
                    </div>
                    <p className="font-medium text-neutral-900">
                      {formatPrice(line.lineTotal)}
                    </p>
                  </div>

                  {overStock ? (
                    <p className="mt-3 text-sm text-red-700">
                      Only {product.stock} left in stock.
                    </p>
                  ) : null}

                  <div className="mt-4 flex items-center gap-3">
                    <button
                      type="button"
                      className="cursor-pointer rounded-lg border border-neutral-300 px-3 py-1.5 text-sm"
                      onClick={() =>
                        setQuantity(
                          line.productId,
                          line.quantity - 1,
                          product?.stock ?? 0,
                        )
                      }
                    >
                      −
                    </button>
                    <span className="min-w-6 text-center text-sm">
                      {line.quantity}
                    </span>
                    <button
                      type="button"
                      className="cursor-pointer rounded-lg border border-neutral-300 px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:text-neutral-400"
                      disabled={
                        product === null || line.quantity >= product.stock
                      }
                      onClick={() => {
                        if (!product) {
                          return;
                        }

                        setQuantity(
                          line.productId,
                          line.quantity + 1,
                          product.stock,
                        );
                      }}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="ml-auto cursor-pointer text-sm text-neutral-600"
                      onClick={() => removeItem(line.productId)}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <aside className="h-fit rounded-xl border border-neutral-200 bg-white p-5">
            <ul className="grid gap-2 text-sm">
              {lines.map((line) => (
                <li
                  key={line.productId}
                  className="flex items-start justify-between gap-3"
                >
                  <span className="text-neutral-600">
                    {line.product?.name ?? "Unavailable product"}
                    <span className="mt-0.5 block text-neutral-500">
                      {formatLineCalculation(line.unitPrice, line.quantity)}
                    </span>
                  </span>
                  <span>{formatPrice(line.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between border-t border-neutral-200 pt-3 text-sm">
              <span className="text-neutral-600">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="mt-3 flex items-center justify-between font-medium">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
            <p className="mt-4 text-sm text-neutral-500">
              Totals are a preview from current catalog prices. Checkout
              confirms the server amount.
            </p>
            <Link
              to="/checkout"
              className="mt-4 block rounded-lg bg-neutral-900 px-3 py-2 text-center text-sm text-white"
            >
              Checkout
            </Link>
          </aside>
        </div>
      ) : null}
    </main>
  );
}
