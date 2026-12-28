import type { ProductDto } from "@repo/contracts/dto";
import { useCallback, useEffect, useState } from "react";
import { ProductService } from "#/modules/product/product.service";

export function useProducts() {
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refetch = useCallback(async () => {
    try {
      const data = await ProductService.list();
      setProducts(data);
      setError(null);
    } catch {
      setError("Unable to load products");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { products, error, isLoading, refetch };
}

export type CatalogState = ReturnType<typeof useProducts>;
