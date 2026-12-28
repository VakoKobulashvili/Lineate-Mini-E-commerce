import { Link, useOutletContext, useParams } from "react-router";
import { useOrder } from "#/modules/order/order.hooks";
import type { CatalogState } from "#/modules/product/product.hooks";
import { formatLineCalculation, formatPrice } from "#/shared/helpers/money";

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const { products } = useOutletContext<CatalogState>();
  const { order, error, isLoading } = useOrder(id);
  const productsById = new Map(
    products.map((product) => [product.id, product]),
  );

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold text-neutral-900">
          Order confirmation
        </h1>
      </header>

      {isLoading ? <p className="text-neutral-600">Loading order…</p> : null}
      {error ? <p className="text-red-700">{error}</p> : null}

      {!isLoading && !error && order ? (
        <div className="grid gap-8 lg:grid-cols-[1fr_16rem]">
          <div>
            <p className="text-sm text-neutral-500">Order {order.id}</p>
            <p className="mt-1 text-sm text-neutral-500">
              Status: {order.status}
            </p>
            <ul className="mt-6 grid gap-4">
              {order.items.map((item) => {
                const product = productsById.get(item.productId);

                return (
                  <li
                    key={item.id}
                    className="rounded-xl border border-neutral-200 bg-white p-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2 className="text-lg font-medium text-neutral-900">
                          {product?.name ?? "Product"}
                        </h2>
                        <p className="mt-1 text-sm text-neutral-600">
                          {formatLineCalculation(item.unitPrice, item.quantity)}
                        </p>
                      </div>
                      <p className="font-medium text-neutral-900">
                        {formatPrice(item.lineTotal)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <aside className="h-fit rounded-xl border border-neutral-200 bg-white p-5">
            <ul className="grid gap-2 text-sm">
              {order.items.map((item) => {
                const product = productsById.get(item.productId);

                return (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-3"
                  >
                    <span className="text-neutral-600">
                      {product?.name ?? "Product"}
                      <span className="mt-0.5 block text-neutral-500">
                        {formatLineCalculation(item.unitPrice, item.quantity)}
                      </span>
                    </span>
                    <span>{formatPrice(item.lineTotal)}</span>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 flex items-center justify-between border-t border-neutral-200 pt-3 text-sm">
              <span className="text-neutral-600">Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            <div className="mt-3 flex items-center justify-between font-medium">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
            <Link
              to="/"
              className="mt-4 inline-block text-sm text-neutral-700 underline"
            >
              Continue shopping
            </Link>
          </aside>
        </div>
      ) : null}
    </main>
  );
}
