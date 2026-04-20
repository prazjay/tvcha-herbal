import { useState, useEffect, useCallback } from "react";
import { api, PRODUCTS_LIST } from "../api";
import type { Product, ProductListData } from "../types/api";

/** Fetch similar products (same category, excluding current). Falls back to other products if needed. */
export function useSimilarProducts(currentProduct: Product | null, limit = 8) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchSimilar = useCallback(async () => {
    if (!currentProduct) {
      setProducts([]);
      return;
    }
    setLoading(true);
    try {
      const params: Record<string, string | number> = { limit: limit + 4 };
      if (currentProduct.category?.trim()) {
        params.category = currentProduct.category.trim();
      }
      const { data } = await api.get<ProductListData>(PRODUCTS_LIST, { params });
      const list = data?.products ?? [];
      const exclude = new Set([currentProduct._id]);
      const similar = list
        .filter((p) => !exclude.has(p._id))
        .slice(0, limit);
      if (similar.length < limit) {
        const { data: moreData } = await api.get<ProductListData>(PRODUCTS_LIST, {
          params: { limit: limit * 2 },
        });
        const more = (moreData?.products ?? []).filter((p) => !exclude.has(p._id));
        const ids = new Set(similar.map((p) => p._id));
        for (const p of more) {
          if (similar.length >= limit) break;
          if (!ids.has(p._id)) {
            similar.push(p);
            ids.add(p._id);
          }
        }
      }
      setProducts(similar);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [currentProduct?._id, currentProduct?.category, limit]);

  useEffect(() => {
    fetchSimilar();
  }, [fetchSimilar]);

  return { products, loading };
}
