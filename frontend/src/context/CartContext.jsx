import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    const emptyCart = () => setItems([]);
    window.addEventListener("rentease:logout", emptyCart);
    return () => window.removeEventListener("rentease:logout", emptyCart);
  }, []);

  const addItem = (item) =>
    setItems((prev) => {
      const alreadyAdded = prev.some(
        (existing) =>
          existing.product === item.product &&
          existing.tenureMonths === item.tenureMonths,
      );
      return alreadyAdded ? prev : [...prev, item];
    });

  const removeItem = (product, tenureMonths) =>
    setItems((prev) =>
      prev.filter((x) => !(x.product === product && x.tenureMonths === tenureMonths))
    );

  const clearCart = () => {
    localStorage.setItem("cart", JSON.stringify([]));
    setItems([]);
  };

  const totalRent = items.reduce((s, i) => s + i.monthlyRent * i.quantity, 0);
  const totalDeposit = items.reduce((s, i) => s + i.securityDeposit * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, clearCart, totalRent, totalDeposit, count }}
    >
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext);