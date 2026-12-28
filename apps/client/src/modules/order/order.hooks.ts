import type { OrderDto } from "@repo/contracts/dto";
import { useEffect, useState } from "react";
import { OrderService } from "#/modules/order/order.service";

export function useOrder(id: string | undefined) {
  const [order, setOrder] = useState<OrderDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setError("Unable to load order");
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    OrderService.getById(id)
      .then((data) => {
        if (!cancelled) {
          setOrder(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("Unable to load order");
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
  }, [id]);

  return { order, error, isLoading };
}
