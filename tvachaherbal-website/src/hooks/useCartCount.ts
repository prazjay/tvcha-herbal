import { useCallback, useEffect, useState } from "react";
import { customerApi, CART_GET } from "../api";
import type { Cart } from "../types/api";
import { useCustomerAuth } from "../contexts/CustomerAuthContext";

export function useCartCount(): number {
  const { isCustomerLoggedIn } = useCustomerAuth();
  const [count, setCount] = useState(0);

  const fetchCount = useCallback(async () => {
    if (!isCustomerLoggedIn) {
      setCount(0);
      return;
    }
    try {
      const { data } = await customerApi.get<Cart>(CART_GET);
      const total = (data?.products ?? []).reduce((s, i) => s + (i.quantity ?? 0), 0);
      setCount(total);
    } catch {
      setCount(0);
    }
  }, [isCustomerLoggedIn]);

  useEffect(() => {
    fetchCount();
  }, [fetchCount]);

  return count;
}
