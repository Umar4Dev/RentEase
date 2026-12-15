import { createContext, useContext, useEffect, useState } from "react";

const WishlistContext = createContext(null);

function readWishlist() {
  try {
    const saved = JSON.parse(localStorage.getItem("wishlist") || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const [productIds, setProductIds] = useState(readWishlist);

  useEffect(() => {
    localStorage.setItem("wishlist", JSON.stringify(productIds));
  }, [productIds]);

  const toggleWishlist = (productId) => {
    setProductIds((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId],
    );
  };

  return (
    <WishlistContext.Provider value={{ productIds, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWishlist() {
  return useContext(WishlistContext);
}
