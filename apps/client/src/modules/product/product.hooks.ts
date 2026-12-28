import type { ProductDto } from "@repo/contracts/dto";
import { useEffect, useState } from "react";
import { ProductService } from "#/modules/product/product.service";

export function useProducts() {
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    ProductService.list()
      .then((data) => {
        if (!cancelled) {
          setProducts(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("Unable to load products");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { products, error, isLoading };
}

export type CatalogState = ReturnType<typeof useProducts>;
