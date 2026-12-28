import { useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router";
import { getCartPreview, toCartLines } from "#/modules/cart/cart.helpers";
import { CartStore } from "#/modules/cart/cart.store";
import { OrderService } from "#/modules/order/order.service";
import type { CatalogState } from "#/modules/product/product.hooks";
import { formatLineCalculation, formatPrice } from "#/shared/helpers/money";

export default function CheckoutPage() {
  const { products, error, isLoading, refetch } =
    useOutletContext<CatalogState>();
  const items = CartStore((state) => state.items);
  const clear = CartStore((state) => state.clear);
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const lines = toCartLines(items, products);
  const { subtotal, total } = getCartPreview(lines);
  const canPlaceOrder =
    items.length > 0 &&
    lines.every(
      (line) => line.product !== null && line.quantity <= line.product.stock,
    );

  async function placeOrder() {
    if (!canPlaceOrder || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const order = await OrderService.create({
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      });

      clear();
      refetch();
      navigate(`/orders/${order.id}`);
    } catch (caught) {
      setSubmitError(
        caught instanceof Error ? caught.message : "Unable to place this order",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold text-neutral-900">Checkout</h1>
      </header>

      {isLoading ? <p className="text-neutral-600">Loading checkout…</p> : null}
      {error ? <p className="text-red-700">{error}</p> : null}

      {!isLoading && !error && items.length === 0 ? (
        <p className="text-neutral-600">
          Your cart is empty.{" "}
          <Link to="/" className="underline">
            Back to catalog
          </Link>
        </p>
      ) : null}

      {!isLoading && !error && items.length > 0 ? (
        <div className="grid gap-8 lg:grid-cols-[1fr_16rem]">
          <ul className="grid gap-4">
            {lines.map((line) => (
              <li
                key={line.productId}
                className="rounded-xl border border-neutral-200 bg-white p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-medium text-neutral-900">
                      {line.product?.name ?? "Unavailable product"}
                    </h2>
                    <p className="mt-1 text-sm text-neutral-600">
                      {formatLineCalculation(line.unitPrice, line.quantity)}
                    </p>
                  </div>
                  <p className="font-medium text-neutral-900">
                    {formatPrice(line.lineTotal)}
                  </p>
                </div>
              </li>
            ))}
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
              <span className="text-neutral-600">Preview subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="mt-3 flex items-center justify-between font-medium">
              <span>Preview total</span>
              <span>{formatPrice(total)}</span>
            </div>
            <p className="mt-4 text-sm text-neutral-500">
              These amounts are a preview. The confirmation page shows the
              totals calculated by the server.
            </p>
            {submitError ? (
              <p className="mt-4 text-sm text-red-700">{submitError}</p>
            ) : null}
            {!canPlaceOrder ? (
              <p className="mt-4 text-sm text-red-700">
                Update the cart before placing this order.
              </p>
            ) : null}
            <button
              type="button"
              className="mt-4 w-full cursor-pointer rounded-lg bg-neutral-900 px-3 py-2 text-sm text-white disabled:cursor-not-allowed disabled:bg-neutral-300"
              disabled={!canPlaceOrder || isSubmitting}
              onClick={() => {
                void placeOrder();
              }}
            >
              {isSubmitting ? "Placing order…" : "Place order"}
            </button>
          </aside>
        </div>
      ) : null}
    </main>
  );
}
