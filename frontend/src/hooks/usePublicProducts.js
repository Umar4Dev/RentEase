import { useEffect, useState } from "react";
import { productsApi } from "../api/modules/products";
import { toProductView } from "../utils/productView";

export function usePublicProducts() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    productsApi
      .list({ limit: 100 })
      .then((data) => {
        if (active) setProducts(data.products.map(toProductView));
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load products. Please try again.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { products, isLoading, error };
}
