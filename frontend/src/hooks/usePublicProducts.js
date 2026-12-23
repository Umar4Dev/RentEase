import { useEffect, useState } from "react";
import { productsApi } from "../api/modules/products";
import { toProductView } from "../utils/productView";

export function usePublicProducts({ category, type } = {}) {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    Promise.resolve().then(async () => {
      if (!active) return;
      setIsLoading(true);
      setError("");
      setProducts([]);

      try {
        const data = await productsApi.list({
          limit: 100,
          ...(category ? { category } : {}),
          ...(type ? { type } : {}),
        });
        if (active) setProducts(data.products.map(toProductView));
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load products. Please try again.",
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, [category, type]);

  return { products, isLoading, error };
}
