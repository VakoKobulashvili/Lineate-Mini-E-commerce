import { useProducts } from "#/modules/product/product.hooks";

function formatPrice(price: number) {
  return `$${price.toFixed(2)}`;
}

export default function CatalogPage() {
  const { products, error, isLoading } = useProducts();

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-10">
      <header className="mb-8">
        <p className="text-sm tracking-wide text-neutral-500 uppercase">
          Lineate
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-neutral-900">
          Catalog
        </h1>
      </header>

      {isLoading ? <p className="text-neutral-600">Loading products…</p> : null}
      {error ? <p className="text-red-700">{error}</p> : null}

      {!isLoading && !error ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {products.map((product) => (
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
            </li>
          ))}
        </ul>
      ) : null}
    </main>
  );
}
