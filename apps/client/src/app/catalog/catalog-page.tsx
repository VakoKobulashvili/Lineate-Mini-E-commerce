import { useOutletContext } from "react-router";
import { CartStore } from "#/modules/cart/cart.store";
import type { CatalogState } from "#/modules/product/product.hooks";
import { formatPrice } from "#/shared/helpers/money";

export default function CatalogPage() {
  const { products, error, isLoading } = useOutletContext<CatalogState>();
  const items = CartStore((state) => state.items);
  const addItem = CartStore((state) => state.addItem);

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold text-neutral-900">Catalog</h1>
      </header>

      {isLoading ? <p className="text-neutral-600">Loading products…</p> : null}
      {error ? <p className="text-red-700">{error}</p> : null}

      {!isLoading && !error ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {products.map((product) => {
            const quantityInCart =
              items.find((item) => item.productId === product.id)?.quantity ??
              0;
            const canAdd = product.stock > quantityInCart;

            return (
              <li
                key={product.id}
                className="rounded-xl border border-neutral-200 bg-white p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <h2 className="text-lg font-medium text-neutral-900">
                    {product.name}
                  </h2>
                  <p className="font-medium text-neutral-900">
                    {formatPrice(product.price)}
                  </p>
                </div>
                <p className="mt-2 text-sm text-neutral-600">
                  {product.description}
                </p>
                <p className="mt-4 text-sm text-neutral-500">
                  {product.stock > 0
                    ? `${product.stock} in stock`
                    : "Out of stock"}
                </p>
                <button
                  type="button"
                  className="mt-4 cursor-pointer rounded-lg bg-neutral-900 px-3 py-2 text-sm text-white disabled:cursor-not-allowed disabled:bg-neutral-300"
                  disabled={!canAdd}
                  onClick={() => addItem(product.id, product.stock)}
                >
                  {product.stock === 0
                    ? "Out of stock"
                    : canAdd
                      ? "Add to cart"
                      : "Max in cart"}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </main>
  );
}
