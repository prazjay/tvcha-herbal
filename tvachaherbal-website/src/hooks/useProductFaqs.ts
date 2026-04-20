import { useState, useEffect, useCallback } from "react";
import { fetchProductFaqs } from "../api/productFeedback";
import type { ProductFaq } from "../types/api";

export function useProductFaqs(productId: string | undefined) {
  const [faqs, setFaqs] = useState<ProductFaq[]>([]);
  const [loading, setLoading] = useState(!!productId);

  const refetch = useCallback(async () => {
    if (!productId) {
      setFaqs([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const data = await fetchProductFaqs(productId);
    setFaqs(data);
    setLoading(false);
  }, [productId]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { faqs, loading, refetch };
}
